import asyncio
import json
import logging
import sqlite3
import time

import httpx
from cryptography.fernet import InvalidToken

from . import database, security, settings
from .module_http import MODULE_TLS, module_confirmed


def delivery_context(task):
    try:
        return json.loads(security.unseal(task["payload"]))
    except (InvalidToken, TypeError, ValueError, RecursionError):
        if task["status"] in ("failed", "cancelled") and task["started"] is None:
            return None
        raise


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
    if task["module"] == "compliance" and task["action"] == "start-scan":
        payload = delivery_context(task)
        if isinstance(payload, dict):
            delivery["scan_request"] = {
                key: payload[key]
                for key in ("scan_mode", "module_code", "files", "path")
                if key in payload
            }
    if task["module"] == "aeks" and task["action"] == "posture_query":
        payload = delivery_context(task)
        if isinstance(payload, dict):
            delivery["query"] = {key: payload.get(key) for key in ("query_type", "query_param")}
    if task["module"] == "ai" and task["action"] == "package_dependency_check":
        payload = delivery_context(task)
        if isinstance(payload, dict) and isinstance(payload.get("job_id"), str):
            delivery["job_id"] = payload["job_id"]
    return delivery


def pending_results(module):
    with database.connection() as db:
        rows = db.execute(
            "SELECT id FROM tasks WHERE module=? AND delivered=0 AND next_delivery<=? "
            "AND status IN ('succeeded','failed','cancelled') ORDER BY finished,rowid LIMIT 25",
            (module, time.time()),
        )
        return [row["id"] for row in rows]


def delivery_record(task_id):
    with database.connection() as db:
        row = db.execute("SELECT * FROM tasks WHERE id=? AND delivered=0", (task_id,)).fetchone()
        return dict(row) if row else None


def record_delivery(task, confirmed):
    with database.connection(True) as db:
        if confirmed:
            db.execute(
                "UPDATE tasks SET delivered=1,result=? WHERE id=? AND delivered=0",
                (security.seal("{}"), task["id"]),
            )
        else:
            delay = min(300, 5 * 2 ** min(task["delivery_attempts"], 6))
            db.execute(
                "UPDATE tasks SET next_delivery=?,delivery_attempts=delivery_attempts+1 WHERE id=? AND delivered=0",
                (time.time() + delay, task["id"]),
            )


async def deliver_module(client, module):
    try:
        for task_id in await asyncio.to_thread(pending_results, module):
            task = await asyncio.to_thread(delivery_record, task_id)
            if task is None:
                continue
            confirmed = False
            try:
                response = await client.post(
                    settings.module_url(module) + "/internal/agent/result",
                    headers={"X-PMYS-Internal": settings.INTERNAL_TOKEN},
                    json=delivery_payload(task),
                )
                confirmed = module_confirmed(response)
            except httpx.HTTPError:
                pass
            except (InvalidToken, ValueError, TypeError, KeyError, RecursionError) as error:
                logging.getLogger(__name__).warning(
                    "Görev sonucu aktarılamadı (%s, %s)", task["id"], type(error).__name__
                )
            await asyncio.to_thread(record_delivery, task, confirmed)
    except (sqlite3.OperationalError, OSError) as error:
        logging.getLogger(__name__).warning(
            "%s görevleri için teslim işlemi yeniden denenecek (%s).", module, type(error).__name__
        )


async def deliver_pending(modules=None):
    async with httpx.AsyncClient(verify=MODULE_TLS, timeout=30) as client:
        while True:
            await asyncio.gather(
                *(deliver_module(client, module) for module in modules or settings.MODULES)
            )
            await asyncio.sleep(5)
