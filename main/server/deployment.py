import base64
import hashlib
import ipaddress
import json
import os
import re
import shutil
import subprocess
import tempfile
import threading
import time
import uuid
from collections import deque
from copy import deepcopy
from pathlib import Path

import yaml
from fastapi import HTTPException

from . import database, model_runtime, service_settings, settings, settings_store


def descriptor(module):
    path = settings.ROOT / "modules" / module / "module.json"
    if not path.is_file():
        path = settings.ROOT.parent / module / "module.json"
    return json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}


def healthy(response, module):
    if not response.is_success:
        return False
    try:
        data = response.json()
    except ValueError:
        return False
    return isinstance(data, dict) and data.get("ok") is True and data.get("module") == module


def preflight():
    command = shutil.which("docker")
    docker_ready = False
    compose_ready = False
    if command:
        try:
            docker_ready = (
                subprocess.run(
                    [command, "info", "--format", "{{.ServerVersion}}"],
                    capture_output=True,
                    timeout=15,
                ).returncode
                == 0
            )
            compose_ready = (
                subprocess.run(
                    [command, "compose", "version", "--short"],
                    capture_output=True,
                    timeout=15,
                ).returncode
                == 0
            )
        except (OSError, subprocess.TimeoutExpired):
            pass
    free = shutil.disk_usage(settings.DATA).free
    minimum = settings_store.option("PMYS_MIN_FREE_GIB", 12) * 2**30
    return {
        "docker": docker_ready,
        "compose": compose_ready,
        "free_bytes": free,
        "minimum_free_bytes": minimum,
        "ready": docker_ready and compose_ready and free >= minimum,
    }


