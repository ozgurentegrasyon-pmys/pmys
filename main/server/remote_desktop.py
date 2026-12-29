import asyncio
import hmac
import re
import ssl
import time
from contextlib import asynccontextmanager, nullcontext, suppress
from dataclasses import dataclass, field

import uvicorn
from fastapi import APIRouter, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
from starlette.websockets import WebSocketState

from . import database, security, settings
from .settings_store import option

router = APIRouter()
agents = {}
reconnecting = {}
ID = re.compile(r"[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}")
LIMIT = 900
APPROVAL_TIMEOUT = 42
RECONNECT_WINDOW = 14
CHECK_INTERVAL = 3
CLOSED = (OSError, RuntimeError, WebSocketDisconnect, asyncio.TimeoutError)
DENIALS = {"no_desktop", "reject", "timeout", "unavailable"}
APPROVALS = {"ready", "view_only"}
REPLIES = APPROVALS | DENIALS | {"pending"}


class SecureServer(uvicorn.Server):
    def capture_signals(self):
        return nullcontext()


@asynccontextmanager
async def secure_listener(application):
    root = settings.DATA / "support"
    if not (root / "panel.crt").exists():
        yield
        return
    config = uvicorn.Config(
        application,
        host="0.0.0.0",
        port=8443,
        lifespan="off",
        proxy_headers=False,
        ssl_certfile=str(root / "panel.crt"),
        ssl_keyfile=str(root / "panel.key"),
        ssl_version=ssl.PROTOCOL_TLS_SERVER,
        access_log=False,
        log_config=None,
    )
    server = SecureServer(config)
    task = asyncio.create_task(server.serve())
    try:
        yield
    finally:
        server.should_exit = True
        await task


@dataclass
class Agent:
    socket: WebSocket
    viewer: WebSocket | None = None
    state: str = "idle"
    deadline: float = 0
    code: int = 1000
    finished: asyncio.Event = field(default_factory=asyncio.Event)

    def release(self, device_id, code):
        if self.finished.is_set():
            return
        self.code = code
        self.finished.set()
        if agents.get(device_id) is self:
            del agents[device_id]
            event = reconnecting[device_id] = asyncio.Event()

            def expire():
                if reconnecting.get(device_id) is event:
                    del reconnecting[device_id]
                event.set()

            asyncio.get_running_loop().call_later(RECONNECT_WINDOW, expire)


def request_for(socket):
    return Request({**socket.scope, "type": "http", "method": "GET"})


def known(device_id):
    if not ID.fullmatch(device_id):
        return False
    with database.connection() as db:
        return db.execute("SELECT 1 FROM devices WHERE id=?", (device_id,)).fetchone() is not None


def authorized(socket):
    user = security.settings_admin(request_for(socket))
    scheme = "https" if socket.url.scheme == "wss" else "http"
    if socket.headers.get("origin") != scheme + "://" + socket.headers.get("host", ""):
        raise HTTPException(403)
    return user


async def close(socket, code=1000):
    if socket.application_state != WebSocketState.DISCONNECTED:
        with suppress(*CLOSED):
            async with asyncio.timeout(2):
                await socket.close(code=code)


@router.get("/api/vnc/console/{device_id}")
def console(device_id: str, request: Request):
    security.settings_admin(request)
    if not known(device_id) or option("PMYS_VNC_GATEWAY_URL", ""):
        raise HTTPException(404, "İstemci bulunamadı.")
    return FileResponse(
        settings.ROOT / "server/templates/desktop.html",
        headers={
            "Content-Security-Policy": "default-src 'self'; connect-src 'self' wss: ws:; frame-ancestors 'self'; object-src 'none'; base-uri 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:"
        },
    )


def check_session(agent, device_id, viewer):
    user = authorized(viewer)
    if security.agent(request_for(agent.socket))["id"] != device_id or option(
        "PMYS_VNC_GATEWAY_URL", ""
    ):
        raise HTTPException(403)
    return user


async def from_agent(agent, device_id):
    while not agent.finished.is_set():
        message = await agent.socket.receive()
        if message["type"] == "websocket.disconnect":
            code = message.get("code")
            if code == 4008:
                return 4008
            return 1000 if code == 1000 and agent.state == "sharing" else 1011
        if not agent.viewer or agent.finished.is_set():
            return 1008
        if time.monotonic() >= agent.deadline:
            return 4008
        status = message.get("text")
        if agent.state == "waiting" and status in REPLIES:
            if status in APPROVALS:
                check_session(agent, device_id, agent.viewer)
                agent.deadline = time.monotonic() + LIMIT
                agent.state = "approved"
            elif status in DENIALS:
                agent.state = status
            await asyncio.wait_for(agent.viewer.send_text(status), timeout=5)
            if status in DENIALS:
                return 4008 if status == "timeout" else 1000
        elif agent.state == "sharing" and message.get("bytes") and len(message["bytes"]) <= 262144:
            async with asyncio.timeout(8):
                await agent.viewer.send_bytes(message["bytes"])
        else:
            return 1008
    return agent.code


