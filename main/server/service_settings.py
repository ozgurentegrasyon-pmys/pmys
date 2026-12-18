import ipaddress
import json
import os
import re
import shlex
import subprocess
import tempfile
from copy import deepcopy
from functools import lru_cache
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit

import yaml
from fastapi import HTTPException

from . import security, settings

MODULES = ("ai", "policy", "aeks", "compliance")
DB_COMMON = {"POSTGRES_HOST", "POSTGRES_PORT", "POSTGRES_USER", "POSTGRES_PASSWORD"}
LDAP = {"LDAP_SERVER", "LDAP_BASE_DN", "LDAP_USER_DN", "LDAP_PASSWORD"}
REDIS = {
    "REDIS_HOST",
    "REDIS_PORT",
    "REDIS_DB",
    "REDIS_TLS",
    "REDIS_USER",
    "REDIS_PASSWORD",
}
AI = {
    "AI_HOST",
    "AI_MODEL",
    "AI_NUM_CTX",
    "AI_NUM_PREDICT",
    "AI_KEEP_ALIVE",
    "AI_MAX_READ_TIMEOUT",
    "AI_TIMEOUT_MULTIPLIER",
}
OLLAMA = {"OLLAMA_KEEP_ALIVE", "OLLAMA_NUM_PARALLEL", "OLLAMA_MAX_LOADED_MODELS"}
LOCAL_LDAP = "ldap://ldap:389"


