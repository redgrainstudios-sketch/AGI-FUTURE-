# AGI FUTURE — Cloudflare Worker API

This Worker is the online API gateway for the Android/web client. It uses Cloudflare Workers AI for chat inference and Supabase Auth + the private `agi_private` schema for owner-scoped persistence.

## API coverage

- `GET /health` — public health/version response.
- `POST /api/chat` — owner-authenticated AI chat; saves user and assistant messages, returns up to four recent memory records as context.
- `POST /api/feedback` — stores an owner-scoped rating and optional note.
- `GET /api/memories?q=...` — lists/searches the owner's memories.
- `POST /api/memories` — creates a memory.
- `PUT /api/memories/{uuid}` and `DELETE /api/memories/{uuid}` — updates/deletes a memory.
- `GET /api/skills` — lists the owner's skills.
- `PUT /api/skills/{id}` and `DELETE /api/skills/{id}` — versioned skill save/delete.
- `GET /api/backup/export` — exports conversations, messages, feedback, memories, and skills with a SHA-256 checksum.
- `POST /api/backup/import` — validates the schema/checksum and performs a merge-only restore.
- `POST /api/images` — deliberately returns HTTP 501 until a self-hosted image model is available.

## Security and data model

- Every private API route requires a Supabase access token.
- The Worker verifies the token through Supabase Auth and checks the authenticated user against `AGI_OWNER_USER_ID`.
- Database operations use the same user JWT and the publishable key; there is no service-role key in the Worker or client.
- `public.agi_api(text,jsonb)` and `public.agi_memories_list(text,integer)` are `SECURITY INVOKER` RPCs. It accesses the existing `agi_private` schema under the caller's JWT and row-level security policies. The private schema itself is not exposed through the REST API.
- RLS policies bind records to `auth.uid()`; message and feedback inserts also require ownership of the parent conversation.
- CORS allows Capacitor localhost origins by default. Set `ALLOWED_ORIGINS` to a comma-separated list if the app is served from another trusted origin.
- Secrets and tokens must never be committed to GitHub or included in the APK.

## Cloudflare configuration

Worker name: `agi-future-engine`

Required bindings/secrets:
- AI binding named `AI`.
- Secret `SUPABASE_URL`.
- Secret `SUPABASE_PUBLISHABLE_KEY`.
- Secret `AGI_OWNER_USER_ID`.
- Optional plain-text variable `ALLOWED_ORIGINS`.

The Supabase schema/RPC migrations are maintained separately in the connected Supabase project. The app must use the same Supabase project and owner account configured in the Worker.

## Tests

Run the Worker contract tests with Node.js 20:

```bash
node --test cloudflare-worker/test/*.test.mjs
```

GitHub Actions runs these tests on changes to this directory.

## AI model and free-tier limits

Chat inference uses `@cf/google/gemma-4-26b-a4b-it` through Workers AI. This is hosted inference, not local Ollama inference. Cloudflare's free allocation is limited and may be exhausted; do not assume unlimited free usage. Image generation remains disabled and no external image provider is used.

## Deployment status

The complete API source and app integration are committed on `agi-future-evolution`. The updated script has been deployed to the existing `agi-future-engine` Worker, and Cloudflare confirms the new API version is receiving 100% of Worker traffic. GitHub Actions contract tests and the live public `/health` check pass. Supabase RPC operations (chat persistence, memory search, skills, feedback, and backup export/import) were also exercised inside rolled-back authenticated database transactions. A real app sign-in and end-to-end chat from the user's device remains the final device-level check.

Never delete or replace the separate legacy Workers as part of this deployment.
