# AGI Future — Project Status

## Current working branch
- Branch: `agi-future-evolution`
- Base: `main`
- Safety rule: do not modify or merge into `main` without explicit user approval.

## Product goal
Build AGI Future as a private, owner-controlled, progressively more capable, measurable, tool-using AI system. The target architecture must not depend on Claude, OpenAI, or any single hosted AI provider. This is an engineering roadmap, not a claim that human-level AGI is already achievable. Distinguish:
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
- Local inference is the default and only current chat path: Ollama serving an open-weight model on the owner-controlled computer.
- FastAPI is a local control/API layer; no hosted model API keys are required for chat.
- The phone is initially a client; compute runs on the owner-controlled computer or private server.
- Persistent database for users, conversations, memories, skills, evaluations, and audit events; start with a local/dev database and provide a migration path to PostgreSQL.
- Retrieval layer for durable memory, with explicit user-visible controls and deletion/export support.
- Tool registry with typed input/output schemas, allowlists, timeouts, and permission checks. High-impact actions require human confirmation.
- Evaluation harness with versioned test cases, regression checks, and rollback for skill/policy changes.
- Training pipeline is opt-in and separate: curated datasets, privacy review, offline evaluation, and explicit promotion of model adapters. Never train directly on every raw conversation by default.
- Deployment configuration supports private local operation first, then an owner-controlled private server.
- Long-term target: AGI Future manages approved extensions, backups, evaluation, and rollback from within its own UI; GitHub is only an optional development/bootstrap transport, not a runtime dependency.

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

## Android-first / Windows-ready direction
- Android is the first development target. The app should provide useful lightweight offline command analysis even before a local model host is available.
- Windows portability is a first-class requirement: keep shared logic platform-neutral and package the same core with a Windows desktop host when a Windows build environment is available.
- An APK cannot be converted into an EXE. Android can prepare/export the project; a Windows environment or Windows CI runner must build and test the executable.
- Long-term target is an integrated owner-controlled local model runtime; Ollama is a temporary development bridge, not a permanent product dependency.
- See `desktop/README.md` for the portability and packaging plan.

## Current checkpoint
- Branch creation succeeded.
- Baseline files listed above were read in full.
- No changes have been made to `main`.
- Backend foundation added under `server/`: FastAPI provider adapter, SQLite conversations/feedback/memories, health endpoint, environment template, and setup guide.
- Chat inference now uses a local Ollama model by default; no Claude/OpenAI chat API calls or API keys are used.
- Image generation is intentionally disabled until a self-hosted image model is integrated; no cloud fallback is allowed.
- Feedback is recorded for later evaluation and does not auto-edit skills or train weights.
- Current backend is development-only: authentication and per-user authorization are still required before public deployment.
- Existing web UI routes chat through the local backend URL; provider-key fields are absent.
- Image generation endpoint now explicitly reports that local image generation is not yet available rather than sending prompts to a cloud provider.
- Feedback now goes to the backend for storage rather than silently rewriting skill instructions.
- Android requires a reachable backend URL; `127.0.0.1` on a phone is not the development computer.
- Static integration checks passed: browser code no longer contains direct Anthropic/OpenAI endpoints or provider-key fields; chat and image requests route through the backend; feedback and memory endpoints are present.
- Runtime tests and Android APK build have not yet been executed; do not treat this checkpoint as release-ready.
- Added a first-pass offline Arabic/English command analyzer to the Android/web UI. It classifies common task types, suggests skills, creates a simple plan, and flags some sensitive actions without calling any cloud model.
- The task flow now separates offline analysis from the optional deeper local-model request.
- The settings field is optional; it can remain blank while using offline analysis.
- Static checks only; interactive browser/device testing has not yet been performed.
- Next work: expand command understanding with examples and evaluation cases, add local memory controls, then design secure device pairing for a future Windows host.

