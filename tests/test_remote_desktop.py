import os
import secrets
import sys
import time
import uuid
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch

from fastapi import FastAPI, WebSocketDisconnect
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "main"))


class RemoteDesktopTests(TestCase):
    def setUp(self):
        root = Path(self.enterContext(TemporaryDirectory()))
        with patch.dict(os.environ, {"PMYS_DATA_DIR": str(root)}):
            from server import database, remote_desktop, security, settings

        self.enterContext(patch.multiple(settings, DATA=root, DATABASE=root / "test.sqlite"))
        self.enterContext(
            patch.multiple(remote_desktop, agents={}, reconnecting={}, CHECK_INTERVAL=0.05)
        )
        self.server = remote_desktop
        self.db = database
        self.db.initialize()
        self.device = str(uuid.uuid4())
        self.csrf = secrets.token_urlsafe()
        self.token = secrets.token_urlsafe()
        session = secrets.token_urlsafe()
        with self.db.connection(True) as db:
            db.execute("INSERT INTO users VALUES(1,'operator','',0,1)")
            db.execute(
                "INSERT INTO sessions VALUES(?,1,?,?)",
                (security.digest(session), self.csrf, time.time() + 60),
            )
            db.execute(
                "INSERT INTO devices(id,machine_id,token_hash,name,last_seen,created) VALUES(?,'test',?,'client',0,0)",
                (self.device, security.digest(self.token)),
            )
        app = FastAPI()
        app.include_router(remote_desktop.router)
        self.client = self.enterContext(TestClient(app, base_url="https://testserver"))
        self.client.cookies.set("pmys_session", session)
        self.viewer_url = "wss://testserver/api/vnc/view/" + self.device

    def agent(self):
        return self.enterContext(
            self.client.websocket_connect(
                "wss://testserver/api/vnc/agent",
                headers={"Authorization": "Bearer " + self.token},
            )
        )

    def viewer(self):
        socket = self.enterContext(
            self.client.websocket_connect(self.viewer_url, headers={"Origin": "https://testserver"})
        )
        socket.send_text(self.csrf)
        return socket

    def pair(self):
        agent = self.agent()
        viewer = self.viewer()
        self.assertEqual(agent.receive_json(), {"operator": "operator"})
        agent.send_text("pending")
        self.assertEqual(viewer.receive_text(), "pending")
        return agent, viewer

    def share(self, mode="ready"):
        agent, viewer = self.pair()
        agent.send_text(mode)
        self.assertEqual(viewer.receive_text(), mode)
        viewer.send_text("start")
        self.assertEqual(agent.receive_text(), "start")
        return agent, viewer

    def closed(self, socket, code):
        message = socket.receive()
        self.assertEqual(message["type"], "websocket.close")
        self.assertEqual(message["code"], code)

    def test_view_only_and_single_viewer(self):
        agent, viewer = self.share("view_only")
        other = self.viewer()
        self.assertEqual(other.receive_text(), "busy")
        self.closed(other, 1000)
        viewer.send_bytes(b"RFB 003.008\n")
        self.assertEqual(agent.receive_bytes(), b"RFB 003.008\n")
        agent.send_bytes(b"frame")
        self.assertEqual(viewer.receive_bytes(), b"frame")
        agent.close(1000)
        self.closed(viewer, 1000)

    def test_start_before_consent_cancels_both_sides(self):
        agent, viewer = self.pair()
        viewer.send_text("start")
        self.closed(agent, 1008)
        self.closed(viewer, 1008)

    def test_no_frames_before_consent(self):
        agent, viewer = self.pair()
        agent.send_bytes(b"frame")
        self.closed(viewer, 1008)

    def test_reject_and_retry_while_reconnecting(self):
        agent, viewer = self.pair()
        agent.send_text("reject")
        self.assertEqual(viewer.receive_text(), "reject")
        self.closed(viewer, 1000)
        again = self.viewer()
        replacement = self.agent()
        self.assertEqual(replacement.receive_json(), {"operator": "operator"})
        replacement.send_text("timeout")
        self.assertEqual(again.receive_text(), "timeout")
        self.closed(again, 4008)

    def test_timeout_starts_with_approval(self):
        with patch.object(self.server, "LIMIT", 0.25):
            agent, viewer = self.pair()
            time.sleep(0.3)
            agent.send_text("ready")
            self.assertEqual(viewer.receive_text(), "ready")
            viewer.send_text("start")
            self.assertEqual(agent.receive_text(), "start")
            self.closed(viewer, 4008)
            self.closed(agent, 4008)

    def test_pending_timeout(self):
        with patch.object(self.server, "APPROVAL_TIMEOUT", 0.15):
            agent, viewer = self.pair()
            self.closed(viewer, 4008)
            self.closed(agent, 4008)

    def test_revoke_during_sharing(self):
        agent, viewer = self.share()
        with self.db.connection(True) as db:
            db.execute("DELETE FROM sessions")
        self.closed(viewer, 4003)
        self.closed(agent, 4003)

    def test_revocation_at_approval(self):
        agent, viewer = self.pair()
        with self.db.connection(True) as db:
            db.execute("UPDATE users SET can_manage_settings=0")
        agent.send_text("ready")
        self.closed(viewer, 4003)

    def test_cancel_pending_prompt(self):
        agent, viewer = self.pair()
        viewer.close()
        self.closed(agent, 1000)

    def test_disconnected_agent(self):
        agent, viewer = self.share()
        agent.close(1006)
        self.closed(viewer, 1011)

    def test_duplicate_agent_cannot_replace_current(self):
        first = self.agent()
        with self.assertRaises(WebSocketDisconnect):
            self.agent()
        viewer = self.viewer()
        self.assertEqual(first.receive_json(), {"operator": "operator"})
        first.send_text("no_desktop")
        self.assertEqual(viewer.receive_text(), "no_desktop")
        self.closed(viewer, 1000)

    def test_cancel_retry_does_not_request_another_prompt(self):
        agent, viewer = self.pair()
        agent.send_text("reject")
        self.assertEqual(viewer.receive_text(), "reject")
        self.closed(viewer, 1000)
        cancelled = self.viewer()
        cancelled.close()
        self.closed(cancelled, 1008)
        replacement = self.agent()
        new_viewer = self.viewer()
        self.assertEqual(replacement.receive_json(), {"operator": "operator"})
        replacement.send_text("unavailable")
        self.assertEqual(new_viewer.receive_text(), "unavailable")
        self.closed(new_viewer, 1000)

    def test_retry_tolerates_a_slow_handshake_and_still_needs_consent(self):
        agent, viewer = self.pair()
        agent.send_text("reject")
        self.assertEqual(viewer.receive_text(), "reject")
        self.closed(viewer, 1000)
        retry = self.viewer()
        time.sleep(4.3)
        replacement = self.agent()
        for _ in range(100):
            linked = self.server.agents.get(self.device)
            if linked and linked.viewer:
                break
            time.sleep(0.01)
        self.assertIsNotNone(linked)
        self.assertIsNotNone(linked.viewer)
        self.assertEqual(replacement.receive_json(), {"operator": "operator"})
        replacement.send_text("pending")
        self.assertEqual(retry.receive_text(), "pending")
        replacement.send_text("reject")
        self.assertEqual(retry.receive_text(), "reject")
        self.closed(retry, 1000)

    def test_expired_reconnection_shows_offline(self):
        with patch.object(self.server, "RECONNECT_WINDOW", 0.15):
            agent, viewer = self.pair()
            agent.send_text("no_desktop")
            self.assertEqual(viewer.receive_text(), "no_desktop")
            self.closed(viewer, 1000)
            retry = self.viewer()
            self.assertEqual(retry.receive_text(), "offline")
            self.closed(retry, 1000)

    def test_rotated_device_credentials_retire_old_connection(self):
        from server import security

        old = self.agent()
        self.token = secrets.token_urlsafe()
        with self.db.connection(True) as db:
            db.execute("UPDATE devices SET token_hash=?", (security.digest(self.token),))
        replacement = self.agent()
        self.closed(old, 4003)
        viewer = self.viewer()
        self.assertEqual(replacement.receive_json(), {"operator": "operator"})
        replacement.send_text("reject")
        self.assertEqual(viewer.receive_text(), "reject")

    def test_agent_time_limit(self):
        agent, viewer = self.share()
        agent.close(4008)
        self.closed(viewer, 4008)
