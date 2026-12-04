import asyncio

import anyio
import httpx
from fastapi import HTTPException
from fastapi.responses import Response, StreamingResponse


class ChatResponse(StreamingResponse):
    def __init__(self, content, client, upstream):
        super().__init__(
            content,
            media_type="application/x-ndjson",
            headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
        )
        self.client = client
        self.upstream = upstream

    async def __call__(self, scope, receive, send):
        try:
            await super().__call__(scope, receive, send)
        finally:
            with anyio.CancelScope(shield=True):
                await self.upstream.aclose()
                await self.client.aclose()


async def stream_chat(request, target, headers, timeout):
    payload = bytearray()
    async for chunk in request.stream():
        if len(payload) + len(chunk) > 64 * 1024:
            raise HTTPException(413, "Sohbet mesajı çok uzun.")
        payload.extend(chunk)
    deadline = asyncio.get_running_loop().time() + timeout
    client = httpx.AsyncClient(timeout=timeout, follow_redirects=False)
    retained = False
    try:
        query = client.build_request(
            "POST",
            target,
            headers={**headers, "Accept-Encoding": "identity"},
            content=bytes(payload),
        )
        async with asyncio.timeout_at(deadline):
            upstream = await client.send(query, stream=True)
        media = upstream.headers.get("content-type", "").split(";", 1)[0].lower()
        if upstream.status_code == 200 and media == "application/x-ndjson":

            async def parts():
                total = 0
                chunks = upstream.aiter_bytes()
                while True:
                    try:
                        async with asyncio.timeout_at(deadline):
                            part = await anext(chunks)
                    except StopAsyncIteration:
                        return
                    except (TimeoutError, httpx.HTTPError):
                        return
                    total += len(part)
                    if total > 4 * 1024 * 1024:
                        return
                    yield part

            result = ChatResponse(parts(), client, upstream)
            retained = True
            return result
        try:
            if media != "application/json":
                raise HTTPException(502, "Sohbet hizmeti geçerli bir yanıt göndermedi.")
            data = bytearray()
            async with asyncio.timeout_at(deadline):
                async for part in upstream.aiter_bytes():
                    data.extend(part)
                    if len(data) > 256 * 1024:
                        raise HTTPException(502, "Sohbet yanıtı çok uzun.")
            return Response(
                bytes(data),
                status_code=upstream.status_code,
                media_type=media,
                headers={"Cache-Control": "no-store"},
            )
        finally:
            await upstream.aclose()
    except (TimeoutError, httpx.HTTPError):
        raise HTTPException(503, "Sohbet hizmeti şu anda yanıt vermiyor.")
    finally:
        if not retained:
            with anyio.CancelScope(shield=True):
                await client.aclose()
