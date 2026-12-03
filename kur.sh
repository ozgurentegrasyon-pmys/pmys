#!/bin/sh
set -eu
cd "$(dirname "$0")"
umask 077

if [ ! -f .env ]; then
    address=${1:-http://localhost:8080}
    python3 - "$address" <<'PY'
import os
import secrets
import sys
from urllib.parse import urlsplit

address = sys.argv[1].rstrip("/")
url = urlsplit(address)
if (url.scheme not in {"http", "https"} or not url.hostname or url.username is not None
        or url.path or url.query or url.fragment
        or any(c not in "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-:[]/" for c in address)):
    sys.exit("Sunucu adresini http:// veya https:// ile girin.")
try:
    url.port
except ValueError:
    sys.exit("Bağlantı noktası geçersiz.")
with open(".env", "x", encoding="utf-8", opener=lambda path, flags: os.open(path, flags, 0o600)) as stream:
    stream.write(f"PMYS_PUBLIC_URL={address}\nPMYS_SETUP_TOKEN={secrets.token_urlsafe(36)}\n")
    if url.hostname in {"localhost", "127.0.0.1"}:
        stream.write("PMYS_BIND_ADDRESS=127.0.0.1\n")
PY
elif [ "$#" -gt 0 ] && ! grep -Fxq "PMYS_PUBLIC_URL=${1%/}" .env; then
    echo 'Kayıtlı sunucu adresini .env dosyasından değiştirebilirsiniz.' >&2
    exit 1
fi

docker compose up -d --wait
