from copy import deepcopy
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch
import json
import os
import secrets
import sys
import time

from fastapi import HTTPException
from fastapi.testclient import TestClient

SOURCE = Path(__file__).resolve().parents[1] / "main"
sys.path.insert(0, str(SOURCE))


class ModelRepositoryTests(TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        folder = Path(directory.name)
        with patch.dict(os.environ, {"PMYS_DATA_DIR": str(folder)}):
            from server import app, database, model_catalog, security, settings
        self.database = database
        self.catalog = model_catalog
        self.security = security
        for name, value in (
            ("DATA", folder),
            ("DATABASE", folder / "test.sqlite"),
            ("MODEL_ROOT", folder / "models"),
        ):
            context = patch.object(settings, name, value)
            context.start()
            self.addCleanup(context.stop)
        database.initialize()
        self.client = TestClient(app.app)
        self.addCleanup(self.client.close)
        self.token = secrets.token_urlsafe(24)
        with database.connection(True) as db:
            for name, allowed in (("admin", 1), ("okur", 0)):
                db.execute(
                    "INSERT INTO users(username,password,created,can_manage_settings) VALUES(?,?,0,?)",
                    (name, security.hash_password(self.token), allowed),
                )
        self.auth = self.login("admin")

    def login(self, name):
        login = self.client.post("/api/auth/login", json={"username": name, "password": self.token})
        login.raise_for_status()
        return {"X-PMYS-CSRF": login.json()["csrf"]}

    def submit(self, revision, **changes):
        return self.client.patch(
            "/api/model-repository", json={"revision": revision, **changes}, headers=self.auth
        )

    def snapshot(self):
        response = self.client.get("/api/model-repository")
        response.raise_for_status()
        return response.json()

    def test_add_assign_edit_and_delete(self):
        initial = self.snapshot()
        self.assertTrue(initial["can_manage"])
        self.assertEqual(3, len(initial["models"]))
        kvkk = next(m for m in initial["models"] if m["id"] == "compliance-kvkk")
        other = deepcopy(kvkk)
        other.update(id="yeni-kvkk", title="Yedek", url="https://models.example.org/kvkk.gguf")
        other["parameters"]["num_threads"] = 2
        self.submit(0, upsert=other, assignments={"kvkk": other["id"]}).raise_for_status()
        self.assertEqual(self.submit(0, upsert=other).status_code, 409)
        self.assertEqual(self.submit(1, remove=other["id"]).status_code, 409)
        self.assertEqual(self.catalog.active("kvkk")["parameters"]["num_threads"], 2)
        self.assertEqual(self.submit(1, assignments={"ai": other["id"]}).status_code, 422)
        self.submit(1, remove=other["id"], assignments={"kvkk": kvkk["id"]}).raise_for_status()
        self.assertEqual(initial["models"], self.snapshot()["models"])
        self.assertTrue(
            any(row["action"] == "model_repository" for row in self.client.get("/api/audit").json())
        )

    def test_agent_alias_and_assignment_enforcement(self):
        record = self.snapshot()
        row = deepcopy(next(m for m in record["models"] if m["id"] == "compliance-rekabet"))
        row.update(id="model-diger", url="https://models.example.org/dosya.gguf")
        self.submit(0, upsert=row, assignments={"kvkk": row["id"]}).raise_for_status()
        with self.database.connection(True) as db:
            db.execute(
                "INSERT INTO devices(id,machine_id,token_hash,name,modules,last_seen,created) VALUES('d','machine',?,'test',?,0,0)",
                (self.security.digest(self.token), json.dumps(["compliance"])),
            )
        headers = {"Authorization": "Bearer " + self.token}
        for key in ("compliance-kvkk", row["id"]):
            result = self.client.get("/api/agent/models/" + key, headers=headers)
            result.raise_for_status()
            self.assertEqual(result.json()["id"], key)
            self.assertEqual(result.json()["model_id"], row["id"])
            self.assertEqual(result.json()["url"], row["url"])
        self.assertEqual(
            self.client.get("/api/agent/models/sysadmin", headers=headers).status_code, 404
        )
        self.assertEqual(self.client.get("/api/agent/models/compliance-kvkk").status_code, 401)
        with self.database.connection(True) as db:
            db.execute("UPDATE devices SET modules='[]' WHERE id='d'")
        self.assertEqual(
            self.client.get("/api/agent/models/compliance-kvkk", headers=headers).status_code, 404
        )

    def test_read_only_and_validation(self):
        self.assertEqual(
            self.client.patch("/api/model-repository", json={"revision": 0}).status_code, 403
        )
        m = self.snapshot()["models"][0]
        for changes in (
            {"filename": "../bad.gguf"},
            {"url": "file:///tmp/file.gguf"},
            {"sha256": "x"},
            {"size": True},
            {"parameters": m["parameters"] | {"num_ctx": False}},
        ):
            self.assertEqual(self.submit(0, upsert=m | changes).status_code, 422)
        self.assertEqual(self.snapshot()["revision"], 0)
        self.auth = self.login("okur")
        self.assertFalse(self.snapshot()["can_manage"])
        self.assertEqual(self.submit(0, upsert=m).status_code, 403)
        self.client.cookies.clear()
        self.assertEqual(self.client.get("/api/model-repository").status_code, 401)

    def test_async_activation_failure_preserves_prior_revision(self):
        from server import model_runtime

        self.database.set_state("installed_modules", ["ai"])
        row = deepcopy(self.catalog.active("ai"))
        old = deepcopy(row)
        row["parameters"]["temperature"] = 0.45
        with (
            patch.object(
                model_runtime, "activate", side_effect=HTTPException(422, "Dosya doğrulanamadı.")
            ),
            patch.object(model_runtime, "restore") as restore,
        ):
            response = self.submit(0, upsert=row)
            self.assertEqual(response.status_code, 202)
            for _ in range(100):
                state = self.snapshot()
                if state["operation"]["status"] != "running":
                    break
                time.sleep(0.02)
            self.assertEqual(state["operation"]["status"], "failed")
            self.assertEqual(self.catalog.active("ai"), old)
            self.assertEqual(state["revision"], 0)
            restore.assert_called_once_with(old)
        with (
            patch.object(model_runtime, "activate") as activate,
            patch.object(model_runtime, "finish"),
        ):
            self.assertEqual(self.submit(0, upsert=row).status_code, 202)
            for _ in range(100):
                state = self.snapshot()
                if state["operation"]["status"] != "running":
                    break
                time.sleep(0.02)
            self.assertEqual(state["revision"], 1)
            self.assertEqual(state["operation"]["status"], "succeeded")
            self.assertEqual(self.catalog.active("ai"), row)
            activate.assert_called_once()

    def test_catalog_reads_previous_installation_settings_once(self):
        from server import settings_store

        settings_store.write(
            "system-settings",
            {"revision": 1, "values": {"AI_NUM_CTX": 8192, "AI_MODEL": "gecmis:latest"}},
        )
        self.assertEqual(self.catalog.active("ai")["parameters"]["num_ctx"], 8192)
        self.assertEqual(self.catalog.active("ai")["ollama_name"], "gecmis:latest")
        settings_store.write("system-settings", {"revision": 2, "values": {"AI_NUM_CTX": 4096}})
        self.assertEqual(self.catalog.active("ai")["parameters"]["num_ctx"], 8192)