def fields():
    secret = settings.RUNTIME["infrastructure_password"]
    base = os.environ.get("PMYS_LDAP_BASE_DN", "dc=pmys,dc=internal")
    items = []

    def add(group, key, label, kind, default, help="", bounds=None):
        item = {
            "group": group,
            "key": key,
            "label": label,
            "type": kind,
            "default": default,
        }
        if help:
            item["help"] = help
        if bounds:
            item["min"], item["max"] = bounds
        items.append(item)

    add(
        "postgres",
        "POSTGRES_HOST",
        "PostgreSQL sunucusu",
        "text",
        "postgres",
        "Modüllerin veritabanı adresi. Hedefte ilgili modüllerin verileri ve şemaları önceden hazırlanmış olmalı.",
    )
    add(
        "postgres",
        "POSTGRES_PORT",
        "Bağlantı noktası",
        "integer",
        5432,
        bounds=(1, 65535),
    )
    add("postgres", "POSTGRES_USER", "Veritabanı kullanıcısı", "text", "pmys")
    add(
        "postgres",
        "POSTGRES_PASSWORD",
        "Bağlantı parolası",
        "password",
        secret,
        "PostgreSQL üzerinde önceden tanımlanmış kullanıcı parolasını girin. Bu alan PostgreSQL rolünün parolasını değiştirmez.",
    )
    add(
        "postgres",
        "POSTGRES_IDLE_TRANSACTION_TIMEOUT_MS",
        "Boşta kalan işlemin zaman aşımı (ms)",
        "integer",
        0,
        "Yönetilen PostgreSQL hizmeti yeniden başlar. Sıfır süre sınırını kaldırır.",
        (0, 86400000),
    )
    for module in MODULES:
        add(
            "postgres",
            db_key(module),
            settings.MODULES[module]["title"] + " veritabanı",
            "text",
            "pmys_" + module,
        )
    add(
        "redis",
        "REDIS_HOST",
        "Redis sunucusu",
        "text",
        "redis",
        "Uyumluluk modülündeki canlı izleme kanalının sunucusu.",
    )
    add("redis", "REDIS_PORT", "Bağlantı noktası", "integer", 6379, bounds=(1, 65535))
    add("redis", "REDIS_DB", "Veritabanı numarası", "integer", 0, bounds=(0, 65535))
    add("redis", "REDIS_TLS", "TLS kullan", "boolean", False)
    add(
        "redis",
        "REDIS_USER",
        "ACL kullanıcı adı",
        "text",
        "",
        "Kimlik doğrulaması gerekmiyorsa boş bırakın.",
    )
    add(
        "redis",
        "REDIS_PASSWORD",
        "Bağlantı parolası",
        "password",
        "",
        "Parola isteyen bir Redis sunucusu için girin.",
    )
    add(
        "rabbitmq",
        "RABBITMQ_PORT",
        "AMQP dinleme noktası",
        "integer",
        5672,
        "Yönetilen RabbitMQ hizmetinin iç ağda dinlediği port.",
        (1, 65535),
    )
    add(
        "rabbitmq",
        "RABBITMQ_HEARTBEAT",
        "Bağlantı denetim aralığı (saniye)",
        "integer",
        60,
        "Broker ile AMQP istemcileri arasındaki bağlantı denetimi.",
        (1, 3600),
    )
    add(
        "directory",
        "LDAP_SERVER",
        "LDAP sunucu adresi",
        "url",
        os.environ.get("PMYS_LDAP_SERVER", LOCAL_LDAP),
    )
    add("directory", "LDAP_BASE_DN", "Dizin kökü (DN)", "text", base)
    add(
        "directory",
        "LDAP_USER_DN",
        "Bağlantı hesabı (DN)",
        "text",
        os.environ.get("PMYS_LDAP_USER_DN", "cn=admin," + base),
    )
    add(
        "directory",
        "LDAP_PASSWORD",
        "Bağlantı parolası",
        "password",
        os.environ.get("PMYS_LDAP_PASSWORD", secret),
    )
    add(
        "directory",
        "LDAP_ORG_BASE_OU",
        "Kuruluşların bağıl dizin birimi",
        "text",
        "ou=Organizations",
        "Dizin kökü altındaki kuruluş birimi. Kuruluşlar doğrudan kökteyse boş bırakın.",
    )
    add("directory", "LDAP_GROUP_SCHEMA", "Grup şeması", "select", "groupOfNames")
    add(
        "directory",
        "LDAP_SYNC_INTERVAL",
        "Dizin eşitleme aralığı (saniye)",
        "integer",
        60,
        bounds=(15, 86400),
    )
    add("ai", "AI_HOST", "Ollama sunucu adresi", "url", "http://ollama:11434")
    add(
        "ai",
        "AI_MAX_READ_TIMEOUT",
        "Azami yanıt bekleme süresi (saniye)",
        "integer",
        360,
        bounds=(1, 360),
    )
    add(
        "ai",
        "AI_TIMEOUT_MULTIPLIER",
        "Bekleme süresi çarpanı",
        "integer",
        3,
        bounds=(1, 20),
    )
    add(
        "ollama",
        "OLLAMA_KEEP_ALIVE",
        "Varsayılan bellekte tutma süresi",
        "text",
        "2m",
        "Örneğin 30s, 2m veya 1h.",
    )
    add(
        "ollama",
        "OLLAMA_NUM_PARALLEL",
        "Model başına eşzamanlı istek",
        "integer",
        1,
        bounds=(1, 32),
    )
    add(
        "ollama",
        "OLLAMA_MAX_LOADED_MODELS",
        "Bellekteki azami model sayısı",
        "integer",
        1,
        bounds=(1, 32),
    )
    for item in items:
        if item["key"] in ("REDIS_USER", "REDIS_PASSWORD", "LDAP_ORG_BASE_OU"):
            item["optional"] = True
        if item["key"] == "LDAP_GROUP_SCHEMA":
            item["options"] = [
                {"value": v, "label": label}
                for v, label in (
                    ("groupOfNames", "groupOfNames"),
                    ("posixGroup", "posixGroup"),
                    ("both", "Her ikisi"),
                )
            ]
        if item["key"] == "REDIS_PASSWORD":
            item["clearable"] = True
    inherited, mixed = inherited_defaults()
    for item in items:
        key = item["key"]
        if key in inherited:
            item["default"] = inherited[key]
        if key in mixed:
            item["help"] = (
                item.get("help", "")
                + " Modüller farklı değerler kullanıyor. Gösterilen ilk modülün değeridir."
            ).strip()
    return items


def db_key(module):
    return "POSTGRES_DB_" + module.upper()