## Official project charter adopted — AGI Future v1.0
The user supplied the complete Arabic project charter (vision, agreements, learning model, architecture, modules, phases, security, budget, success criteria, and continuation instructions). Treat it as the product-level reference. This status file records the current engineering reality and supersedes older "next step" statements where they conflict with the decisions below.

### Charter agreements
- Product name: AGI Future. Build a progressively capable, measurable multi-capability system; do not claim human-level AGI without evidence.
- Owner control and portability are priorities. Keep code, data, and deployment as owner-controlled as practical; avoid lock-in to one hosted provider or development platform.
- The user is a programming beginner working from Android + Chrome. Explain in simple Arabic and, during hands-on phone work, give one clear action at a time.
- Keep costs low. Do not recommend paid hosting, subscriptions, or GPU purchases until a concrete need and alternatives are explained.
- Long-term capabilities include conversation, planning, durable memory, files/knowledge, web research, tools, structured learning/evaluation, optional model fine-tuning, private-server deployment, and multiple client platforms.

### Learning terminology and guardrails
1. Long-term memory stores approved information and retrieves it when relevant; it does not change model weights.
2. Behavioral improvement uses feedback that is reviewed, converted into curated examples/tests, and used to improve prompts, policies, or workflows; changes require regression evaluation.
3. Model training changes weights/adapters (e.g. PEFT, LoRA, QLoRA, fine-tuning). It is a later opt-in workflow using curated data, suitable compute, evaluation, versioning, and rollback.
- Never imply that ordinary feedback automatically trains the model.
- Never allow unsupervised changes to model weights, core code, permissions, or security policy.

### Architecture direction (current decisions)
- Shared, platform-neutral core logic; Android-first UI today, Windows desktop packaging later, and web/server options as the project matures.
- Current UI: HTML/JavaScript packaged through Capacitor. Keep reusable command-analysis logic independent of browser and Android-specific APIs.
- Current service layer: Python + FastAPI.
- Current inference path: local Ollama on a compatible owner-controlled computer/server, currently configured around `qwen2.5:3b`. A normal Android phone is not assumed to host this model. The phone can run lightweight deterministic/offline command analysis.
- Current persistence: SQLite for the initial development stage. PostgreSQL + pgvector are later migration/retrieval options when justified; do not migrate prematurely.
- Hugging Face is a model discovery/ecosystem option, not a required runtime service. LangGraph is optional and should be introduced only if task orchestration complexity justifies it.
- Ollama is a development bridge, not necessarily the final bundled runtime. Long-term Windows packaging should integrate or provision an owner-controlled inference runtime separately from the desktop executable.
- An Android APK cannot be converted directly into a Windows EXE. Reuse the shared core and package/test it with a Windows host/build environment.
- Cloud inference is not the current default. Do not change to a hosted model or require cloud API keys without explicit discussion and approval.

### Reconciliation with the charter's older setup notes
- The charter's V0.1 ZIP and its `localhost:11434` assumptions are historical. The current repository branch contains newer work; do not treat the ZIP as the source of truth or reintroduce its old connection assumptions.
- The charter's earlier proposed next task (Colab/Replit and a cloud-model V0.2) predates the later Android-first decision. Current next work is Android offline command-analysis quality and shared-core separation. Colab may be used for temporary experiments, not permanent hosting; Replit is optional and must not become a dependency.
- The current Android app is a client for the backend when a reachable local model host is available. Its offline analyzer can classify and plan simple requests locally but is deterministic keyword/rule logic, not deep language understanding or an LLM.
- Backend authentication, device pairing, per-user isolation, and secure remote access are not complete. Keep it local/development-only; do not expose it publicly or over an untrusted network.