def compose_document(modules, values=None):
    from .system_settings import effective_values

    if values is None:
        values = effective_values()
    namespace = settings_store.option("PMYS_IMAGE_NAMESPACE", settings.IMAGE_NAMESPACE)
    tag = settings_store.option("PMYS_MODULE_IMAGE_TAG", settings.VERSION)
    secret = settings.RUNTIME["infrastructure_password"]
    token = settings.INTERNAL_TOKEN
    shared = {"restart": "unless-stopped", "networks": ["pmys"]}
    ldap_server = values["LDAP_SERVER"]
    managed_ldap = ldap_server == "ldap://ldap:389"
    ldap_base = values["LDAP_BASE_DN"]
    ldap_env = {
        "LDAP_BASE_DN": ldap_base,
        "LDAP_USER_DN": values["LDAP_USER_DN"],
        "LDAP_PASSWORD": values["LDAP_PASSWORD"],
    }
    services = {
        "postgres": {
            **shared,
            "image": "postgres:16-bookworm",
            "environment": {"POSTGRES_PASSWORD": secret, "POSTGRES_USER": "pmys"},
            "volumes": ["postgres:/var/lib/postgresql/data"],
            "healthcheck": {
                "test": ["CMD-SHELL", "pg_isready -U pmys"],
                "interval": "5s",
                "timeout": "3s",
                "retries": 20,
            },
        },
        "redis": {
            **shared,
            "image": "redis:7-alpine",
            "command": ["redis-server", "--appendonly", "yes"],
            "volumes": ["redis:/data"],
            "healthcheck": {
                "test": ["CMD", "redis-cli", "ping"],
                "interval": "5s",
                "timeout": "3s",
                "retries": 20,
            },
        },
        "rabbitmq": {
            **shared,
            "image": "rabbitmq:4-management",
            "environment": {
                "RABBITMQ_DEFAULT_USER": "pmys",
                "RABBITMQ_DEFAULT_PASS": secret,
            },
            "volumes": ["rabbitmq:/var/lib/rabbitmq"],
            "healthcheck": {
                "test": ["CMD", "rabbitmq-diagnostics", "-q", "ping"],
                "interval": "10s",
                "timeout": "5s",
                "retries": 20,
            },
        },
    }
    volumes = {
        "postgres": {},
        "redis": {},
        "rabbitmq": {},
        "models": {"external": True, "name": "pmys-main-models"},
    }
    for module in modules:
        metadata = descriptor(module)
        env = {
            "POSTGRES_HOST": "postgres",
            "POSTGRES_PORT": "5432",
            "POSTGRES_DB": f"pmys_{module}",
            "POSTGRES_USER": "pmys",
            "POSTGRES_PASSWORD": secret,
            "DATABASE_URL": f"postgresql://pmys:{secret}@postgres:5432/pmys_{module}",
            "SECRET_KEY": hashlib.sha256(f"{token}:{module}".encode()).hexdigest(),
            "DJANGO_SECRET_KEY": hashlib.sha256(f"{token}:{module}".encode()).hexdigest(),
            "PMYS_CONTROL_URL": "http://pmys-main:8080",
            "PMYS_INTERNAL_TOKEN": token,
            "PMYS_MODULE_ID": module,
            "LAPS_FERNET_KEY": base64.urlsafe_b64encode(
                hashlib.sha256((settings.RUNTIME["internal_token"] + ":laps").encode()).digest()
            ).decode(),
            "RABBITMQ_HOST": "rabbitmq",
            "RABBITMQ_PORT": "5672",
            "RABBITMQ_USER": "pmys",
            "RABBITMQ_PASSWORD": secret,
            "REDIS_URL": "redis://redis:6379/0",
            "REDIS_HOST": "redis",
            "ALLOWED_HOSTS": "*",
            "DEBUG": "false",
        }
        if module == "ai":
            env.update(model_runtime.environment(model_runtime.selected()))
        name = settings.MODULES[module]["service"]
        module_volume = f"{module}_data"
        volumes[module_volume] = {}
        service = {
            **shared,
            "image": f"{namespace}/pmys-{module}:{tag}",
            "environment": env,
            "volumes": [f"{module_volume}:/app/data"],
            "depends_on": {
                "postgres": {"condition": "service_healthy"},
                "redis": {"condition": "service_healthy"},
                "rabbitmq": {"condition": "service_healthy"},
            },
            "healthcheck": {
                "test": [
                    "CMD",
                    "python",
                    "-c",
                    f"import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000{metadata.get('health_path', '/health/')}')",
                ],
                "interval": "15s",
                "timeout": "5s",
                "start_period": "90s",
                "retries": 8,
            },
        }
        services[name] = service
        if module == "policy":
            env.update(
                {
                    **ldap_env,
                    "LDAP_SERVER": ldap_server,
                    "LDAP_ORG_BASE_OU": "ou=Organizations",
                    "LDAP_GROUP_SCHEMA": "groupOfNames",
                    "LDAP_AUTH_LOCK_METHOD": "ppolicy",
                    "LDAP_USER_PLACEMENT": "under_group",
                }
            )
            if managed_ldap:
                service["depends_on"]["ldap"] = {"condition": "service_healthy"}
        if module == "aeks":
            env["PMYS_RADIUS_URL"] = "http://radius:8081"
            env["FREE_RADIUS_CERTS_DIR"] = "/radius-certs"
            service["volumes"].append("aeks_radius_certs:/radius-certs")
        for index, command in enumerate(metadata.get("worker_commands", [])):
            services[f"{name}-worker-{index}"] = {
                **service,
                "command": command,
                "healthcheck": {
                    "test": ["CMD", "python", "-c", "import os; os.kill(1, 0)"],
                    "interval": "15s",
                    "timeout": "10s",
                    "retries": 3,
                },
                "depends_on": {name: {"condition": "service_healthy"}},
                "environment": {**env, "PMYS_WORKER": "1"},
            }
    if "policy" in modules and managed_ldap:
        volumes["ldap_data"] = {}
        services["ldap"] = {
            **shared,
            "image": f"{namespace}/pmys-ldap:{tag}",
            "mem_limit": "256m",
            "environment": ldap_env,
            "volumes": ["ldap_data:/var/lib/ldap"],
            "healthcheck": {
                "test": ["CMD", "/usr/local/bin/pmys-ldap-health"],
                "interval": "10s",
                "timeout": "5s",
                "start_period": "30s",
                "retries": 12,
            },
        }
        address_file = settings.DATA / "ldap-listen-address"
        if address_file.is_file():
            address = ipaddress.IPv4Address(address_file.read_text().strip())
            if (
                not address.is_private
                or address.is_unspecified
                or address.is_reserved
                or address.is_link_local
            ):
                raise ValueError("LDAP için yerel ağdaki sunucu adresini girin.")
            services["ldap"]["environment"] = {**ldap_env, "PMYS_LDAP_TLS": "1"}
            services["ldap"]["ports"] = [f"{address}:636:636/tcp"]
    if "policy" in modules and not managed_ldap:
        existing = settings.DATA / "compose.yaml"
        if existing.is_file():
            prior = service_settings.decoded_document(existing.read_text())
            if "ldap" in prior["services"]:
                services["ldap"] = prior["services"]["ldap"]
                volumes["ldap_data"] = prior.get("volumes", {}).get("ldap_data", {})
    if "aeks" in modules:
        volumes["aeks_radius_certs"] = {}
        volumes["radius_data"] = {}
        services["radius"] = {
            **shared,
            "image": f"{namespace}/pmys-radius:{tag}",
            "environment": {
                "PMYS_INTERNAL_TOKEN": token,
                "POSTGRES_HOST": "postgres",
                "POSTGRES_PORT": "5432",
                "POSTGRES_USER": "pmys",
                "POSTGRES_PASSWORD": secret,
                "POSTGRES_DB": "pmys_aeks",
            },
            "ports": ["1812:1812/udp", "1813:1813/udp"],
            "volumes": [
                "aeks_radius_certs:/radius-certs",
                "radius_data:/var/lib/pmys-radius",
            ],
            "depends_on": {"pmys-aeks": {"condition": "service_healthy"}},
            "healthcheck": {
                "test": [
                    "CMD",
                    "python3",
                    "-c",
                    "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8081/health', timeout=4)",
                ],
                "interval": "15s",
                "timeout": "10s",
                "start_period": "60s",
                "retries": 10,
            },
        }
    if "ai" in modules:
        services["ollama"] = {
            **shared,
            "image": settings_store.option("PMYS_OLLAMA_IMAGE", settings.OLLAMA_IMAGE),
            "environment": {
                "OLLAMA_KEEP_ALIVE": "2m",
                "OLLAMA_NUM_PARALLEL": "1",
                "OLLAMA_MAX_LOADED_MODELS": "1",
            },
            "volumes": ["ollama:/root/.ollama", "models:/models:ro"],
            "healthcheck": {
                "test": ["CMD", "ollama", "list"],
                "interval": "10s",
                "timeout": "10s",
                "start_period": "30s",
                "retries": 20,
            },
        }
        volumes["ollama"] = {}
    document = {
        "name": "pmys-modules",
        "services": services,
        "networks": {"pmys": {"external": True, "name": "pmys-main"}},
        "volumes": volumes,
    }
    return service_settings.update_document(
        document, values, {row["key"] for row in service_settings.fields()}
    )