def read_db_environment(env, module):
    result = {k: env[k] for k in DB_COMMON if k in env}
    if "POSTGRES_DB" in env:
        result[db_key(module)] = env["POSTGRES_DB"]
    url = urlsplit(env.get("DATABASE_URL", ""))
    for name, v in (
        ("POSTGRES_HOST", url.hostname),
        ("POSTGRES_PORT", url.port),
        ("POSTGRES_USER", url.username),
        ("POSTGRES_PASSWORD", url.password),
        (db_key(module), url.path.lstrip("/")),
    ):
        if v is not None and v != "":
            result[name] = unquote(str(v))
    if "POSTGRES_PORT" in result:
        result["POSTGRES_PORT"] = int(result["POSTGRES_PORT"])
    return result


def manifest_defaults(document):
    services = document.get("services", {})

    def environment(name):
        return services.get(name, {}).get("environment", {})

    baseline, mixed = {}, set()
    for module in MODULES:
        env = environment("pmys-" + module)
        for key, val in read_db_environment(env, module).items():
            if key in baseline and baseline[key] != val:
                mixed.add(key)
            else:
                baseline[key] = val
    policy = environment("pmys-policy")
    for key in LDAP | {"LDAP_SYNC_INTERVAL", "LDAP_GROUP_SCHEMA", "LDAP_ORG_BASE_OU"}:
        if key in policy:
            baseline[key] = (
                int(policy[key]) if key == "LDAP_SYNC_INTERVAL" else policy[key]
            )
    for service, keys in (("pmys-ai", AI), ("ollama", OLLAMA)):
        env = environment(service)
        for key in keys & env.keys():
            val = env[key]
            baseline[key] = (
                val
                if key in ("AI_HOST", "AI_MODEL", "AI_KEEP_ALIVE", "OLLAMA_KEEP_ALIVE")
                else int(val)
            )
    redis = environment("pmys-compliance").get("REDIS_URL")
    if redis:
        url = urlsplit(redis)
        baseline.update(
            REDIS_HOST=url.hostname,
            REDIS_PORT=url.port or 6379,
            REDIS_DB=int(url.path.strip("/") or "0"),
            REDIS_USER=unquote(url.username or ""),
            REDIS_PASSWORD=unquote(url.password or ""),
            REDIS_TLS=url.scheme == "rediss",
        )
    rabbit = environment("rabbitmq")
    if "RABBITMQ_NODE_PORT" in rabbit:
        baseline["RABBITMQ_PORT"] = int(rabbit["RABBITMQ_NODE_PORT"])
    heartbeat = re.search(
        r"(?<!\S)-rabbit\s+heartbeat\s+([0-9]+)(?!\S)",
        rabbit.get("RABBITMQ_SERVER_ADDITIONAL_ERL_ARGS", ""),
    )
    if heartbeat:
        baseline["RABBITMQ_HEARTBEAT"] = int(heartbeat[1])
    command = services.get("postgres", {}).get("command") or []
    if isinstance(command, str):
        command = shlex.split(command)
    for arg in command:
        timeout = re.fullmatch(
            r"idle_in_transaction_session_timeout=([0-9]+)(ms|s|min|h|d)?", arg
        )
        if timeout:
            unit = {
                None: 1,
                "ms": 1,
                "s": 1000,
                "min": 60000,
                "h": 3600000,
                "d": 86400000,
            }[timeout[2]]
            baseline["POSTGRES_IDLE_TRANSACTION_TIMEOUT_MS"] = int(timeout[1]) * unit
    return baseline, mixed


def decoded_document(content):
    doc = yaml.safe_load(content)
    if not isinstance(doc, dict) or not isinstance(doc.get("services"), dict):
        raise ValueError()
    for service in doc["services"].values():
        for key, value in service.get("environment", {}).items():
            if isinstance(value, str):
                service["environment"][key] = value.replace("$$", "$")
    return doc


@lru_cache(maxsize=4)
def cached_defaults(path, inode, modified, rollback):
    text = path.read_text()
    if rollback:
        text = json.loads(security.unseal(text))["previous"]
    return manifest_defaults(decoded_document(text))


