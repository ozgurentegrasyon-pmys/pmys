import logging
import re
import time
from urllib.parse import urlsplit

import httpx
from fastapi import HTTPException

from . import database, settings, settings_store

GROUPS = {
    "application": "Uygulama",
    "network": "Ağ",
    "postgres": "PostgreSQL",
    "database": "Veri tabanı",
    "sqlite": "Panel veri tabanı",
    "access": "Oturum ve kayıt",
    "modules": "Modül bağlantıları",
    "installation": "Kurulum",
    "directory": "LDAP dizini",
    "redis": "Redis",
    "rabbitmq": "RabbitMQ",
    "ai": "Yapay zekâ",
    "ollama": "Ollama",
    "services": "Servisler",
}


def field(group, key, label, kind, default, **attributes):
    return dict(group=group, key=key, label=label, type=kind, default=default, **attributes)


def fields():
    from . import service_settings

    rows = [
        field(
            "application",
            "PMYS_SITE_NAME",
            "Panel adı",
            "text",
            "PMYS",
            help="Üst menüde ve tarayıcı sekmesinde görünür.",
            maxLength=32,
        ),
        field(
            "application",
            "PMYS_ONLINE_SECONDS",
            "İstemcinin çevrimiçi sayıldığı süre (saniye)",
            "integer",
            100,
            min=15,
            max=3600,
        ),
        field(
            "network",
            "PMYS_PUBLIC_URL",
            "Panelin dış adresi",
            "url",
            settings.PUBLIC_URL,
            help="Yeni ajan kayıtlarında kullanılacak adres. Kurulu ajanlar kendi kayıtlı adreslerini kullanır.",
        ),
        field(
            "network",
            "PMYS_VNC_GATEWAY_URL",
            "VNC ağ geçidi adresi",
            "url",
            "",
            optional=True,
            help="HTTPS adresi girin. Ağ geçidi, /session/{istemci kimliği} yolunda oturum ve erişim denetimi yapmalıdır.",
        ),
        field(
            "network",
            "PMYS_PROXY_TIMEOUT",
            "Modül yanıt süresi (saniye)",
            "integer",
            180,
            min=5,
            max=900,
        ),
        field(
            "network",
            "PMYS_AI_PROXY_TIMEOUT",
            "Yapay zekâ yanıt süresi (saniye)",
            "integer",
            420,
            min=10,
            max=1800,
        ),
        field(
            "network",
            "PMYS_HEALTH_TIMEOUT",
            "Sağlık kontrolü zaman aşımı (saniye)",
            "integer",
            3,
            min=1,
            max=30,
        ),
        field(
            "network",
            "PMYS_HEARTBEAT_TIMEOUT",
            "Ajan bildirimini modüle iletme süresi (saniye)",
            "integer",
            25,
            min=2,
            max=120,
        ),
        field(
            "access",
            "PMYS_SESSION_HOURS",
            "Oturum süresi (saat)",
            "integer",
            12,
            min=1,
            max=168,
            help="Yeni açılan yönetici oturumları için geçerlidir.",
        ),
        field(
            "access", "PMYS_LOGIN_ATTEMPTS", "Giriş denemesi sınırı", "integer", 12, min=3, max=100
        ),
        field(
            "access",
            "PMYS_LOGIN_WINDOW",
            "Giriş denemelerinin sayıldığı süre (dakika)",
            "integer",
            5,
            min=1,
            max=60,
        ),
        field(
            "access",
            "PMYS_ENROLLMENT_HOURS",
            "Ajan kayıt anahtarının süresi (saat)",
            "integer",
            24,
            min=1,
            max=168,
            help="Yeni oluşturulan kayıt anahtarları için geçerlidir.",
        ),
        field(
            "sqlite",
            "SQLITE_BUSY_TIMEOUT_MS",
            "Kilit bekleme süresi (ms)",
            "integer",
            30000,
            min=1000,
            max=120000,
        ),
        field(
            "sqlite",
            "SQLITE_CACHE_KIB",
            "Bağlantı başına önbellek (KiB)",
            "integer",
            2000,
            min=128,
            max=65536,
        ),
        field(
            "sqlite",
            "SQLITE_WAL_PAGES",
            "Otomatik denetim noktası (sayfa)",
            "integer",
            1000,
            min=50,
            max=50000,
        ),
        field(
            "sqlite",
            "SQLITE_PATH",
            "Veri dosyası",
            "readonly",
            str(settings.DATABASE),
            help="Panel oturumları, cihaz kayıtları ve görevler bu SQLite dosyasında tutulur.",
        ),
        field(
            "installation",
            "PMYS_PULL_IMAGES",
            "Kurulumda imajları indir",
            "boolean",
            settings.PULL_IMAGES,
        ),
        field(
            "installation",
            "PMYS_IMAGE_NAMESPACE",
            "İmaj kayıt alanı",
            "text",
            settings.IMAGE_NAMESPACE,
            help="Örneğin pmys-local veya cserma. Sonraki modül kurulumunda kullanılır.",
        ),
        field(
            "installation",
            "PMYS_MODULE_IMAGE_TAG",
            "Modül imaj etiketi",
            "text",
            settings.VERSION,
            help="Sonraki modül kurulumunda kullanılır.",
        ),
        field(
            "installation",
            "PMYS_OLLAMA_IMAGE",
            "Ollama imajı",
            "text",
            settings.OLLAMA_IMAGE,
            help="Sonraki modül kurulumunda kullanılacak imaj. Etiket veya SHA-256 özetiyle belirtin.",
        ),
        field(
            "installation",
            "PMYS_MIN_FREE_GIB",
            "Kurulum için boş disk alanı (GiB)",
            "integer",
            12,
            min=1,
            max=4096,
        ),
    ]
    rows.extend(
        field(
            "modules",
            "PMYS_" + module.upper() + "_URL",
            definition["title"] + " adresi",
            "url",
            settings.default_module_url(module),
            help="Kurulumda tanımlı servis adresini veya aynı servisin bağlantı noktasını kullanın.",
        )
        for module, definition in settings.MODULES.items()
    )
    return rows + service_settings.fields()


