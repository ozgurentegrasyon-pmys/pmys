import json
import sqlite3
import time
from contextlib import contextmanager
from pathlib import Path

from . import settings


@contextmanager
def connection(write=False):
    from .settings_store import current

    values = current()["values"]
    timeout = values.get("SQLITE_BUSY_TIMEOUT_MS", 30000)
    db = sqlite3.connect(settings.DATABASE, timeout=timeout / 1000)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys=ON")
    db.execute(f"PRAGMA cache_size={-int(values.get('SQLITE_CACHE_KIB', 2000))}")
    db.execute(f"PRAGMA wal_autocheckpoint={int(values.get('SQLITE_WAL_PAGES', 1000))}")
    try:
        if write:
            db.execute("BEGIN IMMEDIATE")
        yield db
        db.commit()
    except BaseException:
        db.rollback()
        raise
    finally:
        db.close()


SCHEMA_VERSION = 2


def initialize():
    with connection() as db:
        db.execute("PRAGMA journal_mode=WAL")
        db.execute("BEGIN IMMEDIATE")
        version = db.execute("PRAGMA user_version").fetchone()[0]
        if version > SCHEMA_VERSION:
            raise RuntimeError("Panel veri tabanı daha yeni bir uygulama sürümü gerektiriyor.")
        if version == 0:
            apply_initial_schema(db)
        if version < 2:
            if "recovery_pending" not in {row[1] for row in db.execute("PRAGMA table_info(tasks)")}:
                db.execute(
                    "ALTER TABLE tasks ADD COLUMN recovery_pending INTEGER NOT NULL DEFAULT 0"
                )
            db.execute("CREATE INDEX IF NOT EXISTS task_history ON tasks(created DESC, id DESC)")
            db.execute("CREATE INDEX IF NOT EXISTS audit_history ON audit(created DESC, id DESC)")
            db.execute(f"PRAGMA user_version={SCHEMA_VERSION}")
        now = time.time()
        clear_expired_credentials(db, now)
        db.execute(
            "UPDATE installations SET status='interrupted', error='Sunucu yeniden başladı. Kurulumu yeniden başlatabilirsiniz.', finished=? WHERE status='running'",
            (now,),
        )


def apply_initial_schema(db):
    path = Path(__file__).with_name("migrations") / "0001_initial.sql"
    statement = ""
    for line in path.read_text(encoding="utf-8").splitlines(keepends=True):
        statement += line
        if sqlite3.complete_statement(statement):
            db.execute(statement)
            statement = ""
    if statement.strip():
        raise ValueError(f"Tamamlanmamış SQL ifadesi: {path.name}")

    user_columns = {row[1] for row in db.execute("PRAGMA table_info(users)")}
    if "can_manage_settings" not in user_columns:
        db.execute("ALTER TABLE users ADD COLUMN can_manage_settings INTEGER NOT NULL DEFAULT 0")
        db.execute("UPDATE users SET can_manage_settings=1 WHERE id=(SELECT MIN(id) FROM users)")
    task_columns = {row[1] for row in db.execute("PRAGMA table_info(tasks)")}
    if "next_delivery" not in task_columns:
        db.execute("ALTER TABLE tasks ADD COLUMN next_delivery REAL NOT NULL DEFAULT 0")
    if "delivery_attempts" not in task_columns:
        db.execute("ALTER TABLE tasks ADD COLUMN delivery_attempts INTEGER NOT NULL DEFAULT 0")


def clear_expired_credentials(db, now):
    db.execute("DELETE FROM sessions WHERE expires<=?", (now,))
    db.execute("DELETE FROM enrollment_receipts WHERE expires<=?", (now,))
    db.execute("DELETE FROM enrollment_keys WHERE expires<=?", (now,))


def state(key, default=None):
    with connection() as db:
        row = db.execute("SELECT value FROM state WHERE key=?", (key,)).fetchone()
    return json.loads(row[0]) if row else default


def set_state(key, value):
    with connection(True) as db:
        db.execute(
            "INSERT INTO state(key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
            (key, json.dumps(value)),
        )


def audit(actor, action, target=None):
    with connection(True) as db:
        db.execute(
            "INSERT INTO audit(actor,action,target,created) VALUES (?,?,?,?)",
            (actor, action, target, time.time()),
        )