def inherited_defaults():
    for attempt in range(2):
        for path, rollback in (
            (journal_path(), True),
            (settings.DATA / "compose.yaml", False),
        ):
            try:
                stat = path.stat()
            except FileNotFoundError:
                continue
            try:
                result = cached_defaults(path, stat.st_ino, stat.st_mtime_ns, rollback)
                if not rollback and journal_path().exists():
                    break
                return result
            except FileNotFoundError:
                break
            except (AttributeError, KeyError, OSError, ValueError, yaml.YAMLError):
                raise HTTPException(
                    503, "Mevcut hizmet yapılandırması okunamadı."
                ) from None
        else:
            return {}, set()
    raise HTTPException(409, "Hizmet yapılandırması değişiyor. Yeniden deneyin.")


def host_ok(value):
    if not value or "%" in value:
        return False
    try:
        ipaddress.ip_address(value)
        return True
    except ValueError:
        return bool(
            len(value) <= 253
            and not re.fullmatch(r"(?:[0-9]+\.){3}[0-9]+", value.removesuffix("."))
            and all(
                re.fullmatch(r"[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?", part)
                for part in value.removesuffix(".").split(".")
            )
        )


def validate(values, changed_keys):
    specs = {item["key"]: item for item in fields()}
    changed = set(changed_keys) & specs.keys()
    for key in changed:
        spec, val = specs[key], values[key]
        valid = True
        if spec["type"] == "integer":
            valid = type(val) is int and spec["min"] <= val <= spec["max"]
        elif spec["type"] == "boolean":
            valid = type(val) is bool
        elif (
            not isinstance(val, str)
            or len(val) > 1024
            or any(ord(ch) < 32 for ch in val)
        ):
            valid = False
        elif key in ("POSTGRES_HOST", "REDIS_HOST"):
            valid = host_ok(val)
        elif key.startswith("POSTGRES_DB_") or key == "POSTGRES_USER":
            valid = bool(re.fullmatch(r"[A-Za-z_][A-Za-z0-9_-]{0,62}", val))
        elif key in ("AI_HOST", "LDAP_SERVER"):
            try:
                url = urlsplit(val)
                schemes = (
                    ("ldap", "ldaps") if key == "LDAP_SERVER" else ("http", "https")
                )
                valid = (
                    url.scheme in schemes
                    and url.hostname
                    and host_ok(url.hostname)
                    and url.username is None
                    and url.password is None
                    and not url.netloc.endswith(":")
                    and "?" not in val
                    and "#" not in val
                    and url.path in ("", "/")
                    and url.port != 0
                )
                if key == "LDAP_SERVER" and url.hostname == "ldap":
                    valid = valid and val == LOCAL_LDAP
            except ValueError:
                valid = False
        elif key.endswith("KEEP_ALIVE"):
            valid = bool(re.fullmatch(r"(?:0|[1-9][0-9]{0,5}(?:s|m|h))", val))
        elif key == "LDAP_GROUP_SCHEMA":
            valid = val in ("groupOfNames", "posixGroup", "both")
        elif key == "LDAP_ORG_BASE_OU":
            valid = not val or (val.lower().startswith("ou=") and bool(val[3:].strip()))
        elif key in ("LDAP_BASE_DN", "LDAP_USER_DN"):
            attribute, _, content = val.partition("=")
            valid = bool(attribute.strip() and content.strip()) and val == val.strip()
        elif key in ("POSTGRES_PASSWORD", "LDAP_PASSWORD"):
            valid = bool(val)
        if not valid:
            raise HTTPException(422, spec["label"] + " için geçerli bir değer girin.")
    if changed & {db_key(module) for module in MODULES}:
        if len({values[db_key(module)] for module in MODULES}) != len(MODULES):
            raise HTTPException(422, "Her modül için ayrı bir veritabanı adı girin.")
    shared = settings.RUNTIME["infrastructure_password"]
    if (
        changed & DB_COMMON
        and values["POSTGRES_HOST"] != "postgres"
        and values["POSTGRES_PASSWORD"] == shared
    ):
        raise HTTPException(
            422, "Harici PostgreSQL sunucusu için ayrı bir bağlantı parolası girin."
        )
    if (
        changed & LDAP
        and values["LDAP_SERVER"] != LOCAL_LDAP
        and values["LDAP_PASSWORD"] == shared
    ):
        raise HTTPException(
            422, "Harici dizin sunucusu için ayrı bir bağlantı parolası girin."
        )
    if changed & LDAP and values["LDAP_SERVER"] == LOCAL_LDAP:
        base = values["LDAP_BASE_DN"]
        if (
            not re.fullmatch(r"dc=[a-zA-Z0-9-]+(?:,dc=[a-zA-Z0-9-]+)+", base)
            or not re.fullmatch(
                r"cn=[a-zA-Z0-9_-]+," + re.escape(base), values["LDAP_USER_DN"]
            )
            or len(values["LDAP_PASSWORD"]) < 24
        ):
            raise HTTPException(
                422,
                "Yerel LDAP için geçerli dizin kökü, yönetici DN ve en az 24 karakterli parola girin.",
            )
    if changed & REDIS and values["REDIS_USER"] and not values["REDIS_PASSWORD"]:
        raise HTTPException(422, "Redis ACL kullanıcısı için parola girin.")