### Updated delivery roadmap
1. Strengthen and separate the deterministic command analyzer into a reusable platform-neutral module.
2. Define a structured command result: `goal`, `intent`, `constraints`, `expected_output`, `missing_information`, `risk_level`, `skills`, `steps`, and `requires_confirmation`.
3. Add Arabic/English test cases and measurable checks for intent classification, missing information, and risk flags. Keep planning separate from execution.
4. Improve Android presentation and ask only one focused clarification when essential information is missing.
5. Add explicit memory review, edit, export, and deletion controls; improve retrieval beyond keyword matching when justified.
6. Add file ingestion and web research as permissioned knowledge capabilities with source/provenance tracking.
7. Design typed tool interfaces, sandboxing, confirmation gates, audit logs, and device pairing before enabling consequential actions.
8. Build feedback curation and regression evaluation; do not auto-promote untested behavior changes.
9. Only later introduce optional PEFT/LoRA/QLoRA training and evaluate adapters against a held-out test set.
10. Add private-server deployment, backups, HTTPS, authentication, monitoring, and cost controls.
11. Package the shared core for Windows and other clients when a suitable build/test environment is available.
12. Keep all work on `agi-future-evolution` until the user explicitly reviews and approves any merge to `main`.

### Working instructions
- Read this status file and the relevant source files before making changes; do not ask the user to repeat known project context.
- Explain technical actions in simple Arabic. For phone-based work, give one clear step at a time.
- Preserve the user's explicit approval boundary: do not modify or merge `main`.
- Report honestly which checks are static, which are runtime/device tests, and which are builds. Never describe unrun tests as passed.

## Command analyzer milestone — structured offline planner
- Extracted the deterministic command analyzer from the page into `www/command-analyzer.js`. It is a pure JavaScript module with no DOM, storage, network, or Android dependencies, so it can be reused by a future Windows host and tested independently.
- The analyzer now returns a structured object containing `goal`, `intent`, `constraints`, `expected_output`, `missing_information`, `risk_level`, `risk_flags`, `skills`, `steps`, and `requires_confirmation`. Compatibility fields remain temporarily for the current UI.
- Added first-pass Arabic/English intent rules for coding, app design, image design, video editing, research, planning, and file work. Planning language is treated as an output modifier when another task domain is detected.
- Added risk flags for deletion, payments, external messages/publication, and credentials; execution-like requests are flagged separately. This module only analyzes and plans. It does not execute commands, send messages, delete files, or change settings.
- Android UI now displays goal, intent, constraints, expected output, missing information, risk level, confirmation requirement, suggested skills, and a multi-step plan.
- Added `tests/command-cases.json` and `tests/command-analyzer.test.cjs` with Arabic/English regression cases, plus `.github/workflows/command-tests.yml` to run Node's built-in test runner on feature-branch pushes and relevant pull requests.
- Validation status: source and test files were committed; GitHub Actions execution has not yet been independently verified in this session. No Android device/browser runtime test or APK build was performed as part of this milestone.
- Known limitation: this remains deterministic keyword/rule analysis. It is not semantic model reasoning; ambiguous phrasing and Arabic morphology can still be misclassified. The next iteration should use the regression results to improve rules, then add a single-question clarification flow for missing essentials.



## Persistent memory and skill registry milestone — 2026-11-29
- Added a persistent SQLite `skills` registry with list, versioned upsert, and delete endpoints. Skill IDs are constrained to safe identifier characters.
- Added memory update support and timestamps while preserving existing memory rows through SQLite defaults.
- Chat requests now retrieve up to four memories using lightweight local keyword matching and include them in the system context as untrusted reference material, never as executable instructions. The chat response reports memory hit count and IDs.
- Added a Memory tab to the web UI for explicitly saving, listing, refreshing, and deleting memories when a backend URL is configured.
- Browser skills remain usable offline through local storage. When a backend is configured, the UI synchronizes skill definitions with the persistent server registry and imports server-side skills not present locally.
- Added `server/test_memory_skills.py` covering memory CRUD, skill versioning/deletion, and memory context injection.
- Updated backend API documentation and health version to 1.2.0.
- Retrieval is intentionally lexical and local, not semantic/vector search. The backend still has no authentication or per-user isolation; keep it private and bound to localhost. Do not expose it to an untrusted network.
- Validation status: files and GitHub commits were created successfully, but Python tests, Android runtime checks, and APK builds have **not** been run in this environment. Do not treat this milestone as runtime-verified or release-ready.
- Main branch remains unchanged; all changes are on `agi-future-evolution`.


