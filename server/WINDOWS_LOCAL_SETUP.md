# AGI FUTURE — Windows local setup (no paid AI API)

This runs the existing Qwen 2.5 3B model through Ollama on your Windows computer. It does not use OpenAI/Claude API or create an AI-provider subscription.

## Requirements
- Windows 10/11, preferably 64-bit.
- Python 3.11+ and Ollama for Windows.
- Enough free disk space and RAM; performance depends on the computer.
- Internet is needed for initial software, model, and dependency downloads. Once downloaded, local inference does not send prompts to an AI cloud provider.

## One-time preparation
1. Install Python 3.11+ and Ollama from their official websites.
2. Open the repository folder on Windows, then its server folder.
3. The startup script creates server/.env from .env.example if needed.
4. AGI_AUTH_REQUIRED=false is permitted only for this loopback-only local mode. Never expose this configuration to Wi-Fi/LAN or the public internet.
5. When you have Wi-Fi, download the model with: ollama pull qwen2.5:3b

The model download is large. Do not start it on limited mobile data unless you accept the data usage.

## Start AGI FUTURE
Open PowerShell in the server folder and run:

    Set-ExecutionPolicy -Scope Process Bypass
    .\start_windows.ps1

The script creates a Python virtual environment, installs requirements, checks/starts Ollama, confirms the model exists, and starts FastAPI bound strictly to 127.0.0.1:8000.

On the same Windows computer, open http://127.0.0.1:8000/health. Expected response includes status=ok, engine=ollama-local, model=qwen2.5:3b.

## Important limits
- The Windows computer must remain powered on with Ollama and FastAPI running.
- Android cannot use 127.0.0.1 to reach Windows; on Android, that address means the phone itself.
- The script does not bind to 0.0.0.0, open firewall ports, disable authentication for LAN access, or publish the backend.
- Do not change the host to 0.0.0.0 as a shortcut. Remote phone access needs owner authentication, secure transport, firewall restrictions, and an end-to-end test.
- The backend currently uses local SQLite. The Supabase Frankfurt schema is not yet wired into FastAPI.
- Image generation is not enabled. Feedback does not automatically train model weights.

## Troubleshooting
- Python missing: install Python 3.11+ and reopen PowerShell.
- Ollama missing: install/open the Ollama Windows app.
- Model missing: run ollama pull qwen2.5:3b on Wi-Fi.
- Port 8000 occupied: stop the other local AGI FUTURE server process before restarting.