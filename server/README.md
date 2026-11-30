# AGI Future — Local AI Backend

The chat engine is local Ollama. The application does not send chat messages to Claude, OpenAI, or another hosted model provider.

## Requirements

- Python 3.11+
- Ollama installed on the computer that runs the backend
- A downloaded Ollama model (default: `qwen2.5:3b`)

## Start the local model

Install Ollama from its official website, then run:

```bash
ollama pull qwen2.5:3b
ollama run qwen2.5:3b
```

Keep Ollama running while using AGI Future.

## Start the backend

```bash
cd server
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
```

Copy `.env.example` to `.env` if you want to change the model or local paths. No Claude/OpenAI API key is needed.

```bash
uvicorn app:app --reload --host 127.0.0.1 --port 8000
```

Check `http://127.0.0.1:8000/health` and `http://127.0.0.1:8000/docs`.

## API endpoints

- `GET /health`: backend and local engine status.
- `POST /api/chat`: local-model chat and conversation persistence.
- `POST /api/feedback`: stores feedback for later evaluation; it does not train weights or rewrite skills.
- `POST /api/memories`: saves a memory record.
- `GET /api/memories?q=...`: lists or keyword-searches memory records.
- `PUT /api/memories/{id}` and `DELETE /api/memories/{id}`: edit or delete a memory.
- `GET /api/skills`: lists persistent skills.
- `PUT /api/skills/{id}` and `DELETE /api/skills/{id}`: create/update (versioned) or delete a skill.
- `POST /api/chat` now retrieves up to four locally stored memories with simple keyword matching and supplies them as untrusted context. It reports `memory_hits` and `memory_ids` in the response.

Image generation intentionally returns a clear not-enabled response for now. It will be added using a self-hosted image model; there is no cloud fallback.

## Private-use safety

- The API now requires owner authentication by default (`AGI_AUTH_REQUIRED=true` when the variable is unset). If Supabase Auth settings are missing, `/api/*` requests fail closed with HTTP 503; invalid sessions are rejected.
- For **local-only development**, `.env.example` explicitly sets `AGI_AUTH_REQUIRED=false` so the Ollama backend can be tested without an owner account. This is safe only while Uvicorn remains bound to `127.0.0.1`; never use this override on a LAN or public server.
- Do not expose port 8000 to the public internet. Before remote deployment, configure Supabase Auth and the owner UUID, leave `AGI_AUTH_REQUIRED=true`, and complete authenticated device authorization and end-to-end tests.
- For a phone to reach a backend on another computer, both must be on a trusted network and the backend must later be configured with authenticated access and a narrow firewall rule. Do not solve this by opening the server to everyone.
- The model and backend run on the computer; the phone is currently a client, not the compute host.
- Model downloads require an initial internet connection. Once downloaded, local inference does not send prompts to the model publisher.
- SQLite memory retrieval is currently keyword-based, not semantic. The skill and memory APIs are persistent on the backend, while the browser keeps a local working copy of skills and synchronizes them when a backend URL is configured. Authentication, account/device authorization, and secure remote access remain future work.

## Independence roadmap

1. Local open-weight language model (current step).
2. Durable private memory and retrieval.
3. Permissioned tools and interactive task execution.
4. Evaluation, versioning, and safe rollback for behavioral improvements.
5. Optional local LoRA/QLoRA training using curated data and explicit approval.
6. Self-hosted image generation and other local specialist models.
7. Move from GitHub-assisted development to an in-app update/extension system with signed packages, backups, and rollback. Never let generated code silently overwrite the running core.


## Portable backup and migration (schema v1)

- `GET /api/backup/export` exports conversations, messages, feedback, memories, and skills as a versioned JSON package.
- `POST /api/backup/import` validates the schema and SHA-256 checksum, then performs an idempotent **merge-only** import. Existing records are never overwritten or deleted.
- The package deliberately excludes server secrets, API credentials, model files, and runtime configuration. Copy model files separately using the model runtime's documented process.
- The Android/web Settings screen can export local skills, memories, and activity log. If a trusted backend URL is configured, it also includes the backend package. Import merges local records; backend records are restored only when a backend is configured.
- Treat backup files as sensitive personal data. Store them in a private location and use device encryption or an encrypted archive when moving them between devices.
- Current development backend has no authentication/device pairing. Keep it private and do not expose these endpoints to the public internet. The checksum detects accidental modification; it is not authentication or encryption.


## Encrypted owner backups — client-side protection
- Browser backup export now encrypts the complete portable package before download using Web Crypto AES-256-GCM.
- The encryption key is derived locally from a user-supplied passphrase using PBKDF2-HMAC-SHA-256 (310,000 iterations), with a random 16-byte salt and 12-byte GCM nonce. The passphrase/key is never sent to the backend or stored by the app.
- Import requires the passphrase; wrong passwords or modified ciphertext fail authentication/decryption.
- This protects a copied backup file at rest. It does **not** authenticate the owner to the live app/API, encrypt browser localStorage, or secure unauthenticated backend endpoints. Do not expose the current backend publicly.
- If the passphrase is lost, the encrypted backup cannot be recovered. Keep a separate secure recovery method; do not store the passphrase in the backup itself.
- Passkey/device biometric owner authentication and authenticated device pairing are future work and require HTTPS plus server-side challenge verification. A device biometric prompt alone is not proof of account ownership unless backed by a verified credential.
