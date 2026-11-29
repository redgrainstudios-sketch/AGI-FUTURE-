"""Supabase Auth token verification for the single-owner AGI Future server.

The server validates access tokens against Supabase Auth's user endpoint.
Never trust an owner ID supplied by the client.
"""
import httpx


async def verify_owner_access_token(
    access_token: str,
    supabase_url: str,
    publishable_key: str,
) -> str | None:
    if not access_token or not supabase_url or not publishable_key:
        return None
    url = supabase_url.rstrip("/") + "/auth/v1/user"
    headers = {
        "apikey": publishable_key,
        "Authorization": f"Bearer {access_token}",
        "Accept": "application/json",
    }
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            response = await client.get(url, headers=headers)
    except httpx.RequestError:
        return None
    if response.status_code != 200:
        return None
    try:
        user = response.json()
    except ValueError:
        return None
    user_id = user.get("id") if isinstance(user, dict) else None
    return user_id if isinstance(user_id, str) and user_id else None