def serialize_compose(document):
    rendered = deepcopy(document)
    for service in rendered.get("services", {}).values():
        for key, value in service.get("environment", {}).items():
            if isinstance(value, str):
                service["environment"][key] = value.replace("$", "$$")
    return yaml.safe_dump(rendered, sort_keys=False)


def hidden_values():
    from urllib.parse import quote

    configured = settings_store.current()["values"]
    passwords = [
        configured.get(key, "") for key in ("POSTGRES_PASSWORD", "LDAP_PASSWORD", "REDIS_PASSWORD")
    ]
    return tuple(
        value
        for value in (
            settings.INTERNAL_TOKEN,
            settings.RUNTIME["infrastructure_password"],
            os.environ.get("PMYS_LDAP_PASSWORD", ""),
            *passwords,
            *(quote(password, safe="") for password in passwords),
        )
        if value
    )


def update_job(job_id, stage, message=None):
    with database.connection(True) as db:
        db.execute(
            "UPDATE installations SET stage=COALESCE(?,stage) WHERE id=?",
            (stage, job_id),
        )
        if message:
            db.execute(
                "UPDATE installations SET log=substr(log || ?, -50000) WHERE id=?",
                (message + "\n", job_id),
            )


def execute(job_id, args, timeout=3600):
    with subprocess.Popen(
        args,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="replace",
    ) as process:
        deadline = time.monotonic() + timeout
        lines = []

        def read_output():
            recent = deque(maxlen=100)
            for line in process.stdout:
                parts = re.sub(r"\x1b\[[0-?]*[ -/]*[@-~]", "\n", line).splitlines()
                for part in parts:
                    clean = re.sub(r"[\u2800-\u28ff]", "", part).strip()
                    if not clean or clean in recent:
                        continue
                    recent.append(clean)
                    for secret in hidden_values():
                        clean = clean.replace(secret, "[gizli]")
                    lines.append(clean)
                    if len(lines) > 100:
                        del lines[:-100]

        reader = threading.Thread(target=read_output, daemon=True)
        reader.start()
        while process.poll() is None:
            if time.monotonic() > deadline:
                process.kill()
                raise RuntimeError("İşlem zaman sınırını aştı")
            if lines:
                current = lines[:]
                del lines[: len(current)]
                update_job(job_id, None, "\n".join(current))
            time.sleep(1)
        reader.join(timeout=5)
        if lines:
            update_job(job_id, None, "\n".join(lines))
        if process.returncode:
            raise RuntimeError("Konteyner işlemi tamamlanamadı. Kurulum günlüğünü kontrol edin.")


