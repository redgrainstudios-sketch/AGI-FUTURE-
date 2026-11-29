# AGI Future — Android-first, Windows-ready architecture

## Platform strategy

AGI Future is designed as one product with separable layers:

- Shared product logic: command understanding, intent classification, planning, skill selection, safety policy, memory contracts, and evaluation cases.
- Android client: Capacitor web app. It can run lightweight offline command analysis and manage the UI and local preferences.
- Local AI runtime: an open-weight model served by the private runtime. During early development this can be Ollama on a computer; the longer-term goal is an integrated runtime so Ollama is not a permanent user-facing dependency.
- Windows desktop host: package the same backend/core and web UI as a Windows desktop app. The planned packaging route is a Python desktop host (PyInstaller) plus the web UI in a desktop shell. The exact shell and installer will be selected when a Windows laptop is available.

## Important build reality

An Android APK cannot be converted into a Windows EXE. The Android app can prepare/export the shared project and configuration, but producing and testing a reliable Windows executable requires a Windows build environment (or a suitable Windows CI runner). Keep the shared core platform-neutral so it does not need to be rewritten.

## Resource-aware stages

1. Android foundation: offline lightweight command parsing, skill selection, step planning, local preferences, and explicit status when deep reasoning is unavailable.
2. Private model connection: Android can connect only to an owner-controlled host after authentication and pairing are implemented. Never expose an unauthenticated inference server to the public internet.
3. Windows package: desktop UI + local API + local model runtime; first-run model download is optional and user-approved. Do not silently bundle multi-gigabyte weights into the EXE.
4. In-app evolution: versioned skill packs and extensions, isolated test runs, evaluation, backups, signed updates, and rollback. The running core must not overwrite itself from model-generated code.

## Android offline command analyzer

The current Android/web client has a deterministic, lightweight first-pass analyzer. It classifies common Arabic/English keywords into skill categories, proposes a short plan, flags some sensitive or destructive requests, and explains that this is planning rather than execution. It does not call an AI model and does not require internet access. This is a foundation, not deep semantic understanding.

## Acceptance checks for future Windows release

- Same command test cases produce equivalent classifications and safety flags on Android and Windows.
- No provider API keys are required for local inference.
- Model files are stored separately from the executable and can be changed independently.
- All personal memory remains in an owner-controlled data directory with export and delete controls.
- Updates are signed, versioned, backed up, and reversible.
- Dangerous tools require explicit confirmation and have an audit trail.
