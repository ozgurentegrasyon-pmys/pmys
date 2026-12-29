import json
import time
import uuid

from cryptography.fernet import InvalidToken
from fastapi import HTTPException

from . import database, security


ACTIONS = {
    "ai": {"package_dependency_check", "security_audit", "apply_policy"},
    "policy": {"apply_policies", "set_local_admin_password"},
    "aeks": {"collect-identity", "initialize-tpm", "posture_query"},
    "compliance": {"start-scan", "update-settings"},
}


def cancel_unsupported():
    with database.connection(True) as db:
        pending = db.execute(
            "SELECT id,module,action FROM tasks WHERE status IN ('queued','running')"
        ).fetchall()
        db.executemany(
            "UPDATE tasks SET status='cancelled',cancelled=1,finished=?,delivered=1 WHERE id=?",
            (
                (time.time(), row["id"])
                for row in pending
                if row["action"] not in ACTIONS.get(row["module"], ())
            ),
        )


def current_device(db, device_id, token_hash):
    device = db.execute(
        "SELECT modules,name FROM devices WHERE id=? AND token_hash=?", (device_id, token_hash)
    ).fetchone()
    if not device:
        raise HTTPException(401, "Ajan kaydı değişti")
    return device


def serialize_inventory(inventory, telemetry=None):
    hostname = inventory.get("hostname")
    if hostname is not None and not isinstance(hostname, str):
        raise HTTPException(400, "İstemci adı metin olmalıdır")
    try:
        value = json.dumps(inventory, ensure_ascii=False, allow_nan=False)
        value.encode()
        if telemetry:
            json.dumps(telemetry, ensure_ascii=False, allow_nan=False).encode()
        return value
    except (TypeError, ValueError, RecursionError):
        raise HTTPException(400, "Ajan verisi geçersiz")


def withdraw_modules(db, device_id, removed):
    if not removed:
        return
    db.executemany(
        "UPDATE tasks SET cancelled=1, "
        "status=CASE WHEN status='queued' THEN 'cancelled' ELSE status END, "
        "finished=CASE WHEN status='queued' THEN ? ELSE finished END, "
        "error=CASE WHEN status='queued' THEN 'Modül istemcide devre dışı bırakıldı.' ELSE error END "
        "WHERE device_id=? AND module=? AND status IN ('queued','running')",
        ((time.time(), device_id, module) for module in removed),
    )


def canonical_payload(data):
    if not isinstance(data, dict):
        raise ValueError("Görev içeriği nesne olmalıdır")
    encoded = json.dumps(
        data, sort_keys=True, separators=(",", ":"), ensure_ascii=False, allow_nan=False
    )
    encoded.encode()
    return encoded


def create(body, key=None, *, actor=None):
    device_id, module, action = body["device_id"], body["module"], body["action"]
    if action not in ACTIONS.get(module, ()):
        raise HTTPException(400, "Geçersiz görev")
    if key is not None and not key.strip():
        raise HTTPException(400, "Görev anahtarı boş olamaz")
    try:
        payload = canonical_payload(body.get("payload", {}))
    except (TypeError, ValueError, RecursionError):
        raise HTTPException(400, "Görev içeriği geçersiz")
    if len(payload.encode()) > 1024 * 1024:
        raise HTTPException(413, "Görev çok büyük")
    with database.connection(True) as db:
        device = db.execute("SELECT modules FROM devices WHERE id=?", (device_id,)).fetchone()
        if not device:
            raise HTTPException(404, "İstemci bulunamadı")
        if module not in json.loads(device["modules"]):
            raise HTTPException(409, "Modül bu istemci için etkin değil")
        if key:
            old = db.execute(
                "SELECT * FROM tasks WHERE device_id=? AND module=? AND idempotency_key=?",
                (device_id, module, key),
            ).fetchone()
            if old:
                try:
                    previous = canonical_payload(json.loads(security.unseal(old["payload"])))
                except (InvalidToken, TypeError, ValueError, RecursionError):
                    raise HTTPException(409, "Önceki görevin içeriği doğrulanamadı")
                if old["action"] != action or previous != payload:
                    raise HTTPException(409, "Aynı görev anahtarı farklı işlem için kullanıldı")
                return {"id": old["id"], "status": old["status"]}
        task_id = str(uuid.uuid4())
        db.execute(
            "INSERT INTO tasks(id,device_id,module,action,payload,status,idempotency_key,created) VALUES (?,?,?,?,?,'queued',?,?)",
            (task_id, device_id, module, action, security.seal(payload), key, time.time()),
        )
        if actor is not None:
            db.execute(
                "INSERT INTO audit(actor,action,target,created) VALUES (?,?,?,?)",
                (actor, f"task:{module}:{action}", device_id, time.time()),
            )
    return {"id": task_id, "status": "queued"}


