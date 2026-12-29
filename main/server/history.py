import time
import unicodedata

from fastapi import HTTPException


TASK_STATES = {"queued", "running", "succeeded", "failed", "cancelled"}
AUDIT_GROUPS = {
    "session": "action IN ('login','logout','password_change')",
    "device": "action IN ('device_modules','enrollment_key','vnc_requested','vnc_started','vnc_closed','vnc_reject','vnc_timeout','vnc_no_desktop','vnc_unavailable')",
    "system": "action IN ('install','model_repository','system_settings','radius.settings.update')",
    "task": "(action LIKE 'task:%' OR action IN ('task_cancel','task_cancel_requested'))",
}


def normalize(value):
    text = unicodedata.normalize("NFKD", value.casefold().replace("ı", "i"))
    folded = "".join(char for char in text if not unicodedata.combining(char))
    return " ".join(folded.split())


def history_page(
    db, table, query, page, snapshot, paged, limit, days, term, *, status="", module="", category=""
):
    db.execute("BEGIN")
    if snapshot is None:
        snapshot = db.execute(f"SELECT COALESCE(MAX(rowid),0) FROM {table}").fetchone()[0]
    clauses = [f"{table}.rowid<=?"]
    values = [snapshot]
    if days:
        clauses.append(f"{table}.created>=?")
        values.append(time.time() - days * 86400)
    if status == "active":
        clauses.append("tasks.status IN ('running','queued')")
    elif status:
        if status not in TASK_STATES:
            raise HTTPException(422, "Görev durumu geçersiz.")
        clauses.append("tasks.status=?")
        values.append(status)
    if module:
        clauses.append("tasks.module=?")
        values.append(module)
    if category:
        if category not in AUDIT_GROUPS:
            raise HTTPException(422, "İşlem türü geçersiz.")
        clauses.append(AUDIT_GROUPS[category])
    if term.strip():
        db.create_function("fold", 1, normalize, deterministic=True)
        fields = "devices.name" if table == "tasks" else "actor || ' ' || COALESCE(target,'')"
        clauses.append(f"instr(fold({fields}), ?) > 0")
        values.append(normalize(term.strip()))
    filtered = query + " WHERE " + " AND ".join(clauses)
    rows = db.execute(
        filtered + f" ORDER BY {table}.created DESC, {table}.id DESC LIMIT ? OFFSET ?",
        (*values, limit + 1, (page - 1) * limit),
    ).fetchall()
    items = [dict(row) for row in rows[:limit]]
    if not paged:
        return items
    total = db.execute("SELECT COUNT(*) FROM (" + filtered + ")", values).fetchone()[0]
    return {
        "items": items,
        "page": page,
        "snapshot": snapshot,
        "has_next": len(rows) > limit,
        "total": total,
    }


def overview(db, query, days):
    db.execute("BEGIN")
    active = db.execute(
        "SELECT count(*) FROM tasks WHERE status IN ('queued','running')"
    ).fetchone()[0]
    rows = db.execute(query + " ORDER BY tasks.created DESC, tasks.id DESC LIMIT 5").fetchall()
    since = time.time() - days * 86400 if days else 0
    counts = dict(
        db.execute("SELECT status, COUNT(*) FROM tasks WHERE created>=? GROUP BY status", (since,))
    )
    return {"items": [dict(row) for row in rows], "active": active, "counts": counts, "days": days}
