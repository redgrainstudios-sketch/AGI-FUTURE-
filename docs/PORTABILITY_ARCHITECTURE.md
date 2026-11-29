# AGI Future — Portability Architecture

## Goal
Keep AGI Future's product logic, user data, skills, and model choice portable across Android, Windows, and future hosts. The APK is a client package, not the complete AI system.

## Logical layers
1. **Shared Core** — platform-neutral command analysis, task planning contracts, policy decisions, skill metadata, and evaluation interfaces. No browser DOM, Android APIs, Windows APIs, network clients, or device-specific storage.
2. **Adapters** — Android/Capacitor UI, Windows desktop host, web UI, filesystem, notifications, and platform-specific packaging.
3. **Application Services** — FastAPI endpoints for chat, memory, skills, backup/restore, and (later) permissioned tools.
4. **Persistence** — versioned portable records; SQLite for current development, with a future migration path to PostgreSQL without changing core contracts.
5. **Model Runtime** — replaceable local model provider. Model weights are separate from the app and user-data backup.
6. **Evolution & Release** — signed extension bundles, isolated test workspace, regression evaluation, explicit promotion, version history, and rollback. Never let generated code overwrite the running core directly.

## Portability package
Schema v1 currently exports:
- conversations and messages
- feedback records
- memories
- skills

The client package additionally exports browser-local skills, memories, and activity log. The package excludes credentials, server secrets, model weights, and runtime configuration. Imports are merge-only and idempotent; they do not delete or overwrite existing records. SHA-256 is an integrity check, not encryption or sender authentication.

## Safe evolution lifecycle
1. Propose a change with a reason and expected behavior.
2. Create it in an isolated workspace or extension package.
3. Run unit, integration, and regression tests.
4. Inspect permissions and file changes.
5. Require owner approval before promoting changes that affect core code, security, external actions, or model behavior.
6. Keep the prior version and provide rollback.

## Platform migration
- Android uses Capacitor for its client shell.
- Windows will reuse Shared Core contracts and the Python service where appropriate, then use a Windows build environment to package a desktop host. An APK is not converted into an EXE.
- A new phone restores the portable data package and reconnects to an authorized private backend/model runtime. Model weights may need a separate download or transfer.
- Device pairing, authenticated backup access, encrypted backup files, and a tested Windows host are prerequisites for frictionless secure migration.

## Current implementation boundary
The current browser app still has localStorage-based local data and the backend is development-only without authentication or per-device authorization. Keep the backend private. This document describes the target architecture; not every layer is implemented yet.
