import json
import logging
import math
import re
import threading
import time
import uuid

from fastapi import HTTPException

from . import database, settings, settings_store

REPOSITORY = "model_repository"
OPERATION = "model_repository_job"
SLOTS = {"ai": "ai", "kvkk": "compliance", "rekabet": "compliance"}
ALIASES = {"sysadmin": "ai", "compliance-kvkk": "kvkk", "compliance-rekabet": "rekabet"}
INITIAL_BINDINGS = {slot: key for key, slot in ALIASES.items()}
LIMIT = 256


def numeric(key, label, kind, low, high, default, step=1, help_text=None):
    item = {
        "key": key,
        "label": label,
        "type": kind,
        "min": low,
        "max": high,
        "default": default,
        "step": step,
    }
    if help_text:
        item["help"] = help_text
    return item


def parameter_schema(module):
    server = module == "ai"
    rows = [
        numeric(
            "num_ctx",
            "Bağlam uzunluğu (token)",
            "integer",
            128 if server else 512,
            131072,
            2048 if server else 4096,
        ),
        numeric(
            "num_predict", "En fazla çıktı (token)", "integer", 1, 32768, 256 if server else 400
        ),
        numeric("temperature", "Sıcaklık", "number", 0, 2, 0.2 if server else 0.1, 0.01),
        numeric("top_p", "Olasılık eşiği (top-p)", "number", 0, 1, 0.9 if server else 0.95, 0.01),
        numeric("top_k", "Aday token sayısı (top-k)", "integer", 0, 200, 40),
        numeric("repeat_penalty", "Tekrar cezası", "number", 0.1, 3, 1.1 if server else 1.0, 0.01),
    ]
    if server:
        rows.append(
            {
                "key": "keep_alive",
                "label": "Bellekte tutma süresi",
                "type": "text",
                "default": "-1",
                "help": "Sürekli hazır tutmak için -1, hemen boşaltmak için 0 veya 2m gibi bir süre girin.",
            }
        )
    else:
        rows.append(
            numeric(
                "num_threads",
                "İşlemci iş parçacığı",
                "integer",
                0,
                64,
                0,
                help_text="0 girildiğinde ajan, cihazın işlemcisine göre seçim yapar.",
            )
        )
    return rows


def seed():
    from .service_settings import inherited_defaults

    inherited, _ = inherited_defaults()
    defaults = inherited | settings_store.current()["values"]
    models = []
    for key, source in json.loads(
        (settings.ROOT / "models.json").read_text(encoding="utf-8")
    ).items():
        params = {spec["key"]: spec["default"] for spec in parameter_schema(source["module"])}
        entry = {**source, "id": key, "parameters": params}
        if source["module"] == "ai":
            entry["ollama_name"] = defaults.get("AI_MODEL", "sysadmin-ai")
            for name in ("num_ctx", "num_predict", "keep_alive"):
                params[name] = defaults.get("AI_" + name.upper(), params[name])
        models.append(entry)
    return {"revision": 0, "models": models, "assignments": dict(INITIAL_BINDINGS)}


def current():
    record = database.state(REPOSITORY)
    if record is not None:
        return record
    initial = seed()
    with database.connection(True) as db:
        db.execute(
            "INSERT OR IGNORE INTO state(key,value) VALUES(?,?)",
            (REPOSITORY, json.dumps(initial, ensure_ascii=False)),
        )
        return json.loads(
            db.execute("SELECT value FROM state WHERE key=?", (REPOSITORY,)).fetchone()[0]
        )


def selection(record, slot):
    return next(item for item in record["models"] if item["id"] == record["assignments"][slot])


def active(slot):
    return selection(current(), slot)


def public_job(job):
    if job is None:
        return None
    return {key: job[key] for key in ("id", "status", "stage", "message")}


def document(can_manage):
    current()
    with database.connection() as db:
        rows = dict(
            db.execute(
                "SELECT key,value FROM state WHERE key IN (?,?)", (REPOSITORY, OPERATION)
            ).fetchall()
        )
    return {
        **json.loads(rows[REPOSITORY]),
        "can_manage": bool(can_manage),
        "parameter_schema": {module: parameter_schema(module) for module in ("ai", "compliance")},
        "operation": public_job(json.loads(rows[OPERATION]) if OPERATION in rows else None),
    }


def invalid(detail):
    raise HTTPException(422, detail)


