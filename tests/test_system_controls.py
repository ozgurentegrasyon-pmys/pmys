import json
import os
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import Mock, patch

import httpx
from fastapi import HTTPException

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "main"))


class SystemControls(TestCase):
    def setUp(self):
        root = Path(self.enterContext(TemporaryDirectory()))
        with patch.dict(os.environ, {"PMYS_DATA_DIR": str(root)}):
            from server import database, deployment, model_catalog, model_runtime
            from server import (
                service_settings,
                settings,
                settings_store,
                system_settings,
            )

        self.enterContext(
            patch.multiple(
                settings,
                DATA=root,
                DATABASE=root / "test.sqlite",
                MODEL_ROOT=root / "models",
            )
        )
        settings.MODEL_ROOT.mkdir(exist_ok=True)
        self.db = database
        self.installer = deployment
        self.models = model_catalog
        self.runtime = model_runtime
        self.services = service_settings
        self.settings = settings
        self.store = settings_store
        self.system = system_settings
        self.compose = root / "compose.yaml"
        database.initialize()

    def rejected(self, code, function, *args):
        with self.assertRaises(HTTPException) as failure:
            function(*args)
        self.assertEqual(failure.exception.status_code, code)

    def manifest(self, *modules):
        generated = self.installer.compose_document(list(modules))
        self.compose.write_text(self.installer.serialize_compose(generated))
        return self.compose.read_text()

    def test_directory_listener_requires_explicit_lan_address(self):
        def services():
            return self.installer.compose_document(["policy"])["services"]

        self.assertNotIn("ports", services()["ldap"])
        address = self.settings.DATA / "ldap-listen-address"
        address.write_text("10.23.45.67\n")
        generated = services()
        self.assertEqual(generated["ldap"]["ports"], ["10.23.45.67:636:636/tcp"])
        self.assertEqual(generated["ldap"]["environment"]["PMYS_LDAP_TLS"], "1")
        self.assertNotIn("PMYS_LDAP_TLS", generated["pmys-policy"]["environment"])
        for invalid in ("0.0.0.0", "8.8.8.8", "10.23.45.67:389", "224.0.0.1"):
            with self.subTest(address=invalid), self.assertRaises(ValueError):
                address.write_text(invalid)
                services()

    def test_bad_connection_values_leave_previous_settings(self):
        self.system.update(0, {"PMYS_SITE_NAME": "Deneme"}, "test")
        for key, value in (
            ("PMYS_PUBLIC_URL", "https://panel.example.org?"),
            ("PMYS_PUBLIC_URL", "https://panel.example.org#"),
            ("PMYS_PUBLIC_URL", "https://panel.example.org:"),
            ("PMYS_PUBLIC_URL", "http://999.123.1.1"),
            ("PMYS_VNC_GATEWAY_URL", "https://panel.example.org../vnc"),
            ("AI_HOST", "http://ollama:"),
            ("REDIS_HOST", "redis.."),
            ("LDAP_ORG_BASE_OU", "ou="),
            ("POSTGRES_PASSWORD", "    "),
            ("REDIS_PASSWORD", "    "),
            ("PMYS_HEALTH_TIMEOUT", True),
            ("SQLITE_PATH", "test"),
        ):
            with self.subTest(key=key, value=value):
                self.rejected(422, self.system.update, 1, {key: value}, "test")
        self.assertEqual(
            self.store.current(),
            {"revision": 1, "values": {"PMYS_SITE_NAME": "Deneme"}},
        )
        self.assertIsNone(self.store.read("settings-pending"))

    def test_check_module_identity_before_switching_routes(self):
        self.db.set_state("installed_modules", ["policy"])
        key = "PMYS_POLICY_URL"
        target = "http://pmys-policy:8091"
        for response in (
            httpx.Response(200, text="<html>Giriş</html>"),
            httpx.Response(200, json=["policy"]),
            httpx.Response(200, json={"ok": False, "module": "policy"}),
            httpx.Response(200, json={"ok": True, "module": "aeks"}),
            httpx.Response(503, json={"ok": True, "module": "policy"}),
        ):
            with (
                self.subTest(response=response),
                patch.object(httpx, "get", return_value=response),
            ):
                self.rejected(422, self.system.update, 0, {key: target}, "test")
                self.assertEqual(self.store.current()["revision"], 0)
        valid = httpx.Response(200, json={"ok": True, "module": "policy"})
        with patch.object(httpx, "get", return_value=valid) as probe:
            self.system.update(0, {key: target + "/"}, "test")
            self.assertEqual(probe.call_args.args[0], target + "/health")
        self.assertEqual(self.settings.module_url("policy"), target)

    def test_model_metadata_matches_runtime_before_publication(self):
        original = self.models.active("kvkk")
        for values in (
            {"size": 1},
            {"size": 4},
            {"size": self.runtime.MAX_BYTES + 1},
            {"url": "https://host..example/download"},
            {"url": "https://-host.example/download"},
            {"url": "https://host.example:/download"},
            {"url": "https://host.example/download#"},
        ):
            with self.subTest(values=values):
                self.rejected(422, self.models.update, 0, {"upsert": original | values}, "test")
        self.assertEqual(self.models.current()["revision"], 0)
        source = "https://models.example.org/file?download=1"
        update = original | {"url": source, "sha256": original["sha256"].upper()}
        self.models.update(0, {"upsert": update}, "test")
        received = self.models.agent_entry("compliance-kvkk", ["compliance"])
        self.assertEqual(received["url"], source)
        self.assertEqual(received["sha256"], original["sha256"])

    def test_service_settings_are_shared_with_workers_and_radius(self):
        original = self.manifest(*self.settings.MODULES)
        password = "pg-$$-test-$-#-:%"
        changes = {
            "POSTGRES_PASSWORD": password,
            "POSTGRES_HOST": "db.example.org",
            "POSTGRES_DB_AEKS": "aeks_test",
            "REDIS_DB": 4,
            "RABBITMQ_PORT": 5673,
            "LDAP_SYNC_INTERVAL": 120,
            "AI_MAX_READ_TIMEOUT": 220,
        }
        with (
            patch.object(
                self.services,
                "running_services",
                return_value=set(self.services.decoded_document(original)["services"]),
            ),
            patch.object(self.services, "check_targets"),
            patch.object(self.services, "run"),
            patch.object(self.services, "wait_for_services") as wait,
        ):
            result = self.system.update(0, changes, "test")
        services = self.services.decoded_document(self.compose.read_text())["services"]
        for name, service in services.items():
            env = service.get("environment", {})
            module = env.get("PMYS_MODULE_ID")
            if module or name == "radius":
                self.assertEqual(env["POSTGRES_PASSWORD"], password)
                self.assertEqual(env["POSTGRES_HOST"], changes["POSTGRES_HOST"])
                self.assertIn(name, wait.call_args.args[1])
            if module == "policy":
                self.assertEqual(env["RABBITMQ_PORT"], "5673")
                self.assertEqual(env["LDAP_SYNC_INTERVAL"], "120")
            if module == "ai":
                self.assertEqual(env["AI_MAX_READ_TIMEOUT"], "220")
        self.assertEqual(services["radius"]["environment"]["POSTGRES_DB"], "aeks_test")
        self.assertEqual(
            services["pmys-compliance"]["environment"]["REDIS_URL"],
            "redis://redis:6379/4",
        )
        self.assertNotIn(password, json.dumps(result))
        self.assertNotIn(password, (self.compose.parent / "system-settings.sealed").read_text())
        self.assertFalse(self.services.journal_path().exists())

    def test_failed_service_health_check_restores_configuration(self):
        original = self.manifest("policy")
        with (
            patch.object(self.services, "running_services", return_value={"pmys-policy"}),
            patch.object(self.services, "run"),
            patch.object(
                self.services,
                "wait_for_services",
                side_effect=[HTTPException(409, "test"), None],
            ) as wait,
        ):
            self.rejected(409, self.system.update, 0, {"LDAP_SYNC_INTERVAL": 111}, "test")
        self.assertEqual(wait.call_count, 2)
        self.assertEqual(self.compose.read_text(), original)
        self.assertEqual(self.store.current()["revision"], 0)
        self.assertFalse(self.services.journal_path().exists())
        self.assertIsNone(self.store.read("settings-pending"))

    def test_installer_thread_failure_unlocks_settings(self):
        with patch.object(self.installer.threading.Thread, "start", side_effect=RuntimeError):
            self.rejected(503, self.installer.begin, ["policy"], False)
        with self.db.connection() as db:
            row = db.execute("SELECT status,finished FROM installations").fetchone()
        self.assertEqual(row["status"], "failed")
        self.assertIsNotNone(row["finished"])
        self.assertEqual(self.system.update(0, {"PMYS_SITE_NAME": "Yeni"}, "test")["revision"], 1)

    def start_job(self):
        with patch.object(self.installer.threading.Thread, "start"):
            job = self.installer.begin(["aeks"], False)["id"]
        self.enterContext(patch.object(self.installer, "preflight", return_value={"ready": True}))
        self.enterContext(
            patch.object(self.installer.subprocess, "run", return_value=Mock(stdout="1"))
        )
        return job

    def job_status(self):
        with self.db.connection() as db:
            return db.execute("SELECT status FROM installations").fetchone()[0]

    def test_failed_pull_keeps_existing_manifest(self):
        self.db.set_state("installed_modules", ["policy"])
        previous = self.manifest("policy")
        job = self.start_job()
        with patch.object(self.installer, "execute", side_effect=RuntimeError("test")) as run:
            self.installer.install(job, ["aeks"], True)
        self.assertEqual(run.call_args.args[1][-1], "pull")
        self.assertEqual(self.compose.read_text(), previous)
        self.assertEqual(self.db.state("installed_modules"), ["policy"])
        self.assertEqual(self.job_status(), "failed")

    def test_failed_module_start_restores_only_running_services(self):
        self.db.set_state("installed_modules", ["policy"])
        previous = self.manifest("policy")
        job = self.start_job()
        with (
            patch.object(
                self.services,
                "running_services",
                return_value={"pmys-policy", "postgres"},
            ),
            patch.object(self.installer, "execute", side_effect=[None, RuntimeError("test")]),
            patch.object(self.services, "wait_for_services") as restore,
        ):
            self.installer.install(job, ["aeks"], False)
        restore.assert_called_once_with(self.compose, ["pmys-policy", "postgres"])
        self.assertEqual(self.compose.read_text(), previous)
        self.assertEqual(self.db.state("installed_modules"), ["policy"])

    def test_running_install_blocks_settings_and_model_writes_until_completion(self):
        job = self.start_job()
        change = {"upsert": self.models.active("kvkk") | {"title": "Deneme"}}
        self.rejected(409, self.system.update, 0, {"PMYS_SITE_NAME": "Yeni"}, "test")
        self.rejected(409, self.models.update, 0, change, "test")
        self.rejected(409, self.installer.begin, ["ai"])
        with patch.object(self.installer, "execute"):
            self.installer.install(job, ["aeks"], False)
        self.assertEqual(self.job_status(), "succeeded")
        self.assertEqual(self.db.state("installed_modules"), ["aeks"])
        self.assertEqual(self.system.document()["extensions"][0]["key"], "radius")
        self.models.update(0, change, "test")
        self.assertEqual(self.models.active("kvkk")["title"], "Deneme")
