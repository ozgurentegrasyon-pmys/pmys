import asyncio
import unittest
import sys
from pathlib import Path
from unittest.mock import patch

import httpx
from fastapi import HTTPException
from starlette.requests import Request

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "main"))
from server.chat_proxy import stream_chat


class ChatProxyTests(unittest.IsolatedAsyncioTestCase):
    def incoming(self, data=b'{"message":"Merhaba"}'):
        async def receive():
            return {"type": "http.request", "body": data, "more_body": False}

        return Request({"type": "http"}, receive)

    async def test_oversized_input_is_rejected_before_contacting_service(self):
        with patch("server.chat_proxy.httpx.AsyncClient") as client:
            with self.assertRaises(HTTPException) as cm:
                await stream_chat(
                    self.incoming(b"x" * 65537), "http://module/chat", {}, 2
                )
        self.assertEqual(cm.exception.status_code, 413)
        client.assert_not_called()

    async def test_total_timeout_closes_stream_and_client(self):
        class Slow(httpx.AsyncByteStream):
            closed = False

            async def __aiter__(self):
                yield b'{"type":"text","text":"ilk"}\n'
                await asyncio.sleep(3)

            async def aclose(self):
                self.closed = True

        body = Slow()

        async def answer(req):
            self.assertEqual(req.headers.get("x-pmys-user"), "fixture")
            return httpx.Response(
                200, headers={"Content-Type": "application/x-ndjson"}, stream=body
            )

        client = httpx.AsyncClient(transport=httpx.MockTransport(answer))
        with patch("server.chat_proxy.httpx.AsyncClient", return_value=client):
            response = await stream_chat(
                self.incoming(), "http://module/chat", {"X-PMYS-User": "fixture"}, 0.06
            )
            received = []

            async def send(event):
                received.append(event)

            async def receive():
                await asyncio.sleep(3)

            await response(
                {"type": "http", "asgi": {"spec_version": "2.4"}}, receive, send
            )
        self.assertEqual(received[0]["status"], 200)
        self.assertIn(b'"text":"ilk"', received[1]["body"])
        self.assertTrue(body.closed)
        self.assertTrue(client.is_closed)
