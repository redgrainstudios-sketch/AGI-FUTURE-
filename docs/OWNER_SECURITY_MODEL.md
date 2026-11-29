# AGI FUTURE — Owner Security Model

## Owner independence

AGI FUTURE remains an owner-controlled system. Its identity, local operation, data format, model runtime, and recovery process must not depend on a Google account or any other hosted identity provider.

The owner's Gmail address is an optional security contact and recovery channel only. Losing access to Gmail must not disable local operation or transfer ownership of the system.

## Agreed owner contact

- Recovery/contact address supplied by the owner: `Ahsan.kiwan@gmail.com`.
- Treat this address as **unverified configuration** until a real verification challenge has been sent and confirmed.
- Do not display a verified badge or claim that email recovery works before delivery and verification are implemented.
- Do not use Gmail sign-in as the system's primary identity provider.

## Required security design

1. An independent AGI FUTURE owner credential (prefer a passkey/WebAuthn credential, with a strong master-password fallback where appropriate).
2. A separately generated recovery code/key that remains usable if Gmail is unavailable.
3. Optional email verification and recovery notifications through a deliberately configured mail-delivery service.
4. Device enrollment and revocation, server-side challenge verification, rate limiting, session expiry, and authorization on every private API route.
5. Local-first operation must remain possible without contacting Google or the email provider.
6. Backup encryption remains client-side AES-256-GCM with a passphrase-derived key. The passphrase is never emailed or stored with the backup.

## Current implementation boundary (2026-11-29)

Implemented:
- Client-side encrypted portable backup using Web Crypto AES-256-GCM and PBKDF2-HMAC-SHA-256.
- Portable export/import with validation and merge-only import.
- Local offline command analysis, local browser-side memory/skills, and a local Ollama backend path when configured.

Not implemented:
- Owner login or a master-password authentication flow.
- Gmail/SMTP delivery, email ownership verification, or email-based account recovery.
- Passkeys/WebAuthn, trusted-device enrollment/revocation, authenticated sessions, or per-user API authorization.
- Encryption of the app's localStorage data at rest.

The current backend has no owner authentication. Keep it private and do not expose it to the public internet. A Gmail address stored in app settings or documentation is not proof of ownership and is not an authentication factor by itself.

## Release gate

Do not call owner security complete until the authentication and recovery flows have automated tests for successful verification, wrong/expired challenges, rate limiting, revoked devices, recovery-key use, and Gmail-provider outage. Do not silently change the system's identity provider or make Google a runtime dependency.