def url_host(host):
    return "[" + host + "]" if ":" in host else host


def db_env(values, module):
    host, port = values["POSTGRES_HOST"], str(values["POSTGRES_PORT"])
    name, user, password = (
        values[db_key(module)],
        values["POSTGRES_USER"],
        values["POSTGRES_PASSWORD"],
    )
    return {
        "POSTGRES_HOST": host,
        "POSTGRES_PORT": port,
        "POSTGRES_DB": name,
        "POSTGRES_USER": user,
        "POSTGRES_PASSWORD": password,
        "DATABASE_URL": "postgresql://"
        + quote(user, safe="")
        + ":"
        + quote(password, safe="")
        + "@"
        + url_host(host)
        + ":"
        + port
        + "/"
        + quote(name, safe=""),
    }


def redis_url(values):
    scheme = "rediss" if values["REDIS_TLS"] else "redis"
    auth = ""
    if values["REDIS_PASSWORD"]:
        auth = (
            quote(values["REDIS_USER"], safe="")
            + ":"
            + quote(values["REDIS_PASSWORD"], safe="")
            + "@"
        )
    return f"{scheme}://{auth}{url_host(values['REDIS_HOST'])}:{values['REDIS_PORT']}/{values['REDIS_DB']}"


def update_document(document, values, changed):
    changed = set(changed)
    for name, service in document["services"].items():
        env = service.get("environment", {})
        module = env.get("PMYS_MODULE_ID")
        if name == "radius":
            module = "aeks"
        if module in MODULES and changed & (DB_COMMON | {db_key(module)}):
            actual = read_db_environment(env, module)
            selected = (
                values
                | actual
                | {k: values[k] for k in changed & (DB_COMMON | {db_key(module)})}
            )
            updated = db_env(selected, module)
            if name == "radius":
                updated.pop("DATABASE_URL")
            env.update(updated)
        if module == "compliance" and changed & REDIS:
            env.update(REDIS_URL=redis_url(values), REDIS_HOST=values["REDIS_HOST"])
        if module == "ai":
            env.update({key: str(values[key]) for key in changed & AI})
        if module == "policy" and changed & LDAP:
            env.update({key: values[key] for key in changed & LDAP})
        if module == "policy":
            for key in changed & {
                "LDAP_SYNC_INTERVAL",
                "LDAP_ORG_BASE_OU",
                "LDAP_GROUP_SCHEMA",
            }:
                env[key] = str(values[key])
        if name == "pmys-policy" and "LDAP_SERVER" in changed:
            dependencies = service.setdefault("depends_on", {})
            if values["LDAP_SERVER"] == LOCAL_LDAP:
                dependencies["ldap"] = {"condition": "service_healthy"}
            else:
                dependencies.pop("ldap", None)
        if name == "postgres" and "POSTGRES_IDLE_TRANSACTION_TIMEOUT_MS" in changed:
            command = service.get("command") or ["postgres"]
            if isinstance(command, str):
                command = shlex.split(command)
            command = list(command)
            parameter = "idle_in_transaction_session_timeout="
            positions = [
                i
                for i, arg in enumerate(command)
                if i and command[i - 1] == "-c" and arg.startswith(parameter)
            ]
            for i in reversed(positions):
                del command[i - 1 : i + 1]
            timeout = values["POSTGRES_IDLE_TRANSACTION_TIMEOUT_MS"]
            if timeout:
                command.extend(["-c", parameter + str(timeout) + "ms"])
            if command != ["postgres"] or service.get("command"):
                service["command"] = command
        if name == "ldap" and values["LDAP_SERVER"] == LOCAL_LDAP:
            env.update({key: values[key] for key in changed & (LDAP - {"LDAP_SERVER"})})
        if name == "ollama":
            env.update({key: str(values[key]) for key in changed & OLLAMA})
        if name == "rabbitmq" and "RABBITMQ_HEARTBEAT" in changed:
            key = "RABBITMQ_SERVER_ADDITIONAL_ERL_ARGS"
            previous = env.get(key, "")
            arg = "-rabbit heartbeat " + str(values["RABBITMQ_HEARTBEAT"])
            if re.search(r"(?<!\S)-rabbit\s+heartbeat\s+[0-9]+(?!\S)", previous):
                env[key] = re.sub(
                    r"(?<!\S)-rabbit\s+heartbeat\s+[0-9]+(?!\S)", arg, previous
                )
            else:
                env[key] = (previous + " " + arg).strip()
        if "RABBITMQ_PORT" in changed:
            if name == "rabbitmq":
                env["RABBITMQ_NODE_PORT"] = str(values["RABBITMQ_PORT"])
            if module == "policy":
                env["RABBITMQ_PORT"] = str(values["RABBITMQ_PORT"])
    return document


