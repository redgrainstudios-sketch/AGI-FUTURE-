# AGI Future — Deployment Readiness and Power-Interruption Handoff

Last reviewed: 2026-11-30
Development branch: `agi-future-evolution`

## Current verified architecture

- Android app: Capacitor client in `www/`.
- Backend: Python 3.11+ / FastAPI in `server/`.
- Inference: Ollama on the same computer as the backend; default model `qwen2.5:3b`.
- Current backend persistence: local SQLite (`AGI_DB_PATH`).
- Supabase Frankfurt project: `xznfuxabzfsmmorryxiy`, region `eu-central-1`.
- Supabase schema `agi_private` has five RLS-protected tables, but the FastAPI application is not yet using that schema.
- The mobile client must not use `127.0.0.1` or `localhost` to reach a backend running on another computer.

## Hard safety gate — do not deploy publicly yet

The current backend is **not safe for public internet exposure**. Keep it bound to loopback/private trusted networking only until every item below is implemented and tested.

1. Make owner authentication mandatory by default (fail closed), not opt-in.
2. Complete owner account registration/login and securely configure the owner UUID on the server. Never accept an owner ID supplied by the client as proof of identity.
3. Enforce per-owner data isolation on every conversation, message, feedback, memory, skill, and backup operation. Current SQLite tables are not owner-scoped.
4. Connect FastAPI persistence to the Frankfurt `agi_private` schema using server-side credentials only. Never put a Supabase service-role/secret key in the APK, browser, or Git.
5. Keep server secrets in the host's environment/secret manager; do not commit `.env`.
6. Add HTTPS termination, authenticated device pairing/session revocation, rate limits, request size limits, and a restrictive firewall.
7. Review CORS origins for the actual app origin and deployment topology.
8. Add automated integration tests proving unauthenticated requests fail, non-owner requests are denied, and owner data cannot cross accounts.
9. Test backup/restore and database migration against a disposable test project before production data is used.
10. Only then create a public HTTPS endpoint and configure that exact endpoint in the Android app.

## Safe local runbook (Windows)

Prerequisites: Windows computer with Python 3.11+, Ollama installed, and a trusted private network.

1. Install/download the model once:
   `ollama pull qwen2.5:3b`
2. Start Ollama and verify the model is available:
   `ollama run qwen2.5:3b`
3. In a separate terminal, from the repository:
   `cd server`
   `py -3.11 -m venv .venv`
   `.venv\\Scripts\\activate`
   `python -m pip install -r requirements.txt`
4. Copy `.env.example` to `.env` and set only the required local values. Do not add a service-role key to the client.
5. For current private development only, run:
   `uvicorn app:app --host 127.0.0.1 --port 8000`
6. Verify locally:
   `http://127.0.0.1:8000/health`
7. Run tests from the repository root:
   `python -m unittest server.test_memory_skills server.test_owner_auth`

Do not bind to `0.0.0.0`, forward port 8000, or create a public tunnel for the current unauthenticated/incompletely isolated backend.

## Phone connectivity

The Android app needs a reachable backend URL, but the current local backend binds to the computer's loopback interface. The phone cannot use the computer's `127.0.0.1` address. Do not enter the Supabase project URL in the AI engine URL field; they serve different purposes.

For a temporary same-Wi-Fi setup, first implement and verify authentication, owner isolation, and a narrow firewall rule. For remote use, require HTTPS and authenticated access. Never expose the development API directly.

## Supabase Frankfurt — current boundary

Project URL: `https://xznfuxabzfsmmorryxiy.supabase.co`

The project schema is prepared, but the backend currently persists to SQLite. Do not claim cloud memory, cloud conversation sync, or cross-device persistence until the FastAPI database adapter, migrations, owner scoping, and end-to-end tests are complete.

Use a server-side secret only on the backend host. The Android app may contain only the public publishable key needed for Supabase Auth.

## Build and artifact status at last handoff

The last verified successful Android build was workflow run `46345942997`, commit `8a3786f91a2dcf07a701d32e4e45645acb3dec64`, on `agi-future-evolution`. It produced debug and signed-release APK artifacts. A successful APK build does not prove that Ollama, the backend, or Supabase are connected.

## Before power is interrupted

- Keep this repository and all changes on `agi-future-evolution`.
- Do not merge to `main`.
- Do not delete either older Supabase project or the unused Ireland project.
- Do not put credentials, passwords, access tokens, or service-role keys in chat or Git.
- If the computer is currently running Ollama, save work and shut it down normally before power loss.
- After power returns, resume with the hard safety gate above; do not begin by opening public ports.

## Remaining work (not represented as completed)

- Mandatory server auth and owner data isolation.
- FastAPI-to-Supabase persistence adapter and migration.
- Owner account creation and secure server configuration.
- HTTPS deployment and device pairing.
- End-to-end tests from the Android app.
- Actual deployment URL and verified phone connection.
