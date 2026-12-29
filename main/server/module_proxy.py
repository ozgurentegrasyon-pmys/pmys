import asyncio
from html import escape
from ipaddress import ip_address
from string import Template
from urllib.parse import unquote

import httpx
from fastapi import APIRouter, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import HTMLResponse, RedirectResponse, Response
from websockets.asyncio.client import connect

from . import database, security, settings
from .module_http import MODULE_TLS
from .settings_store import option

router = APIRouter()

DJANGO_NOT_FOUND = b"""<!doctype html>
<html lang="en">
<head>
  <title>Not Found</title>
</head>
<body>
  <h1>Not Found</h1><p>The requested resource was not found on this server.</p>
</body>
</html>""".split()


def module_missing_page(module, path, request, upstream):
    if request.method != "GET" or upstream.status_code != 404:
        return None
    if request.headers.get("sec-fetch-dest", "document") not in {"document", "iframe", "frame"}:
        return None
    if request.headers.get("x-requested-with"):
        return None
    preferred, *parameters = request.headers.get("accept", "").partition(",")[0].lower().split(";")
    if preferred.strip() != "text/html":
        return None
    for parameter in parameters:
        name, _, value = parameter.partition("=")
        if name.strip() == "q" and value.strip() in {"0", "0.0", "0.00", "0.000"}:
            return None
    mime = upstream.headers.get("content-type", "").partition(";")[0].strip().lower()
    if (
        mime != "text/html"
        or len(upstream.content) > 512
        or upstream.content.split() != DJANGO_NOT_FOUND
    ):
        return None
    if not path and module in {"ai", "policy"}:
        return RedirectResponse(f"/modules/{module}/", status_code=302)
    page = Template(
        (settings.ROOT / "server/templates/module_not_found.html").read_text(encoding="utf-8")
    )
    html = page.substitute(module=module, module_title=escape(settings.MODULES[module]["title"]))
    return HTMLResponse(html, status_code=404)


def normalize_path(path):
    normalized = path.strip("/")
    for _ in range(5):
        decoded = unquote(normalized)
        if decoded == normalized:
            break
        normalized = decoded
    if unquote(normalized) != normalized:
        raise HTTPException(400, "Geçersiz yol kodlaması")
    if (
        any(segment in ("..", ".") for segment in normalized.split("/"))
        or "\\" in normalized
        or "\x00" in normalized
    ):
        raise HTTPException(400, "Geçersiz yol")
    return normalized


def request_headers(module, normalized, request, user, prefix):
    headers = {
        "X-PMYS-Internal": settings.INTERNAL_TOKEN,
        "X-PMYS-User": user["username"],
        "X-PMYS-Administrator": "1" if user["can_manage_settings"] else "0",
        "X-Forwarded-Prefix": prefix,
        "X-Forwarded-Host": request.headers.get("host", ""),
        "X-Forwarded-Proto": request.url.scheme,
    }
    if module == "aeks":
        if normalized != "health" and not normalized.startswith("static/"):
            headers["X-PMYS-Session"] = security.digest("aeks:" + user["csrf"])
    if module == "compliance" and request.client:
        try:
            headers["X-Forwarded-For"] = str(ip_address(request.client.host))
        except ValueError:
            pass
    for name in ("content-type", "accept", "x-requested-with", "referer", "range", "x-laps-grant"):
        if name in request.headers:
            headers[name] = request.headers[name]
    return headers


def module_response(upstream, module, prefix):
    output_headers = {
        name: value
        for name, value in upstream.headers.items()
        if name.lower()
        in (
            "content-type",
            "content-disposition",
            "cache-control",
            "etag",
            "last-modified",
            "content-range",
            "accept-ranges",
        )
    }
    if "location" in upstream.headers:
        location = upstream.headers["location"]
        if location.startswith(settings.module_url(module)):
            location = location[len(settings.module_url(module)) :]
        if location.startswith("/") and not location.startswith(prefix + "/"):
            location = prefix + location
        output_headers["location"] = location
    return Response(
        content=upstream.content, status_code=upstream.status_code, headers=output_headers
    )


