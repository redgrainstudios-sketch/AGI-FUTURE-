# AGI Future API

Backend foundation for the AGI Future evolution branch.

## Run locally

1. Use Python 3.11 or newer.
2. Create and activate a virtual environment.
3. Install dependencies:

```bash
cd server
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
```

4. Copy `.env.example` to `.env` and set a provider API key in your local environment. Do not commit `.env`.
5. Start the API:

```bash
uvicorn app:app --reload --host 127.0.0.1 --port 8000
```

6. Open `http://127.0.0.1:8000/health` and `http://127.0.0.1:8000/docs`.

## API endpoints

- `GET /health`: liveness check.
- `POST /api/chat`: sends a chat message through the server-configured provider and persists conversation messages in SQLite.
- `POST /api/images`: generates an image through the server-held OpenAI key.\n- `POST /api/feedback`: stores a 👍/👎 rating and optional note. It deliberately does not mutate prompts or model weights.
- `POST /api/memories`: stores a user-provided memory.
- `GET /api/memories?q=...`: lists memories or performs simple keyword matching.
- `DELETE /api/memories/{id}`: deletes one memory.

Example chat request:

```json
{
  "message": "اشرح لي كيف أبدأ",
  "skills": ["اكتب شرحاً واضحاً خطوة بخطوة."]
}
```

## Important current limitations

- This is a development foundation, not a production-ready public service.
- Authentication and per-user authorization are not implemented yet. Do not expose this API publicly until they are added.
- SQLite memory search is keyword-based, not vector/semantic retrieval.
- Provider credentials belong only in server environment variables or a secret manager.
- The current web UI calls `/api/chat` and `/api/images` through the configured backend URL; it no longer sends provider keys from the browser.\n- The UI sends feedback to `/api/feedback`; feedback is stored, not used for automatic prompt mutation.\n- The API URL must be reachable from the device. For Android, `127.0.0.1` points to the phone itself, so configure a reachable HTTPS server URL.
- Feedback is stored for later evaluation; it does not automatically train a model or change skills.