DATABASE_CHECK = """
import json, os, sys
data = json.load(sys.stdin)
os.environ.update(data["environment"])
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings" if os.path.isfile("config/settings.py") else data["settings"])
os.environ["PGOPTIONS"] = "-c default_transaction_read_only=on -c statement_timeout=5000"
os.environ["PGCONNECT_TIMEOUT"] = "5"
import django
django.setup()
from django.apps import apps
from django.db import connection
from django.db.migrations.executor import MigrationExecutor
executor = MigrationExecutor(connection)
if executor.migration_plan(executor.loader.graph.leaf_nodes()):
    raise ValueError()
with connection.cursor() as cur:
    cur.execute("SELECT table_name, column_name FROM information_schema.columns WHERE table_schema=current_schema()")
    columns = set(cur.fetchall())
    for model in apps.get_models(include_auto_created=True):
        meta = model._meta
        if meta.can_migrate(connection) and any((meta.db_table, f.column) not in columns for f in meta.local_fields):
            raise ValueError()
    cur.execute("SELECT has_table_privilege(current_user, %s, p) FROM unnest(ARRAY['SELECT','INSERT','UPDATE','DELETE']) p", [data["marker"]])
    if not all(row[0] for row in cur.fetchall()):
        raise ValueError()
"""
LDAP_CHECK = """
import json, ssl, sys
from ldap3 import BASE, Connection, Server, Tls
d = json.load(sys.stdin)
server = Server(d["LDAP_SERVER"], connect_timeout=5, tls=Tls(validate=ssl.CERT_REQUIRED))
with Connection(server, user=d["LDAP_USER_DN"], password=d["LDAP_PASSWORD"], auto_bind=True,
                auto_referrals=False, receive_timeout=6) as conn:
    if not conn.search(d["LDAP_BASE_DN"], "(objectClass=*)", search_scope=BASE, attributes=["1.1"]):
        raise ValueError()
"""
REDIS_CHECK = """
import json, sys
from redis import Redis
with Redis.from_url(json.load(sys.stdin), socket_timeout=5, socket_connect_timeout=5) as client:
    if not client.ping():
        raise ValueError()
"""


def compose(path):
    return ["docker", "compose", "-p", "pmys-modules", "-f", str(path)]


def run(command, message, payload=None, timeout=300):
    try:
        result = subprocess.run(
            command,
            input=payload,
            text=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=False,
            timeout=timeout,
        )
        if result.returncode == 0:
            return
    except (OSError, subprocess.TimeoutExpired):
        pass
    raise HTTPException(409, message)