def validate_model(item):
    base_keys = {"id", "module", "title", "filename", "url", "sha256", "size", "parameters"}
    if not isinstance(item, dict) or item.get("module") not in ("ai", "compliance"):
        invalid("Modelin çalışacağı yeri seçin.")
    server = item["module"] == "ai"
    allowed = base_keys | ({"ollama_name"} if server else set())
    if set(item) != allowed:
        invalid("Modelin dosya bilgileri ve çalışma parametreleri eksiksiz olmalı.")
    for key in allowed - {"size", "parameters"}:
        if (
            not isinstance(item[key], str)
            or not item[key]
            or any(ord(c) < 32 or ord(c) == 127 for c in item[key])
        ):
            invalid("Model bilgilerinde boş veya geçersiz bir alan var.")
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,79}", item["id"]):
        invalid("Model kimliği için küçük harf, rakam veya tire kullanın.")
    if item["id"] in ALIASES and item["module"] != SLOTS[ALIASES[item["id"]]]:
        invalid("Eski ajanların kullandığı bu model kimliği başka bir çalışma ortamına taşınamaz.")
    if not 1 <= len(item["title"].strip()) <= 100:
        invalid("Model adı 1 ile 100 karakter arasında olmalı.")
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,179}\.gguf", item["filename"], re.I):
        invalid("Dosya adı bir GGUF dosyasını belirtmeli. Klasör yolu kullanmayın.")
    if not re.fullmatch(r"[a-fA-F0-9]{64}", item["sha256"]):
        invalid("SHA-256 özeti 64 onaltılık karakter içermeli.")
    if type(item["size"]) is not int or not 0 < item["size"] <= 512 * 1024**3:
        invalid("Dosya boyutunu bayt cinsinden girin (en fazla 512 GiB).")
    from .model_runtime import source_url

    source_url(item["url"])
    if server and not re.fullmatch(
        r"[a-zA-Z0-9][a-zA-Z0-9._-]*(?:/[a-zA-Z0-9][a-zA-Z0-9._-]*)*(?::[a-zA-Z0-9_][a-zA-Z0-9_.-]*)?",
        item["ollama_name"],
    ):
        invalid("Geçerli bir Ollama model adı girin.")
    if server and len(item["ollama_name"]) > 160:
        invalid("Ollama model adı çok uzun.")
    params = item["parameters"]
    schema = parameter_schema(item["module"])
    if not isinstance(params, dict) or set(params) != {f["key"] for f in schema}:
        invalid("Model parametreleri seçilen çalışma ortamıyla eşleşmiyor.")
    for f in schema:
        value = params[f["key"]]
        if f["type"] == "text":
            ok = isinstance(value, str) and re.fullmatch(r"(?:-1|0|[1-9][0-9]{0,5}[smh])", value)
        else:
            ok = (
                type(value) in ((int,) if f["type"] == "integer" else (int, float))
                and f["min"] <= value <= f["max"]
                and math.isfinite(value)
            )
        if not ok:
            invalid(f["label"] + " için geçerli bir değer girin.")
    if params["num_predict"] >= params["num_ctx"]:
        invalid("Çıktı sınırı bağlam uzunluğundan küçük olmalı.")
    return {**item, "title": item["title"].strip(), "sha256": item["sha256"].lower()}


def changed_record(record, patch):
    models = {m["id"]: m for m in record["models"]}
    bindings = record["assignments"] | patch.get("assignments", {})
    if set(bindings) != set(SLOTS):
        invalid("Tanınmayan bir model kullanım alanı seçildi.")
    upsert, remove = patch.get("upsert"), patch.get("remove")
    if upsert is not None:
        entry = validate_model(upsert)
        if entry["id"] == remove:
            invalid("Aynı model tek işlemde kaydedilip silinemez.")
        models[entry["id"]] = entry
    if remove is not None:
        if remove not in models:
            raise HTTPException(404, "Model bulunamadı.")
        if remove in bindings.values():
            raise HTTPException(
                409, "Bu model kullanımda. Silmeden önce yerine başka bir model atayın."
            )
        del models[remove]
    if len(models) > LIMIT:
        invalid("Model deposunda en fazla 256 kayıt tutulabilir.")
    for key, model_id in bindings.items():
        if model_id not in models or models[model_id]["module"] != SLOTS[key]:
            invalid("Her kullanım alanı için uygun bir model seçin.")
    return {
        "revision": record["revision"] + 1,
        "models": list(models.values()),
        "assignments": bindings,
    }


def needs_activation(before, after):
    keys = ("id", "sha256", "size", "parameters", "ollama_name")
    old, new = selection(before, "ai"), selection(after, "ai")
    return any(old[k] != new[k] for k in keys) and "ai" in database.state("installed_modules", [])


def put(db, key, value):
    db.execute(
        "INSERT INTO state(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
        (key, json.dumps(value, ensure_ascii=False, allow_nan=False)),
    )


def commit(record, actor, target, *, job=None):
    with database.connection(True) as db:
        put(db, REPOSITORY, record)
        db.execute(
            "INSERT INTO audit(actor,action,target,created) VALUES(?,?,?,?)",
            (actor, "model_repository", target, time.time()),
        )
        if job:
            put(db, OPERATION, job)
        else:
            db.execute("DELETE FROM state WHERE key=?", (OPERATION,))


def raise_if_running():
    job = database.state(OPERATION)
    if job and (job["status"] == "running" or job["stage"] == "recovery"):
        raise HTTPException(409, "Model hazırlanıyor. İşlem bitince yeniden deneyin.")