def with_defaults(rows, record):
    return {row["key"]: record["values"].get(row["key"], row["default"]) for row in rows}


def effective_values():
    return with_defaults(fields(), settings_store.current())


def document(record=None):
    record = settings_store.current() if record is None else record
    groups = {}
    for row in fields():
        key = row["key"]
        group = row["group"]
        target = groups.setdefault(
            group, {"key": group, "label": GROUPS.get(group, group), "fields": []}
        )
        item = {
            k: v
            for k, v in row.items()
            if k
            in (
                "key",
                "label",
                "type",
                "help",
                "min",
                "max",
                "options",
                "effect",
                "maxLength",
                "optional",
                "clearable",
            )
        }
        value = record["values"].get(key, row["default"])
        if row["type"] == "password":
            item["configured"] = bool(value)
        else:
            item["value"] = value
        target["fields"].append(item)
    installed = database.state("installed_modules", [])
    return {
        "revision": record["revision"],
        "groups": list(groups.values()),
        "extensions": [
            {"key": "radius", "label": "AEKS ve RADIUS", "endpoint": "/api/system/settings/radius"}
        ]
        if "aeks" in installed
        else [],
    }


def address(value):
    from .service_settings import host_ok

    try:
        parts = urlsplit(value)
        port = parts.port
        hostname = parts.hostname
        if (
            parts.scheme not in ("http", "https")
            or not hostname
            or parts.username is not None
            or parts.password is not None
        ):
            raise ValueError
        if (
            "#" in value
            or "?" in value
            or parts.netloc.endswith(":")
            or any(c.isspace() for c in value)
            or "\\" in value
            or port == 0
        ):
            raise ValueError
        if not host_ok(hostname):
            raise ValueError
        return parts
    except (ValueError, UnicodeError):
        raise HTTPException(422, "Geçerli bir HTTP veya HTTPS adresi girin.") from None


def validated_value(row, value):
    kind, label = row["type"], row["label"]
    if value == "" and (row.get("clearable") or (row.get("optional") and kind != "password")):
        return ""
    if kind == "readonly":
        raise HTTPException(422, f"{label} kurulum tarafından belirlenir.")
    if kind == "integer":
        valid = type(value) is int and row.get("min", -(2**31)) <= value <= row.get(
            "max", 2**31 - 1
        )
    elif kind == "boolean":
        valid = type(value) is bool
    elif kind == "select":
        valid = value in [entry["value"] for entry in row["options"]]
    else:
        valid = (
            isinstance(value, str)
            and 0 < len(value) <= row.get("maxLength", 1024)
            and all(ord(c) >= 32 and ord(c) != 127 for c in value)
        )
        if valid:
            valid = bool(value.strip())
            if kind != "password":
                value = value.strip()
    if not valid:
        raise HTTPException(422, f"{label} için geçerli bir değer girin.")
    if row["key"] == "PMYS_VNC_GATEWAY_URL":
        parts = address(value)
        if parts.scheme != "https" or "?" in value or "#" in value:
            raise HTTPException(422, "VNC ağ geçidi için sorgu içermeyen bir HTTPS adresi girin.")
        value = value.rstrip("/")
    if row["key"] == "PMYS_PUBLIC_URL" or row["group"] == "modules":
        parts = address(value)
        if parts.path not in ("", "/"):
            raise HTTPException(422, f"{label} için yalnızca sunucunun kök adresini girin.")
        if row["group"] == "modules":
            module = row["key"].split("_")[1].lower()
            original = urlsplit(settings.default_module_url(module))
            if parts.hostname not in {original.hostname, settings.MODULES[module]["service"]} or (
                original.scheme == "https" and parts.scheme != "https"
            ):
                raise HTTPException(
                    422, "Modül adresi kurulumda tanımlanan güvenilir servise ait olmalı."
                )
        value = value.rstrip("/")
    if row["key"] == "PMYS_OLLAMA_IMAGE" and not re.fullmatch(
        r"(?:[a-z0-9]+(?:[.-][a-z0-9]+)*(?::[1-9][0-9]{0,4})?/)?[a-z0-9]+(?:[._/-][a-z0-9]+)*(?::[A-Za-z0-9_][A-Za-z0-9_.-]{0,127})?(?:@sha256:[a-f0-9]{64})?",
        value,
    ):
        raise HTTPException(422, "Geçerli bir Ollama imaj adı, etiketi veya SHA-256 özeti girin.")
    if row["key"] == "PMYS_MODULE_IMAGE_TAG" and not re.fullmatch(
        r"[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}", value
    ):
        raise HTTPException(422, "Geçerli bir Docker imaj etiketi girin.")
    if row["key"] == "PMYS_IMAGE_NAMESPACE" and not re.fullmatch(
        r"(?:[a-z0-9]+(?:[.-][a-z0-9]+)*(?::[1-9][0-9]{0,4})?/)?[a-z0-9]+(?:[._/-][a-z0-9]+)*",
        value,
    ):
        raise HTTPException(422, "Geçerli bir Docker kayıt alanı girin.")
    return value


