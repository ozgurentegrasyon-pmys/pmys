import os
import re
import secrets
import sys
import tempfile
import time
from pathlib import Path
from unittest import TestCase, main
from unittest.mock import patch

from fastapi.testclient import TestClient

SOURCE = Path(__file__).resolve().parents[1] / "main"
sys.path.insert(0, str(SOURCE))


class PanelContracts(TestCase):
    @classmethod
    def setUpClass(cls):
        temporary = tempfile.TemporaryDirectory()
        cls.addClassCleanup(temporary.cleanup)
        setup_token = secrets.token_urlsafe(32)
        environment = patch.dict(
            os.environ,
            {
                "PMYS_DATA_DIR": temporary.name,
                "PMYS_SETUP_TOKEN": setup_token,
                "PMYS_WEB_ROOT": str(SOURCE / "web" / "out"),
                "PMYS_PULL_IMAGES": "false",
            },
        )
        environment.start()
        cls.addClassCleanup(environment.stop)
        from server import app, database, settings

        folder = Path(temporary.name)
        overrides = patch.multiple(
            settings,
            DATA=folder,
            DATABASE=folder / "pmys.sqlite3",
            SETUP_TOKEN=setup_token,
            WEB_ROOT=SOURCE / "web" / "out",
            MODEL_ROOT=folder / "models",
            PULL_IMAGES=False,
        )
        overrides.start()
        cls.addClassCleanup(overrides.stop)
        cls.database = database
        database.initialize()
        cls.client = TestClient(app.app)
        cls.addClassCleanup(cls.client.close)
        credentials = {
            "username": "fixture-admin",
            "password": secrets.token_urlsafe(32),
            "setup_token": setup_token,
        }
        cls.client.post("/api/setup", json=credentials).raise_for_status()
        cls.auth = {
            "X-PMYS-CSRF": cls.client.post("/api/auth/login", json=credentials).json()["csrf"]
        }
        key = cls.client.post("/api/enrollment-keys", headers=cls.auth).json()["key"]
        cls.device = cls.client.post(
            "/api/agent/enroll",
            json={
                "enrollment_key": key,
                "machine_id": "fixture-id-1",
                "inventory": {"hostname": "fixture-client"},
            },
        ).json()

    def test_each_module_method_has_a_unique_operation_id(self):
        paths = self.client.app.openapi()["paths"]
        operations = []
        for path in ("/api/modules/{module}/{path}", "/apps/{module}/{path}"):
            methods = paths[path]
            self.assertEqual(set(methods), {"get", "post", "put", "patch", "delete", "head"})
            operations.extend(info["operationId"] for info in methods.values())
        self.assertEqual(len(operations), len(set(operations)))

    def test_gateway_reuses_trust_store_without_sharing_session_cookies(self):
        import ssl

        import httpx
        from server import app

        sessions = []

        async def respond(client, method, url, **kwargs):
            self.assertFalse(client.cookies)
            client.cookies.set("module-session", "fixture")
            sessions.append(client)
            return httpx.Response(200, json={"ok": True})

        original = httpx.AsyncClient
        with (
            patch.object(app.database, "state", return_value=["aeks", "compliance"]),
            patch.object(original, "request", new=respond),
            patch.object(app.httpx, "AsyncClient", wraps=original) as create,
        ):
            for route in (
                "/apps/aeks/devices/all/",
                "/apps/compliance/clients/",
                "/apps/aeks/devices/",
            ):
                self.assertEqual(self.client.get(route).status_code, 200)
        self.assertEqual(len({id(client) for client in sessions}), 3)
        contexts = [call.kwargs.get("verify") for call in create.call_args_list]
        self.assertEqual(len(contexts), 3)
        self.assertIsInstance(contexts[0], ssl.SSLContext)
        self.assertTrue(all(context is contexts[0] for context in contexts))
        self.assertTrue(contexts[0].check_hostname)
        self.assertEqual(contexts[0].verify_mode, ssl.CERT_REQUIRED)

    def test_compliance_gateway_keeps_peer_and_session_separate(self):
        from unittest.mock import AsyncMock

        import httpx
        from server import app

        response = httpx.Response(200, json={"ok": True})
        with (
            patch.object(app.database, "state", return_value=["compliance"]),
            patch.object(
                app.httpx.AsyncClient, "request", new_callable=AsyncMock, return_value=response
            ) as remote,
        ):
            headers = {"X-Forwarded-For": "192.0.2.2", "X-PMYS-Administrator": "0"}
            result = self.client.get("/apps/compliance/clients/", headers=headers)
            self.assertEqual(result.status_code, 200)
            supplied = remote.await_args.kwargs["headers"]
            self.assertNotEqual(supplied.get("X-Forwarded-For"), "192.0.2.2")
            self.assertEqual(supplied["X-PMYS-Administrator"], "1")
            self.assertNotIn("X-PMYS-Session", supplied)
            self.assertNotIn("cookie", supplied)
            self.assertEqual(
                self.client.post("/apps/compliance/clients/", json={}).status_code, 403
            )
            self.assertEqual(
                self.client.get("/apps/compliance/internal/agent/result").status_code, 403
            )
            self.assertEqual(remote.await_count, 1)

    def test_aeks_result_preserves_query_only(self):
        import json

        from server import app, security

        task = dict(
            device_id="cihaz",
            id="görev",
            action="posture_query",
            result=security.seal("{}"),
            status="failed",
            error="geç yanıt",
            module="aeks",
            payload=security.seal(
                json.dumps(
                    {"query_type": "package_search", "query_param": "test", "unused": "extra"}
                )
            ),
        )
        for status in ("failed", "cancelled", "succeeded"):
            message = app.delivery_payload(dict(task, status=status))
            self.assertEqual(
                message["query"], {"query_type": "package_search", "query_param": "test"}
            )
            self.assertEqual(message["success"], status == "succeeded")
        for alternate in (dict(task, module="policy"), dict(task, action="other")):
            self.assertNotIn("query", app.delivery_payload(alternate))

    def test_aeks_lock_is_bound_to_panel_session(self):
        from unittest.mock import AsyncMock

        import httpx
        from server import app, security

        response = httpx.Response(200, json={"ok": True})
        with (
            patch.object(app.database, "state", return_value=["aeks"]),
            patch.object(
                app.httpx.AsyncClient, "request", new_callable=AsyncMock, return_value=response
            ) as remote,
        ):
            for path in ("/apps/aeks/lock/status/", "/api/modules/aeks/internal/summary"):
                reply = self.client.get(
                    path, headers={"X-PMYS-Session": "arbitrary", "X-PMYS-Administrator": "0"}
                )
                self.assertEqual(reply.status_code, 200)
                sent = remote.await_args.kwargs["headers"]
                self.assertEqual(
                    sent["X-PMYS-Session"], security.digest("aeks:" + self.auth["X-PMYS-CSRF"])
                )
                self.assertEqual(sent["X-PMYS-Administrator"], "1")
                self.assertNotIn("cookie", sent)

    def test_first_existing_panel_account_keeps_settings_access(self):
        from server import settings

        with (
            tempfile.TemporaryDirectory() as folder,
            patch.object(settings, "DATABASE", Path(folder) / "legacy.sqlite"),
        ):
            with self.database.connection(True) as db:
                db.execute(
                    "CREATE TABLE users(id INTEGER PRIMARY KEY, username TEXT UNIQUE, password TEXT, created REAL)"
                )
                db.executemany(
                    "INSERT INTO users VALUES(?,?,?,?)",
                    [(3, "kurucu", "", 1), (7, "ikinci", "", 2)],
                )
            self.database.initialize()
            self.database.initialize()
            with self.database.connection() as db:
                roles = [
                    tuple(row)
                    for row in db.execute(
                        "SELECT username,can_manage_settings FROM users ORDER BY id"
                    )
                ]
            self.assertEqual(roles, [("kurucu", 1), ("ikinci", 0)])

    def test_schema_upgrade_preserves_valid_credentials(self):
        from server import settings

        with (
            tempfile.TemporaryDirectory() as folder,
            patch.object(settings, "DATABASE", Path(folder) / "panel.sqlite3"),
        ):
            self.database.initialize()
            with self.database.connection(True) as db:
                db.execute("PRAGMA user_version=0")
                db.execute(
                    "INSERT INTO users(id,username,password,created) VALUES (1,'kurucu','',0)"
                )
                for key, expiry in (("expired", 1), ("active", time.time() + 3600)):
                    db.execute("INSERT INTO sessions VALUES (?,1,'csrf',?)", (key, expiry))
                    db.execute("INSERT INTO enrollment_keys VALUES (?,0,?,1)", (key, expiry))
                    db.execute(
                        "INSERT INTO enrollment_receipts VALUES (?,'request','machine','{}',?)",
                        (key, expiry),
                    )
            self.database.initialize()
            self.database.initialize()
            with self.database.connection() as db:
                self.assertEqual(
                    db.execute("PRAGMA user_version").fetchone()[0], self.database.SCHEMA_VERSION
                )
                for table in ("sessions", "enrollment_keys", "enrollment_receipts"):
                    records = db.execute(f"SELECT token_hash FROM {table}").fetchall()
                    self.assertEqual([row[0] for row in records], ["active"])

    def test_newer_schema_is_left_intact(self):
        from server import settings

        with (
            tempfile.TemporaryDirectory() as folder,
            patch.object(settings, "DATABASE", Path(folder) / "panel.sqlite3"),
        ):
            with self.database.connection(True) as db:
                db.execute("PRAGMA user_version=999")
            with self.assertRaises(RuntimeError):
                self.database.initialize()
            with self.database.connection() as db:
                self.assertEqual(db.execute("PRAGMA user_version").fetchone()[0], 999)
                self.assertIsNone(
                    db.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchone()
                )

    def test_settings_require_admin_session_and_csrf(self):
        address = "/api/system/settings"
        self.assertEqual(TestClient(self.client.app).get(address).status_code, 401)
        agent = {"Authorization": "Bearer " + self.device["token"]}
        with TestClient(self.client.app) as separate:
            self.assertEqual(separate.get(address, headers=agent).status_code, 401)
        saved = self.client.get(address)
        saved.raise_for_status()
        update = {"revision": saved.json()["revision"], "changes": {}}
        self.assertEqual(self.client.patch(address, json=update).status_code, 403)
        self.assertEqual(
            self.client.patch(
                address, json=update, headers=self.auth | {"origin": "https://example.invalid"}
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.patch(address, json=update, headers=self.auth).status_code, 200
        )
        self.assertEqual(saved.headers["Cache-Control"], "no-store")

    def test_settings_reject_an_authenticated_non_admin(self):
        from server import app, security

        password = secrets.token_urlsafe(24)
        with self.database.connection(True) as db:
            db.execute(
                "INSERT INTO users(username,password,created) VALUES(?,?,1)",
                ("reader", security.hash_password(password)),
            )
        try:
            with TestClient(self.client.app) as reader:
                login = reader.post(
                    "/api/auth/login", json={"username": "reader", "password": password}
                )
                login.raise_for_status()
                self.assertFalse(login.json()["can_manage_settings"])
                headers = {"X-PMYS-CSRF": login.json()["csrf"]}
                with patch.object(app.deployment, "begin", return_value={}) as begin:
                    result = reader.post(
                        "/api/installations", headers=headers, json={"modules": ["ai"]}
                    )
                    self.assertEqual(result.status_code, 403)
                    begin.assert_not_called()
                for url in ("/api/preflight", "/api/installations", "/api/installations/example"):
                    self.assertEqual(reader.get(url).status_code, 403)
                for address in ("/api/system/settings", "/api/system/settings/radius"):
                    self.assertEqual(reader.get(address).status_code, 403)
                    self.assertEqual(
                        reader.patch(
                            address, json={"revision": 0, "changes": {}}, headers=headers
                        ).status_code,
                        403,
                    )
                self.assertEqual(
                    reader.post(
                        "/apps/aeks/api/admin/settings/network/", headers=headers, json={}
                    ).status_code,
                    403,
                )
                for change in ("update-username", "set-password", "remove-password"):
                    response = reader.post(
                        f"/api/modules/aeks/api/admin/profile/{change}/", headers=headers, json={}
                    )
                    self.assertEqual(response.status_code, 403)
        finally:
            with self.database.connection(True) as db:
                db.execute(
                    "DELETE FROM sessions WHERE user_id=(SELECT id FROM users WHERE username='reader')"
                )
                db.execute("DELETE FROM users WHERE username='reader'")

    def test_vnc_authorization(self):
        from starlette.websockets import WebSocketDisconnect

        device = self.device["device_id"]
        console = "/api/vnc/console/" + device
        view = "/api/vnc/view/" + device
        self.assertEqual(self.client.get(console).status_code, 200)
        self.assertEqual(self.client.get(console + "bad").status_code, 404)
        for origin in ("https://other.example", "http://testserver.example"):
            with self.assertRaises(WebSocketDisconnect):
                with self.client.websocket_connect(view, headers={"origin": origin}):
                    self.fail("Yabancı kökenden bağlantı açıldı.")
        with self.client.websocket_connect(view, headers={"origin": "http://testserver"}) as viewer:
            viewer.send_text("invalid")
            self.assertEqual(viewer.receive()["code"], 1008)
        with self.client.websocket_connect(view, headers={"origin": "http://testserver"}) as viewer:
            viewer.send_text(self.client.cookies["pmys_csrf"])
            self.assertEqual(viewer.receive_text(), "offline")
        with self.assertRaises(WebSocketDisconnect):
            with self.client.websocket_connect(
                "/api/vnc/agent", headers={"Authorization": "Bearer " + self.device["token"]}
            ):
                self.fail("Şifresiz ajan bağlantısı açıldı.")

    def test_vnc_gateway_settings(self):
        from server import app, settings

        gateway = "/api/vnc/gateway"
        with TestClient(app.app) as anonymous:
            self.assertEqual(anonymous.get(gateway).status_code, 401)
        with tempfile.TemporaryDirectory() as folder, patch.object(settings, "DATA", Path(folder)):
            address = "/api/system/settings"
            self.assertEqual(self.client.get(gateway).json(), {"url": "", "builtin": True})

            def update(url):
                revision = self.client.get(address).json()["revision"]
                change = {"revision": revision, "changes": {"PMYS_VNC_GATEWAY_URL": url}}
                return self.client.patch(address, json=change, headers=self.auth)

            for url in (
                "http://example.org",
                "https://u:p@example.org",
                "https://example.org/?a=1",
                "https://example.org#f",
                "https://example.org:0",
                "data:text/plain,hello",
            ):
                self.assertEqual(update(url).status_code, 422)
            url = "https://gateway.example.org/console"
            update(url + "/").raise_for_status()
            self.assertEqual(self.client.get(gateway).json(), {"url": url})
            update("").raise_for_status()
            self.assertEqual(self.client.get(gateway).json(), {"url": "", "builtin": True})

    def test_settings_apply_to_panel_and_database(self):
        from server import settings, settings_store

        with tempfile.TemporaryDirectory() as folder, patch.object(settings, "DATA", Path(folder)):
            address = "/api/system/settings"
            before = self.client.get(address).json()
            changes = {
                "SQLITE_CACHE_KIB": 3072,
                "SQLITE_BUSY_TIMEOUT_MS": 9000,
                "SQLITE_WAL_PAGES": 300,
                "PMYS_SITE_NAME": "Pardus Test",
                "PMYS_SESSION_HOURS": 4,
                "PMYS_PUBLIC_URL": "https://panel.example.org",
                "PMYS_ENROLLMENT_HOURS": 2,
            }
            change = {"revision": before["revision"], "changes": changes}
            response = self.client.patch(address, json=change, headers=self.auth)
            response.raise_for_status()
            self.assertEqual(response.json()["revision"], before["revision"] + 1)
            self.assertEqual(
                self.client.get("/api/bootstrap").json()["site_name"], changes["PMYS_SITE_NAME"]
            )
            with self.database.connection() as db:
                self.assertEqual(db.execute("PRAGMA busy_timeout").fetchone()[0], 9000)
                self.assertEqual(db.execute("PRAGMA cache_size").fetchone()[0], -3072)
                self.assertEqual(db.execute("PRAGMA wal_autocheckpoint").fetchone()[0], 300)
            key = self.client.post("/api/enrollment-keys", headers=self.auth).json()
            self.assertEqual(key["server_url"], changes["PMYS_PUBLIC_URL"])
            import time

            self.assertAlmostEqual(key["expires"] - time.time(), 2 * 3600, delta=5)
            self.assertEqual(
                self.client.patch(address, json=change, headers=self.auth).status_code, 409
            )
            active = settings_store.current()["revision"]
            for invalid in (
                {"SQLITE_CACHE_KIB": False},
                {"SQLITE_CACHE_KIB": 0},
                {"SQLITE_PATH": "/tmp/other"},
                {"PMYS_INTERNAL_TOKEN": "forbidden"},
                {"PMYS_AI_URL": "http://example.org"},
                {"PMYS_PUBLIC_URL": "https://one:secret@example.org"},
            ):
                result = self.client.patch(
                    address, json={"revision": active, "changes": invalid}, headers=self.auth
                )
                self.assertEqual(result.status_code, 422)
            self.assertEqual(settings_store.current()["revision"], active)
            self.assertIsNone(settings_store.read("settings-pending"))
            query = self.client.get("/api/audit").json()
            self.assertTrue(
                any(
                    r["action"] == "system_settings" and "SQLITE_CACHE_KIB" in r["target"]
                    for r in query
                )
            )

    def test_settings_secret_masking_and_failed_service_apply(self):
        from fastapi import HTTPException
        from server import service_settings, settings, settings_store, system_settings

        secret = secrets.token_urlsafe(32)
        with tempfile.TemporaryDirectory() as folder, patch.object(settings, "DATA", Path(folder)):
            address = "/api/system/settings"
            change = {"revision": 0, "changes": {"POSTGRES_PASSWORD": secret}}
            with (
                patch.object(
                    service_settings,
                    "apply",
                    side_effect=HTTPException(422, "Bağlantı doğrulanamadı."),
                ),
                patch.object(service_settings, "recover") as recover,
            ):
                result = self.client.patch(address, json=change, headers=self.auth)
                self.assertEqual(result.status_code, 422)
                recover.assert_called_once()
            self.assertEqual(settings_store.current()["revision"], 0)
            self.assertIsNone(settings_store.read("settings-pending"))
            with patch.object(service_settings, "apply"), patch.object(service_settings, "finish"):
                result = self.client.patch(address, json=change, headers=self.auth)
                result.raise_for_status()
            result = self.client.get(address)
            self.assertNotIn(secret, result.text)
            self.assertNotIn(settings.RUNTIME["infrastructure_password"], result.text)
            passwords = [
                f for g in result.json()["groups"] for f in g["fields"] if f["type"] == "password"
            ]
            self.assertTrue(passwords)
            self.assertTrue(all("value" not in f and "default" not in f for f in passwords))
            self.assertNotIn(secret, (Path(folder) / "system-settings.sealed").read_text())
            self.assertNotIn(secret, self.client.get("/api/audit").text)
            self.assertEqual(system_settings.effective_values()["POSTGRES_PASSWORD"], secret)

    def test_ui_assets_have_browser_media_types(self):
        web = SOURCE / "web" / "out"
        for pattern, media_type in (
            ("favicon.ico", "image/vnd.microsoft.icon"),
            ("giris/giris-*.css", "text/css"),
            ("giris/anadolu-parsi-*.webp", "image/webp"),
            ("giris/*.woff2", "font/woff2"),
            ("ui/ikonlar.svg", "image/svg+xml"),
            ("ui/moduller.css", "text/css"),
        ):
            paths = list(web.glob(pattern))
            self.assertTrue(paths, pattern)
            for path in paths:
                with self.subTest(asset=path.name):
                    response = self.client.get("/" + path.relative_to(web).as_posix())
                    self.assertEqual(response.status_code, 200)
                    self.assertEqual(response.headers["content-type"].partition(";")[0], media_type)

    def test_missing_page_is_404(self):
        self.assertEqual(self.client.get("/missing-test-page").status_code, 404)
        self.assertIn("text/html", self.client.get("/missing-test-page").headers["content-type"])

    def test_missing_bundle_is_not_html(self):
        resp = self.client.get("/_next/static/chunks/missing-test.js")
        self.assertEqual(resp.status_code, 404)
        self.assertNotIn("text/html", resp.headers["content-type"])

    def test_turkish_language_and_route_titles(self):
        a = self.client.get("/tasks/")
        b = self.client.get("/devices/")
        self.assertTrue(all('<html lang="tr">' in r.text for r in [a, b]))
        titles = [re.search(r"<title[^>]*>([^<]+)</title>", r.text)[1] for r in [a, b]]
        self.assertNotEqual(*titles)

    def test_module_edits_validate_input_types(self):
        path = "/api/devices/" + self.device["device_id"]
        for data in [[], {"modules": [{}]}, {}]:
            self.assertEqual(self.client.patch(path, json=data, headers=self.auth).status_code, 422)
        self.assertEqual(
            self.client.patch(path, json={"modules": []}, headers=self.auth).status_code,
            200,
        )

    def test_ai_session_directory_follows_installed_modules(self):
        from unittest.mock import AsyncMock

        import httpx

        device_id = self.device["device_id"]
        headers = {"Authorization": "Bearer " + self.device["token"]}
        with self.database.connection(True) as db:
            previous = db.execute(
                "SELECT modules FROM devices WHERE id=?", (device_id,)
            ).fetchone()[0]
            db.execute("UPDATE devices SET modules=? WHERE id=?", ('["ai"]', device_id))
        self.addCleanup(self.restore_device_modules, device_id, previous)
        for installed, shared in [(["ai"], False), (["ai", "policy"], True)]:
            with (
                self.subTest(installed=installed),
                patch.object(self.database, "state", return_value=installed),
                patch("httpx.AsyncClient.post", new_callable=AsyncMock) as delivery,
            ):
                delivery.return_value = httpx.Response(200, json={"ok": True})
                response = self.client.post(
                    "/api/agent/heartbeat",
                    json={
                        "inventory": {"users": ["session"]},
                        "telemetry": {"ai": {"shared_directory": True}},
                    },
                    headers=headers,
                )
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.json()["acknowledged"], ["ai"])
                self.assertIs(delivery.await_args.kwargs["json"]["shared_directory"], shared)

    def restore_device_modules(self, device_id, modules):
        with self.database.connection(True) as db:
            db.execute("UPDATE devices SET modules=? WHERE id=?", (modules, device_id))

    def test_heartbeat_accepts_legacy_payload(self):
        headers = {"Authorization": "Bearer " + self.device["token"]}
        self.assertEqual(
            self.client.post(
                "/api/agent/heartbeat",
                json={"inventory": {"hostname": "fixture-client"}},
                headers=headers,
            ).status_code,
            200,
        )
        self.assertEqual(
            self.client.post(
                "/api/agent/heartbeat", json={"inventory": []}, headers=headers
            ).status_code,
            422,
        )

    def test_retried_submission_writes_one_task_and_one_audit_entry(self):
        device = self.device["device_id"]
        headers = self.auth | {"Idempotency-Key": "retry-qa"}
        body = {"device_id": device, "module": "ai", "action": "security_audit"}
        with self.database.connection(True) as db:
            modules = db.execute("SELECT modules FROM devices WHERE id=?", (device,)).fetchone()[0]
            db.execute("UPDATE devices SET modules=? WHERE id=?", ('["ai"]', device))
            previous = db.execute("SELECT COALESCE(MAX(rowid),0) FROM audit").fetchone()[0]
        self.addCleanup(self.restore_device_modules, device, modules)
        try:
            first = self.client.post("/api/tasks", headers=headers, json=body)
            first.raise_for_status()
            again = self.client.post("/api/tasks", headers=headers, json=body)
            self.assertEqual(first.json(), again.json())
            with self.database.connection() as db:
                rows = db.execute(
                    "SELECT actor, action FROM audit WHERE rowid>? AND target=?", (previous, device)
                ).fetchall()
                self.assertEqual(
                    [tuple(row) for row in rows], [("fixture-admin", "task:ai:security_audit")]
                )
        finally:
            with self.database.connection(True) as db:
                db.execute("DELETE FROM tasks WHERE idempotency_key='retry-qa'")
                db.execute("DELETE FROM audit WHERE rowid>? AND target=?", (previous, device))

    def test_cancellation_time_and_audit(self):
        audit_before = len(self.client.get("/api/audit").json())
        self.assertEqual(
            self.client.post("/api/tasks/unknown/cancel", headers=self.auth).status_code,
            404,
        )
        self.assertEqual(len(self.client.get("/api/audit").json()), audit_before)
        with self.database.connection(True) as db:
            db.execute(
                "INSERT INTO tasks(id,device_id,module,action,payload,status,created) VALUES(?,?,?,?,?,?,?)",
                (
                    "fixture-task",
                    self.device["device_id"],
                    "policy",
                    "fixture",
                    "{}",
                    "queued",
                    1,
                ),
            )
        self.client.post("/api/tasks/fixture-task/cancel", headers=self.auth).raise_for_status()
        with self.database.connection() as db:
            row = db.execute("SELECT status,finished FROM tasks WHERE id='fixture-task'").fetchone()
        self.assertEqual(row["status"], "cancelled")
        self.assertGreater(row["finished"], 1)

    def test_module_role_header_comes_from_the_session(self):
        import httpx
        from server import app

        for admin in (False, True):
            session = {"username": "fixture", "can_manage_settings": admin}

            def echo(request):
                return httpx.Response(200, json=request.headers["X-PMYS-Administrator"])

            upstream = httpx.AsyncClient(transport=httpx.MockTransport(echo))
            with (
                self.subTest(admin=admin),
                patch.object(app.security, "admin", return_value=session),
            ):
                with (
                    patch.object(app.database, "state", return_value=["aeks"]),
                    patch.object(app.httpx, "AsyncClient", return_value=upstream),
                ):
                    response = self.client.get(
                        "/api/modules/aeks/health/", headers={"X-PMYS-Administrator": "1"}
                    )
                    self.assertEqual(response.json(), "1" if admin else "0")

    def test_unavailable_actions_are_cancelled_before_delivery(self):
        from fastapi import HTTPException
        from server import tasks

        item = {"device_id": self.device["device_id"], "module": "ai", "action": "unsupported"}
        with self.assertRaises(HTTPException) as caught:
            tasks.create(item)
        self.assertEqual(caught.exception.status_code, 400)
        with self.database.connection(True) as db:
            db.execute(
                "INSERT INTO tasks(id,device_id,module,action,payload,status,created) VALUES(?,?,?,?,?,?,?)",
                ("old-task", item["device_id"], item["module"], item["action"], "{}", "queued", 1),
            )
        tasks.cancel_unsupported()
        with self.database.connection() as db:
            row = db.execute(
                "SELECT status,cancelled,delivered FROM tasks WHERE id='old-task'"
            ).fetchone()
        self.assertEqual(tuple(row), ("cancelled", 1, 1))

    def test_overview_links_and_time_range(self):
        now = time.time()
        device = self.device["device_id"]
        with self.database.connection(True) as db:
            db.executemany(
                "INSERT INTO tasks(id,device_id,module,action,payload,status,created) VALUES(?,?,?,?,?,?,?)",
                [
                    (f"range-{i}", device, "ai", "sample", "{}", status, now - age * 86400)
                    for i, (status, age) in enumerate(
                        [("queued", 1), ("running", 10), ("cancelled", 6), ("failed", 15)]
                    )
                ],
            )
        try:
            data = self.client.get("/api/tasks?overview=true&days=7").json()
            self.assertEqual(data["counts"].get("queued"), 1)
            self.assertEqual(data["counts"].get("running", 0), 0)
            self.assertEqual(data["days"], 7)
            url = "/api/tasks?status=active&paged=true&module=ai&q=FIXTURE-CLIENT"
            result = self.client.get(url + "&days=7").json()
            self.assertEqual(result["total"], 1)
            self.assertEqual(result["items"][0]["id"], "range-0")
            self.assertEqual(self.client.get(url + "&days=30").json()["total"], 2)
            self.assertEqual(self.client.get(url + "&days=7&module=policy").json()["total"], 0)
        finally:
            with self.database.connection(True) as db:
                db.execute("DELETE FROM tasks WHERE id LIKE 'range-%'")

    def test_audit_search_spans_pages_and_handles_turkish_names(self):
        with self.database.connection(True) as db:
            db.executemany(
                "INSERT INTO audit(actor,action,target,created) VALUES(?,?,?,?)",
                [("İdare", "device_modules", "Gölbaşı %1", time.time() - i) for i in range(29)]
                + [("İdare", "login", "Gölbaşı %1", time.time())],
            )
        try:
            params = {"q": "IDARE golbasi %1", "category": "device", "paged": True, "limit": 25}
            first = self.client.get("/api/audit", params=params).json()
            self.assertEqual(first["total"], 29)
            spaced = self.client.get(
                "/api/audit", params={**params, "q": " İDARE   Gölbaşı  %1 "}
            ).json()
            self.assertEqual(spaced["total"], 29)
            self.assertEqual(len(first["items"]), 25)
            self.assertTrue(first["has_next"])
            with self.database.connection(True) as db:
                db.execute(
                    "INSERT INTO audit(actor,action,target,created) VALUES('İdare','device_modules','Gölbaşı %1',?)",
                    (time.time(),),
                )
            second = self.client.get(
                "/api/audit", params={**params, "page": 2, "snapshot": first["snapshot"]}
            ).json()
            self.assertEqual(second["total"], 29)
            self.assertEqual(len(second["items"]), 4)
            self.assertFalse(second["has_next"])
            self.assertEqual(len({row["id"] for row in first["items"] + second["items"]}), 29)
            self.assertEqual(
                self.client.get("/api/audit", params={**params, "q": "Gölbaşı _1"}).json()["total"],
                0,
            )
        finally:
            with self.database.connection(True) as db:
                db.execute("DELETE FROM audit WHERE actor='İdare'")

    def test_record_filters_validate_parameters(self):
        for path in (
            "tasks?status=missing",
            "audit?category=missing",
            "audit?limit=0",
            "tasks?limit=201",
            "tasks?days=-1",
        ):
            self.assertEqual(self.client.get("/api/" + path).status_code, 422)

    def test_task_overview_includes_older_active_tasks(self):
        with self.database.connection(True) as db:
            db.executemany(
                "INSERT INTO tasks(id,device_id,module,action,payload,status,created) VALUES(?,?,?,?,?,?,?)",
                [
                    (f"overview-{i}", self.device["device_id"], "policy", "sample", "{}", status, i)
                    for i, status in enumerate(["queued", "running"] + ["succeeded"] * 205)
                ],
            )
            active = db.execute(
                "SELECT count(*) FROM tasks WHERE status IN ('queued','running')"
            ).fetchone()[0]
        try:
            rows = self.client.get("/api/tasks").json()
            self.assertEqual(len(rows), 200)
            data = self.client.get("/api/tasks?overview=true").json()
            self.assertEqual(data["active"], active)
            self.assertEqual(data["items"], rows[:5])
        finally:
            with self.database.connection(True) as db:
                db.execute("DELETE FROM tasks WHERE id LIKE 'overview-%'")

    def test_invalid_credentials_do_not_echo_form_fields(self):
        for path in ("/api/setup", "/api/auth/login"):
            form = {
                "username": "a",
                "password": "sample892",
                "setup_token": secrets.token_urlsafe(),
            }
            response = self.client.post(path, json=form)
            self.assertEqual(response.status_code, 422)
            self.assertNotIn(form["password"], response.text)
            self.assertNotIn(form["setup_token"], response.text)
            self.assertIsInstance(response.json()["detail"], str)

    def test_invalid_setup_token(self):
        form = {
            "username": "example",
            "password": secrets.token_urlsafe(),
            "setup_token": "hatalı anahtar",
        }
        self.assertEqual(self.client.post("/api/setup", json=form).status_code, 403)

    def test_wrong_service_is_not_ready(self):
        from unittest.mock import AsyncMock

        import httpx
        from server import app

        response = httpx.Response(200, json={"ok": True, "module": "policy"})
        with (
            patch.object(app.database, "state", return_value=["ai", "policy"]),
            patch.object(app.model_catalog, "current", return_value={"assignments": {}}),
            patch.object(
                app.httpx.AsyncClient, "get", new_callable=AsyncMock, return_value=response
            ),
        ):
            modules = {
                item["id"]: item["status"] for item in self.client.get("/api/modules").json()
            }
        self.assertEqual(modules["ai"], "error")
        self.assertEqual(modules["policy"], "ready")

    def test_history_snapshot_during_inserts(self):
        with self.database.connection(True) as db:
            db.executemany(
                "INSERT INTO audit(actor,action,target,created) VALUES ('history-test','read',?,1)",
                [(str(i),) for i in range(205)],
            )
        first = self.client.get("/api/audit", params={"paged": True}).json()
        with self.database.connection(True) as db:
            db.execute(
                "INSERT INTO audit(actor,action,created) VALUES ('new-row','read',?)",
                (time.time(),),
            )
        second = self.client.get(
            "/api/audit",
            params={
                "page": 2,
                "snapshot": first["snapshot"],
                "paged": True,
            },
        ).json()
        self.assertTrue(first["has_next"])
        self.assertEqual(len(first["items"]), 200)
        self.assertFalse({r["id"] for r in first["items"]} & {r["id"] for r in second["items"]})
        seen = first["items"] + second["items"]
        self.assertEqual(
            {row["target"] for row in seen if row["actor"] == "history-test"},
            {str(i) for i in range(205)},
        )
        self.assertFalse(any(row["actor"] == "new-row" for row in seen))

    def test_agent_package_route(self):
        from server import settings

        route = "/api/downloads/agent"
        with TestClient(self.client.app) as guest:
            self.assertEqual(guest.get(route).status_code, 401)
        with tempfile.TemporaryDirectory() as folder, patch.object(settings, "ROOT", Path(folder)):
            self.assertEqual(self.client.get(route).status_code, 503)
            package = Path(folder, "dist", "pmys-agent_0.1.3-20_amd64.deb")
            package.parent.mkdir()
            package.write_bytes(b"!<arch>\n" + b"package content")
            response = self.client.get(route)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.content, package.read_bytes())
            self.assertEqual(
                response.headers["Content-Type"], "application/vnd.debian.binary-package"
            )
            self.assertEqual(
                response.headers["Content-Disposition"], f'attachment; filename="{package.name}"'
            )
            partial = self.client.get(route, headers={"Range": "bytes=0-7"})
            self.assertEqual(partial.status_code, 206)
            self.assertEqual(partial.content, b"!<arch>\n")


if __name__ == "__main__":
    main()
