# ScopeSeal

### Get change orders signed before the extra work starts.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-scopeseal--7lk7.onrender.com-17514a?style=for-the-badge)](https://scopeseal-7lk7.onrender.com/)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://github.com/WiseLibs/better-sqlite3)
[![58 Tests](https://img.shields.io/badge/Tests-58%20passing-1e6b4a?style=for-the-badge&logo=vitest&logoColor=white)](https://github.com/sbens-dev/scopeseal)
[![MIT](https://img.shields.io/badge/License-MIT-a8844d?style=for-the-badge)](https://github.com/sbens-dev/scopeseal)

**Live app:** [https://scopeseal-7lk7.onrender.com/](https://scopeseal-7lk7.onrender.com/) · **Repository:** [https://github.com/sbens-dev/scopeseal](https://github.com/sbens-dev/scopeseal)

ScopeSeal turns the awkward "can you also do one more thing?" moment into a clear, timestamped change-order approval your customer signs from their phone — **no client account, no app, no PDF chase.**

Built for HVAC, plumbing, electrical, landscaping, janitorial, maintenance, IT/MSP, consulting, creative, and event teams that sell project work and want to protect margin before extra labor begins.

---

## The Problem, in Plain English

A technician is mid-job and the homeowner asks for one more duct drop, outlet, or repair. Everyone agrees it's extra work. Nobody writes it down. The work happens, the invoice surprises the customer, or the add-on gets eaten entirely.

ScopeSeal closes that gap in three steps:

1. **Write it.** The owner enters the extra scope, line items, and price from a laptop or phone.
2. **Send a private link.** Sending freezes an immutable snapshot of the document and creates a high-entropy approval URL you can text or email.
3. **Get a verifiable yes.** The customer reviews the frozen scope and total on mobile and approves or declines. ScopeSeal records the decision, timestamp, and SHA-256 integrity check for both sides.

No payments, lending, financing, or interest. ScopeSeal records scope authorization only.

---

## Product Screenshots

### Landing & Interactive Preview

![ScopeSeal landing page and interactive preview](docs/screenshots/landing-desktop.png)

### Owner Workspace Ledger

![ScopeSeal owner dashboard ledger](docs/screenshots/dashboard.png)

### Mobile Approval & Sealed SHA-256 Receipt

![ScopeSeal mobile approval receipt with SHA-256 verification](docs/screenshots/approved-receipt-mobile.png)

---

## 60-Second Interactive Walkthrough

### A. Owner demo (see the dashboard)

1. Open [https://scopeseal-7lk7.onrender.com//login](https://scopeseal-7lk7.onrender.com//login).
2. Sign in with:
   - **Email:** `demo@scopeseal.app`
   - **Password:** `ScopeSeal-demo-2026`
3. Or use the one-click demo button when `DEMO_EMAIL` / `DEMO_PASSWORD` are configured.
4. The seeded workspace **Northstar HVAC & Plumbing** contains three change orders:
   - **Sent** — live approval link ready to copy
   - **Approved** — decision receipt with verified integrity stamp
   - **Draft** — editable draft showing computed line totals

### B. No-login client approval flow

1. From the demo dashboard, open the **Sent** change order.
2. Click **Copy approval link** (or open it in a private/incognito window).
3. Notice there is no sign-in prompt — the client sees a mobile-first, frozen document.
4. Enter a name, tick the approval consent checkbox, and click **Approve change order**.
5. ScopeSeal re-derives the snapshot SHA-256 before writing the decision. On a match, it seals an approval receipt; if the stored document was tampered with, it rejects the decision with **HTTP 422** and writes nothing.
6. Re-open the link: the same token now returns the immutable receipt, and a second decision attempt is rejected with **HTTP 409**.

---

## Beginner-Friendly Local Setup

**Prerequisites:** Node.js 22+ and `pnpm` 10+. No Docker, cloud account, or external database is required.

```bash
git clone https://github.com/sbens-dev/scopeseal.git
cd scopeseal
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

- On first boot, SQLite auto-migrates the schema at `data/scopeseal.db` and seeds `Northstar HVAC & Plumbing` automatically.
- Delete `data/scopeseal.db` and restart to reset demo data.
- Copy the approval link from the seeded **Sent** order or create your own change order after signing in.

> Native dependency note: `better-sqlite3` builds/downloads a native binary during `pnpm install`. Node 22 and standard build tools (`python3`, `make`, `g++`) cover fresh Linux environments.

### Demo credentials

| Field | Value |
|---|---|
| Email | `demo@scopeseal.app` |
| Password | `ScopeSeal-demo-2026` |
| Seeded workspace | `Northstar HVAC & Plumbing` |

Set `DEMO_EMAIL` and `DEMO_PASSWORD` to enable the one-click demo login route.

---

## Architecture & Engineering Trade-offs

### Stack

| Layer | Choice | Why it fits this product |
|---|---|---|
| Framework | Next.js 15 App Router, React 19 | Server components keep the private/public split simple; route handlers give one deployable unit |
| Language | TypeScript strict mode | Domain rules, DTOs, and DB boundaries are typed end to end |
| Database | SQLite via `better-sqlite3` | One file, zero external services, synchronous transactions for atomic state changes |
| UI | Tailwind CSS v4 | Mobile-first layout with a distinct editorial visual system |
| Validation | Zod v4 | Server-side input validation is authoritative; client checks are UX only |
| Tests | Vitest | Fast unit, domain, API integration, and SEO/GEO contract tests |

### State machine

Every change order moves through one server-enforced state machine:

```
Draft ──send──▶ Sent ──approve──▶ Approved (terminal)
                  │
                  ├──decline──▶ Declined (terminal)
                  └──void─────▶ Void     (terminal)
```

- Only `Draft` records can be edited freely; once sent, the document content is frozen.
- `send` is transactional and idempotent for an already-sent order (returns the existing link instead of issuing a new one).
- Only `Sent` orders can transition to `Approved`, `Declined`, or `Void`; terminal states reject further mutations.
- Invalid transitions return clean `409` responses; authorization is enforced server-side on every owner route.

### Tamper-evident canonical snapshots

- Sending builds a canonical JSON snapshot (fixed key order, normalized item positions, integer cents) and stores both the snapshot and its SHA-256 digest.
- Before any decision or void, ScopeSeal recomputes the canonical hash and verifies it against the stored digest.
- A mismatch returns **HTTP 422** with `integrityOk: false` and writes no decision, event, or receipt.
- The public approval page and owner detail both surface integrity state so neither side mistakes a corrupted record for a valid one.

### Idempotency and receipts

- Duplicate **send** calls return the existing order and approval link with `idempotent: true`.
- Approve/decline attempts on already decided orders return `409` with the existing decision rather than overwriting history.
- Decisions and key lifecycle transitions append immutable `change_order_events` audit rows.
- Voiding a sent order also requires integrity verification.

### SQLite: synchronous by design

`better-sqlite3` runs synchronous transactions on the Node process. For a single-workspace SMB workflow with modest write volume, that removes connection pooling, queueing, and network failure modes while keeping send/decision writes atomic. The schema uses foreign keys, check constraints, unique workspace order numbers, and WAL mode on disk. Deployment scales vertically and can move to a persistent volume via `DATABASE_PATH`; the repository layer isolates queries behind a single module for a future Postgres port if multi-instance writes become necessary.

### Security and privacy defaults

- **Opaque session tokens:** 256-bit random tokens stored only as hashes; HMAC-SHA-256 when `SESSION_SECRET` is set.
- **Private public links:** approval tokens are 256-bit random base64url values stored on the order; `noindex, nofollow` is set on `/approve/[token]`.
- **No raw IPs:** decision metadata stores only `sha256(ip + APP_HASH_SALT)`, plus a truncated user agent.
- **Password hashing:** `scrypt` with per-password salt and timing-safe comparison.
- **Server-side authority:** ownership, workspace membership, validation, and state transitions are never trusted from the client.
- **Cookie hygiene:** `httpOnly`, `sameSite=lax`, `secure` in production, 7-day expiry.

### Design system: *Architectural Craft & Precision Ledger*

The interface deliberately feels like a document instrument, not a generic SaaS dashboard: editorial **Fraunces** serif display type, **Plus Jakarta Sans** for UI, **JetBrains Mono** for tabular numerals and hashes, mineral paper surface with blueprint grid texture, hairline rules, and physical seal-stamp statuses. The result is legible on a phone in a driveway and still communicates audit-grade precision to a business owner.

### SEO and GEO endpoints

- `/llms.txt` — structured Markdown overview for AI answer engines (product, workflow, pricing, demo, canonical links).
- `/sitemap.xml` — public indexable URLs only (`/` and `/login`); private routes excluded.
- `/robots.txt` — allows public crawling (including GPTBot, ClaudeBot, PerplexityBot, Google-Extended, Googlebot, Bingbot) and disallows `/api/` and `/dashboard/`.
- Rich metadata and structured data: Open Graph/Twitter tags, canonical URLs, `SoftwareApplication` + `FAQPage` JSON-LD on the landing page, and `noindex, nofollow` on private approval pages.

### Project structure

```
app/                 Next.js App Router pages, layouts, and API route handlers
  api/               Auth, change orders, send/void, public approval, demo login, health
  approve/[token]/   No-login client approval page
  llms.txt/          GEO Markdown endpoint
components/          Mobile-first UI, receipt, preview, and action components
lib/                 Domain rules, canonical snapshot hashing, auth, SQLite repository, seed
tests/               API integration and SEO/GEO contract tests
```

---

## Verification & Deployment

### Local checks

Run these before shipping a change:

```bash
pnpm typecheck   # tsc --noEmit
pnpm test        # Vitest: 5 files, 58 tests
pnpm build       # Next.js production build
pnpm start       # Serve the production build
```

Optional lint:

```bash
pnpm lint
```

### Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_PATH` | Recommended | SQLite file path. Local default `data/scopeseal.db`; Docker default `/tmp/scopeseal.db` |
| `NEXT_PUBLIC_APP_URL` | Recommended | Canonical public URL used in metadata, sitemap, robots, and `/llms.txt` |
| `SESSION_SECRET` | Recommended | HMAC key for hashing session tokens |
| `APP_HASH_SALT` | Recommended | Salt for hashing client IPs |
| `DEMO_EMAIL` / `DEMO_PASSWORD` | Demo | Enables the one-click demo login |
| `PORT` | Optional | Server port (default `3000`) |

### Render Blueprint

1. Push the repository to GitHub.
2. In Render choose **New → Blueprint** and select the repository. Render reads `render.yaml`, builds the `Dockerfile`, and health-checks `/api/health`.
3. Set `NEXT_PUBLIC_APP_URL` to your public Render URL. Render generates `SESSION_SECRET` and `APP_HASH_SALT` automatically.

Render free instances use ephemeral `/tmp` storage and reseed a fresh demo workspace on boot. For durable data, attach a Render Disk and point `DATABASE_PATH` at the mounted volume (for example `/var/data/scopeseal.db`).

### Docker (any host)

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

The multi-stage image (`node:22-slim`) installs native build tooling for `better-sqlite3`, builds with pnpm, runs as a non-root user, exposes port `3000`, and includes a `/api/health` container health check. Mount a persistent volume and update `DATABASE_PATH` for durable storage.

---

## License

MIT
