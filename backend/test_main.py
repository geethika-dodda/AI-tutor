import unittest
from unittest.mock import AsyncMock, patch

import httpx
from fastapi.testclient import TestClient

from backend.main import MODEL, OLLAMA_CHAT_URL, app


class ChatEndpointTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    @patch("backend.main.httpx.AsyncClient")
    def test_forwards_message_and_history(self, async_client):
        ollama = async_client.return_value.__aenter__.return_value
        ollama.post = AsyncMock(return_value=httpx.Response(
            200,
            json={"message": {"role": "assistant", "content": "A model response"}},
            request=httpx.Request("POST", OLLAMA_CHAT_URL),
        ))
        response = self.client.post("/chat", json={
            "message": "Why?",
            "history": [{"role": "user", "content": "Hello"}, {"role": "assistant", "content": "Hi"}],
        })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"response": "A model response"})
        ollama.post.assert_awaited_once_with(OLLAMA_CHAT_URL, json={
            "model": MODEL,
            "messages": [{"role": "user", "content": "Hello"}, {"role": "assistant", "content": "Hi"}, {"role": "user", "content": "Why?"}],
            "stream": False,
        })

    def test_rejects_empty_message(self):
        self.assertEqual(self.client.post("/chat", json={"message": "  "}).status_code, 422)

    @patch("backend.main.httpx.AsyncClient")
    def test_reports_unreachable_ollama(self, async_client):
        ollama = async_client.return_value.__aenter__.return_value
        ollama.post = AsyncMock(side_effect=httpx.ConnectError("unreachable"))
        response = self.client.post("/chat", json={"message": "Hello"})
        self.assertEqual(response.status_code, 503)
        self.assertIn("Cannot reach Ollama", response.json()["detail"])


if __name__ == "__main__":
    unittest.main()