def probe(path, module, code, payload, message, fresh=False):
    service = settings.MODULES[module]["service"]
    if fresh:
        args = [
            "run",
            "--rm",
            "--no-deps",
            "--pull",
            "never",
            "-T",
            "--entrypoint",
            "python",
            service,
            "-c",
            code,
        ]
    else:
        args = ["exec", "-T", service, "python", "-c", code]
    run(compose(path) + args, message, json.dumps(payload), timeout=60)


def check_database(path, values, module, fresh=False):
    targets = {
        "policy": ("pmys.settings", "laps_lapssecret"),
        "ai": ("pmys.settings", "client_clientlog"),
        "aeks": ("AEKS_model.settings", "radcheck"),
        "compliance": ("project.settings", "clients_violation"),
    }
    legacy_settings, marker = targets[module]
    payload = {
        "environment": db_env(values, module),
        "settings": legacy_settings,
        "marker": marker,
    }
    probe(
        path,
        module,
        DATABASE_CHECK,
        payload,
        settings.MODULES[module]["title"]
        + " için PostgreSQL bağlantısı, mevcut şema veya yazma yetkisi doğrulanamadı.",
        fresh,
    )


def check_targets(path, doc, new, changed, running=None, candidate=None):
    services = doc["services"]
    if running is None:
        running = set()
    for module in MODULES:
        name = settings.MODULES[module]["service"]
        if name in services and changed & (DB_COMMON | {db_key(module)}):
            check_values = new
            if candidate is not None:
                current_db = read_db_environment(services[name]["environment"], module)
                next_db = read_db_environment(
                    candidate["services"][name]["environment"], module
                )
                targets = ("POSTGRES_HOST", "POSTGRES_PORT", "POSTGRES_USER")
                if any(
                    current_db.get(k) != next_db.get(k) for k in targets
                ) and current_db.get("POSTGRES_PASSWORD") == next_db.get(
                    "POSTGRES_PASSWORD"
                ):
                    raise HTTPException(
                        422,
                        "Yeni PostgreSQL hedefi için ayrı bir bağlantı parolası girin.",
                    )
                check_values = new | next_db
            check_database(path, check_values, module, fresh=name not in running)
    if changed & REDIS and "pmys-compliance" in services:
        probe(
            path,
            "compliance",
            REDIS_CHECK,
            redis_url(new),
            "Redis bağlantısı ve veritabanı seçimi doğrulanamadı.",
            fresh="pmys-compliance" not in running,
        )
    if "AI_HOST" in changed and "pmys-ai" in services:
        from . import model_runtime

        model_runtime.check_endpoint(new["AI_HOST"], model_runtime.selected())
    if changed & LDAP and "pmys-policy" in services:
        if new["LDAP_SERVER"] == LOCAL_LDAP:
            managed = services.get("ldap")
            if not managed:
                raise HTTPException(
                    409, "Yerel LDAP hizmeti bu kurulumda mevcut değil."
                )
            identity = managed["environment"]
            if any(
                new[key] != identity[key] for key in ("LDAP_BASE_DN", "LDAP_USER_DN")
            ):
                raise HTTPException(
                    409,
                    "Mevcut yerel dizinin kökü ve yönetici DN’si dizin verilerinin taşınmasını gerektirir.",
                )
        else:
            probe(
                path,
                "policy",
                LDAP_CHECK,
                {k: new[k] for k in LDAP},
                "LDAP oturumu ve dizin kökü doğrulanamadı.",
                fresh="pmys-policy" not in running,
            )


def atomic_write(path, content):
    with tempfile.NamedTemporaryFile(mode="wb", dir=path.parent, delete=False) as f:
        temp = Path(f.name)
        try:
            f.write(content)
            f.flush()
            os.fsync(f.fileno())
            f.close()
            os.replace(temp, path)
            sync_directory(path.parent)
        finally:
            temp.unlink(missing_ok=True)


def sync_directory(directory):
    descriptor = os.open(directory, os.O_RDONLY | os.O_DIRECTORY)
    try:
        os.fsync(descriptor)
    finally:
        os.close(descriptor)