def claim(device, request_id, ready_modules=None):
    with database.connection(True) as db:
        current = current_device(db, device["id"], device["token_hash"])
        assigned = set(json.loads(current["modules"]))
        ready = assigned if ready_modules is None else assigned.intersection(ready_modules)
        previous = db.execute(
            "SELECT * FROM tasks WHERE device_id=? AND claim_key=?", (device["id"], request_id)
        ).fetchone()
        if previous:
            task = previous
            if previous["recovery_pending"]:
                db.execute("UPDATE tasks SET recovery_pending=0 WHERE id=?", (previous["id"],))
        else:
            running = db.execute(
                "SELECT id,recovery_pending FROM tasks WHERE device_id=? AND status='running'",
                (device["id"],),
            ).fetchone()
            if running:
                if not running["recovery_pending"]:
                    return None
                db.execute(
                    "UPDATE tasks SET status='failed',finished=?,error=?,result=?,cancelled=0,recovery_pending=0,delivered=0,next_delivery=0 WHERE id=?",
                    (
                        time.time(),
                        "Ajan yeniden kaydedildi. Önceki görevin sonucu doğrulanamadı.",
                        security.seal(json.dumps({"indeterminate": True})),
                        running["id"],
                    ),
                )
            if not ready:
                return None
            placeholders = ",".join("?" for _ in ready)
            task = db.execute(
                f"SELECT * FROM tasks WHERE device_id=? AND status='queued' AND cancelled=0 AND module IN ({placeholders}) ORDER BY created LIMIT 1",
                (device["id"], *sorted(ready)),
            ).fetchone()
            if not task:
                return None
        if task["status"] not in ("queued", "running"):
            return None
        cancelled = bool(task["cancelled"]) or task["module"] not in assigned
        payload = {}
        if not cancelled:
            try:
                payload = json.loads(security.unseal(task["payload"]))
                canonical_payload(payload)
            except (InvalidToken, TypeError, ValueError, RecursionError):
                if previous:
                    raise HTTPException(409, "Alınan görevin içeriği doğrulanamadı")
                db.execute(
                    "UPDATE tasks SET status='failed',finished=?,error=? WHERE id=?",
                    (time.time(), "Görev içeriği doğrulanamadı.", task["id"]),
                )
                return None
        if not previous:
            db.execute(
                "UPDATE tasks SET status='running',started=?,claim_key=? WHERE id=?",
                (time.time(), request_id, task["id"]),
            )
        return {
            "id": task["id"],
            "module": task["module"],
            "action": task["action"],
            "payload": payload,
            "cancelled": cancelled,
        }


def finish(device_id, task_id, body, token_hash=None):
    if not isinstance(body, dict) or not isinstance(body.get("success"), bool):
        raise HTTPException(400, "Görevin başarı durumu geçersiz")
    result = body.get("result", {})
    if not isinstance(result, dict):
        raise HTTPException(400, "Görev sonucu nesne olmalıdır")
    cancelled = result.get("cancelled", False)
    if not isinstance(cancelled, bool) or (cancelled and body["success"]):
        raise HTTPException(400, "Görevin iptal durumu geçersiz")
    if result.get("success", body["success"]) is not body["success"]:
        raise HTTPException(400, "Görevin başarı bilgileri tutarsız")
    error = body.get("error", "")
    if error is None:
        error = ""
    if not isinstance(error, str):
        raise HTTPException(400, "Görev hata iletisi geçersiz")
    try:
        serialized = json.dumps(result, ensure_ascii=False, allow_nan=False)
        length = len(serialized.encode())
        error = error[:2000]
        error.encode()
    except (TypeError, ValueError, RecursionError):
        raise HTTPException(400, "Görev sonucu geçersiz")
    if length > 16 * 1024 * 1024:
        raise HTTPException(413, "Görev sonucu çok büyük")
    with database.connection(True) as db:
        if token_hash is not None:
            current_device(db, device_id, token_hash)
        task = db.execute(
            "SELECT * FROM tasks WHERE id=? AND device_id=?", (task_id, device_id)
        ).fetchone()
        if not task:
            raise HTTPException(404, "Görev bulunamadı")
        if task["status"] in ("succeeded", "failed", "cancelled"):
            return dict(task)
        if task["status"] != "running":
            raise HTTPException(409, "Görev henüz alınmadı")
        status = "succeeded" if body["success"] else ("cancelled" if cancelled else "failed")
        db.execute(
            "UPDATE tasks SET status=?,cancelled=?,result=?,error=?,finished=?,delivered=0,recovery_pending=0 WHERE id=?",
            (status, cancelled, security.seal(serialized), error, time.time(), task_id),
        )
        return dict(db.execute("SELECT * FROM tasks WHERE id=?", (task_id,)).fetchone())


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
            db.execute(
                "INSERT INTO audit(actor,action,target,created) VALUES (?,?,?,?)",
                (actor, action, task_id, time.time()),
            )
        return {"id": task_id, "status": status, "cancelled": True}
