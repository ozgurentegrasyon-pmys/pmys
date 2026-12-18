import contextlib
import fcntl
from functools import lru_cache
import hashlib
import http.client
import ipaddress
import json
import os
import re
import shutil
import socket
import ssl
import stat
import subprocess
import time
from urllib.parse import quote, urljoin, urlsplit

import httpx
from fastapi import HTTPException

from . import settings

MAX_BYTES = 512 * 1024**3
BLOCK_SIZE = 1024 * 1024
REDIRECTS = {301, 302, 303, 307, 308}


def source_url(value):
    from .service_settings import host_ok

    try:
        if not isinstance(value, str) or "\\" in value or len(value) > 4096:
            raise ValueError
        parts = urlsplit(value)
        if (
            parts.scheme != "https"
            or not parts.hostname
            or parts.username is not None
            or parts.password is not None
            or "#" in value
            or parts.netloc.endswith(":")
            or parts.port == 0
            or any(ord(char) <= 32 or ord(char) == 127 for char in value)
        ):
            raise ValueError
        host = parts.hostname.encode("idna").decode("ascii")
        if not host_ok(host):
            raise ValueError
        return parts, host
    except (TypeError, UnicodeError, ValueError):
        raise HTTPException(
            422, "Model dosyası için geçerli bir HTTPS indirme adresi girin."
        ) from None


@contextlib.contextmanager
def download_source(url):
    context = ssl.create_default_context()
    for _ in range(6):
        parts, host = source_url(url)
        try:
            resolved = socket.getaddrinfo(
                host, parts.port or 443, type=socket.SOCK_STREAM
            )
        except OSError:
            raise HTTPException(
                502, "Model dosyasının sunucu adresi çözümlenemedi."
            ) from None
        if not resolved or any(
            not ipaddress.ip_address(item[4][0]).is_global
            or ipaddress.ip_address(item[4][0]).is_multicast
            for item in resolved
        ):
            raise HTTPException(
                422,
                "Model dosyası genel erişime açık bir HTTPS sunucusundan indirilmeli.",
            )
        connection = http.client.HTTPSConnection(
            host, parts.port or 443, timeout=30, context=context
        )
        try:
            for family, kind, protocol, _, sockaddr in resolved:
                sock = socket.socket(family, kind, protocol)
                sock.settimeout(30)
                try:
                    sock.connect(sockaddr)
                    connection.sock = context.wrap_socket(sock, server_hostname=host)
                    break
                except OSError:
                    sock.close()
            if connection.sock is None:
                raise HTTPException(
                    502, "Model sunucusuna doğrulanmış bir TLS bağlantısı kurulamadı."
                )
            target = quote(parts.path or "/", safe="/%:@!$&'()*+,;=-._~")
            if parts.query:
                target += "?" + quote(parts.query, safe="/?:@!$&'()*+,;=-._~%")
            connection.request(
                "GET",
                target,
                headers={"Accept-Encoding": "identity", "User-Agent": "PMYS/1"},
            )
            response = connection.getresponse()
            if response.status in REDIRECTS:
                location = response.getheader("Location")
                if not location:
                    raise HTTPException(502, "Model indirme yönlendirmesi geçersiz.")
                url = urljoin(url, location)
                continue
            if (
                response.status != 200
                or response.getheader("Content-Encoding", "identity").lower()
                != "identity"
            ):
                raise HTTPException(502, "Model sunucusu dosyayı sunmadı.")
            yield response
            return
        except (OSError, http.client.HTTPException):
            raise HTTPException(
                502, "Model dosyası aktarılırken bağlantı kesildi."
            ) from None
        finally:
            connection.close()
    raise HTTPException(502, "Model indirme yönlendirme sınırı aşıldı.")


def artifact(spec):
    digest, size = spec.get("sha256"), spec.get("size")
    if not isinstance(digest, str) or not re.fullmatch(r"[a-f0-9]{64}", digest):
        raise HTTPException(422, "Model dosyasının SHA-256 özeti geçersiz.")
    if type(size) is not int or not 4 < size <= MAX_BYTES:
        raise HTTPException(
            422, "GGUF dosya boyutu geçersiz veya indirme sınırını aşıyor."
        )
    return digest, size