@router.websocket("/api/vnc/agent")
async def connect_agent(socket: WebSocket):
    try:
        if socket.url.scheme != "wss" or socket.headers.get("origin") is not None:
            raise HTTPException(403)
        device_id = security.agent(request_for(socket))["id"]
        if not ID.fullmatch(device_id):
            raise HTTPException(403)
        previous = agents.get(device_id)
        if previous:
            try:
                security.agent(request_for(previous.socket))
            except HTTPException:
                previous.release(device_id, 4003)
                await close(previous.socket, 4003)
            else:
                raise HTTPException(409)
        await socket.accept()
    except HTTPException:
        return await close(socket, 1008)
    except CLOSED:
        return
    if device_id in agents:
        return await close(socket, 1008)
    agent = agents[device_id] = Agent(socket)
    event = reconnecting.pop(device_id, None)
    if event:
        event.set()
    code = 1011
    try:
        code = await from_agent(agent, device_id)
    except HTTPException:
        code = 4003
    except CLOSED:
        pass
    finally:
        agent.release(device_id, code)
        await close(socket, agent.code)


async def from_viewer(agent, device_id):
    while not agent.finished.is_set():
        message = await agent.viewer.receive()
        if message["type"] == "websocket.disconnect" or agent.finished.is_set():
            return 1000
        if time.monotonic() >= agent.deadline:
            return 4008
        if agent.state == "approved" and message.get("text") == "start":
            user = check_session(agent, device_id, agent.viewer)
            agent.state = "sharing"
            await asyncio.wait_for(agent.socket.send_text("start"), timeout=5)
            database.audit(user["username"], "vnc_started", device_id)
        elif agent.state == "sharing" and message.get("bytes") and len(message["bytes"]) <= 65536:
            async with asyncio.timeout(5):
                await agent.socket.send_bytes(message["bytes"])
        else:
            return 1008
    return agent.code


async def monitor(agent, device_id):
    while not agent.finished.is_set():
        remaining = agent.deadline - time.monotonic()
        if remaining <= 0:
            return 4008
        try:
            await asyncio.wait_for(agent.finished.wait(), min(CHECK_INTERVAL, remaining))
        except asyncio.TimeoutError:
            check_session(agent, device_id, agent.viewer)
    return agent.code


async def wait_for_agent(socket, event):
    incoming = asyncio.create_task(socket.receive())
    ready = asyncio.create_task(event.wait())
    try:
        await asyncio.wait((incoming, ready), return_when=asyncio.FIRST_COMPLETED)
        return not incoming.done()
    finally:
        incoming.cancel()
        ready.cancel()
        await asyncio.gather(incoming, ready, return_exceptions=True)


async def share(agent, user, device_id):
    tasks = []
    code = 1011
    try:
        agent.deadline = time.monotonic() + APPROVAL_TIMEOUT
        database.audit(user["username"], "vnc_requested", device_id)
        await asyncio.wait_for(agent.socket.send_json({"operator": user["username"]}), timeout=5)
        tasks = [
            asyncio.create_task(from_viewer(agent, device_id)),
            asyncio.create_task(monitor(agent, device_id)),
        ]
        done, _ = await asyncio.wait(tasks, return_when=asyncio.FIRST_COMPLETED)
        code = next(iter(done)).result()
    except HTTPException:
        code = 4003
    except CLOSED:
        pass
    finally:
        agent.release(device_id, code)
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
        await asyncio.gather(close(agent.viewer, agent.code), close(agent.socket, agent.code))
        action = "vnc_" + agent.state if agent.state in DENIALS else "vnc_closed"
        database.audit(user["username"], action, device_id)


@router.websocket("/api/vnc/view/{device_id}")
async def connect_viewer(socket: WebSocket, device_id: str):
    try:
        user = authorized(socket)
        if not known(device_id) or option("PMYS_VNC_GATEWAY_URL", ""):
            raise HTTPException(404)
        await socket.accept()
        csrf = await asyncio.wait_for(socket.receive_text(), timeout=6)
        if not csrf or not hmac.compare_digest(csrf.encode(), user["csrf"].encode()):
            raise HTTPException(403)
    except (HTTPException, KeyError, *CLOSED):
        return await close(socket, 1008)
    try:
        current = agents.get(device_id)
        if current and current.state in DENIALS:
            if not await wait_for_agent(socket, current.finished):
                return await close(socket, 1008)
        event = reconnecting.get(device_id)
        if event and not await wait_for_agent(socket, event):
            return await close(socket, 1008)
        agent = agents.get(device_id)
        if not agent or agent.viewer:
            await socket.send_text("busy" if agent else "offline")
            return await close(socket)
        candidate = check_session(agent, device_id, socket)
        if candidate["id"] != user["id"] or candidate["csrf"] != user["csrf"]:
            raise HTTPException(403)
    except HTTPException:
        return await close(socket, 4003)
    except CLOSED:
        return await close(socket, 1011)
    agent.viewer = socket
    agent.state = "waiting"
    await share(agent, user, device_id)
