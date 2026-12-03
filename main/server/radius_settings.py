from urllib.parse import quote

import httpx
from fastapi import HTTPException

from . import database, settings


FIELDS = (
    (
        "ap_ip",
        "Erişim noktası IPv4 adresi",
        "text",
        "FreeRADIUS bu adresi bir ağ erişim cihazı olarak tanır.",
    ),
    (
        "switch_ip",
        "Ağ anahtarı IPv4 adresi",
        "text",
        "FreeRADIUS cihaz kaydı ve AEKS yetkilendirme bildirimlerinin hedefidir.",
    ),
    (
        "firewall_ip",
        "Güvenlik duvarı IPv4 adresi",
        "text",
        "FreeRADIUS bu adresi bir ağ erişim cihazı olarak tanır.",
    ),
    (
        "coa_port",
        "Yetkilendirme değişikliği (CoA) portu",
        "integer",
        "AEKS, ağ anahtarına yetkilendirme bildirimlerini bu porttan gönderir.",
    ),
    (
        "shared_secret_key",
        "RADIUS ve CoA paylaşılan anahtarı",
        "password",
        "FreeRADIUS ve AEKS kullanır. Boş bırakıldığında kayıtlı anahtar korunur.",
    ),
)


def _request(method, payload=None, actor=None):
    headers = {"X-PMYS-Internal": settings.INTERNAL_TOKEN}
    if actor is not None:
        headers["X-PMYS-Actor"] = quote(actor, safe="")
    try:
        with httpx.Client(timeout=8, trust_env=False, follow_redirects=False) as client:
            response = client.request(
                method,
                settings.module_url("aeks") + "/internal/radius-settings",
                headers=headers,
                json=payload,
            )
    except httpx.HTTPError:
        raise HTTPException(503, "AEKS ağ ayarlarına ulaşılamadı.") from None
    if response.status_code == 409:
        raise HTTPException(409, "Ağ ayarları değişti. Güncel değerleri yükleyip yeniden deneyin.")
    if response.status_code == 422:
        raise HTTPException(
            422, "Tekil IPv4 adreslerini, CoA portunu ve paylaşılan anahtar biçimini kontrol edin."
        )
    if response.status_code != 200:
        raise HTTPException(503, "AEKS ağ ayarları alınamadı.")
    try:
        data = response.json()
        revision = data["revision"]
        if type(revision) is not int or revision < 0 or type(data["has_shared_secret"]) is not bool:
            raise ValueError
        fields = []
        for key, label, kind, help_text in FIELDS:
            field = {"key": key, "label": label, "type": kind, "help": help_text}
            if kind == "password":
                field.update(configured=data["has_shared_secret"], maxLength=255)
            elif kind == "integer":
                value = data[key]
                if value is not None and type(value) is not int:
                    raise ValueError
                field.update(value=value, min=1, max=65535, nullable=True)
            else:
                if not isinstance(data[key], str):
                    raise ValueError
                field.update(value=data[key], optional=True)
            fields.append(field)
    except (TypeError, KeyError, ValueError):
        raise HTTPException(503, "AEKS geçerli bir ayar yanıtı döndürmedi.") from None
    return {
        "revision": revision,
        "groups": [{"key": "radius", "label": "Ağ ve RADIUS", "fields": fields}],
    }


def get_document():
    return _request("GET")


def update_document(revision, changes, actor):
    if type(revision) is not int or revision < 0 or not isinstance(changes, dict):
        raise HTTPException(422, "Geçerli bir sürüm ve değişiklik listesi gerekli.")
    if changes.keys() - {key for key, *_ in FIELDS}:
        raise HTTPException(422, "Tanınmayan ağ ayarı.")
    document = _request("PATCH", {"revision": revision, **changes}, actor)
    if document["revision"] != revision:
        database.audit(actor, "radius.settings.update", ", ".join(sorted(changes)))
    return document