def verified_file(path, digest, size):
    try:
        info = path.lstat()
        if not stat.S_ISREG(info.st_mode) or info.st_size != size:
            return False
        return verify_contents(
            path,
            digest,
            info.st_dev,
            info.st_ino,
            info.st_size,
            info.st_mtime_ns,
            info.st_ctime_ns,
        )
    except OSError:
        return False


@lru_cache(maxsize=32)
def verify_contents(path, digest, device, inode, size, modified, changed):
    expected = (device, inode, size, modified, changed)

    def signature(fd):
        data = os.fstat(fd)
        return (
            data.st_dev,
            data.st_ino,
            data.st_size,
            data.st_mtime_ns,
            data.st_ctime_ns,
        )

    descriptor = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
    with os.fdopen(descriptor, "rb") as stream:
        if signature(descriptor) != expected or stream.read(4) != b"GGUF":
            return False
        stream.seek(0)
        actual = hashlib.file_digest(stream, "sha256").hexdigest()
        return actual == digest and signature(descriptor) == expected


def prepare(spec, progress=None):
    digest, size = artifact(spec)
    root = settings.MODEL_ROOT
    target = root / (digest + ".gguf")
    lock = os.open(
        root / ("." + digest + ".lock"), os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW, 0o600
    )
    with os.fdopen(lock, "r+b") as guard:
        fcntl.flock(guard, fcntl.LOCK_EX)
        if verified_file(target, digest, size):
            return target
        candidates = [spec.get("filename", "")]
        builtin = json.loads((settings.ROOT / "models.json").read_text())
        candidates.extend(
            row["filename"] for row in builtin.values() if row["sha256"] == digest
        )
        for name in candidates:
            if not isinstance(name, str) or not re.fullmatch(
                r"[A-Za-z0-9][A-Za-z0-9._-]{0,179}\.gguf", name, re.I
            ):
                continue
            previous = root / name
            if previous != target and verified_file(previous, digest, size):
                return previous
        source_url(spec.get("url"))
        partial = root / ("." + digest + ".part")
        partial.unlink(missing_ok=True)
        if shutil.disk_usage(root).free < size + 128 * 1024**2:
            raise HTTPException(507, "Model dosyası için yeterli boş disk alanı yok.")
        checksum = hashlib.sha256()
        read = 0
        started = last_report = time.monotonic()
        try:
            with download_source(spec["url"]) as source:
                length = source.getheader("Content-Length")
                if length is not None and (
                    len(length) > 20 or not length.isdecimal() or int(length) != size
                ):
                    raise HTTPException(
                        422, "Sunucudaki dosya boyutu katalogla eşleşmiyor."
                    )
                descriptor = os.open(
                    partial, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600
                )
                with os.fdopen(descriptor, "wb") as stream:
                    while block := source.read(min(BLOCK_SIZE, size - read + 1)):
                        if not read and not block.startswith(b"GGUF"):
                            raise HTTPException(422, "Dosya bir GGUF modeli değil.")
                        read += len(block)
                        if read > size:
                            raise HTTPException(
                                422, "Model dosyası kayıtlı boyutu aşıyor."
                            )
                        now = time.monotonic()
                        if now - started > 4 * 3600:
                            raise HTTPException(504, "Model indirme süresi doldu.")
                        checksum.update(block)
                        stream.write(block)
                        if progress and now - last_report >= 2:
                            progress(
                                "download",
                                f"Model indiriliyor. %{int(100 * read / size)}",
                            )
                            last_report = now
                    if read != size or checksum.hexdigest() != digest:
                        raise HTTPException(
                            422,
                            "İndirilen dosyanın boyutu veya SHA-256 özeti uyuşmuyor.",
                        )
                    stream.flush()
                    os.fsync(stream.fileno())
            os.replace(partial, target)
            from .service_settings import sync_directory

            sync_directory(root)
            if progress:
                progress("download", "Model dosyası indirildi ve doğrulandı.")
            return target
        except OSError:
            raise HTTPException(507, "Model önbelleğine dosya yazılamadı.") from None
        finally:
            partial.unlink(missing_ok=True)


def engine_name(spec):
    declared = spec["ollama_name"]
    seeded = json.loads((settings.ROOT / "models.json").read_text())["sysadmin"]
    if spec["id"] == "sysadmin" and spec["sha256"] == seeded["sha256"]:
        return declared
    prefix, sep, tag = declared.partition(":")
    return prefix + ":" + (tag + "-" if sep else "") + "pmys-" + spec["sha256"][:20]


