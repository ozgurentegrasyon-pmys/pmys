import json
import time
import uuid

from fastapi import HTTPException

from . import database, security, settings


ACTIONS = {
    "ai": {"package_dependency_check", "security_audit", "apply_policy"},
    "policy": {"apply_policies", "set_local_admin_password", "restore_defaults"},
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
            ((time.time(), row["id"]) for row in pending if row["action"] not in ACTIONS.get(row["module"], ())),
        )


def create(body, key=None):
    device_id, module, action = body["device_id"], body["module"], body["action"]
    if action not in ACTIONS.get(module, ()):
        raise HTTPException(400, "Geçersiz görev")
    payload = json.dumps(body.get("payload", {}), sort_keys=True, separators=(",", ":"))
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
                if old["action"] != action or security.unseal(old["payload"]) != payload:
                    raise HTTPException(409, "Aynı görev anahtarı farklı işlem için kullanıldı")
                return {"id": old["id"], "status": old["status"]}
        task_id = str(uuid.uuid4())
        db.execute(
            "INSERT INTO tasks(id,device_id,module,action,payload,status,idempotency_key,created) VALUES (?,?,?,?,?,'queued',?,?)",
            (task_id, device_id, module, action, security.seal(payload), key, time.time()),
        )
    return {"id": task_id, "status": "queued"}


def claim(device, request_id, ready_modules=None):
    assigned = set(json.loads(device["modules"]))
    ready = assigned if ready_modules is None else assigned.intersection(ready_modules)
    with database.connection(True) as db:
        current = db.execute("SELECT token_hash FROM devices WHERE id=?", (device["id"],)).fetchone()
        if not current or current["token_hash"] != device["token_hash"]:
            raise HTTPException(401, "Ajan kaydı değişti")
        previous = db.execute(
            "SELECT * FROM tasks WHERE device_id=? AND claim_key=?", (device["id"], request_id)
        ).fetchone()
        if previous:
            task = previous
            if previous["recovery_pending"]:
                db.execute("UPDATE tasks SET recovery_pending=0 WHERE id=?", (previous["id"],))
        else:
            running = db.execute(
                "SELECT id,recovery_pending FROM tasks WHERE device_id=? AND status='running'", (device["id"],)
            ).fetchone()
            if running:
                if not running["recovery_pending"]:
                    return None
                db.execute(
                    "UPDATE tasks SET status='failed',finished=?,error=?,result=?,recovery_pending=0,delivered=0,next_delivery=0 WHERE id=?",
                    (time.time(), "Ajan yeniden kaydedildi. Önceki görevin sonucu doğrulanamadı.",
                     security.seal(json.dumps({"indeterminate": True})), running["id"]),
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
            db.execute(
                "UPDATE tasks SET status='running',started=?,claim_key=? WHERE id=?",
                (time.time(), request_id, task["id"]),
            )
        if task["status"] not in ("queued", "running"):
            return None
        return {
            "id": task["id"],
            "module": task["module"],
            "action": task["action"],
            "payload": json.loads(security.unseal(task["payload"])),
            "cancelled": bool(task["cancelled"]),
        }


def finish(device_id, task_id, body):
    serialized = json.dumps(body.get("result", {}), ensure_ascii=False)
    if len(serialized.encode()) > 16 * 1024 * 1024:
        raise HTTPException(413, "Görev sonucu çok büyük")
    with database.connection(True) as db:
        task = db.execute(
            "SELECT * FROM tasks WHERE id=? AND device_id=?", (task_id, device_id)
        ).fetchone()
        if not task:
            raise HTTPException(404, "Görev bulunamadı")
        if task["status"] in ("succeeded", "failed", "cancelled"):
            return dict(task)
        if task["status"] != "running":
            raise HTTPException(409, "Görev henüz alınmadı")
        status = (
            "succeeded"
            if body.get("success")
            else ("cancelled" if body.get("result", {}).get("cancelled") else "failed")
        )
        db.execute(
            "UPDATE tasks SET status=?,result=?,error=?,finished=?,delivered=0,recovery_pending=0 WHERE id=?",
            (
                status,
                security.seal(serialized),
                str(body.get("error") or "")[:2000],
                time.time(),
                task_id,
            ),
        )
        return dict(db.execute("SELECT * FROM tasks WHERE id=?", (task_id,)).fetchone())
