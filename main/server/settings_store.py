import fcntl
import json
import os
import tempfile
from contextlib import contextmanager
from functools import lru_cache

from fastapi import HTTPException

from . import security, settings


def _path(name):
    return settings.DATA / (name + ".sealed")


@lru_cache(maxsize=4)
def _decode(path, inode, modified):
    return json.loads(security.unseal(path.read_text(encoding="utf-8")))


def read(name="system-settings"):
    path = _path(name)
    try:
        stat = path.stat()
    except FileNotFoundError:
        return None
    return _decode(path, stat.st_ino, stat.st_mtime_ns)


def write(name, value):
    path = _path(name)
    encrypted = security.seal(json.dumps(value, ensure_ascii=False))
    with tempfile.NamedTemporaryFile(
        dir=settings.DATA, mode="w", encoding="utf-8", delete=False
    ) as stream:
        temporary = stream.name
        try:
            stream.write(encrypted)
            stream.flush()
            os.fsync(stream.fileno())
            os.replace(temporary, path)
            sync_directory()
        finally:
            if os.path.exists(temporary):
                os.unlink(temporary)


def sync_directory():
    descriptor = os.open(settings.DATA, os.O_DIRECTORY)
    try:
        os.fsync(descriptor)
    finally:
        os.close(descriptor)


def clear_journal():
    _path("settings-pending").unlink(missing_ok=True)
    sync_directory()


def current():
    return read() or {"revision": 0, "values": {}}


def option(key, default):
    return current()["values"].get(key, default)


@contextmanager
def edit_lock(wait=False):
    descriptor = os.open(settings.DATA / "system-settings.lock", os.O_CREAT | os.O_RDWR, 0o600)
    try:
        try:
            fcntl.flock(descriptor, fcntl.LOCK_EX if wait else fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise HTTPException(
                409, "Başka bir ayar veya kurulum işlemi sürüyor. Biraz sonra yeniden deneyin."
            ) from None
        yield
    finally:
        os.close(descriptor)
