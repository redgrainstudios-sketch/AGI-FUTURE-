# Supabase owner-auth integration

## Current state

The Supabase project has the private schema and owner-scoped tables provisioned. The FastAPI application still uses its existing SQLite store; creating the Supabase project did not automatically connect or migrate app data.

A single-owner authentication gate is scaffolded in `server/app.py` and `server/owner_auth.py`. It validates the supplied access token by calling the Supabase Auth `GET /auth/v1/user` endpoint with the project's publishable API key, then compares the returned Auth user UUID with a server-configured owner UUID. Client-supplied owner IDs are never used.

## Environment variables

Set these only in the backend host's secret/environment settings:

- `AGI_AUTH_REQUIRED=true` — enables the gate for all `/api/*` routes.
- `SUPABASE_URL=https://<project-ref>.supabase.co`
- `SUPABASE_PUBLISHABLE_KEY=sb_publishable_...` — publishable key; not a service-role/secret key.
- `AGI_OWNER_USER_ID=<UUID from Supabase Auth>` — the one authorized owner.

When the gate is enabled but any required setting is missing, API requests fail closed with HTTP 503. Requests without a valid Bearer token receive HTTP 401; a different authenticated user receives HTTP 403. `/health` remains available for health checks.

## Important limits

- The gate is opt-in and remains off until the owner account and app token flow are configured and tested.
- This is a single-owner gate, not multi-user isolation.
- SQLite remains the active application persistence layer. The Supabase tables are provisioned but are not yet wired into application reads/writes.
- Do not enable this on a public deployment until the frontend obtains and sends Supabase Auth access tokens and the owner UUID is configured.
- Never put a Supabase secret/service-role key in the APK, browser storage, GitHub source, or chat. A future server-side persistence adapter must keep privileged credentials on the backend and preserve owner scoping.
- The current chat/model endpoint still requires a reachable local Ollama runtime; this change does not deploy a model server.

## Verification

Run from the repository root:

```bash
python -m unittest server.test_memory_skills server.test_owner_auth
```
