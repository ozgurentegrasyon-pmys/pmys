import hashlib
import io
import os
import sys
import tempfile
from contextlib import contextmanager
from pathlib import Path
from unittest import TestCase
from unittest.mock import patch

from fastapi import HTTPException

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "main"))


class Transfer(io.BytesIO):
    def getheader(self, name):
        return None


class ModelFilesTest(TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        with patch.dict(os.environ, {"PMYS_DATA_DIR": directory.name}):
            from server import model_runtime
        self.runtime = model_runtime
        self.enterContext(patch.object(model_runtime.settings, "MODEL_ROOT", self.root))
        self.data = b"GGUF" + b"fixture" * 123
        self.spec = {
            "size": len(self.data),
            "sha256": hashlib.sha256(self.data).hexdigest(),
            "filename": "fixture.gguf",
            "url": "https://example.org/model.gguf",
        }

    @contextmanager
    def source(self, content):
        with patch.object(self.runtime, "download_source", return_value=Transfer(content)):
            yield

    def test_verified_cache_survives_metadata_and_url_changes(self):
        with self.source(self.data):
            saved = self.runtime.prepare(self.spec)
        self.assertEqual(saved.read_bytes(), self.data)
        renamed = self.spec | {
            "filename": "renamed.gguf",
            "url": "https://other.example/model.gguf",
        }
        with patch.object(
            self.runtime,
            "download_source",
            side_effect=AssertionError("Önbellekteki dosya tekrar indirildi"),
        ):
            self.assertEqual(self.runtime.prepare(renamed), saved)

    def test_damaged_or_oversized_download_never_replaces_existing_file(self):
        target = self.root / (self.spec["sha256"] + ".gguf")
        target.write_bytes(b"existing cache entry")
        for damaged in (
            b"ZZZZ" + self.data[4:],
            self.data[:-1],
            self.data + b"x",
            self.data[:4] + b"x" * (len(self.data) - 4),
        ):
            with (
                self.subTest(size=len(damaged)),
                self.source(damaged),
                self.assertRaises(HTTPException) as error,
            ):
                self.runtime.prepare(self.spec)
            self.assertEqual(error.exception.status_code, 422)
            self.assertEqual(target.read_bytes(), b"existing cache entry")
            self.assertEqual(list(self.root.glob("*.part")), [])

    def test_resident_model_profile_verifies_with_ollama_numeric_keep_alive(self):
        from server.model_catalog import parameter_schema, validate_model

        params = {field["key"]: field["default"] for field in parameter_schema("ai")}
        spec = {
            **self.spec,
            "id": "preload",
            "module": "ai",
            "title": "Model",
            "ollama_name": "preload",
            "parameters": params,
        }
        self.assertEqual(validate_model(spec)["parameters"]["keep_alive"], "-1")
        with patch.object(
            self.runtime,
            "request_json",
            side_effect=[
                {"modelfile": "FROM sha256-" + spec["sha256"]},
                {"done": True, "message": {}},
            ],
        ) as send:
            profile = self.runtime.stage_model(
                "http://ollama:11434", spec, self.root, lambda *args: None
            )
        self.assertEqual(send.call_args.args[2]["keep_alive"], -1)
        self.assertEqual(profile["parameters"]["keep_alive"], "-1")
