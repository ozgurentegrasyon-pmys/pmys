import asyncio
import json
import os
import sys
import tempfile
import time
import unittest
import uuid
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import AsyncMock, patch

import httpx
from fastapi.testclient import TestClient


SOURCE = Path(__file__).resolve().parents[1] / "main"
MODULES = ["aeks", "ai", "compliance", "policy"]
ACTIONS = {
    "aeks": "posture_query",
    "ai": "security_audit",
    "compliance": "start-scan",
    "policy": "apply_policies",
}


class TaskContract(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        root = tempfile.TemporaryDirectory()
        cls.addClassCleanup(root.cleanup)
        with patch.dict(os.environ, {"PMYS_DATA_DIR": root.name}), patch.object(
            sys, "path", [str(SOURCE), *sys.path]
        ):
            from server import app

        cls.server = app

    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        data = Path(directory.name)
        self.enterContext(patch.multiple(self.server.settings, DATA=data, DATABASE=data / "test.db"))
        self.enterContext(patch.object(self.server.security, "admin", return_value={"username": "test"}))
        self.post = self.enterContext(patch.object(httpx.AsyncClient, "post", new_callable=AsyncMock))
        self.post.return_value = httpx.Response(200)
        self.database = self.server.database
        self.database.initialize()
        self.database.set_state("installed_modules", MODULES)
        self.client = TestClient(self.server.app, raise_server_exceptions=False)
        self.addCleanup(self.client.close)
        self.internal = {"X-PMYS-Internal": self.server.settings.INTERNAL_TOKEN}
        self.registration = self.enrollment()
        self.device = self.register(self.registration)
        self.device_id = self.device["device_id"]
        self.headers = {"Authorization": "Bearer " + self.device["token"]}

    def enrollment(self, machine="client-0001"):
        key = self.client.post("/api/enrollment-keys").json()["key"]
        return {
            "enrollment_key": key,
            "request_id": str(uuid.uuid4()),
            "machine_id": machine,
            "inventory": {"hostname": machine},
        }

    def register(self, registration):
        response = self.client.post("/api/agent/enroll", json=registration)
        response.raise_for_status()
        return response.json()

    def device_row(self):
        with self.database.connection() as db:
            return dict(db.execute("SELECT * FROM devices WHERE id=?", (self.device_id,)).fetchone())

    def row(self, task):
        with self.database.connection() as db:
            return dict(db.execute("SELECT * FROM tasks WHERE id=?", (task,)).fetchone())

    def create(self, module="policy", key=None, **payload):
        headers = dict(self.internal)
        if key is not None:
            headers["Idempotency-Key"] = key
        body = {"device_id": self.device_id, "module": module, "action": ACTIONS[module], "payload": payload}
        return self.client.post("/internal/tasks", json=body, headers=headers)

    def queue(self, module="policy", **payload):
        response = self.create(module, **payload)
        response.raise_for_status()
        return response.json()["id"]

    def claim(self, request_id=None, **fields):
        body = {"request_id": request_id or str(uuid.uuid4()), **fields}
        response = self.client.post("/api/agent/tasks/claim", headers=self.headers, json=body)
        response.raise_for_status()
        return response.json()["task"]

    def finish(self, task, **body):
        return self.client.post(f"/api/agent/tasks/{task}/result", headers=self.headers, json=body)

    def change(self, modules, **fields):
        return self.client.patch(f"/api/devices/{self.device_id}", json={"modules": modules, **fields})

    def deliver(self):
        class EndOfBatch(Exception):
            pass

        with patch.object(self.server.asyncio, "sleep", side_effect=EndOfBatch), self.assertRaises(EndOfBatch):
            asyncio.run(self.server.deliver_pending())

    def test_registration_is_idempotent_but_old_receipt_expires_on_reenrollment(self):
        self.assertEqual(self.register(self.registration), self.device)
        other = self.client.post("/api/agent/enroll", json={**self.registration, "machine_id": "client-0002"})
        self.assertEqual(other.status_code, 401)
        new = self.register(self.enrollment())
        self.assertEqual(new["device_id"], self.device_id)
        self.assertNotEqual(new["token"], self.device["token"])
        self.assertEqual(self.client.post("/api/agent/enroll", json=self.registration).status_code, 401)

    def test_legacy_registration_and_competing_devices_consume_one_key(self):
        registration = self.enrollment("client-0002")
        del registration["request_id"]

        def register(number):
            body = {**registration, "machine_id": "competing-" + str(number)}
            return self.client.post("/api/agent/enroll", json=body).status_code

        with ThreadPoolExecutor(4) as pool:
            self.assertEqual(sorted(pool.map(register, range(4))), [200, 401, 401, 401])

    def test_repeated_registration_returns_current_modules(self):
        self.change(["policy"]).raise_for_status()
        self.assertEqual(self.register(self.registration), {**self.device, "modules": ["policy"]})

    def test_simultaneous_submissions_and_payload_conflict(self):
        with ThreadPoolExecutor(4) as pool:
            ids = set(pool.map(lambda _: self.queue(key="k1", a=1, b=2), range(8)))
        self.assertEqual(len(ids), 1)
        self.assertEqual(self.queue(key="k1", b=2, a=1), ids.pop())
        self.assertEqual(self.create(key="k1", a=True, b=2).status_code, 409)

    def test_legacy_plaintext_payload_and_empty_key(self):
        task = self.queue(key="k1", a=1, b=2)
        with self.database.connection(True) as db:
            db.execute("UPDATE tasks SET payload=? WHERE id=?", ('{"b": 2, "a": 1}', task))
        self.assertEqual(self.queue(key="k1", a=1, b=2), task)
        for key in ("", " "):
            self.assertEqual(self.create(key=key).status_code, 400)

    def test_corrupt_queued_payload_is_reported_without_blocking_the_queue(self):
        bad, good = self.queue(key="k1"), self.queue()
        with self.database.connection(True) as db:
            db.execute("UPDATE tasks SET payload=? WHERE id=?", ("enc:v1:broken", bad))
        self.assertEqual(self.create(key="k1").status_code, 409)
        self.assertIsNone(self.claim())
        self.assertEqual(self.row(bad)["status"], "failed")
        self.assertTrue(self.row(bad)["error"])
        self.assertEqual(self.row(bad)["delivered"], 0)
        self.assertEqual(self.claim()["id"], good)

    def test_invalid_inventory_and_telemetry_are_not_persisted_or_forwarded(self):
        before = self.device_row()
        for raw in (
            b'{"inventory":{"load":NaN}}',
            b'{"telemetry":{"policy":{"memory":Infinity}}}',
            b'{"inventory":{"hostname":["unexpected"]}}',
        ):
            with self.subTest(data=raw):
                response = self.client.post(
                    "/api/agent/heartbeat", headers={**self.headers, "Content-Type": "application/json"}, content=raw,
                )
                self.assertEqual(response.status_code, 400)
                self.assertEqual(self.device_row(), before)
        self.post.assert_not_awaited()

    def test_invalid_enrollment_inventory_does_not_spend_the_key(self):
        body = self.enrollment("client-0010")
        raw = json.dumps({**body, "inventory": {"load": float("nan")}})
        response = self.client.post("/api/agent/enroll", headers={"Content-Type": "application/json"}, content=raw)
        self.assertEqual(response.status_code, 400)
        self.assertNotEqual(self.register(body)["device_id"], self.device_id)

    def test_partial_heartbeat_acknowledgement(self):
        async def deliver(url, **kwargs):
            if "/internal/agent/heartbeat" not in url:
                raise AssertionError(url)
            if url.startswith(self.server.settings.module_url("aeks") + "/"):
                raise httpx.ConnectError("offline")
            if url.startswith(self.server.settings.module_url("policy") + "/"):
                return httpx.Response(503)
            return httpx.Response(200)

        self.post.side_effect = deliver
        response = self.client.post("/api/agent/heartbeat", json={}, headers=self.headers)
        self.assertEqual(sorted(response.json()["acknowledged"]), ["ai", "compliance"])
        self.assertEqual(self.post.await_count, 4)

    def test_concurrent_claims_and_lost_reply(self):
        first, second = self.queue(), self.queue()
        keys = [str(uuid.uuid4()) for _ in range(6)]
        with ThreadPoolExecutor(6) as pool:
            responses = list(pool.map(self.claim, keys))
        winners = [(key, task) for key, task in zip(keys, responses) if task]
        self.assertEqual(len(winners), 1)
        key, task = winners[0]
        self.assertEqual(task["id"], first)
        self.assertEqual(self.claim(key), task)
        self.assertEqual(self.finish(first, success=True).json()["status"], "succeeded")
        self.assertIsNone(self.claim(key))
        self.assertEqual(self.claim()["id"], second)

    def test_legacy_claim_and_module_readiness(self):
        first, second = self.queue(), self.queue("ai")
        self.assertIsNone(self.claim(ready_modules=[]))
        self.assertEqual(self.claim(ready_modules=["ai"])["id"], second)
        self.finish(second, success=True).raise_for_status()
        self.assertEqual(self.claim()["id"], first)

    def test_invalid_claim_payloads_return_a_client_error(self):
        for data in (b"{", b"null", b'{"request_id":1}', b'{"request_id":[]}', b'{"request_id":{}}'):
            with self.subTest(data=data):
                result = self.client.post("/api/agent/tasks/claim", headers=self.headers, content=data)
                self.assertEqual(result.status_code, 400)
        for ready in (["unknown"], [1], "policy"):
            body = {"request_id": str(uuid.uuid4()), "ready_modules": ready}
            result = self.client.post("/api/agent/tasks/claim", headers=self.headers, json=body)
            self.assertEqual(result.status_code, 400)

    def test_assignment_conflict_and_legacy_edit(self):
        def update(module):
            return self.change([module], expected_modules=MODULES[::-1])

        with ThreadPoolExecutor(2) as pool:
            responses = list(pool.map(update, ["ai", "policy"]))
        self.assertEqual(sorted(response.status_code for response in responses), [200, 409])
        self.assertIn("yenile", next(r for r in responses if r.status_code == 409).json()["detail"].lower())
        self.assertEqual(self.change(["unknown"]).status_code, 400)
        self.change(["ai", "ai"]).raise_for_status()
        self.assertEqual(json.loads(self.device_row()["modules"]), ["ai"])

    def test_module_removal_cancels_only_its_own_work_and_notifies_agent(self):
        first, second, kept = self.queue(secret="private"), self.queue(), self.queue("ai")
        key = str(uuid.uuid4())
        self.assertEqual(self.claim(key)["id"], first)
        self.change(["ai"]).raise_for_status()
        self.assertEqual(self.create().status_code, 409)
        response = self.client.post("/api/agent/heartbeat", headers=self.headers, json={"inventory": {}})
        self.assertEqual(response.json()["cancelled_tasks"], [first])
        self.assertEqual(response.json()["acknowledged"], ["ai"])
        self.assertEqual(self.row(second)["status"], "cancelled")
        self.assertIsNotNone(self.row(second)["finished"])
        self.assertEqual(self.row(second)["delivered"], 0)
        self.change(MODULES).raise_for_status()
        retry = self.claim(key)
        self.assertTrue(retry["cancelled"])
        self.assertEqual(retry["payload"], {})
        self.finish(first, success=False, result={"cancelled": True}).raise_for_status()
        self.assertEqual(self.claim()["id"], kept)

    def test_heartbeat_and_claim_use_the_latest_assignment(self):
        stale = self.device_row()
        self.change(["ai"]).raise_for_status()
        with patch.object(self.server.security, "agent", return_value=stale):
            response = self.client.post("/api/agent/heartbeat", headers=self.headers, json={})
            self.assertEqual(response.json()["modules"], ["ai"])
            self.assertEqual(self.post.await_count, 1)
            empty = {**stale, "modules": "[]"}
            task = self.queue("ai")
            self.assertEqual(self.server.tasks.claim(empty, str(uuid.uuid4()))["id"], task)

    def test_stale_inflight_requests_rejected_after_token_rotation(self):
        stale = self.device_row()
        task = self.queue()
        self.claim()
        self.register(self.enrollment())
        with patch.object(self.server.security, "agent", return_value=stale):
            response = self.client.post("/api/agent/heartbeat", json={}, headers=self.headers)
            self.assertEqual(response.status_code, 401)
            self.assertEqual(self.finish(task, success=True).status_code, 401)
            response = self.client.post("/api/agent/tasks/claim", json={"request_id": str(uuid.uuid4())})
            self.assertEqual(response.status_code, 401)
        self.assertEqual(self.row(task)["status"], "running")
        self.post.assert_not_awaited()

    def test_recovery_can_resume_an_interrupted_claim_or_accept_buffered_results(self):
        first = self.queue()
        key = str(uuid.uuid4())
        claimed = self.claim(key)
        self.headers = {"Authorization": "Bearer " + self.register(self.enrollment())["token"]}
        self.assertEqual(self.claim(key), claimed)
        self.assertIsNone(self.claim())
        self.headers = {"Authorization": "Bearer " + self.register(self.enrollment())["token"]}
        self.assertEqual(self.finish(first, success=True).json()["status"], "succeeded")
        self.assertEqual(self.row(first)["recovery_pending"], 0)

    def test_recovery_does_not_execute_an_unknown_job_twice(self):
        first, second = self.queue(), self.queue()
        self.assertEqual(self.claim()["id"], first)
        self.headers = {"Authorization": "Bearer " + self.register(self.enrollment())["token"]}
        self.assertEqual(self.claim()["id"], second)
        self.assertEqual(self.row(first)["status"], "failed")
        self.assertTrue(self.server.delivery_payload(self.row(first))["result"]["indeterminate"])

    def test_cancellation_and_late_result(self):
        first, second = self.queue(), self.queue()
        for task, state in [(first, "cancelled"), (second, "running")]:
            if state == "running":
                self.claim()
            result = self.client.post(f"/internal/tasks/{task}/cancel", headers=self.internal)
            self.assertEqual(result.json(), {"id": task, "status": state, "cancelled": True})
        self.assertEqual(self.finish(first, success=True).json()["status"], "cancelled")
        self.assertEqual(self.finish(second, success=False, result={"cancelled": True}).json()["status"], "cancelled")
        self.assertIsNone(self.claim())

    def test_wrong_device_and_unclaimed_result(self):
        task = self.queue()
        self.assertEqual(self.finish(task, success=True).status_code, 409)
        self.claim()
        other = self.register(self.enrollment("client-0002"))
        self.headers = {"Authorization": "Bearer " + other["token"]}
        self.assertEqual(self.finish(task, success=True).status_code, 404)
        self.assertEqual(self.row(task)["status"], "running")

    def test_result_validation_keeps_the_task_running(self):
        task = self.queue()
        self.claim()
        for data in (
            b"{", b"[]", b"{}", b'{"success":"false"}', b'{"success":true,"result":[]}',
            b'{"success":true,"result":{"x":NaN}}', b'{"success":false,"result":null}',
            b'{"success":true,"result":{"cancelled":true}}', b'{"success":false,"result":{"cancelled":"false"}}',
        ):
            with self.subTest(data=data):
                result = self.client.post(f"/api/agent/tasks/{task}/result", headers=self.headers, content=data)
                self.assertEqual(result.status_code, 400)
                self.assertEqual(self.row(task)["status"], "running")

    def test_terminal_results_are_idempotent_and_map_to_the_correct_module(self):
        for module, status in zip(MODULES, ("succeeded", "failed", "cancelled", "succeeded")):
            with self.subTest(module=module):
                task = self.queue(module, query_type="version", query_param="os", extra="ignored")
                self.assertEqual(self.claim()["id"], task)
                outcome = {"cancelled": status == "cancelled", "detail": module}
                result = self.finish(task, success=status == "succeeded", result=outcome)
                self.assertEqual(result.json(), {"id": task, "status": status})
                self.assertEqual(self.finish(task, success=False).json()["status"], status)
                self.assertEqual(bool(self.row(task)["cancelled"]), status == "cancelled")
                self.deliver()
                self.assertEqual(self.post.await_args.args[0], self.server.settings.module_url(module) + "/internal/agent/result")
                sent = self.post.await_args.kwargs["json"]
                self.assertEqual(sent["result"], outcome)
                self.assertEqual(sent["task_id"], task)
                self.assertEqual(sent["status"], status)
                if module == "aeks":
                    self.assertEqual(sent["query"], {"query_type": "version", "query_param": "os"})
                else:
                    self.assertNotIn("query", sent)
                self.assertEqual(self.row(task)["delivered"], 1)
                self.assertEqual(self.server.security.unseal(self.row(task)["result"]), "{}")

    def test_retry_keeps_the_result_until_acknowledgment(self):
        task = self.queue()
        self.claim()
        self.finish(task, success=False, result={"info": "offline"}).raise_for_status()
        self.post.side_effect = [httpx.ConnectError("offline"), httpx.Response(503), httpx.Response(200)]
        for attempt in [1, 2]:
            self.deliver()
            saved = self.row(task)
            self.assertEqual(saved["delivery_attempts"], attempt)
            self.assertGreater(saved["next_delivery"], time.time())
            self.assertEqual(self.server.delivery_payload(saved)["result"], {"info": "offline"})
            with self.database.connection(True) as db:
                db.execute("UPDATE tasks SET next_delivery=0 WHERE id=?", (task,))
        self.deliver()
        self.assertEqual(self.row(task)["delivered"], 1)
        self.assertEqual(self.post.await_count, 3)

    def test_corrupt_result_does_not_block_the_next_delivery(self):
        first, second = self.queue(), self.queue()
        for task in (first, second):
            self.claim()
            self.finish(task, success=True).raise_for_status()
        with self.database.connection(True) as db:
            db.execute("UPDATE tasks SET result='enc:v1:broken' WHERE id=?", (first,))
        self.deliver()
        self.assertEqual(self.row(first)["delivery_attempts"], 1)
        self.assertEqual(self.row(first)["delivered"], 0)
        self.assertEqual(self.row(second)["delivered"], 1)
        self.assertEqual(self.post.await_count, 1)


if __name__ == "__main__":
    unittest.main()
