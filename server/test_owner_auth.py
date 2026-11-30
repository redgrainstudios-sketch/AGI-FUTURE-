import unittest
from unittest.mock import patch

from server import owner_auth


class FakeResponse:
    def __init__(self, status_code, payload):
        self.status_code = status_code
        self.payload = payload

    def json(self):
        return self.payload


class FakeClient:
    response = FakeResponse(200, {"id": "owner-uuid"})
    last_request = None

    def __init__(self, timeout=None):
        pass

    async def __aenter__(self):
        return self

    async def __aexit__(self, *args):
        return False

    async def get(self, url, headers):
        FakeClient.last_request = (url, headers)
        return FakeClient.response


class OwnerAuthTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        # Reset shared fake state so one test cannot affect another.
        FakeClient.response = FakeResponse(200, {"id": "owner-uuid"})
        FakeClient.last_request = None

    async def test_validates_token_with_supabase_user_endpoint(self):
        with patch.object(owner_auth.httpx, "AsyncClient", FakeClient):
            result = await owner_auth.verify_owner_access_token(
                "access-token", "https://example.supabase.co/", "sb_publishable_test"
            )
        self.assertEqual(result, "owner-uuid")
        url, headers = FakeClient.last_request
        self.assertEqual(url, "https://example.supabase.co/auth/v1/user")
        self.assertEqual(headers["Authorization"], "Bearer access-token")
        self.assertEqual(headers["apikey"], "sb_publishable_test")

    async def test_rejects_non_200_and_malformed_user(self):
        with patch.object(owner_auth.httpx, "AsyncClient", FakeClient):
            FakeClient.response = FakeResponse(401, {"message": "invalid"})
            self.assertIsNone(await owner_auth.verify_owner_access_token(
                "bad", "https://example.supabase.co", "key"
            ))
            FakeClient.response = FakeResponse(200, {"email": "not-an-id"})
            self.assertIsNone(await owner_auth.verify_owner_access_token(
                "bad", "https://example.supabase.co", "key"
            ))

    async def test_missing_inputs_fail_closed(self):
        self.assertIsNone(await owner_auth.verify_owner_access_token("", "url", "key"))


if __name__ == "__main__":
    unittest.main()
