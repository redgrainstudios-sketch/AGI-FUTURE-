import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient
from server import app as api


class MemoryAndSkillAPITests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        api.DB_PATH = Path(self.temp.name) / "test.db"
        api.init_db()
        self.client = TestClient(api.app)

    def tearDown(self):
        self.client.close()
        self.temp.cleanup()

    def test_memory_create_search_update_delete(self):
        created = self.client.post("/api/memories", json={
            "content": "يفضل المستخدم الشرح باللغة العربية وبخطوات بسيطة",
            "tags": "preferences,arabic",
        })
        self.assertEqual(created.status_code, 200)
        memory_id = created.json()["id"]
        found = self.client.get("/api/memories", params={"q": "العربية"}).json()["items"]
        self.assertEqual(len(found), 1)
        updated = self.client.put(f"/api/memories/{memory_id}", json={
            "content": "يفضل المستخدم أمثلة عملية",
            "tags": "preferences",
        })
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(self.client.delete(f"/api/memories/{memory_id}").status_code, 200)
        self.assertEqual(self.client.get("/api/memories").json()["items"], [])

    def test_skill_upsert_versions_and_delete(self):
        payload = {"id": "research", "name": "البحث", "icon": "🔎",
                   "instructions": "تحقق من المصادر وقارن بينها."}
        first = self.client.put("/api/skills/research", json=payload).json()
        self.assertEqual(first["version"], 1)
        payload["instructions"] = "تحقق من المصادر وحداثتها وقارن بينها."
        second = self.client.put("/api/skills/research", json=payload).json()
        self.assertEqual(second["version"], 2)
        items = self.client.get("/api/skills").json()["items"]
        self.assertEqual(items[0]["instructions"], payload["instructions"])
        self.assertEqual(self.client.delete("/api/skills/research").status_code, 200)
        self.assertEqual(self.client.get("/api/skills").json()["items"], [])

    def test_chat_includes_relevant_memory_as_context(self):
        self.client.post("/api/memories", json={
            "content": "مشروع المستخدم اسمه AGI Future ويبدأ على Android",
            "tags": "project",
        })
        captured = {}

        async def fake_model(messages, system):
            captured["system"] = system
            return "تم استرجاع السياق."

        with patch.object(api, "call_local_model", fake_model):
            response = self.client.post("/api/chat", json={"message": "احكيلي عن مشروع AGI Future"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["memory_hits"], 1)
        self.assertIn("يبدأ على Android", captured["system"])
        self.assertIn("غير موثوق", captured["system"])


if __name__ == "__main__":
    unittest.main()
