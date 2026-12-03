import base64
import hashlib
import hmac
import secrets
import time
from urllib.parse import urlsplit

from fastapi import HTTPException, Request
from cryptography.fernet import Fernet

from . import database, settings


def secret_cipher():
    key = hashlib.sha256((settings.RUNTIME["internal_token"] + ":task-storage").encode()).digest()
    return Fernet(base64.urlsafe_b64encode(key))


def seal(value):
    return "enc:v1:" + secret_cipher().encrypt(value.encode()).decode()


def unseal(value):
    if value and value.startswith("enc:v1:"):
        return secret_cipher().decrypt(value[7:].encode()).decode()
    return value


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()


def hash_password(password):
    salt = secrets.token_bytes(16)
    value = hashlib.scrypt(password.encode(), salt=salt, n=16384, r=8, p=1)
    return base64.b64encode(salt + value).decode()


def verify_password(password, encoded):
    try:
        value = base64.b64decode(encoded)
        actual = hashlib.scrypt(password.encode(), salt=value[:16], n=16384, r=8, p=1)
        return hmac.compare_digest(actual, value[16:])
    except (ValueError, TypeError):
        return False


def internal(request: Request):
    if not hmac.compare_digest(request.headers.get("x-pmys-internal", ""), settings.INTERNAL_TOKEN):
        raise HTTPException(401, "Servis kimliği doğrulanamadı")


def admin(request: Request):
    token = request.cookies.get("pmys_session", "")
    with database.connection() as db:
        user = db.execute(
            "SELECT users.id,username,csrf,can_manage_settings FROM sessions JOIN users ON users.id=sessions.user_id WHERE token_hash=? AND expires>?",
            (digest(token), time.time()),
        ).fetchone()
    if not user:
        raise HTTPException(401, "Oturum açmanız gerekiyor")
    if request.method not in ("GET", "HEAD", "OPTIONS"):
        origin = request.headers.get("origin")
        expected_host = request.headers.get("host", "")
        if origin and urlsplit(origin).netloc != expected_host:
            raise HTTPException(403, "İstek kaynağı doğrulanamadı")
        supplied = request.headers.get("x-pmys-csrf", "")
        trusted_form = (
            request.url.path.startswith("/apps/")
            and origin
            and urlsplit(origin).netloc == expected_host
            and request.headers.get("sec-fetch-site") == "same-origin"
        )
        if not trusted_form and not hmac.compare_digest(supplied, user["csrf"]):
            raise HTTPException(403, "Oturum doğrulaması eksik")
    return {**dict(user), "can_manage_settings": bool(user["can_manage_settings"])}


def settings_admin(request: Request):
    user = admin(request)
    if not user["can_manage_settings"]:
        raise HTTPException(403, "Sistem ayarlarını yalnızca yönetici düzenleyebilir.")
    return user


def agent(request: Request):
    value = request.headers.get("authorization", "")
    if not value.startswith("Bearer "):
        raise HTTPException(401, "Ajan kimliği gerekli")
    with database.connection() as db:
        row = db.execute(
            "SELECT * FROM devices WHERE token_hash=?", (digest(value[7:]),)
        ).fetchone()
    if not row:
        raise HTTPException(401, "Ajan kimliği doğrulanamadı")
    return dict(row)
