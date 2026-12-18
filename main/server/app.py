import asyncio
import hmac
import json
import logging
import secrets
import time
import uuid
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from html import escape
from ipaddress import ip_address
from string import Template
from urllib.parse import unquote

import httpx
from cryptography.fernet import InvalidToken
from fastapi import FastAPI, HTTPException, Query, Request, WebSocket, WebSocketDisconnect
from fastapi.exception_handlers import request_validation_exception_handler
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, RedirectResponse, Response
from pydantic import BaseModel, Field, ConfigDict, StrictInt
from websockets.asyncio.client import connect

from . import database, deployment, history, model_catalog, security, settings, system_settings, tasks
from .settings_store import option


class Credentials(BaseModel):
    username: str = Field(min_length=3, max_length=64, pattern=r"^[a-zA-Z0-9_.-]+$")
    password: str = Field(min_length=10, max_length=256)
    setup_token: str = ""


class SettingsChange(BaseModel):
    model_config = ConfigDict(extra="forbid")
    revision: StrictInt = Field(ge=0)
    changes: dict[str, object] = Field(max_length=200)


class CatalogChange(BaseModel):
    model_config = ConfigDict(extra="forbid")
    revision: StrictInt = Field(ge=0)
    upsert: dict[str, object] | None = None
    remove: str | None = Field(default=None, max_length=80)
    assignments: dict[str, str] = Field(default_factory=dict, max_length=3)


class DeviceModules(BaseModel):
    modules: list[str]
    expected_modules: list[str] | None = None


class Heartbeat(BaseModel):
    inventory: dict = Field(default_factory=dict)
    telemetry: dict = Field(default_factory=dict)


class InstallRequest(BaseModel):
    modules: list[str]
    pull: bool = Field(default_factory=lambda: option("PMYS_PULL_IMAGES", settings.PULL_IMAGES))


class TaskRequest(BaseModel):
    device_id: str
    module: str
    action: str
    payload: dict = Field(default_factory=dict)


class Enrollment(BaseModel):
    enrollment_key: str
    machine_id: str = Field(min_length=8, max_length=128)
    inventory: dict
    request_id: str = Field(default="", max_length=128)


WEB_MEDIA_TYPES = {
    ".svg": "image/svg+xml",
    ".ico": "image/vnd.microsoft.icon",
    ".webp": "image/webp",
    ".woff2": "font/woff2",
}

login_attempts = defaultdict(deque)


def delivery_payload(task):
    delivery = {
        "device_id": task["device_id"],
        "task_id": task["id"],
        "action": task["action"],
        "result": json.loads(security.unseal(task["result"]) or "{}"),
        "success": task["status"] == "succeeded",
        "status": task["status"],
        "error": task["error"] or "",
    }
    if task["module"] == "aeks" and task["action"] == "posture_query":
        payload = json.loads(security.unseal(task["payload"]) or "{}")
        if isinstance(payload, dict):
            delivery["query"] = {key: payload.get(key) for key in ("query_type", "query_param")}
    return delivery


async def deliver_pending():
    async with httpx.AsyncClient(timeout=30) as client:
        while True:
            try:
                with database.connection() as db:
                    pending = [
                        dict(row)
                        for row in db.execute(
                            "SELECT * FROM tasks WHERE delivered=0 AND next_delivery<=? AND status IN ('succeeded','failed','cancelled') ORDER BY finished LIMIT 25",
                            (time.time(),),
                        )
                    ]
                for task in pending:
                    delivered = False
                    try:
                        response = await client.post(
                            settings.module_url(task["module"]) + "/internal/agent/result",
                            headers={"X-PMYS-Internal": settings.INTERNAL_TOKEN},
                            json=delivery_payload(task),
                        )
                        if response.is_success:
                            delivered = True
                            with database.connection(True) as db:
                                db.execute(
                                    "UPDATE tasks SET delivered=1,result=? WHERE id=?",
                                    (security.seal("{}"), task["id"]),
                                )
                    except httpx.HTTPError:
                        pass
                    except (InvalidToken, ValueError, TypeError, KeyError, RecursionError) as error:
                        logging.getLogger(__name__).warning(
                            "Görev sonucu aktarılamadı (%s, %s)", task["id"], type(error).__name__
                        )
                    if not delivered:
                        delay = min(300, 5 * 2 ** min(task["delivery_attempts"], 6))
                        with database.connection(True) as db:
                            db.execute(
                                "UPDATE tasks SET next_delivery=?,delivery_attempts=delivery_attempts+1 WHERE id=?",
                                (time.time() + delay, task["id"]),
                            )
            except (httpx.HTTPError, OSError):
                pass
            await asyncio.sleep(5)