def progress_job(job_id, stage, message):
    with database.connection(True) as db:
        row = db.execute("SELECT value FROM state WHERE key=?", (OPERATION,)).fetchone()
        if row:
            job = json.loads(row[0])
            if job["id"] == job_id and job["status"] == "running":
                put(db, OPERATION, {**job, "stage": stage, "message": message})


def runtime_worker(job, old, new, actor, target):
    from . import model_runtime

    with settings_store.edit_lock(wait=True):
        queued = database.state(OPERATION)
        if not queued or queued["id"] != job["id"] or queued["status"] != "running":
            return
        before = selection(old, "ai")
        try:
            model_runtime.activate(
                before,
                selection(new, "ai"),
                lambda stage, message: progress_job(job["id"], stage, message),
            )
            commit(
                new,
                actor,
                target,
                job={
                    **job,
                    "status": "succeeded",
                    "stage": "complete",
                    "message": "Model kullanıma alındı.",
                },
            )
        except Exception as exc:
            try:
                model_runtime.restore(before)
            except Exception:
                database.set_state(
                    OPERATION,
                    {
                        **job,
                        "stage": "recovery",
                        "status": "failed",
                        "message": "Önceki model geri yüklenemedi. Yeniden kaydederek işlemi tekrar deneyin.",
                    },
                )
                logging.getLogger(__name__).error("Model çalışma ayarları geri yüklenemedi.")
                return
            detail = (
                exc.detail
                if isinstance(exc, HTTPException) and isinstance(exc.detail, str)
                else "Model hazırlanamadı. Kaynağı ve dosya bilgilerini kontrol edin."
            )
            database.set_state(
                OPERATION, {**job, "status": "failed", "stage": "failed", "message": detail}
            )
            return
        model_runtime.finish()


def recover_locked():
    from . import model_runtime

    job = database.state(OPERATION)
    if not job:
        return
    if job["status"] == "running" or job["stage"] == "recovery":
        model_runtime.restore(active("ai"))
        database.set_state(
            OPERATION,
            {
                **job,
                "status": "interrupted",
                "stage": "interrupted",
                "message": "İşlem kesildi. Önceki model kullanılmaya devam ediyor.",
            },
        )
    elif job["status"] == "succeeded":
        model_runtime.finish()


def recover_on_start():
    try:
        with settings_store.edit_lock():
            current()
            recover_locked()
    except Exception:
        logging.getLogger(__name__).error("Model deposunun başlangıç denetimi tamamlanamadı.")


def update(revision, patch, actor):
    job = None
    with settings_store.edit_lock():
        last = database.state(OPERATION)
        if last and last.get("stage") == "recovery":
            recover_locked()
        raise_if_running()
        old = current()
        if old["revision"] != revision:
            raise HTTPException(
                409, "Model deposu başka bir oturumda değişti. Güncel listeyi yükleyin."
            )
        new = changed_record(old, patch)
        if old["models"] == new["models"] and old["assignments"] == new["assignments"]:
            return
        target = ", ".join(
            x
            for x in [
                (patch.get("upsert") or {}).get("id"),
                patch.get("remove"),
                *patch.get("assignments", {}),
            ]
            if x
        )
        with database.connection() as db:
            if db.execute("SELECT 1 FROM installations WHERE status='running'").fetchone():
                raise HTTPException(409, "Modül kurulumu sürüyor. Kurulum bitince yeniden deneyin.")
        if needs_activation(old, new):
            job = {
                "id": uuid.uuid4().hex,
                "status": "running",
                "stage": "queued",
                "message": "Sunucu modeli hazırlanıyor.",
            }
            database.set_state(OPERATION, job)
        else:
            commit(new, actor, target)
    if job:
        try:
            threading.Thread(
                target=runtime_worker, args=(job, old, new, actor, target), daemon=True
            ).start()
        except RuntimeError:
            database.set_state(
                OPERATION,
                {
                    **job,
                    "status": "failed",
                    "stage": "failed",
                    "message": "Model hazırlama işlemi başlatılamadı.",
                },
            )
            raise HTTPException(503, "Model hazırlama işlemi başlatılamadı.") from None
    return job


def agent_entry(model_id, modules):
    record = current()
    eligible = [slot for slot, module in SLOTS.items() if module in modules]
    if model_id in ALIASES:
        slot = ALIASES[model_id]
        if slot not in eligible:
            raise HTTPException(404, "Model bu istemciye atanmamış.")
        entry = selection(record, slot)
    else:
        entry = next(
            (
                selection(record, slot)
                for slot in eligible
                if record["assignments"][slot] == model_id
            ),
            None,
        )
        if entry is None:
            raise HTTPException(404, "Model bu istemciye atanmamış.")
    return {**entry, "id": model_id, "model_id": entry["id"], "revision": record["revision"]}