### Validation follow-up
- GitHub Actions backend suite completed successfully on commit `28268c3239f1933e2183fb82355d7f5c05327d8b`: 3 tests passed (memory CRUD, skill versioning/deletion, and memory context retrieval).
- The same validation pass exposed three pre-existing command-analyzer classification mismatches (research requests were being classified as multi-intent, and study planning was being classified as research). The analyzer was adjusted to prioritize explicit research verbs and no longer treat the broad word "study" as a research intent trigger. A new CI run is pending for that correction.
- Android APK build is still running in GitHub Actions; no successful APK build has been confirmed yet.


### Android offline memory refinement
- The Memory tab now saves to phone-local storage first, so users can create, list, and delete memories without a configured backend.
- When a backend URL is configured, locally created memories are synchronized to the SQLite memory API; the backend can then retrieve relevant memories during local-model chat.
- This keeps the Android-first experience useful before the owner has a separate computer/server available. Local browser storage is device-specific and can be cleared by the OS/app; it is not a substitute for backup/export.

- The active skill instructions selected by the command analyzer are now sent in the dedicated `skills` field of `POST /api/chat`, then injected by the backend as bounded task context (not as executable code).


## AGI Future identity and futuristic UI milestone — 2026-11-29
- Updated the Android display name in Capacitor configuration to `AGI FUTURE`; preserved the existing application ID `com.aql.agent` to avoid an unnecessary package-identity change.
- Reworked the existing Arabic RTL interface styling into a dark futuristic HUD: neon cyan/violet accents, subtle grid/radial background, glass-like cards, responsive navigation, focus states, and reduced-motion support.
- Preserved the existing task analysis, skills, learning, activity log, memory, and settings sections and their JavaScript handlers.
- The prior custom icon artwork is not present in the repository branch inspected for this milestone. The header currently uses a temporary geometric mark; replace it and add Android launcher icon assets after the user supplies the exact artwork or approves a newly generated replacement.
- Commits: UI `974baa0a6bfb06927422b6e9755e4af13879743c`; Capacitor app name `3474edac5ba07ff68f61a5e3db683ac5c371e68e`.
- APK build is automatically triggered by the feature-branch push workflow. Do not claim the new build or device runtime test succeeded until the workflow result and installation are checked.
- Main remains unchanged; no merge performed.


## English AGI Future artwork integration — 2026-11-29
- Created an English-labeled version of the supplied futuristic AGI infographic and added it to `www/assets/agi-future-brand.jpg`.
- Replaced the temporary geometric header mark with the artwork and applied a subtle artwork-backed header treatment.
- Updated the Android build workflow to copy the artwork into generated Android resources and define adaptive launcher icons for Android 8.0+; legacy launcher fallback remains the Capacitor-generated icon.
- Commit: `b367b9481f6abb1b6262d45f1f257f04005e543c` on `agi-future-evolution` only. Main remains unchanged.
- New APK workflow is triggered by the feature-branch push. Verify workflow completion and artifact before telling the user the new APK is ready. Android device installation/runtime is still unverified.


## Portability foundation milestone — 2026-11-29
- Added backend portable backup schema v1: export conversations, messages, feedback, memories, and skills; import validates package shape and SHA-256 checksum, then merges records idempotently without overwriting or deleting existing records.
- Added Settings UI to export a JSON device package containing browser-local skills, memories, activity log, and (when configured) backend backup; import merges local items and can restore backend records to a configured backend.
- Secrets, model weights, server configuration, and API credentials are intentionally excluded. Model files/runtime setup require a separate transfer procedure.
- Added backend unit tests for backup export/import idempotence and checksum tampering rejection. Tests are committed but CI must be checked before claiming pass.
- Current limitations: localStorage is browser/device-local and not encrypted by this app; server backup endpoints have no authentication/device pairing. Do not expose the development backend publicly. This milestone provides a migration foundation, not a complete one-click device clone.
- Platform-neutral architecture plan is documented in `docs/PORTABILITY_ARCHITECTURE.md`; shared core extraction and desktop host remain later steps.
- Changes are on `agi-future-evolution` only. Main remains unchanged.