def environment(spec):
    params = spec["parameters"]
    return {
        "AI_MODEL": engine_name(spec),
        "AI_NUM_CTX": str(params["num_ctx"]),
        "AI_NUM_PREDICT": str(params["num_predict"]),
        "AI_KEEP_ALIVE": params["keep_alive"],
    }


def selected():
    from . import model_catalog

    return model_catalog.active("ai")


def request_json(client, route, payload, timeout, optional=False):
    with client.stream("POST", route, json=payload, timeout=timeout) as response:
        if optional and response.status_code == 404:
            return None
        if response.status_code != 200:
            raise HTTPException(502, "Ollama model işlemini tamamlayamadı.")
        raw = bytearray()
        for block in response.iter_bytes(65536):
            if len(raw) + len(block) > 8 * 1024**2:
                raise HTTPException(502, "Ollama yanıtı boyut sınırını aştı.")
            raw.extend(block)
        try:
            data = json.loads(raw)
            if not isinstance(data, dict) or data.get("error"):
                raise ValueError
            return data
        except (ValueError, UnicodeError):
            raise HTTPException(
                502, "Ollama model işlemini doğrulayan bir yanıt vermedi."
            ) from None


def digest_matches(info, digest):
    lines = str(info.get("modelfile", "")).splitlines()
    return any(
        re.fullmatch(r'FROM\s+"?(?:[^"\n]*/)?sha256[-:]' + digest + r'"?\s*', line)
        for line in lines
    )


def check_endpoint(host, spec):
    try:
        with httpx.Client(
            base_url=host.rstrip("/"), trust_env=False, follow_redirects=False
        ) as client:
            info = request_json(client, "/api/show", {"model": engine_name(spec)}, 10)
    except httpx.HTTPError:
        raise HTTPException(409, "Ollama bağlantısı doğrulanamadı.") from None
    if not digest_matches(info, spec["sha256"]):
        raise HTTPException(
            409, "Yeni Ollama sunucusunda etkin modelin doğrulanmış dosyası bulunamadı."
        )


def stage_model(host, spec, path, progress):
    name = engine_name(spec)
    digest = spec["sha256"]
    with httpx.Client(
        base_url=host.rstrip("/"),
        trust_env=False,
        follow_redirects=False,
        timeout=httpx.Timeout(60, connect=5),
    ) as client:
        try:
            shown = request_json(
                client, "/api/show", {"model": name}, 15, optional=True
            )
            if shown is not None and not digest_matches(shown, digest):
                raise HTTPException(
                    409,
                    "Ollama model adı farklı bir dosyaya ait. Model deposunda ayrı bir ad seçin.",
                )
            if shown is None:
                blob = "/api/blobs/sha256:" + digest
                check = client.head(blob)
                if check.status_code == 404:
                    progress(
                        "upload", "Doğrulanmış dosya Ollama sunucusuna aktarılıyor."
                    )
                    if (
                        host.rstrip("/") == "http://ollama:11434"
                        and shutil.disk_usage(settings.MODEL_ROOT).free
                        < spec["size"] + 128 * 1024**2
                    ):
                        raise HTTPException(
                            507,
                            "Yerel Ollama modelini içe aktarmak için disk alanı yetersiz.",
                        )
                    with path.open("rb") as stream:
                        with client.stream(
                            "POST",
                            blob,
                            content=iter(lambda: stream.read(BLOCK_SIZE), b""),
                            headers={"Content-Length": str(spec["size"])},
                            timeout=300,
                        ) as upload:
                            if upload.status_code not in (200, 201):
                                raise HTTPException(
                                    502, "Ollama model dosyasını kabul etmedi."
                                )
                elif check.status_code != 200:
                    raise HTTPException(502, "Ollama model dosyası denetlenemedi.")
                progress("import", "GGUF dosyası Ollama model deposuna ekleniyor.")
                created = request_json(
                    client,
                    "/api/create",
                    {
                        "model": name,
                        "files": {"model.gguf": "sha256:" + digest},
                        "stream": False,
                    },
                    900,
                )
                if created.get("status") != "success":
                    raise HTTPException(502, "Ollama modeli içe aktaramadı.")
                shown = request_json(client, "/api/show", {"model": name}, 15)
                if not digest_matches(shown, digest):
                    raise HTTPException(
                        502, "Ollama modelinin dosya özeti doğrulanamadı."
                    )
            progress(
                "verify",
                "Modelin yüklenmesi ve deneme isteğine yanıt vermesi bekleniyor.",
            )
            params = spec["parameters"]
            options = {k: v for k, v in params.items() if k != "keep_alive"}
            options["num_predict"] = 1
            response = request_json(
                client,
                "/api/chat",
                {
                    "model": name,
                    "messages": [{"role": "user", "content": "2 + 2 ="}],
                    "options": options,
                    "keep_alive": -1 if params["keep_alive"] == "-1" else params["keep_alive"],
                    "stream": False,
                    "think": False,
                },
                360,
            )
            if response.get("done") is not True or not isinstance(
                response.get("message"), dict
            ):
                raise HTTPException(502, "Model deneme isteğini tamamlayamadı.")
        except httpx.HTTPError:
            raise HTTPException(
                502, "Ollama sunucusuyla model bağlantısı tamamlanamadı."
            ) from None
    return {"model": name, "parameters": spec["parameters"]}