@asynccontextmanager
async def lifespan(app):
    database.initialize()
    tasks.cancel_unsupported()
    await asyncio.to_thread(system_settings.recover_on_start)
    await asyncio.to_thread(model_catalog.recover_on_start)
    worker = asyncio.create_task(deliver_pending())
    yield
    worker.cancel()
    try:
        await worker
    except asyncio.CancelledError:
        pass


app = FastAPI(title="PMYS", lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)


@app.exception_handler(RequestValidationError)
async def invalid_input(request, exc):
    if request.url.path in ("/api/setup", "/api/auth/login"):
        return JSONResponse(
            status_code=422,
            content={"detail": "Kullanıcı adı 3–64 karakter, parola 10–256 karakter olmalıdır. Kullanıcı adında Latin harfleri, rakam, nokta, tire ve alt çizgi kullanabilirsiniz."},
        )
    if request.url.path == "/api/model-repository":
        return JSONResponse(status_code=422, content={"detail": "Model kaydının biçimi geçersiz. Alanları kontrol edin."})
    if request.url.path.startswith("/api/system/settings"):
        return JSONResponse(status_code=422, content={"detail": "Ayar isteğinin biçimi geçersiz. Sayfayı yenileyip yeniden deneyin."})
    return await request_validation_exception_handler(request, exc)


