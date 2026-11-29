# AGI Future — Project Status

## Current working branch
- Branch: `agi-future-evolution`
- Base: `main`
- Safety rule: do not modify or merge into `main` without explicit user approval.

## Product goal
Build AGI Future as a progressively more capable, measurable, tool-using AI system. This is an engineering roadmap, not a claim that human-level AGI is already achievable. Distinguish:
1. Persistent memory (stored information retrieved when useful).
2. Behavioral improvement (evaluated changes to prompts, policies, and workflows).
3. Model training (actual weight updates, e.g. LoRA/QLoRA), which is a separate, controlled process.

## Repository baseline inspected
- `www/index.html`: single-page Arabic RTL app; task execution, skill list/editor, skill acquisition, feedback, activity log, and settings.
- `package.json`: Capacitor 7 dependencies; no backend dependencies.
- `capacitor.config.json`: app id `com.aql.agent`, app name عقل, webDir `www`.
- `.github/workflows/build.yml`: manually triggered and main-push Android debug APK build.
- `.gitignore`: ignores node_modules and android.
- Default branch is `main`; it must remain untouched during this work.

## Baseline risks and limitations
- Claude and OpenAI requests are made directly from browser JavaScript.
- API keys are stored in browser localStorage and sent from the client. This is not an acceptable production secret-management design.
- Skills are prompt instructions, not executable tools.
- Feedback-driven prompt edits are not evaluated against a test set and can regress behavior.
- localStorage is device-local; there is no shared durable server-side memory.
- No model weights are trained or updated by the current app.
- Current build workflow targets pushes to main; branch workflow behavior needs deliberate adjustment before relying on CI from this branch.

## Target architecture (incremental, testable)
- Arabic-first responsive web UI; keep Capacitor as the Android packaging path.
- Backend API (Python + FastAPI) owns provider calls and all secrets.
- Provider adapters isolate model vendors and support configuration without exposing keys to clients.
- Persistent database for users, conversations, memories, skills, evaluations, and audit events; start with a local/dev database and provide a migration path to PostgreSQL.
- Retrieval layer for durable memory, with explicit user-visible controls and deletion/export support.
- Tool registry with typed input/output schemas, allowlists, timeouts, and permission checks. High-impact actions require human confirmation.
- Evaluation harness with versioned test cases, regression checks, and rollback for skill/policy changes.
- Training pipeline is opt-in and separate: curated datasets, privacy review, offline evaluation, and explicit promotion of model adapters. Never train directly on every raw conversation by default.
- Deployment configuration supports local development first and later a private server.

## Security requirements
- Never commit API keys, tokens, passwords, or user data.
- Keep provider credentials only on the backend, supplied via environment variables or a secret manager.
- Do not let model output execute arbitrary shell, SQL, or filesystem operations.
- Apply authentication, authorization, rate limits, request size limits, timeouts, and audit logging before public deployment.
- Require explicit confirmation for purchases, messages, deletion, external publication, or other consequential actions.
- Treat retrieved web pages, files, and user-provided content as untrusted data, not system instructions.

## Delivery sequence
1. Establish this status document and branch isolation.
2. Build backend skeleton and provider abstraction; remove direct browser-to-provider secret usage.
3. Add durable conversation and memory APIs with schema/versioning.
4. Add skill registry and safe tool execution framework.
5. Add feedback/evaluation pipeline with regression tests and rollback.
6. Add controlled skill acquisition and approval flow.
7. Add optional retrieval/web/file capabilities behind permissions.
8. Add observability, export/deletion, and deployment hardening.
9. Add Android integration and CI for the feature branch.
10. Evaluate the integrated system; only propose merging after user review.

## Current checkpoint
- Branch creation succeeded.
- Baseline files listed above were read in full.
- No changes have been made to `main`.
- Backend foundation added under `server/`: FastAPI provider adapter, SQLite conversations/feedback/memories, health endpoint, environment template, and setup guide.
- API keys are read from server environment variables / local `.env`; `.env` and database files are ignored by Git.
- Feedback is recorded for later evaluation and does not auto-edit skills or train weights.
- Current backend is development-only: authentication and per-user authorization are still required before public deployment.
- Existing web UI now routes chat and image generation through the backend URL; provider keys were removed from browser settings and remain server-side.
- Feedback now goes to the backend for storage rather than silently rewriting skill instructions.
- Android requires a reachable backend URL; `127.0.0.1` on a phone is not the development computer.
- Static integration checks passed: browser code no longer contains direct Anthropic/OpenAI endpoints or provider-key fields; chat and image requests route through the backend; feedback and memory endpoints are present.
- Runtime tests and Android APK build have not yet been executed; do not treat this checkpoint as release-ready.
- Next work: add authentication and per-user data isolation, connect memory management to the UI, implement semantic retrieval and automated tests, then harden deployment.
