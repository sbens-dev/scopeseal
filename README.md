# ScopeSeal

**Change-order approval for service SMBs.** ScopeSeal turns scope creep into a clear, timestamped change-order approval your customer can sign from their phone — no client account required.

## Value Proposition

- **Protect margin before work starts.** Document extra scope, line items, and price in minutes, then send a private approval link by text or email.
- **Zero friction for clients.** Customers review a frozen snapshot and approve or decline from mobile, with no signup.
- **Auditable by design.** Sending freezes a canonical JSON snapshot; ScopeSeal verifies its SHA-256 hash before recording any decision and stores timestamped receipts for both sides.
- **Built for the trades.** HVAC, plumbing, electrical, landscaping, janitorial, maintenance, IT/MSP, consulting, creative services, and events.
- **No payments, lending, or interest.** Subscription revenue only; approvals record authorization, not payment processing.

## Visual & Architecture Overview

- **Direction:** *Architectural Craft & Precision Ledger* — editorial `Fraunces` display serif, `Plus Jakarta Sans` UI sans, and `JetBrains Mono` tabular numerals, set on mineral paper with blueprint grid texture, hairline rules, and physical seal-stamp statuses.
- **Stack:** Next.js 15 App Router, React 19, TypeScript strict mode, Tailwind CSS v4, SQLite via `better-sqlite3`.
- **Data model:** workspaces, users, memberships, sessions, change orders, line items, and immutable events. Sending stores a canonical snapshot + SHA-256; decisions re-verify the hash and reject mismatches with `422`.
- **Security defaults:** opaque 256-bit session tokens stored hashed; when `SESSION_SECRET` is set, token hashes use HMAC-SHA-256. Client IPs are never stored raw — only `sha256(ip + APP_HASH_SALT)`. Owner routes enforce sessions and state-machine rules server-side.
- **Deployment:** multi-stage Docker image (`node:22-slim`) with native build tools for `better-sqlite3`. SQLite defaults to `/tmp/scopeseal.db` inside the image and is configurable with `DATABASE_PATH` for persistent volumes.
- **Environment variables:**

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_PATH` | Recommended | SQLite file path (Docker default `/tmp/scopeseal.db`; local default `data/scopeseal.db`) |
| `NEXT_PUBLIC_APP_URL` | Recommended | Canonical public URL used in metadata, sitemap, robots, and `llms.txt` |
| `SESSION_SECRET` | Recommended | HMAC key for session token hashing |
| `APP_HASH_SALT` | Recommended | Salt for IP hashing |
| `DEMO_EMAIL` / `DEMO_PASSWORD` | Demo | Enables one-click demo login |
| `PORT` | Optional | Server port (default `3000`) |

On first boot the database auto-migrates and seeds the demo workspace if it is empty.

## SEO / GEO Endpoints

- `/llms.txt` — structured markdown overview of product, workflow, pricing, demo, and canonical links for AI answer engines.
- `/sitemap.xml` — public indexable URLs only (`/` and `/login`); private routes are excluded.
- `/robots.txt` — allows public crawling (including GPTBot, ClaudeBot, PerplexityBot, Google-Extended, Googlebot, Bingbot) and disallows `/api/` and `/dashboard/`.
- Metadata & structured data: Open Graph/Twitter tags, canonical URL, `SoftwareApplication` + `FAQPage` JSON-LD on the landing page, and `noindex, nofollow` on private approval pages.

## Local Quickstart

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The database is created and seeded automatically at `data/scopeseal.db`.

Production build and checks:

```bash
pnpm tsc --noEmit
pnpm test
pnpm build
pnpm start
```

## Demo Credentials

- **Email:** `demo@scopeseal.app`
- **Password:** `ScopeSeal-demo-2026`

The seeded workspace is **Northstar HVAC & Plumbing** with three change orders (one sent with a live approval link, one approved with receipt, one draft). Set `DEMO_EMAIL` and `DEMO_PASSWORD` to enable the one-click demo login route.

## 1-Click Cloud Deployment

### Render (Blueprint)

1. Push this repository to GitHub.
2. In Render, choose **New → Blueprint** and select the repository. Render reads `render.yaml`, builds the `Dockerfile`, and provisions the service with `/api/health` checks.
3. Set `NEXT_PUBLIC_APP_URL` to your public Render URL when prompted (or update it after the first deploy). Render generates `SESSION_SECRET` and `APP_HASH_SALT` automatically.

Render free instances use ephemeral `/tmp` storage; the app reseeds a fresh demo workspace on boot. For persistence, attach a Render Disk and set `DATABASE_PATH` to a path on the mounted volume (for example `/var/data/scopeseal.db`).

### Koyeb / Any Docker Host

```bash
docker build -t scopeseal .
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_APP_URL="https://your-domain.example" \
  -e SESSION_SECRET="$(openssl rand -hex 32)" \
  -e APP_HASH_SALT="$(openssl rand -hex 32)" \
  -e DEMO_EMAIL="demo@scopeseal.app" \
  -e DEMO_PASSWORD="ScopeSeal-demo-2026" \
  -e DATABASE_PATH="/tmp/scopeseal.db" \
  scopeseal
```

On Koyeb, deploy from the GitHub repository using the Dockerfile builder and configure the same environment variables. Mount a persistent volume and point `DATABASE_PATH` at it if you need durable storage.

### Push to GitHub

```bash
git remote add origin https://github.com/<your-org>/scopeseal.git
git push -u origin main
```