async def proxy(module, path, request, template=False):
    user = security.admin(request)
    if module not in settings.MODULES:
        raise HTTPException(404, "Modül bulunamadı")
    normalized = normalize_path(path)
    if (
        module == "aeks"
        and request.method not in ("GET", "HEAD")
        and (
            normalized == "api/admin/settings/network"
            or normalized.startswith("api/admin/profile/")
        )
    ):
        security.settings_admin(request)
    if normalized.startswith("internal/") and normalized != "internal/summary":
        raise HTTPException(403, "Bu servis uç noktasına erişilemiyor")
    if module not in database.state("installed_modules", []):
        raise HTTPException(409, "Modül henüz kurulmamış")
    path = normalized + ("/" if path.endswith("/") and normalized else "")
    target = settings.module_url(module) + "/" + path
    if request.url.query:
        target += "?" + request.url.query
    prefix = f"/apps/{module}" if template else f"/api/modules/{module}"
    headers = request_headers(module, normalized, request, user, prefix)
    if (
        module == "ai"
        and path == "client/ai/chat/"
        and not template
        and request.method == "POST"
        and headers.get("accept", "").lower().strip() == "application/x-ndjson"
    ):
        from .chat_proxy import stream_chat

        return await stream_chat(request, target, headers, option("PMYS_AI_PROXY_TIMEOUT", 420))
    try:
        async with httpx.AsyncClient(
            verify=MODULE_TLS,
            timeout=option("PMYS_AI_PROXY_TIMEOUT", 420)
            if module == "ai"
            else option("PMYS_PROXY_TIMEOUT", 180),
            follow_redirects=False,
        ) as client:
            upstream = await client.request(
                request.method, target, headers=headers, content=await request.body()
            )
    except httpx.HTTPError:
        raise HTTPException(503, "Modül şu anda yanıt vermiyor")
    if template:
        missing = module_missing_page(module, path, request, upstream)
        if missing is not None:
            return missing
    return module_response(upstream, module, prefix)


async def module_proxy(module: str, path: str, request: Request):
    return await proxy(module, path, request)


async def application_proxy(module: str, path: str, request: Request):
    return await proxy(module, path, request, template=True)


for method in ("GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"):
    router.add_api_route("/api/modules/{module}/{path:path}", module_proxy, methods=[method])
    router.add_api_route("/apps/{module}/{path:path}", application_proxy, methods=[method])


@router.websocket("/apps/{module}/ws/{path:path}")
async def websocket_proxy(socket: WebSocket, module: str, path: str):
    scope = {**socket.scope, "type": "http", "method": "GET"}
    try:
        user = security.admin(Request(scope))
        if module not in database.state("installed_modules", []) or module not in settings.MODULES:
            raise HTTPException(404)
        origin = socket.headers.get("origin", "")
        if origin and origin.split("://", 1)[-1] != socket.headers.get("host"):
            raise HTTPException(403)
        if unquote(path) != path or any(part in (".", "..") for part in path.split("/")):
            raise HTTPException(400)
    except HTTPException:
        await socket.close(code=1008)
        return
    target = (
        settings.module_url(module).replace("http://", "ws://").replace("https://", "wss://")
        + "/ws/"
        + path
    )
    headers = {"X-PMYS-Internal": settings.INTERNAL_TOKEN, "X-PMYS-User": user["username"]}
    try:
        async with connect(
            target, additional_headers=headers, max_size=2 * 1024 * 1024
        ) as upstream:
            await socket.accept()

            async def send():
                while True:
                    message = await socket.receive()
                    if message["type"] == "websocket.disconnect":
                        return
                    await upstream.send(
                        message.get("text") if message.get("text") is not None else message["bytes"]
                    )

            async def receive():
                async for message in upstream:
                    if isinstance(message, str):
                        await socket.send_text(message)
                    else:
                        await socket.send_bytes(message)

            jobs = [asyncio.create_task(send()), asyncio.create_task(receive())]
            done, pending = await asyncio.wait(jobs, return_when=asyncio.FIRST_COMPLETED)
            for job in pending:
                job.cancel()
            await asyncio.gather(*jobs, return_exceptions=True)
    except (OSError, WebSocketDisconnect):
        await socket.close(code=1011)