def journal_path():
    return settings.DATA / "service-settings.rollback"


def finish():
    path = journal_path()
    if path.exists():
        path.unlink()
        sync_directory(path.parent)


def running_services(path):
    try:
        result = subprocess.run(
            compose(path) + ["ps", "--status", "running", "--services"],
            capture_output=True,
            text=True,
            check=True,
            timeout=20,
        )
        return set(result.stdout.splitlines())
    except (OSError, subprocess.SubprocessError):
        raise HTTPException(409, "Çalışan hizmetlerin listesi alınamadı.") from None


def wait_for_services(path, names):
    if not names:
        return
    run(
        compose(path)
        + [
            "up",
            "-d",
            "--no-deps",
            "--pull",
            "never",
            "--no-build",
            "--wait",
            "--wait-timeout",
            "240",
            *names,
        ],
        "Değiştirilen hizmetlerin sağlıklı duruma gelmesi beklenirken hata oluştu.",
        timeout=300,
    )


def recover():
    journal = journal_path()
    if not journal.exists():
        return
    record = json.loads(security.unseal(journal.read_text()))
    path = settings.DATA / "compose.yaml"
    try:
        atomic_write(path, record["previous"].encode())
        wait_for_services(path, record["services"])
    except (OSError, HTTPException):
        raise HTTPException(
            503,
            "Önceki hizmet yapılandırması geri yüklenemedi. Yeniden denemek için ayarlar ekranını açın.",
        ) from None
    finish()


def apply(old, new, changed_keys):
    changed = set(changed_keys) & {field["key"] for field in fields()}
    if not changed:
        return
    for target, password in (
        ("POSTGRES_HOST", "POSTGRES_PASSWORD"),
        ("POSTGRES_PORT", "POSTGRES_PASSWORD"),
        ("POSTGRES_USER", "POSTGRES_PASSWORD"),
        ("LDAP_SERVER", "LDAP_PASSWORD"),
        ("LDAP_USER_DN", "LDAP_PASSWORD"),
        ("REDIS_USER", "REDIS_PASSWORD"),
        ("REDIS_HOST", "REDIS_PASSWORD"),
        ("REDIS_PORT", "REDIS_PASSWORD"),
    ):
        if (
            target in changed
            and old[target] != new[target]
            and old[password]
            and old[password] == new[password]
        ):
            raise HTTPException(
                422, "Yeni bağlantı hedefi için bu hedefe ait ayrı bir parola girin."
            )
    path = settings.DATA / "compose.yaml"
    if not path.exists():
        return
    previous = path.read_text()
    raw = yaml.safe_load(previous)
    document = decoded_document(previous)
    candidate = update_document(deepcopy(document), new, changed)
    names = [
        name
        for name in document["services"]
        if document["services"][name] != candidate["services"][name]
    ]
    if not names:
        return
    if journal_path().exists():
        raise HTTPException(409, "Bekleyen hizmet ayarı geri yüklenmeli.")
    running = running_services(path)
    active_changes = [name for name in names if name in running]
    check_targets(path, document, new, changed, running, candidate)
    for name in names:
        base = document["services"][name]
        for key, value in candidate["services"][name].items():
            if key == "environment":
                for env_key, env_value in value.items():
                    if base.get(key, {}).get(env_key) != env_value:
                        raw["services"][name][key][env_key] = (
                            env_value.replace("$", "$$")
                            if isinstance(env_value, str)
                            else env_value
                        )
            elif base.get(key) != value:
                raw["services"][name][key] = value
    rendered = yaml.safe_dump(raw, sort_keys=False).encode()
    with tempfile.TemporaryDirectory(dir=path.parent) as temporary:
        draft = Path(temporary) / "compose.yaml"
        atomic_write(draft, rendered)
        run(
            compose(draft) + ["config", "--quiet"],
            "Önerilen Compose yapılandırması doğrulanamadı.",
            timeout=20,
        )
    atomic_write(
        journal_path(),
        security.seal(
            json.dumps({"previous": previous, "services": active_changes})
        ).encode(),
    )
    try:
        atomic_write(path, rendered)
        wait_for_services(path, active_changes)
    except Exception:
        recover()
        raise
