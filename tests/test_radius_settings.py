import os
import sys
import tempfile
from pathlib import Path
from unittest import TestCase, main
from unittest.mock import patch

import httpx
from fastapi import HTTPException

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "main"))


class RadiusSettingsBridgeTests(TestCase):
    @classmethod
    def setUpClass(cls):
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        env = patch.dict(os.environ, {"PMYS_DATA_DIR": tmp.name})
        env.start()
        cls.addClassCleanup(env.stop)
        from server import radius_settings

        cls.bridge = radius_settings

    def setUp(self):
        client = self.enterContext(patch.object(self.bridge.httpx, "Client"))
        self.request = client.return_value.__enter__.return_value.request
        self.audit = self.enterContext(patch.object(self.bridge.database, "audit"))
        self.data = {
            "revision": 4,
            "ap_ip": "192.0.2.20",
            "switch_ip": "",
            "firewall_ip": "",
            "coa_port": None,
            "has_shared_secret": True,
            "shared_secret_key": "unexpected-upstream-password",
        }
        self.request.return_value = httpx.Response(200, json=self.data)

    def test_get_redaction_and_field_semantics(self):
        document = self.bridge.get_document()
        self.assertEqual(document["revision"], 4)
        self.assertEqual(document["groups"][0]["key"], "radius")
        fields = {item["key"]: item for item in document["groups"][0]["fields"]}
        self.assertNotIn("unexpected-upstream-password", str(document))
        self.assertNotIn("value", fields["shared_secret_key"])
        self.assertIs(fields["shared_secret_key"]["configured"], True)
        self.assertTrue(fields["ap_ip"]["optional"])
        self.assertTrue(fields["coa_port"]["nullable"])
        self.assertEqual(self.request.call_args.args[0], "GET")
        self.audit.assert_not_called()

    def test_patch_encodes_actor_and_only_audits_names(self):
        self.bridge.update_document(3, {"shared_secret_key": "fixture-new-password"}, "Çağrı")
        method, address = self.request.call_args.args
        options = self.request.call_args.kwargs
        self.assertTrue(address.endswith("/internal/radius-settings"))
        self.assertEqual(method, "PATCH")
        self.assertEqual(options["headers"]["X-PMYS-Actor"], "%C3%87a%C4%9Fr%C4%B1")
        self.assertEqual(options["json"]["revision"], 3)
        self.audit.assert_called_once_with("Çağrı", "radius.settings.update", "shared_secret_key")
        self.audit.reset_mock()
        self.bridge.update_document(4, {"shared_secret_key": ""}, "Çağrı")
        self.audit.assert_not_called()

    def test_failed_and_malformed_upstream_responses_are_safe(self):
        for status, expected in [(409, 409), (422, 422), (403, 503), (500, 503), (302, 503)]:
            self.request.return_value = httpx.Response(status, text="private fixture")
            with self.assertRaises(HTTPException) as error:
                self.bridge.update_document(4, {"coa_port": 9}, "test")
            self.assertEqual(error.exception.status_code, expected)
            self.assertNotIn("private fixture", error.exception.detail)
        self.request.return_value = httpx.Response(
            200, json={**self.data, "has_shared_secret": "private fixture"}
        )
        with self.assertRaises(HTTPException) as error:
            self.bridge.get_document()
        self.assertEqual(error.exception.status_code, 503)
        self.request.side_effect = httpx.ConnectError("private fixture")
        with self.assertRaises(HTTPException) as error:
            self.bridge.get_document()
        self.assertEqual(error.exception.status_code, 503)
        self.assertNotIn("private fixture", error.exception.detail)
        self.audit.assert_not_called()

    def test_invalid_fields_and_revision_never_reach_service(self):
        for revision, changes in [(True, {}), (-1, {}), (1, []), (1, {"revision": 1})]:
            with self.assertRaises(HTTPException) as error:
                self.bridge.update_document(revision, changes, "test")
            self.assertEqual(error.exception.status_code, 422)
        self.request.assert_not_called()
        self.audit.assert_not_called()


if __name__ == "__main__":
    main()
