import json
import tempfile
import os
import secrets
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
DATA = Path(os.environ.get("PMYS_DATA_DIR", "/data"))
DATA.mkdir(parents=True, exist_ok=True)
SECRET_FILE = DATA / "runtime.json"
if not SECRET_FILE.exists():
    value = {
        "internal_token": secrets.token_urlsafe(48),
        "infrastructure_password": secrets.token_urlsafe(36),
    }
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=DATA, delete=False) as stream:
        temporary = Path(stream.name)
        json.dump(value, stream)
    try:
        os.link(temporary, SECRET_FILE)
    except FileExistsError:
        pass
    finally:
        temporary.unlink()
RUNTIME = json.loads(SECRET_FILE.read_text(encoding="utf-8"))
INTERNAL_TOKEN = os.environ.get("PMYS_INTERNAL_TOKEN", RUNTIME["internal_token"])
SETUP_TOKEN = os.environ.get("PMYS_SETUP_TOKEN", "")
IMAGE_NAMESPACE = os.environ.get("PMYS_IMAGE_NAMESPACE", "cserma")
PULL_IMAGES = os.environ.get("PMYS_PULL_IMAGES", "true").strip().lower() in ("1", "true", "yes")
OLLAMA_IMAGE = os.environ.get(
    "PMYS_OLLAMA_IMAGE",
    "ollama/ollama@sha256:ebaef4f4c5d93660e1f25f8ad085a112f51ccfb0e8458073e71793959dba91c9",
)
VERSION = os.environ.get("PMYS_VERSION", "0.1.9")
PUBLIC_URL = os.environ.get("PMYS_PUBLIC_URL", "http://localhost:8080").rstrip("/")
DATABASE = DATA / "pmys.sqlite3"
WEB_ROOT = Path(os.environ.get("PMYS_WEB_ROOT", str(ROOT / "web" / "out")))
MODEL_ROOT = DATA / "models"
MODEL_ROOT.mkdir(exist_ok=True)
MODULES = {
    "ai": {
        "id": "ai",
        "title": "Yapay zekâ",
        "description": "İstemci verileri, sistem analizi ve yönetim asistanı",
        "service": "pmys-ai",
    },
    "policy": {
        "id": "policy",
        "title": "Politika yönetimi",
        "description": "Sistem politikaları, LDAP ve yerel yönetici parolaları",
        "service": "pmys-policy",
    },
    "aeks": {
        "id": "aeks",
        "title": "AEKS",
        "description": "Cihaz kimlikleri, sertifikalar ve ağ erişim kayıtları",
        "service": "pmys-aeks",
    },
    "compliance": {
        "id": "compliance",
        "title": "Uyumluluk kontrolü",
        "description": "KVKK ve rekabet uyumu için belge incelemesi",
        "service": "pmys-compliance",
    },
}


def default_module_url(module):
    return os.environ.get(
        f"PMYS_{module.upper()}_URL", f"http://{MODULES[module]['service']}:8000"
    ).rstrip("/")


def module_url(module):
    from .settings_store import option

    return option("PMYS_" + module.upper() + "_URL", default_module_url(module))


def model_catalog():
    from .model_catalog import current

    return {entry["id"]: entry for entry in current()["models"]}
