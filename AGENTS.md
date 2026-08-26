# Base44 Dev Environment

## Stack
- Next.js 16.3.0 (App Router, Turbopack) + React 19 + Tailwind v4
- Google Generative AI (`@google/generative-ai`) for Gemini chat

## Running
```
docker compose -f docker-compose.base44.yml up -d
```
App is served on host port 3000 by `next dev -H 0.0.0.0`. Dependencies install on container start via `npm install`; `node_modules` lives in a named volume.

## Secrets
No secret is required to boot. `GEMINI_API_KEY` / `OPENAI_API_KEY` default to empty (see `.env.base44-defaults`); users supply their own Gemini key through the in-app Settings dialog (stored client-side). If you want server-side keys, set them via the Base44 Secrets dashboard — they land in `/run/base44/app.env` and override the placeholders.

## Preview / dev origin
`next.config.ts` sets `allowedDevOrigins` from `BASE44_PUBLIC_HOST_SUFFIX` so the Base44 preview origin can load dev assets/HMR. The variable is passed into the `web` service environment.

## Verify
- `curl -H "Host: external-preview.example.com" http://localhost:3000/` → 200
- A `/_next/static/...` asset request with the same Host → 200