PROFILE_IO = """
import json,sys
from client.services.model_profile import read_model_profile, write_model_profile
message=json.load(sys.stdin)
if message["action"]=="write":
    write_model_profile(message["profile"])
print(json.dumps(read_model_profile(),allow_nan=False))
"""


def profile_io(message):
    from .service_settings import compose

    path = settings.DATA / "compose.yaml"
    args = compose(path) + ["exec", "-T", "pmys-ai", "python", "-c", PROFILE_IO]
    try:
        result = subprocess.run(
            args,
            input=json.dumps(message),
            text=True,
            capture_output=True,
            check=True,
            timeout=20,
        )
        if len(result.stdout) > 8192:
            raise ValueError
        profile = json.loads(result.stdout)
        if message["action"] == "write" and profile != message["profile"]:
            raise ValueError
        return profile
    except (OSError, ValueError, subprocess.SubprocessError):
        raise HTTPException(
            503, "Yapay zekâ hizmetinin ortak model profiline erişilemedi."
        ) from None


def mark(spec):
    fields = {k: spec[k] for k in ("id", "sha256", "ollama_name", "parameters")}
    return hashlib.sha256(
        json.dumps(fields, sort_keys=True, separators=(",", ":")).encode()
    ).hexdigest()


def snapshot_path():
    return settings.DATA / "model-runtime.pending"


def finish():
    from .service_settings import sync_directory

    if snapshot_path().exists():
        snapshot_path().unlink()
        sync_directory(settings.DATA)


def restore(spec):
    path = snapshot_path()
    if not path.exists():
        return
    state = json.loads(path.read_text())
    identity = mark(spec)
    if identity == state["after_key"]:
        profile = state["after"]
    elif identity == state["before_key"]:
        profile = state["before"]
    else:
        raise HTTPException(
            409, "Bekleyen model geçişi kayıtlı model seçimiyle eşleşmiyor."
        )
    profile_io({"action": "write", "profile": profile})
    finish()


def apply_profile(old_spec, spec, progress, installing=False):
    from . import database, system_settings
    from .service_settings import atomic_write

    if not installing and "ai" not in database.state("installed_modules", []):
        return {"installed": False}
    if snapshot_path().exists():
        raise HTTPException(409, "Önceki model geçişi henüz tamamlanmadı.")
    progress("prepare", "Model dosyasının boyutu ve SHA-256 özeti doğrulanıyor.")
    before = profile_io({"action": "read"})
    path = prepare(spec, progress)
    host = system_settings.effective_values()["AI_HOST"]
    profile = stage_model(host, spec, path, progress)
    if before == profile:
        return {"installed": True, "model": profile["model"]}
    snapshot = {
        "before_key": mark(old_spec),
        "after_key": mark(spec),
        "before": before,
        "after": profile,
    }
    atomic_write(snapshot_path(), json.dumps(snapshot, allow_nan=False).encode())
    try:
        profile_io({"action": "write", "profile": profile})
    except Exception:
        profile_io({"action": "write", "profile": before})
        finish()
        raise
    if installing:
        finish()
    return {"installed": True, "model": profile["model"]}


def activate(old_spec, new_spec, progress=None):
    return apply_profile(old_spec, new_spec, progress or (lambda stage, message: None))


def install(progress):
    spec = selected()
    return apply_profile(spec, spec, progress, installing=True)