@app.middleware("http")
async def response_headers(request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "same-origin"
    response.headers["X-Frame-Options"] = "SAMEORIGIN"
    if request.url.path.startswith(("/api/", "/internal/", "/apps/")):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.get("/health")
def health():
    return {"status": "ok", "version": settings.VERSION}


@app.get("/api/bootstrap")
def bootstrap():
    with database.connection() as db:
        configured = db.execute("SELECT 1 FROM users LIMIT 1").fetchone() is not None
    return {"configured": configured, "version": settings.VERSION, "site_name": option("PMYS_SITE_NAME", "PMYS")}


@app.post("/api/setup")
def setup(body: Credentials):
    if not settings.SETUP_TOKEN or not hmac.compare_digest(body.setup_token.encode(), settings.SETUP_TOKEN.encode()):
        raise HTTPException(403, "Kurulum anahtarı doğrulanamadı")
    with database.connection(True) as db:
        if db.execute("SELECT 1 FROM users LIMIT 1").fetchone():
            raise HTTPException(409, "İlk kurulum tamamlanmış")
        db.execute(
            "INSERT INTO users(username,password,created,can_manage_settings) VALUES (?,?,?,1)",
            (body.username, security.hash_password(body.password), time.time()),
        )
    return {"ok": True}


@app.post("/api/auth/login")
def login(body: Credentials, request: Request):
    address = request.client.host if request.client else "local"
    attempts = login_attempts[address]
    now = time.monotonic()
    session_seconds = 3600 * option("PMYS_SESSION_HOURS", 12)
    while attempts and attempts[0] < now - 60 * option("PMYS_LOGIN_WINDOW", 5):
        attempts.popleft()
    if len(attempts) >= option("PMYS_LOGIN_ATTEMPTS", 12):
        raise HTTPException(429, "Çok sayıda giriş denemesi. Birkaç dakika bekleyin.")
    attempts.append(now)
    with database.connection(True) as db:
        user = db.execute("SELECT * FROM users WHERE username=?", (body.username,)).fetchone()
        if not user or not security.verify_password(body.password, user["password"]):
            raise HTTPException(401, "Kullanıcı adı veya parola hatalı")
        token, csrf = secrets.token_urlsafe(48), secrets.token_urlsafe(32)
        database.clear_expired_credentials(db, time.time())
        db.execute(
            "INSERT INTO sessions(token_hash,user_id,csrf,expires) VALUES (?,?,?,?)",
            (security.digest(token), user["id"], csrf, time.time() + session_seconds),
        )
    attempts.clear()
    result = JSONResponse({"username": user["username"], "csrf": csrf, "can_manage_settings": bool(user["can_manage_settings"])})
    result.set_cookie(
        "pmys_session",
        token,
        max_age=session_seconds,
        httponly=True,
        secure=request.url.scheme == "https",
        samesite="strict",
        path="/",
    )
    result.set_cookie(
        "pmys_csrf",
        csrf,
        max_age=session_seconds,
        secure=request.url.scheme == "https",
        samesite="strict",
        path="/",
    )
    database.audit(user["username"], "login")
    return result


@app.get("/api/auth/me")
def me(request: Request):
    return security.admin(request)


@app.post("/api/auth/logout")
def logout(request: Request):
    user = security.admin(request)
    with database.connection(True) as db:
        removed = db.execute(
            "DELETE FROM sessions WHERE token_hash=?",
            (security.digest(request.cookies.get("pmys_session", "")),),
        )
        if removed.rowcount:
            db.execute("INSERT INTO audit(actor,action,created) VALUES (?,?,?)", (user["username"], "logout", time.time()))
    response = JSONResponse({"ok": True})
    response.delete_cookie("pmys_session")
    response.delete_cookie("pmys_csrf")
    return response


@app.get("/api/system/settings")
def get_system_settings(request: Request):
    security.settings_admin(request)
    return system_settings.document()


@app.patch("/api/system/settings")
def set_system_settings(body: SettingsChange, request: Request):
    user = security.settings_admin(request)
    return system_settings.update(body.revision, body.changes, user["username"])


@app.get("/api/system/settings/radius")
def get_radius_settings(request: Request):
    from . import radius_settings
    security.settings_admin(request)
    if "aeks" not in database.state("installed_modules", []):
        raise HTTPException(409, "AEKS modülü kurulu değil.")
    return radius_settings.get_document()


@app.patch("/api/system/settings/radius")
def set_radius_settings(body: SettingsChange, request: Request):
    from . import radius_settings
    user = security.settings_admin(request)
    if "aeks" not in database.state("installed_modules", []):
        raise HTTPException(409, "AEKS modülü kurulu değil.")
    return radius_settings.update_document(body.revision, body.changes, user["username"])


@app.get("/api/modules")
async def modules(request: Request):
    security.admin(request)
    installed = database.state("installed_modules", [])
    bindings = model_catalog.current()["assignments"]
    async with httpx.AsyncClient(timeout=option("PMYS_HEALTH_TIMEOUT", 3)) as client:

        async def inspect(module, definition):
            status = "not_installed"
            if module in installed:
                try:
                    response = await client.get(
                        settings.module_url(module)
                        + deployment.descriptor(module).get("health_path", "/health/"),
                        headers={"X-PMYS-Internal": settings.INTERNAL_TOKEN},
                    )
                    status = "ready" if deployment.healthy(response, module) else "error"
                except httpx.HTTPError:
                    status = "unavailable"
            model_ids = list(dict.fromkeys(model_id for slot, model_id in bindings.items() if model_catalog.SLOTS[slot] == module))
            return {**definition, "installed": module in installed, "status": status, "model_ids": model_ids}

        return await asyncio.gather(
            *(inspect(key, value) for key, value in settings.MODULES.items())
        )


@app.get("/api/preflight")
async def preflight(request: Request):
    security.settings_admin(request)
    return await asyncio.to_thread(deployment.preflight)


@app.post("/api/installations")
def start_installation(body: InstallRequest, request: Request):
    user = security.settings_admin(request)
    result = deployment.begin(body.modules, body.pull)
    database.audit(user["username"], "install", ",".join(body.modules))
    return result


@app.get("/api/installations")
def installation_list(request: Request):
    security.settings_admin(request)
    with database.connection() as db:
        return [
            dict(row)
            for row in db.execute("SELECT * FROM installations ORDER BY created DESC LIMIT 15")
        ]


@app.get("/api/installations/{job_id}")
def installation_detail(job_id: str, request: Request):
    security.settings_admin(request)
    with database.connection() as db:
        row = db.execute("SELECT * FROM installations WHERE id=?", (job_id,)).fetchone()
    if not row:
        raise HTTPException(404, "Kurulum bulunamadı")
    return dict(row)


@app.get("/api/vnc/gateway")
def vnc_gateway(request: Request):
    security.admin(request)
    return {"url": option("PMYS_VNC_GATEWAY_URL", "")}


@app.get("/api/devices")
def devices(request: Request):
    security.admin(request)
    with database.connection() as db:
        rows = db.execute(
            "SELECT id,name,inventory,modules,last_seen,created FROM devices ORDER BY name"
        ).fetchall()
    online_since = time.time() - option("PMYS_ONLINE_SECONDS", 100)
    return [
        {
            **dict(row),
            "inventory": json.loads(row["inventory"]),
            "modules": json.loads(row["modules"]),
            "online": row["last_seen"] > online_since,
        }
        for row in rows
    ]


@app.patch("/api/devices/{device_id}")
def change_device(device_id: str, body: DeviceModules, request: Request):
    user = security.admin(request)
    selected = set(body.modules)
    with database.connection(True) as db:
        row = db.execute("SELECT modules FROM devices WHERE id=?", (device_id,)).fetchone()
        if not row:
            raise HTTPException(404, "İstemci bulunamadı")
        assigned = set(json.loads(row["modules"]))
        if body.expected_modules is not None and set(body.expected_modules) != assigned:
            raise HTTPException(409, "İstemcinin modülleri değişti. Listeyi yenileyip tekrar deneyin.")
        if not selected.issubset(database.state("installed_modules", [])):
            raise HTTPException(400, "İstemciye yalnızca kurulu modüller atanabilir")
        db.execute(
            "UPDATE devices SET modules=? WHERE id=?",
            (json.dumps(sorted(selected)), device_id),
        )
        tasks.withdraw_modules(db, device_id, assigned - selected)
    database.audit(user["username"], "device_modules", device_id)
    return {"ok": True}


@app.post("/api/enrollment-keys")
def enrollment_key(request: Request):
    user = security.admin(request)
    token = secrets.token_urlsafe(36)
    expires = time.time() + option("PMYS_ENROLLMENT_HOURS", 24) * 3600
    with database.connection(True) as db:
        db.execute(
            "INSERT INTO enrollment_keys(token_hash,created,expires,uses_left) VALUES (?,?,?,?)",
            (security.digest(token), time.time(), expires, 1),
        )
    database.audit(user["username"], "enrollment_key")
    return {"key": token, "expires": expires, "server_url": option("PMYS_PUBLIC_URL", settings.PUBLIC_URL)}


@app.post("/api/agent/enroll")
def enroll(body: Enrollment):
    inventory = tasks.serialize_inventory(body.inventory)
    token = secrets.token_urlsafe(48)
    device_id = str(uuid.uuid4())
    now = time.time()
    with database.connection(True) as db:
        key_hash = security.digest(body.enrollment_key)
        if body.request_id:
            receipt = db.execute(
                "SELECT response FROM enrollment_receipts WHERE token_hash=? AND request_id=? AND machine_id=? AND expires>?",
                (key_hash, body.request_id, body.machine_id, now),
            ).fetchone()
            if receipt:
                response = json.loads(security.unseal(receipt["response"]))
                current = tasks.current_device(db, response["device_id"], security.digest(response["token"]))
                response["modules"] = json.loads(current["modules"])
                return response
        key = db.execute(
            "SELECT * FROM enrollment_keys WHERE token_hash=? AND expires>? AND uses_left>0",
            (key_hash, now),
        ).fetchone()
        if not key:
            raise HTTPException(401, "Kayıt anahtarı geçersiz veya kullanılmış")
        existing = db.execute(
            "SELECT id,modules,name FROM devices WHERE machine_id=?", (body.machine_id,)
        ).fetchone()
        if existing:
            device_id = existing["id"]
            assigned = json.loads(existing["modules"])
            db.execute("DELETE FROM enrollment_receipts WHERE machine_id=?", (body.machine_id,))
            db.execute(
                "UPDATE devices SET token_hash=?,inventory=?,name=?,last_seen=? WHERE id=?",
                (security.digest(token), inventory, (body.inventory.get("hostname") or existing["name"])[:128], now, device_id),
            )
            db.execute(
                "UPDATE tasks SET recovery_pending=1 WHERE device_id=? AND status='running'",
                (device_id,),
            )
        else:
            assigned = database.state("installed_modules", [])
            db.execute(
                "INSERT INTO devices(id,machine_id,token_hash,name,inventory,modules,last_seen,created) VALUES (?,?,?,?,?,?,?,?)",
                (
                    device_id,
                    body.machine_id,
                    security.digest(token),
                    (body.inventory.get("hostname") or "Pardus")[:128],
                    inventory,
                    json.dumps(assigned),
                    now,
                    now,
                ),
            )
        db.execute(
            "UPDATE enrollment_keys SET uses_left=uses_left-1 WHERE token_hash=?",
            (key["token_hash"],),
        )
        response = {"device_id": device_id, "token": token, "modules": assigned}
        if body.request_id:
            db.execute(
                "INSERT INTO enrollment_receipts(token_hash,request_id,machine_id,response,expires) VALUES (?,?,?,?,?)",
                (
                    key_hash,
                    body.request_id,
                    body.machine_id,
                    security.seal(json.dumps(response)),
                    now + 3600,
                ),
            )
    return response


@app.post("/api/agent/heartbeat")
async def heartbeat(body: Heartbeat, request: Request):
    device = security.agent(request)
    if len(await request.body()) > 8 * 1024 * 1024:
        raise HTTPException(413, "Ajan verisi çok büyük")
    inventory = body.inventory
    telemetry = body.telemetry
    serialized = tasks.serialize_inventory(inventory, telemetry)
    with database.connection(True) as db:
        current = tasks.current_device(db, device["id"], device["token_hash"])
        enabled = json.loads(current["modules"])
        db.execute(
            "UPDATE devices SET inventory=?,name=?,last_seen=? WHERE id=?",
            (
                serialized,
                (inventory.get("hostname") or current["name"])[:128],
                time.time(),
                device["id"],
            ),
        )
        cancelled = [
            row[0]
            for row in db.execute(
                "SELECT id FROM tasks WHERE device_id=? AND cancelled=1 AND status='running'",
                (device["id"],),
            )
        ]
    acknowledged = []
    shared_directory = "ai" in enabled and "policy" in database.state("installed_modules", [])
    async with httpx.AsyncClient(timeout=option("PMYS_HEARTBEAT_TIMEOUT", 25)) as client:

        async def deliver(module):
            payload = {
                "device_id": device["id"],
                "inventory": inventory,
                "telemetry": telemetry.get(module, {}),
            }
            if module == "ai":
                payload["shared_directory"] = shared_directory
            try:
                response = await client.post(
                    settings.module_url(module) + "/internal/agent/heartbeat",
                    headers={"X-PMYS-Internal": settings.INTERNAL_TOKEN},
                    json=payload,
                )
                if response.is_success:
                    acknowledged.append(module)
            except httpx.HTTPError:
                pass

        await asyncio.gather(*(deliver(module) for module in enabled))
    return {
        "ok": True,
        "modules": enabled,
        "acknowledged": acknowledged,
        "cancelled_tasks": cancelled,
        "heartbeat_interval": 30,
    }


@app.post("/api/agent/tasks/claim")
async def task_claim(request: Request):
    device = security.agent(request)
    try:
        body = await request.json()
        if not isinstance(body, dict) or not isinstance(body.get("request_id"), str):
            raise ValueError
        request_id = str(uuid.UUID(body["request_id"]))
    except (ValueError, RecursionError):
        raise HTTPException(400, "Geçerli istek kimliği gerekli")
    ready = body.get("ready_modules")
    if ready is not None and (
        not isinstance(ready, list)
        or any(not isinstance(value, str) or value not in settings.MODULES for value in ready)
    ):
        raise HTTPException(400, "Geçerli modül listesi gerekli")
    return {"task": tasks.claim(device, request_id, ready)}


@app.get("/api/agent/tasks/{task_id}")
def task_status(task_id: str, request: Request):
    device = security.agent(request)
    with database.connection() as db:
        row = db.execute(
            "SELECT id,status,cancelled FROM tasks WHERE id=? AND device_id=?",
            (task_id, device["id"]),
        ).fetchone()
    if not row:
        raise HTTPException(404, "Görev bulunamadı")
    return dict(row)


@app.post("/api/agent/tasks/{task_id}/result")
async def task_result(task_id: str, request: Request):
    device = security.agent(request)
    try:
        body = await request.json()
    except (ValueError, RecursionError):
        raise HTTPException(400, "Görev sonucu geçerli JSON olmalıdır")
    result = tasks.finish(device["id"], task_id, body, device["token_hash"])
    return {"id": task_id, "status": result["status"]}


@app.get("/api/agent/models/{model_id}")
def agent_model(model_id: str, request: Request):
    device = security.agent(request)
    return model_catalog.agent_entry(model_id, json.loads(device["modules"]))


@app.get("/api/models")
def models(request: Request):
    security.admin(request)
    return model_catalog.current()["models"]


@app.get("/api/model-repository")
def repository(request: Request):
    user = security.admin(request)
    return model_catalog.document(user["can_manage_settings"])


@app.patch("/api/model-repository")
def change_catalog(body: CatalogChange, request: Request):
    user = security.settings_admin(request)
    change = body.model_dump(exclude={"revision"}, exclude_none=True)
    job = model_catalog.update(body.revision, change, user["username"])
    return JSONResponse(model_catalog.document(True), status_code=202 if job else 200)


@app.get("/api/tasks")
def task_list(
    request: Request,
    page: int = Query(1, ge=1, le=1000000000),
    snapshot: int | None = Query(None, ge=0, le=9223372036854775807),
    paged: bool = False,
    overview: bool = False,
    days: int = Query(0, ge=0, le=3650),
    limit: int = Query(200, ge=1, le=200),
    q: str = Query("", max_length=120),
    status: str = Query("", max_length=16),
    module: str = Query("", max_length=40),
):
    security.admin(request)
    query = (
        "SELECT tasks.id,device_id,devices.name,module,action,status,cancelled,tasks.created,started,finished,error "
        "FROM tasks JOIN devices ON devices.id=device_id"
    )
    with database.connection() as db:
        if overview:
            return history.overview(db, query, days)
        return history.history_page(
            db, "tasks", query, page, snapshot, paged, limit, days, q, status=status, module=module
        )


@app.post("/internal/tasks")
def internal_task(body: TaskRequest, request: Request):
    security.internal(request)
    return tasks.create(body.model_dump(), request.headers.get("idempotency-key"))


@app.post("/api/tasks")
def admin_task(body: TaskRequest, request: Request):
    user = security.admin(request)
    result = tasks.create(body.model_dump(), request.headers.get("idempotency-key"))
    database.audit(user["username"], f"task:{body.module}:{body.action}", body.device_id)
    return result


def cancel(task_id, actor=None):
    with database.connection(True) as db:
        row = db.execute("SELECT status,cancelled FROM tasks WHERE id=?", (task_id,)).fetchone()
        if not row:
            raise HTTPException(404, "Görev bulunamadı")
        if row["status"] in ("succeeded", "failed", "cancelled"):
            return {
                "id": task_id,
                "status": row["status"],
                "cancelled": row["status"] == "cancelled",
            }
        status = "cancelled" if row["status"] == "queued" else "running"
        db.execute(
            "UPDATE tasks SET cancelled=1,status=?,finished=CASE WHEN ?='cancelled' THEN ? ELSE finished END WHERE id=?",
            (status, status, time.time(), task_id),
        )
        if actor and not row["cancelled"]:
            action = "task_cancel" if status == "cancelled" else "task_cancel_requested"
            db.execute("INSERT INTO audit(actor,action,target,created) VALUES (?,?,?,?)", (actor, action, task_id, time.time()))
        return {"id": task_id, "status": status, "cancelled": True}


@app.post("/internal/tasks/{task_id}/cancel")
def internal_cancel(task_id: str, request: Request):
    security.internal(request)
    return cancel(task_id)


@app.post("/api/tasks/{task_id}/cancel")
def admin_cancel(task_id: str, request: Request):
    user = security.admin(request)
    return cancel(task_id, user["username"])


@app.get("/api/audit")
def audit_list(
    request: Request,
    page: int = Query(1, ge=1, le=1000000000),
    snapshot: int | None = Query(None, ge=0, le=9223372036854775807),
    paged: bool = False,
    days: int = Query(0, ge=0, le=3650),
    limit: int = Query(200, ge=1, le=200),
    q: str = Query("", max_length=120),
    category: str = Query("", max_length=16),
):
    security.admin(request)
    with database.connection() as db:
        return history.history_page(
            db, "audit", "SELECT * FROM audit", page, snapshot, paged, limit, days, q, category=category
        )


@app.get("/api/downloads/agent")
def download_agent(request: Request):
    security.admin(request)
    path = settings.ROOT / "dist" / "pmys-agent_0.1.3-3_amd64.deb"
    if not path.is_file():
        raise HTTPException(503, "Ajan paketi sunucuda bulunamadı.")
    return FileResponse(
        path,
        filename=path.name,
        media_type="application/vnd.debian.binary-package",
        headers={"Cache-Control": "private, no-store"},
    )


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
    if mime != "text/html" or len(upstream.content) > 512 or upstream.content.split() != DJANGO_NOT_FOUND:
        return None
    if not path and module in {"ai", "policy"}:
        return RedirectResponse(f"/modules/{module}/", status_code=302)
    page = Template((settings.ROOT / "server/templates/module_not_found.html").read_text(encoding="utf-8"))
    html = page.substitute(module=module, module_title=escape(settings.MODULES[module]["title"]))
    return HTMLResponse(html, status_code=404)


async def proxy(module, path, request, template=False):
    user = security.admin(request)
    if module not in settings.MODULES:
        raise HTTPException(404, "Modül bulunamadı")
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
    if module == "aeks" and request.method not in ("GET", "HEAD") and (
        normalized == "api/admin/settings/network" or normalized.startswith("api/admin/profile/")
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
    if (
        module == "ai" and path == "client/ai/chat/" and not template
        and request.method == "POST" and headers.get("accept", "").lower().strip() == "application/x-ndjson"
    ):
        from .chat_proxy import stream_chat
        return await stream_chat(request, target, headers, option("PMYS_AI_PROXY_TIMEOUT", 420))
    try:
        async with httpx.AsyncClient(
            timeout=option("PMYS_AI_PROXY_TIMEOUT", 420) if module == "ai" else option("PMYS_PROXY_TIMEOUT", 180), follow_redirects=False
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


@app.api_route(
    "/api/modules/{module}/{path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"]
)
async def module_proxy(module: str, path: str, request: Request):
    return await proxy(module, path, request)


@app.api_route(
    "/apps/{module}/{path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"]
)
async def application_proxy(module: str, path: str, request: Request):
    return await proxy(module, path, request, template=True)


@app.websocket("/apps/{module}/ws/{path:path}")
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


@app.get("/{path:path}")
def frontend(path: str):
    if path.startswith(("api/", "internal/", "apps/")):
        raise HTTPException(404)
    root = settings.WEB_ROOT.resolve()
    candidate = (root / path).resolve()
    if not candidate.is_relative_to(root):
        raise HTTPException(404)
    if candidate.is_dir():
        candidate = candidate / "index.html"
    if candidate.is_file():
        return FileResponse(
            candidate,
            media_type=WEB_MEDIA_TYPES.get(candidate.suffix.lower()),
            headers={"Cache-Control": "no-cache"},
        )
    error_page = root / "404.html"
    if path.startswith("_next/") or not error_page.is_file():
        raise HTTPException(404, "Dosya bulunamadı")
    return FileResponse(error_page, status_code=404, headers={"Cache-Control": "no-cache"})