## Backup encryption milestone — 2026-11-29
- Portable backup files are now encrypted in the browser with Web Crypto AES-256-GCM before being downloaded. Key derivation uses PBKDF2-HMAC-SHA-256, 310,000 iterations, random salt and nonce. Restore requires the correct passphrase; cryptographic authentication rejects wrong passwords/tampered files.
- The passphrase never leaves the browser and is not stored. Losing it means losing access to that encrypted backup.
- Important limitation: this secures exported backup files only. It does not yet implement owner login, passkeys/biometrics, authenticated API/device pairing, or encryption of browser-local storage. Keep the current backend private.
- Next security milestone: owner identity using WebAuthn/passkeys with server-side challenge verification, device enrollment/revocation, rate limits, and authorization on every private API route. Provide a recovery key flow and tested recovery procedure.
- Changes are on `agi-future-evolution` only; no merge to main.


## Cloudflare online API and Android client update — 2026-12-02

- Added a complete first-pass Cloudflare Worker API contract on `agi-future-evolution`: authenticated chat, feedback, memory CRUD, skill CRUD, portable backup export/import, and an explicit HTTP 501 response for image generation (no external image-provider fallback).
- Chat inference uses Cloudflare Workers AI model `@cf/google/gemma-4-26b-a4b-it`; conversations, messages, memories, skills, and feedback are persisted in the existing Frankfurt Supabase `agi_private` schema.
- Added a `SECURITY INVOKER` RPC in the exposed `public` schema to access the private schema using the caller's Supabase JWT. No service-role key is used. RLS policies enforce `auth.uid()` ownership; message and feedback insertion also checks ownership of the parent conversation.
- Applied Supabase migrations for the RPC/API tables and feedback table, plus foreign-key indexes. Existing data tables were empty at the time of migration. Security advisor still reports Supabase Auth leaked-password protection disabled; this is a dashboard setting and should be enabled.
- Deployed the new source to the existing `agi-future-engine` Worker. Cloudflare API confirms the new deployment is live with 100% traffic and the existing AI binding plus all three secret bindings retained. The legacy Workers were not changed.
- Updated `www/index.html` to use the Worker URL by default, send authenticated feedback through the shared API helper, and label the remote engine accurately. Supabase login remains owner-account restricted by the Worker allowlist.
- Bumped app package version to `1.1.0`; Android CI now derives `versionName` and a monotonic `versionCode` from package metadata.
- Added Node.js 20 Worker contract tests and a GitHub Actions workflow that also checks the deployed public health endpoint. The latest Worker contract tests and live `/health` check passed on commit `8b043caf4c3d2943247d61e2c7a82d0fef296052`.
- Supabase RPC operations were exercised under a simulated authenticated owner role inside rolled-back transactions: chat start/finish, memory create/search, skill save/list, feedback, and backup export/import. All test rows were rolled back; a follow-up count confirmed the five application tables remain empty.
- Android build workflow's Python backend tests, Capacitor generation/sync, and the new Android versionName/versionCode step completed successfully for the current 1.1.0 build. Debug APK compilation and artifact upload were still in progress at the time of this note.
- Important remaining release gate: a real owner sign-in from the app, authenticated chat round-trip, memory/skill sync, feedback save, and backup export/import have not yet been verified end-to-end from a device. The public health endpoint has not been directly inspected from this agent's network; GitHub Actions now performs that check.
- Image generation remains disabled. Workers AI has finite free-tier quotas; this is not unlimited free inference.
- `main` remains unchanged. Do not merge until the user reviews and approves the release.