def install(job_id, modules, pull):
    compose_path = settings.DATA / "compose.yaml"
    previous = None
    running = []
    replaced = False
    try:
        if not preflight()["ready"]:
            raise RuntimeError("Docker, Compose veya disk alanı ön kontrolü başarısız")
        old = database.state("installed_modules", [])
        merged = sorted(set(old) | set(modules))
        from .system_settings import effective_values

        values = effective_values()
        document = compose_document(merged, values)
        rendered = serialize_compose(document).encode()
        if pull:
            update_job(job_id, "pull", "Seçilen modüllerin imajları indiriliyor")
            with tempfile.TemporaryDirectory(dir=settings.DATA) as directory:
                draft = Path(directory) / "compose.yaml"
                service_settings.atomic_write(draft, rendered)
                execute(job_id, service_settings.compose(draft) + ["pull"])
        if compose_path.exists():
            previous = compose_path.read_bytes()
            if previous != rendered:
                running = sorted(service_settings.running_services(compose_path))
        if previous != rendered:
            service_settings.atomic_write(compose_path, rendered)
            replaced = True
        base = service_settings.compose(compose_path)
        update_job(job_id, "database", "Ortak veritabanı hazırlanıyor")
        execute(
            job_id,
            base
            + [
                "up",
                "-d",
                "--wait",
                "--wait-timeout",
                "180",
                "postgres",
                "redis",
                "rabbitmq",
            ],
        )
        for module in merged:
            if (
                values["POSTGRES_HOST"] != "postgres"
                or values["POSTGRES_PORT"] != 5432
                or values["POSTGRES_USER"] != "pmys"
                or values["POSTGRES_PASSWORD"] != settings.RUNTIME["infrastructure_password"]
                or values[service_settings.db_key(module)] != "pmys_" + module
            ):
                service_settings.check_database(compose_path, values, module, fresh=True)
                continue
            db_name = f"pmys_{module}"
            query = f"SELECT 1 FROM pg_database WHERE datname='{db_name}'"
            check = subprocess.run(
                base
                + [
                    "exec",
                    "-T",
                    "postgres",
                    "psql",
                    "-U",
                    "pmys",
                    "-d",
                    "postgres",
                    "-tAc",
                    query,
                ],
                capture_output=True,
                text=True,
                timeout=30,
                check=True,
            )
            if check.stdout.strip() != "1":
                execute(
                    job_id,
                    base + ["exec", "-T", "postgres", "createdb", "-U", "pmys", db_name],
                )
        external = set()
        if values["LDAP_SERVER"] != service_settings.LOCAL_LDAP:
            external.add("LDAP_SERVER")
        if service_settings.redis_url(values) != "redis://redis:6379/0":
            external.add("REDIS_HOST")
        if external:
            service_settings.check_targets(compose_path, document, values, external)
        update_job(job_id, "services", "Modüller başlatılıyor")
        execute(job_id, base + ["up", "-d", "--wait", "--wait-timeout", "240"], timeout=900)
        if "ai" in merged:
            model_runtime.install(lambda stage, message: update_job(job_id, "model", message))
        with database.connection(True) as db:
            db.execute(
                "INSERT INTO state(key,value) VALUES('installed_modules',?) "
                "ON CONFLICT(key) DO UPDATE SET value=excluded.value",
                (json.dumps(merged),),
            )
            db.execute(
                "UPDATE installations SET status='succeeded',stage='complete',finished=? WHERE id=?",
                (time.time(), job_id),
            )
    except Exception as exc:
        message = str(exc)
        if replaced and previous is not None:
            try:
                service_settings.atomic_write(compose_path, previous)
                service_settings.wait_for_services(compose_path, running)
            except (OSError, HTTPException):
                message = "Önceki hizmet yapılandırması geri yüklenemedi. " + message
        for secret in hidden_values():
            message = message.replace(secret, "[gizli]")
        with database.connection(True) as db:
            db.execute(
                "UPDATE installations SET status='failed',error=?,finished=? WHERE id=?",
                (message[:2000], time.time(), job_id),
            )


def begin(modules, pull=True):
    selected = sorted(set(modules))
    if not selected or any(module not in settings.MODULES for module in selected):
        raise HTTPException(400, "En az bir geçerli modül seçin")
    job_id = str(uuid.uuid4())
    from . import model_catalog
    from .system_settings import recover

    with settings_store.edit_lock():
        recover()
        model_catalog.raise_if_running()
        with database.connection(True) as db:
            if db.execute("SELECT id FROM installations WHERE status='running'").fetchone():
                raise HTTPException(409, "Bir kurulum zaten devam ediyor")
            db.execute(
                "INSERT INTO installations(id,modules,status,stage,created) VALUES (?,?,'running','preflight',?)",
                (job_id, json.dumps(selected), time.time()),
            )
    try:
        threading.Thread(target=install, args=(job_id, selected, pull), daemon=True).start()
    except RuntimeError:
        message = "Kurulum başlatılamadı. Yeniden deneyin."
        with database.connection(True) as db:
            db.execute(
                "UPDATE installations SET status='failed',error=?,finished=? WHERE id=?",
                (message, time.time(), job_id),
            )
        raise HTTPException(503, message) from None
    return {"id": job_id, "status": "running"}