def check_routes(values, changes, installed):
    from . import deployment

    for module in installed:
        key = "PMYS_" + module.upper() + "_URL"
        if key not in changes:
            continue
        try:
            path = deployment.descriptor(module).get("health_path", "/health/")
            response = httpx.get(
                values[key] + path, timeout=5, follow_redirects=False, trust_env=False
            )
            if deployment.healthy(response, module):
                continue
        except httpx.HTTPError:
            pass
        raise HTTPException(
            422,
            f"{settings.MODULES[module]['title']} bu adreste doğrulanamadı.",
        ) from None


def audit_commit(change):
    with database.connection(True) as db:
        previous = db.execute(
            "SELECT value FROM state WHERE key='system_settings_audit_revision'"
        ).fetchone()
        if previous and int(previous[0]) >= change["revision"]:
            return
        db.execute(
            "INSERT INTO audit(actor,action,target,created) VALUES (?,?,?,?)",
            (change["actor"], "system_settings", ", ".join(change["keys"]), change["time"]),
        )
        db.execute(
            "INSERT INTO state(key,value) VALUES('system_settings_audit_revision',?) "
            "ON CONFLICT(key) DO UPDATE SET value=excluded.value",
            (str(change["revision"]),),
        )


def recover():
    from . import service_settings

    pending = settings_store.read("settings-pending")
    if pending is None:
        return
    if settings_store.current()["revision"] < pending["revision"]:
        if pending["services"]:
            service_settings.recover()
    else:
        audit_commit(pending)
        if pending["services"]:
            service_settings.finish()
    settings_store.clear_journal()


def recover_on_start():
    try:
        with settings_store.edit_lock():
            recover()
    except Exception:
        logging.getLogger(__name__).error(
            "Önceki servis ayarları henüz doğrulanamadı. Kurtarma bir sonraki kayıtta tekrar denenecek."
        )


def update(revision, changes, actor):
    from . import service_settings

    with settings_store.edit_lock():
        from .model_catalog import raise_if_running
        raise_if_running()
        recover()
        old = settings_store.current()
        if old["revision"] != revision:
            raise HTTPException(
                409, "Ayarlar başka bir oturumda değiştirildi. Güncel değerleri yükleyin."
            )
        rows = fields()
        schema = {row["key"]: row for row in rows}
        if any(key not in schema for key in changes):
            raise HTTPException(422, "Tanınmayan bir ayar gönderildi.")
        current = with_defaults(rows, old)
        submitted = {key: validated_value(schema[key], value) for key, value in changes.items()}
        delta = {key: value for key, value in submitted.items() if value != current[key]}
        if not delta:
            return document(old)
        with database.connection() as db:
            if db.execute("SELECT 1 FROM installations WHERE status='running'").fetchone():
                raise HTTPException(409, "Modül kurulumu sürüyor. Kurulum bitince yeniden deneyin.")
        candidate = current | delta
        service_settings.validate(candidate, set(delta))
        check_routes(candidate, delta, database.state("installed_modules", []))
        record = {"revision": revision + 1, "values": old["values"] | delta}
        keys = set(delta)
        service_keys = {r["key"] for r in service_settings.fields()}
        apply_services = bool(keys & service_keys)
        pending = {
            "revision": record["revision"],
            "actor": actor,
            "time": time.time(),
            "keys": sorted(keys),
            "services": apply_services,
        }
        settings_store.write("settings-pending", pending)
        try:
            if apply_services:
                service_settings.apply(current, candidate, keys)
            settings_store.write("system-settings", record)
        except Exception:
            recover()
            raise
        recover()
        return document(record)
