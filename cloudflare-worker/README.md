# AGI FUTURE Cloudflare AI Worker (initial chat gateway)

This is an initial cloud chat gateway for the AGI FUTURE Android/web client.

## Included
- `GET /health`
- `POST /api/chat`
- Cloudflare Workers AI binding using `@cf/google/gemma-4-26b-a4b-it`
- Supabase Auth access-token verification and an owner UUID allowlist
- CORS support for Capacitor and configured web origins

## Not included yet
This is deliberately **not** a complete replacement for the FastAPI backend. It does not persist conversations, memories, skills, or feedback; it does not implement backup/import or image generation. Do not configure this endpoint as the production app backend until those features are implemented and tested.

## Cloudflare dashboard setup
1. Create a Worker named `agi-future-engine` and deploy this source (or connect this repository and set the root directory to `cloudflare-worker`).
2. Enable the Workers AI binding named `AI` in the Worker's settings.
3. Add these secrets/variables in Worker Settings:
   - `SUPABASE_URL`: the existing AGI FUTURE Frankfurt project URL.
   - `SUPABASE_PUBLISHABLE_KEY`: the project's publishable key (not a service-role key).
   - `AGI_OWNER_USER_ID`: the UUID of the actual owner account after it has been created and verified.
   - `ALLOWED_ORIGINS`: comma-separated allowed app origins; include `capacitor://localhost` and the actual web origin if applicable.
4. Keep the Cloudflare account on the Free plan. Do not add a payment method or upgrade to a paid plan for this setup.
5. Check `/health`, then test authenticated `/api/chat` using the owner's Supabase access token.

Never place service-role keys, access tokens, or passwords in source control, APK files, or chat messages.

## Free-tier note
Workers AI has a daily free allocation of 10,000 Neurons. When the free allocation or another free-plan limit is reached, requests can fail until the limit resets. No unlimited free inference is promised.

## Current integration status
The mobile app already sends a Supabase bearer token to its configured API URL. The current FastAPI server has additional memory/skills/feedback endpoints and persistence that this first Worker does not yet provide. Keep the existing backend URL unchanged until the remaining endpoints are ported and end-to-end tested.
