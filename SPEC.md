# ScopeSeal — Change Order Approval for US Service SMBs

**Winning product specification**
**Working name:** ScopeSeal (trademark clearance required before launch)
**One-liner:** Get change orders signed before the extra work starts.
**Build target:** Full-stack web app, automated tests, and live deployment in under 30 minutes from a prepared starter kit.

---

## 0. Executive Decision

**Selected idea:** ScopeSeal, a mobile-first change-order approval and audit-trail tool for US service businesses.

When a customer asks for “one more thing” mid-job, the service business usually does the work first and negotiates the paperwork later. ScopeSeal fixes that moment: the owner or project manager writes the extra scope and price in about two minutes, sends a private link, and the customer approves or declines from their phone without creating an account. The approved record is frozen, timestamped, and hash-verified so both sides know exactly what was authorized.

**Why this wins**

- **High ROI:** one recovered change order can pay for a year of the product. The value is direct revenue recovery, not soft productivity.
- **Broad horizontal fit:** any project-based SMB with scope changes — HVAC, plumbing, electrical, landscaping, janitorial, commercial maintenance, IT/MSP, agencies, events, consulting — not a single local niche.
- **Permissible by design:** no lending, interest, late fees, financing, gambling, or payment processing. It records commercial scope approval only.
- **30-minute buildable:** one core workflow, one owner workspace, one public approval page, no payments, no messaging infrastructure, no complex integrations.
- **Strong portfolio story:** real auth, database, server-side authorization, public token flow, immutable snapshot, SHA-256 audit hash, responsive UI, unit and E2E tests, live deployment.

**MVP success definition:** an owner can create a change order, send a link, and watch a customer approve it on mobile; the approval is immutable, auditable, and visible in the dashboard; all P0 tests pass; the app is live on a public URL with seeded demo data.

---

## 1. Discovery & Selection

### 1.1 Opportunity

US service SMBs are numerous, fragmented, and owner-operated. They sell labor and materials through quotes, then discover mid-job that the scope changed. The pain is not “we need another project management suite.” The pain is the narrow, high-friction moment between **“the customer asked for extra work”** and **“we have a clear, approved price.”**

That moment has four properties that make it a good software wedge:

1. **Money is directly at stake.** Every unbilled change order is lost margin.
2. **The workflow is simple enough to build quickly.** Create, send, approve, record.
3. **The customer is not the buyer but controls the outcome.** A no-login client experience is a differentiator.
4. **Incumbents over-serve it.** Full trade suites bundle change orders inside heavy job-management products; general e-sign tools require more setup and lack the change-order frame.

### 1.2 Three-Perspective Ideation (15 Ideas)

| ID | Perspective | Idea | Core value | Key assumption to test |
|---|---|---|---|---|
| PM-1 | Product Manager | **ScopeSeal** — change-order approval and audit trail | Recover unbilled extra work; reduce disputes | SMBs lose enough unbilled change-order revenue to pay $39/mo |
| PM-2 | Product Manager | **QuoteFollowup** — automated follow-up and expiry for open estimates | Faster quote acceptance | Owners will connect email/SMS and follow-up lifts close rate |
| PM-3 | Product Manager | **ReviewLoop** — review requests plus compliant response drafting | More reviews, faster reputation growth | SMBs will pay for review generation despite crowded market |
| PM-4 | Product Manager | **PolicyPulse** — handbook acknowledgments and compliance reminders | Lower HR/compliance admin | SMBs with 10+ employees feel enough recurring pain |
| PM-5 | Product Manager | **MarginGuard** — supplier price-change alerts and quote margin guard | Protect gross margin on materials | SMBs will share supplier pricing; alerts are actionable |
| DS-1 | Product Designer | **No-login client portal** | Customer approves in under 60 seconds on mobile | Customers trust a branded link without an account |
| DS-2 | Product Designer | **Two-minute change-order composer** | Fast creation from a phone or laptop | Owners will write line items themselves if the form is simple |
| DS-3 | Product Designer | **Approval receipt / trust page** | Clear record of who approved what and when | A visible audit receipt increases customer and owner confidence |
| DS-4 | Product Designer | **Trade-ready templates** | Blank-page anxiety disappears | A small template set is enough for MVP; no industry-specific CMS needed |
| DS-5 | Product Designer | **Status-first dashboard** | Owner sees what is outstanding, approved, or declined | Three status buckets are enough; no kanban or project views needed |
| ENG-1 | Software Engineer | **Immutable snapshot + SHA-256 hash** | Tamper-evident approval record | Hash verification is meaningful and cheap to build |
| ENG-2 | Software Engineer | **High-entropy public token link** | No client account; secure sharing | Token-only access is acceptable for this document type |
| ENG-3 | Software Engineer | **Shared HTML/print document** | Same document for screen, mobile, and PDF via print | Browser print is sufficient for MVP; no PDF service needed |
| ENG-4 | Software Engineer | **Server-enforced state machine** | Cannot edit or approve in invalid states | Domain tests cover every transition |
| ENG-5 | Software Engineer | **Optional webhook/event export** | Approved changes can later trigger invoices or job updates | Integration demand exists after core workflow validation |

### 1.3 Prioritized Top 5

Scoring: 1–5 per criterion; higher is better. Maximum 25.

| Rank | Product concept | ROI | 30-min build | Breadth | Differentiation | Halal fit | Total | Main risk |
|---|---|---:|---:|---:|---:|---:|---:|---|
| 1 | **ScopeSeal** | 5 | 5 | 4 | 4 | 5 | **23** | Buyers may tolerate the status quo; must prove recovered revenue |
| 2 | ReviewLoop | 4 | 5 | 5 | 3 | 4 | 21 | Crowded; review-platform policy and compliance risk |
| 3 | PolicyPulse | 3 | 4 | 5 | 3 | 5 | 20 | Low urgency; content maintenance burden |
| 4 | QuoteFollowup | 4 | 4 | 4 | 3 | 4 | 19 | SMS/email deliverability and consent compliance |
| 5 | MarginGuard | 5 | 2 | 4 | 4 | 4 | 19 | Supplier data integrations; finance-adjacent complexity |

### 1.4 Winner Rationale

**ScopeSeal** is the only concept that scores high on all five criteria without needing payments, telecom, or third-party data integrations. It has a direct revenue story, a clear buyer, a customer-facing “wow” moment, and a scope small enough to build and test in 30 minutes.

**Market evidence (directional, to validate):**

- US Census County Business Patterns data (2023), as summarized in trade-industry analyses, counts roughly **422,000 employer establishments across six trade categories**, with most establishments employing fewer than 10 people. HVAC/plumbing alone accounts for about **111,000 establishments**. This is a large, fragmented, owner-operated base. Source: [BRIX trade statistics](https://www.brix.so/research/trades-business-statistics).
- Vendor-reported proposal benchmarks suggest that proposals with online e-signature close **about 15% more often and 60% faster** than those without, and that most proposals are opened within 24 hours. These are vendor-reported, not independent causal proof. Source: [The Trade Script summary of Proposify data](https://thetradescript.com/blog/proposals-with-e-signatures-close-more-often-and-faster/); [Nusii State of Proposals](https://nusii.com/state-of-proposals-2026/).
- Contractor quote-conversion datasets show wide performance dispersion, reinforcing that speed and follow-through are operational levers, not just marketing claims. Source: [Level contractor quote conversion](https://levelcfo.com/blog/quote-conversion-rate-contractors/).

**Bottom-up market check:** 422,000 trade establishments × 5% penetration × $468/year (Solo plan) ≈ **$9.9M ARR** from six trade categories alone. Adjacent service SMBs (IT/MSP, agencies, events, commercial cleaning) expand the serviceable market. This is a planning estimate, not a forecast.

**Core assumptions to test first**

1. Target SMBs lose at least $5,000/year in unbilled or disputed change orders.
2. Customers will approve a change order through a no-login link without excessive friction.
3. Owners will pay $39/month after seeing one recovered change order.
4. A typed-name approval plus timestamped audit record is sufficient for the SMB’s internal and customer relationship needs; legal sufficiency must be validated with counsel, not assumed.
5. A 30-minute build can double as a compelling agency demo and sales asset.

### 1.5 Competitive Landscape

| Alternative | Strength | Gap ScopeSeal exploits |
|---|---|---|
| ServiceTitan, Jobber, Housecall Pro, Buildertrend | Deep trade operations | Heavy setup, bundled pricing, change orders are one feature inside a suite |
| PandaDoc, Proposify, DocuSign | Familiar e-signature | General-purpose documents; not change-order-first; more setup and per-seat cost |
| Fixerlane, Contracting Bridge, BuilderBase | Contractor proposals and change orders | Validates demand; compete on speed, no-login client UX, audit receipt, and price |
| Paper, text message, “we’ll settle up later” | Zero setup | No clear scope, no timestamp, no record, disputes and leakage |

**Positioning:** “The 60-second change order approval layer for service SMBs. No client login. No full suite. No payments.”

---

## 2. Product Definition

### 2.1 Problem

When scope changes mid-job, service businesses often:

- do the extra work before documenting it,
- send an informal text or verbal estimate,
- forget to bill the add-on,
- argue later about what was approved,
- or lose the customer’s trust by surprising them with a larger invoice.

Existing tools are either too heavy (full field-service suites) or too generic (document e-sign tools). The customer approval step is also friction-heavy when it requires an account, an app, or a PDF download.

### 2.2 Ideal Customer Profile

**Primary ICP:** US service SMBs with 3–50 employees that deliver project or on-site work and frequently encounter scope changes:

- HVAC, plumbing, electrical, roofing, remodeling, and general contracting
- landscaping, tree care, and commercial maintenance
- janitorial and commercial cleaning
- IT/MSP, AV, security installation, and managed services
- marketing/creative agencies, event services, and consulting firms
- other permissible project-based service businesses

**Buyer:** owner, general manager, or operations manager.
**Daily user:** owner, estimator, project manager, or office coordinator.
**End user:** the business’s customer, who approves or declines without an account.

### 2.3 Personas

**Maria — owner-operator, 12-person HVAC company**
Maria is on job sites all day. She texts photos and prices from her phone. She needs a professional link she can send before the crew proceeds, and she needs to know quickly whether the customer said yes.

**Dev — operations manager, 28-person commercial cleaning company**
Dev manages recurring accounts and one-off deep cleans. Scope changes happen when a client adds a floor or asks for weekend work. He needs a clean dashboard of what is outstanding and a record he can send to the client if the invoice is questioned.

**Dana — customer approving from a phone**
Dana received a link by text. She wants to see the extra work, the price, and exactly what she is approving. She does not want to create an account or download an app.

### 2.4 Jobs to Be Done

- When a customer asks for work outside the agreed scope, help me document the extra work and price before my crew proceeds.
- When I send the change order, make it easy for my customer to understand and approve from their phone.
- When the job is done, give me a timestamped record of what was authorized so there is no dispute.
- When I open my dashboard, show me what is still waiting, what was approved, and how much is outstanding.

### 2.5 Value Proposition and Illustrative ROI

**For the business:** “Stop doing the extra work before you have the yes.”

Illustrative ROI: one recovered change order of **$1,500 per month** equals **$18,000/year**. At $39/month ($468/year), that is roughly **38× return** before counting administrative time saved. This is an illustration, not a guarantee; the product succeeds only if the workflow actually recovers approvals.

### 2.6 Halal and Permissible Scope

ScopeSeal is designed for permissible commercial activity and must not become a vehicle for interest-based finance or prohibited industries.

**In scope for customer verticals:** permissible service SMBs such as HVAC, plumbing, electrical, landscaping, janitorial, commercial maintenance, IT/MSP, consulting, creative services, and events.

**Explicitly excluded:**

- interest-based lending, credit cards, BNPL, payday loans, conventional interest-bearing finance,
- gambling, betting, and lottery products,
- alcohol, pork, tobacco, adult content, weapons, and other prohibited categories,
- any feature that charges or calculates interest, late fees, financing charges, or credit.

**Product constraints:**

- No payment processing, deposits, financing, or credit checks in MVP.
- No advertising or data brokerage business model.
- Subscription revenue only.
- An Acceptable Use Policy and onboarding attestation are required before public launch. The MVP demo uses only permissible sample businesses.
- The product is **Halal-aligned by design**, not a religious certification. Do not claim certification without an independent review.

---

## 3. MVP Scope

### 3.1 P0 — Must Have

| ID | Requirement | Acceptance summary |
|---|---|---|
| R1 | Owner login | Seeded demo user can log in; unauthenticated owner routes redirect to `/login` |
| R2 | Dashboard | Lists workspace change orders with status, client, project, total, and updated time; shows outstanding and approved totals |
| R3 | Create/edit draft | Owner can add title, client name, optional email, project, description, and one or more line items; live total; server validation |
| R4 | Draft editing rules | Only drafts are editable; approved, declined, sent, and voided records are immutable in the UI and server |
| R5 | Send change order | Server freezes snapshot, generates high-entropy token, sets status `sent`, returns private approval link |
| R6 | Public approval page | No login required; renders frozen document, company branding, line items, total, and approve/decline controls |
| R7 | Approval decision | Typed full name + explicit consent checkbox required to approve; optional comment; server records timestamp, name, comment, IP hash, user agent, and snapshot hash |
| R8 | Decline decision | Customer can decline with optional comment; status becomes `declined`; no further decisions accepted |
| R9 | Audit receipt | Owner detail and public page show approval record and “Integrity verified” status when hash matches |
| R10 | Status transitions | Server enforces allowed transitions; invalid or repeated decisions return a clear conflict response without overwriting |
| R11 | Mobile-first UX | All P0 screens usable at 390×844 with no horizontal scroll; tap targets at least 44px |
| R12 | Tests | Unit tests for totals, validation, state machine, and snapshot hashing; E2E test for create → send → approve → dashboard |
| R13 | Live deployment | App deployed on Vercel with Supabase; seeded demo data; health endpoint returns 200 |
| R14 | Optional email | If Resend is configured, send the approval link to the client email; if not, copy-link flow still works |

### 3.2 P1 — Post-MVP (Do Not Build in the 30-Minute Window)

- Signup, multiple workspaces, team invitations, and role management UI
- PDF export service (browser print is enough for MVP)
- SMS sending, reminders, and delivery receipts
- Template library by trade
- Payment/deposit collection, invoices, or financing (financing is permanently out of scope)
- Customer accounts, comments/threads, photo attachments
- Revisions/versioning, duplicate change order, and bulk actions
- Webhooks, Zapier/Make, and accounting integrations
- Custom domain, white-label branding, and multi-language support
- Advanced rate limiting, audit log export, and SOC 2-style controls

### 3.3 Non-Goals

- Not a job-management, scheduling, CRM, or invoicing suite.
- Not a payment processor or lender.
- Not a legally certified e-signature platform. It is an auditable approval record; legal counsel must validate the final consent language and evidentiary needs.

---

## 4. UX and Flows

### 4.1 Primary Flow

1. Owner opens `/` and clicks **Open live demo** (or logs in at `/login`).
2. Dashboard shows seeded change orders and outstanding/approved totals.
3. Owner clicks **New change order**.
4. Owner enters client/project details and line items; total updates live.
5. Owner saves draft, reviews, then clicks **Send for approval**.
6. Server freezes snapshot and returns a private link. Owner copies the link (or email is sent if Resend is configured).
7. Customer opens `/approve/[token]` on mobile, reviews the document, types their name, checks the consent box, and clicks **Approve change order**.
8. Public page shows the approval receipt with timestamp and hash.
9. Owner dashboard/detail shows **Approved**, amount, decision name/time, and audit card.

### 4.2 Routes

| Route | Auth | Purpose |
|---|---|---|
| `/` | Public | Portfolio-grade landing page with value prop, live demo CTA, three-step explanation, pricing, and Halal/acceptable-use note |
| `/login` | Public | Email/password login with prefilled or listed demo credentials |
| `/dashboard` | Owner | Summary cards, change-order list, new button, empty state |
| `/change-orders/new` | Owner | Create draft with line-item composer and live total |
| `/change-orders/[id]` | Owner | Detail view, status, public link, audit receipt, edit/void actions |
| `/change-orders/[id]/edit` | Owner | Edit draft only; redirects to detail for non-drafts |
| `/approve/[token]` | Public | Client-facing document and approve/decline panel |
| `/api/health` | Public | `200 { "ok": true }` for deployment smoke checks |
| `/api/approve/[token]` | Public | POST decision; token-scoped, idempotent conflict handling |
| `/api/demo-login` | Public | Optional one-click demo login; disabled when demo env vars are absent |

### 4.3 Screen Specifications

**Landing (`/`)**

- Nav: ScopeSeal wordmark, “How it works,” “Pricing,” “Live demo.”
- Hero headline: “Get change orders signed before the extra work starts.”
- Subhead: “ScopeSeal turns scope creep into a clear, timestamped approval your customer can sign from their phone — no account required.”
- Primary CTA: **Open live demo**. Secondary: **See a sample approval** (links to a seeded sent order if available).
- Three-step strip: **Write it → Send the link → Get the yes**.
- Trust strip: “No client login · Frozen approval record · SHA-256 integrity check · No payments or interest.”
- Pricing cards: Solo $39/mo, Team $99/mo (up to 5 users), annual 2 months free. No credit card required for pilot.
- Footer: Acceptable Use / permissible verticals note, demo credentials note, “Built as a 30-minute flagship build.”

**Login (`/login`)**

- Email/password form.
- Visible demo credentials: `demo@scopeseal.app` / `ScopeSeal-demo-2026`.
- Optional **Use demo account** button if `/api/demo-login` is enabled.
- Error copy: “That email and password combination did not work. Check the demo credentials or try again.”

**Dashboard (`/dashboard`)**

- Header: workspace name, **New change order**, sign out.
- Summary cards: **Outstanding** (sum of `sent` totals), **Approved this month** (sum of approved totals in current month), **Average approval time** (mean `sent_at → decided_at` for approved; “—” if none).
- List/table columns: number, title/client, project, status badge, total, last updated.
- Status badges: Draft (slate), Sent (amber), Approved (green), Declined (red), Void (gray).
- Empty state: “No change orders yet. Create one before the next ‘while you’re here…’ turns into free work.” Button: **New change order**.
- Rows link to detail. Mobile cards replace table.

**Create/Edit (`/change-orders/new`, `/change-orders/[id]/edit`)**

- Sections: Client details, Project details, Line items, Notes.
- Fields: title, client name, client email (optional), project name, description/notes (optional), line items (description, quantity, unit price), total.
- Line item row: description, quantity (integer 1–999), unit price in USD; remove button (minimum one row); **Add line item**.
- Live total: `sum(quantity × unit_price_cents)`, displayed as `$X,XXX.XX`.
- Save draft button; disabled while saving; inline field errors; server error banner.
- On mobile: stacked fields, total sticky above save button.

**Detail (`/change-orders/[id]`)**

- Status badge and number.
- Document preview matching public page: client, project, description, line items, total.
- For drafts: **Edit draft**, **Send for approval**.
- For sent: **Copy approval link**, reusable link display, **Void change order**.
- For approved/declined: read-only document plus **Approval record** card.
- Audit card fields: decision, name, timestamp (UTC + local), comment, snapshot hash (short + full in tooltip), integrity badge, IP hash prefix, user-agent summary.
- Print button uses browser print stylesheet.

**Public approval (`/approve/[token]`)**

- Document-style page: company name, “Change order [number],” client, project, description, line items, total, issued date.
- If `sent`: decision panel with name input, optional comment, consent checkbox (“I approve this change order and authorize the additional work and amount shown above.”), **Approve change order** primary button, **Decline** secondary button.
- If `approved`: green approval receipt, name, timestamp, “Integrity verified,” snapshot hash short code, and read-only document.
- If `declined`: red decline receipt with comment and timestamp; document read-only.
- If `void` or unknown token: neutral unavailable state: “This change order is no longer available. Contact the business for a new link.”
- Mobile: sticky bottom **Review & approve** jump button that scrolls to the decision panel; form remains fully usable.

### 4.4 Visual Direction

- **Mood:** editorial paperwork meets modern field tool. Calm, confident, high contrast, not a generic purple SaaS dashboard.
- **Palette:** ink `#111827`, paper `#F7F5EF`, surface `#FFFFFF`, accent safety orange `#E4572E`, approve green `#16794B`, danger `#B42318`, line `#D9D4C7`.
- **Typography:** Geist Sans for UI; Instrument Serif for hero and public document headings; Geist Mono for hashes and numbers.
- **Shape:** 12–16px radii, 1px warm-gray borders, minimal shadow. Public page resembles a clean printed document.
- **Motion:** 150–200ms transitions; respect `prefers-reduced-motion`.
- **Accessibility:** WCAG AA contrast, visible focus rings, semantic headings, labeled inputs, 44px tap targets, error messages associated with fields.

### 4.5 Copy Deck

- Send confirmation: “Link ready. Send it by text or email — or copy it here.”
- Send warning: “Once sent, this version is frozen. To change it, void it and create a new change order.”
- Approval success: “Approved. A timestamped record has been saved for both sides.”
- Approval repeat: “This change order has already been decided.”
- Integrity pass: “Integrity verified — the approved document matches the frozen snapshot.”
- Integrity fail: “Integrity check failed. Contact the business before relying on this record.”
- Decline prompt: “Tell the business why (optional).”

---

## 5. Domain Model and Rules

### 5.1 Status State Machine

```
draft ──send──> sent ──approve──> approved
                  │
                  ├──decline──> declined
                  └──void─────> void
```

- `draft → sent`: allowed only when validation passes; freezes snapshot and total; generates public token.
- `sent → approved`: only via public token; requires name and explicit consent; first valid decision wins.
- `sent → declined`: only via public token; name required; comment optional.
- `sent → void`: owner action; invalidates approval link and shows unavailable state.
- `approved`, `declined`, `void`: terminal in MVP. Any further decision returns HTTP 409 with current state and never overwrites stored decision fields.
- Editing is allowed only in `draft`. Sending an already-sent order is idempotent: return the existing link, do not regenerate or overwrite the snapshot.

### 5.2 Money and Calculations

- All money stored as integer cents; USD only in MVP.
- `line_total_cents = quantity × unit_price_cents`.
- `total_cents = sum(line_total_cents)`.
- Quantity is a positive integer 1–999 in MVP (decimal quantities are post-MVP).
- Unit price range: $0.00–$99,999.99 (`0–9,999,999` cents). Zero-dollar line items are allowed only for transparency, but the total must be greater than $0 to send.
- No tax, discount, or shipping calculation in MVP. No interest, late fees, or financing fields ever.

### 5.3 Validation Rules

| Field | Rule |
|---|---|
| Title | Required; trimmed; 3–120 characters |
| Client name | Required; trimmed; 1–120 characters |
| Client email | Optional; valid email format if present; max 254 characters |
| Project name | Required; trimmed; 1–120 characters |
| Description | Optional; max 2,000 characters |
| Line items | At least 1; at most 25; each description required, 1–200 characters |
| Quantity | Integer 1–999 |
| Unit price | Integer cents 0–9,999,999 |
| Total | Must be > 0 cents before send |
| Decision name | Required; trimmed; 2–120 characters |
| Decision consent | Must be exactly `true` for approval |
| Decision comment | Optional; max 1,000 characters |

Server-side Zod validation is authoritative. Client-side validation improves UX only.

### 5.4 Snapshot, Hash, and Audit Receipt

On `send`, the server creates a canonical document and freezes it. Subsequent display of a sent/approved/declined document reads from the snapshot, not live editable rows.

**Canonical JSON shape:**

```json
{
  "version": 1,
  "changeOrderId": "uuid",
  "number": "CO-8F3A2C1B",
  "title": "Additional return-air drop",
  "clientName": "Dana Whitfield",
  "projectName": "Whitfield kitchen remodel",
  "description": "Optional notes",
  "currency": "USD",
  "items": [
    {
      "position": 1,
      "description": "Additional return-air plenum and 8-inch duct run",
      "quantity": 1,
      "unitPriceCents": 64000,
      "lineTotalCents": 64000
    }
  ],
  "totalCents": 64000,
  "issuedAt": "2026-01-01T12:00:00.000Z"
}
```

- Keys are serialized in the fixed order above; no whitespace; UTF-8.
- `snapshot_sha256 = sha256(canonicalJsonBytes)` as lowercase hex.
- On send: store `snapshot` JSONB, `snapshot_sha256`, `sent_at`, and a `sent` event.
- On public view or owner detail: recompute the hash from stored `snapshot`; display **Integrity verified** only when it matches `snapshot_sha256`.
- On approval/decline: re-verify integrity before mutating. If the snapshot hash is missing or mismatched, return 422 and write nothing.
- Decision metadata stored: `decision_name`, `decision_comment`, `decided_at` (server UTC), `decision_ip_hash = sha256(ip + APP_HASH_SALT)`, `decision_user_agent` (truncated 300 chars).
- Never store raw IP addresses in the application database for MVP.
- The audit record is evidence of assent, not a guarantee of legal enforceability. Include explicit consent language and consult counsel before commercial launch.

### 5.5 Numbering and Tokens

- Change order number: `CO-` + first 8 uppercase hex characters of the UUID, unique per workspace; collision retry once.
- Public token: 32 random bytes from `crypto.randomBytes`, base64url encoded (43 chars), stored in `public_token` with a unique constraint.
- Token appears only in the public URL and in the owner’s detail/send response. Never log tokens, never include them in analytics, and never expose them in list endpoints.
- Unknown or void token returns a neutral unavailable state, not “draft exists.”
- Phase 2 security improvement: store only a token hash and add explicit rotate/revoke with a preview link.

### 5.6 Data Model

```sql
create type change_order_status as enum ('draft', 'sent', 'approved', 'declined', 'void');

create table workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand_color text not null default '#E4572E',
  created_at timestamptz not null default now()
);

create table memberships (
  user_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  role text not null check (role in ('owner', 'admin')),
  primary key (user_id, workspace_id)
);

create table change_orders (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  number text not null,
  title text not null,
  client_name text not null,
  client_email text,
  project_name text not null,
  description text,
  status change_order_status not null default 'draft',
  currency text not null default 'USD' check (currency = 'USD'),
  total_cents integer not null default 0 check (total_cents >= 0),
  public_token text unique,
  snapshot jsonb,
  snapshot_sha256 text,
  sent_at timestamptz,
  decided_at timestamptz,
  decision_name text,
  decision_comment text,
  decision_ip_hash text,
  decision_user_agent text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, number)
);

create table change_order_items (
  id uuid primary key default gen_random_uuid(),
  change_order_id uuid not null references change_orders(id) on delete cascade,
  position integer not null,
  description text not null,
  quantity integer not null check (quantity > 0),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  line_total_cents integer not null check (line_total_cents >= 0),
  unique (change_order_id, position)
);

create table change_order_events (
  id uuid primary key default gen_random_uuid(),
  change_order_id uuid not null references change_orders(id) on delete cascade,
  type text not null check (type in ('created', 'sent', 'viewed', 'approved', 'declined', 'voided')),
  actor_name text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
```

Indexes: `change_orders(workspace_id, created_at desc)`, `change_orders(public_token)`, `change_order_items(change_order_id, position)`, `change_order_events(change_order_id, created_at)`.

**RLS:** enable on all tables. Owner routes use the authenticated Supabase client and policies that allow access only when `workspace_id` belongs to a membership for `auth.uid()`. Public approval route runs server-only with the service role key, performs a strict lookup by hashed/validated token, and returns only the frozen public document. Never expose the service role key to the browser.

---

## 6. Technical Architecture

### 6.1 Stack

- **Framework:** Next.js 15 App Router, TypeScript strict mode, React Server Components where practical.
- **Styling:** Tailwind CSS v4 plus small local UI primitives; no heavy component library needed.
- **Database/Auth:** Supabase Postgres + Supabase Auth (email/password) + RLS.
- **Validation:** Zod schemas shared by server and forms.
- **Testing:** Vitest for domain logic; Playwright for E2E and mobile viewport smoke.
- **Email (optional):** Resend if `RESEND_API_KEY` exists; copy-link fallback always works.
- **Hosting:** Vercel.
- **Analytics:** none in MVP beyond Vercel request logs; no tracking pixels.

### 6.2 Code Structure

```
app/
  page.tsx                      # landing
  login/page.tsx
  dashboard/page.tsx
  change-orders/new/page.tsx
  change-orders/[id]/page.tsx
  change-orders/[id]/edit/page.tsx
  approve/[token]/page.tsx
  api/health/route.ts
  api/approve/[token]/route.ts
  api/demo-login/route.ts
components/
  change-order-form.tsx
  change-order-document.tsx
  status-badge.tsx
  audit-receipt.tsx
  ui/*
lib/
  supabase/server.ts
  supabase/client.ts
  domain/change-orders.ts       # totals, validation, transitions, snapshot/hash
  domain/change-orders.test.ts
  auth.ts
  env.ts
scripts/
  seed.ts
tests/
  e2e/approval-flow.spec.ts
  e2e/mobile.spec.ts
```

### 6.3 Server-Side Responsibilities

- All mutations go through server functions/actions that validate session, workspace membership, and current status.
- Public decision route validates token, loads order, verifies snapshot hash, checks `sent` state, validates decision, writes decision and event in one transaction-like sequence, and returns updated public state.
- Owner create/update/send/void use authenticated server client and RLS. Service-role client is restricted to the public token route and seed script.
- No client-side trust for totals, status, workspace ID, or timestamps.

### 6.4 Environment Variables

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Browser/authenticated client key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only public route and seed |
| `NEXT_PUBLIC_APP_URL` | Yes | Canonical live URL for generated links |
| `APP_HASH_SALT` | Yes | Salt for IP hashing |
| `DEMO_EMAIL` | Demo only | Seeded demo account email |
| `DEMO_PASSWORD` | Demo only | Seeded demo account password |
| `RESEND_API_KEY` | No | Optional email delivery |
| `RESEND_FROM` | No | Optional verified sender |

### 6.5 Seed Data

Workspace: **Northstar HVAC & Plumbing** (permissible service SMB).

| Number | Title | Client / Project | Status | Total |
|---|---|---|---|---:|
| CO-7A2E91C4 | Additional return-air drop | Dana Whitfield / Whitfield kitchen remodel | sent | $920.00 |
| CO-3B8D44F1 | Replace failed shutoff valve | Marcus Lee / Lee laundry room reroute | approved | $450.00 |
| CO-5C1F8A20 | Add GFCI outlet for dishwasher | Priya Shah / Shah kitchen refresh | draft | $275.00 |

Seed the approved record with a valid snapshot, hash, decision name “Marcus Lee,” and a timestamp. Seed the sent record with a valid token so the landing page can link to a live sample approval page.

---

## 7. Testing and Acceptance

### 7.1 Test Matrix

| Level | Test | Asserts |
|---|---|---|
| Unit | `computeTotals` | Correct sum; integer cents; zero/negative quantity rejected; zero total cannot send |
| Unit | `validateDraft` | Required fields; max lengths; at least one item; invalid email rejected; valid payload accepted |
| Unit | `canTransition` | Only allowed transitions; terminal states locked; repeated send idempotent |
| Unit | `buildSnapshot` | Canonical shape; stable hash for identical input; any amount/item/description change changes hash |
| Unit | `verifySnapshot` | Matching hash passes; tampered snapshot fails |
| Integration/API | Public decision | Unknown token 404; voided token unavailable; draft cannot be approved; approval sets metadata and event; second decision returns 409 without overwrite |
| E2E | Happy path | Login → create draft with two items → send → open public link → approve with name/consent → dashboard shows Approved and audit receipt |
| E2E | Decline path | Public decline with comment → dashboard shows Declined and comment |
| E2E | Mobile | 390×844 public page and dashboard have no horizontal scroll; approval form usable |
| Smoke | Live deployment | `/api/health` returns 200; landing loads; demo login works; sample approval link loads |

### 7.2 Acceptance Criteria (Given/When/Then)

**AC1 — Create and calculate**
Given the owner is logged in, when they add two line items of 1 × $640.00 and 1 × $185.00, then the displayed total is $825.00 and the stored total is 82500 cents.

**AC2 — Validation**
Given a draft is missing a title or has no line items, when the owner saves, then the server rejects the request, no record is created, and an inline error names the missing field.

**AC3 — Send freezes**
Given a valid draft, when the owner sends it, then status becomes `sent`, a snapshot and SHA-256 hash are stored, a token link is returned, and the edit route is no longer available.

**AC4 — Public approval**
Given a sent order link, when the customer opens it on mobile, types their full name, checks consent, and approves, then the page shows an approval receipt with timestamp and hash, and the owner sees status `approved` with matching decision metadata.

**AC5 — First decision wins**
Given an order is already approved, when a second approval or decline request is submitted, then the server returns 409, the original decision fields remain unchanged, and no duplicate event is written.

**AC6 — Consent enforced**
Given the customer does not check the consent box or leaves the name blank, when they submit approval, then the server rejects the request, status stays `sent`, and no approval event is recorded.

**AC7 — Authorization**
Given an authenticated user belongs to a different workspace, when they request another workspace’s change order, then the server returns 404 and no document data is exposed.

**AC8 — Terminal states**
Given an order is `declined` or `void`, when the public link is opened, then the document is read-only and no approve/decline controls are offered.

**AC9 — Integrity failure**
Given the stored snapshot no longer matches its stored hash, when the public page loads or a decision is submitted, then the page shows an integrity warning and the decision endpoint returns 422 without mutating the record.

**AC10 — Mobile**
Given a 390×844 viewport, when the owner uses the dashboard and the customer uses the approval page, then no horizontal scroll appears and all primary controls are reachable and at least 44px tall.

### 7.3 Definition of Done

- P0 requirements implemented; P1 items not started.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm test:e2e` pass locally.
- Live deployment returns 200 on `/api/health` and works in a fresh browser session.
- Demo credentials and sample approval link are documented in `README.md`.
- No secrets committed; no service role key in client bundles; no raw IP stored.
- Mobile approval flow verified on a real or emulated phone viewport.
- Known limitations listed: single seeded workspace, browser-print PDF only, optional email, no legal certification.

---

## 8. 30-Minute Build and Deployment Plan

**Clock assumption:** 30 minutes starts with a prepared starter repo (Next.js + Tailwind + Supabase packages), Supabase project created, Vercel project linked, fonts/assets available, and environment variables ready. From a completely blank machine, allow 45–60 minutes for account and tooling setup.

| Minute | Work | Verification |
|---:|---|---|
| 0–3 | Copy starter, install deps, add envs, define design tokens and fonts | `pnpm dev` loads |
| 3–7 | Apply schema, RLS, and seed script | Seed data appears in Supabase; demo login works |
| 7–13 | Build dashboard and shared status/document components | Dashboard renders seeded rows and totals |
| 13–19 | Build create/edit form, validation, create/update/send/void actions | Create draft and send link work locally |
| 19–23 | Build public approval page and decision route with snapshot/hash | Approve and decline work; repeat decision returns conflict |
| 23–26 | Add unit tests and Playwright happy path/mobile smoke | Tests pass; fix only P0 failures |
| 26–29 | Deploy to Vercel, set envs, seed production database | Live `/api/health` returns 200; demo login and sample link work |
| 29–30 | Run live smoke, capture screenshots, update README | Portfolio-ready live URL and demo credentials |

**If behind schedule:** cut optional email, landing animations, and team/pricing polish first. Never cut auth, RLS, server-side validation, snapshot integrity, or tests for send/approve.

**Rollback:** Vercel instant rollback to previous deployment; re-run seed script to restore demo data; no destructive migrations in MVP.

**Deployment checklist**

- [ ] Supabase schema applied and RLS enabled on every table
- [ ] Demo user seeded and membership linked
- [ ] Three seed change orders present; one valid sent token
- [ ] Vercel env vars set; no service key in `NEXT_PUBLIC_*`
- [ ] Live approval link works in a private/incognito window
- [ ] E2E passes against local; live smoke checks landing, login, sample link, health
- [ ] README includes demo URL, credentials, architecture, test commands, and limitations

---

## 9. Business Model and Go-to-Market

### 9.1 Pricing

| Plan | Price | Included | Target |
|---|---:|---|---|
| Solo | $39/mo or $390/year | 1 user, unlimited change orders, public approval links, audit receipts | Owner-operators |
| Team | $99/mo or $990/year | Up to 5 users, shared workspace, dashboard totals | 5–50 employee SMBs |
| Agency (post-MVP) | $249/mo | White-label, multiple client workspaces, priority support | Agencies/franchise groups |

14-day pilot, no credit card required. Annual billing is prepayment for software — no financing, interest, or credit.

### 9.2 Unit Economics (Illustrative)

- Blended ARPU target: $55/month.
- Gross margin: 85%+ (hosting, database, email; no payment processing).
- CAC target: under $150 through founder-led sales, content, and trade partnerships.
- Payback at $55/month × 85% ≈ 3.2 months.
- 24-month gross-profit LTV ≈ $1,122; LTV/CAC ≈ 7.5× if CAC is $150.

These are planning assumptions; validate with real acquisition and retention data.

### 9.3 Launch Channels

1. **Founder-led design partners:** 10 interviews with HVAC, plumbing, landscaping, cleaning, and agency owners; offer free pilot in exchange for feedback and a testimonial.
2. **Content/SEO:** “change order template,” “contractor change order app,” “get change order signed,” “scope creep policy.” Free template download can become the top-of-funnel lead magnet.
3. **Trade communities:** contractor Facebook groups, subreddits, local chambers, trade association forums. Share useful template content, not spam.
4. **Partner channel:** bookkeepers/CPAs (non-interest), business coaches, marketing agencies serving trades, and trade suppliers. Offer 20% recurring referral commission.
5. **Portfolio distribution:** agency case study, 45-second demo video, before/after workflow, live demo link in proposal decks and LinkedIn posts.

### 9.4 Metrics

- Activation: first change order sent within 10 minutes of signup.
- Time to first approval: median under 24 hours.
- Approval rate: approved / (approved + declined).
- Recovered value: sum of approved change orders in workspace.
- Weekly active workspaces (created, sent, or decided a change order).
- Trial-to-paid conversion, monthly churn, and CAC payback.

---

## 10. Risks and Mitigations

| Risk | Severity | Mitigation |
|---|---|---|
| Legal enforceability of typed-name approval | High | Clear consent language, timestamp, snapshot hash, audit metadata; consult counsel; do not advertise as “legally binding” without validation |
| Public link leakage or token guessing | High | 256-bit random token; no token logging; unique constraint; RLS; neutral 404; post-MVP token hashing/rotation and rate limiting |
| Cross-workspace data exposure | High | Server-side session checks, RLS on every table, E2E auth test, never trust client workspace IDs |
| Snapshot tampering or integrity mismatch | High | Recompute SHA-256 on read and before decision; fail closed; immutable status transitions |
| Scope creep in 30-minute build | Medium | Freeze P0; cut email and polish before cut auth, integrity, or tests |
| Demo data pollution | Medium | Seed script resets demo workspace; document that demo is shared; production signup is post-MVP |
| Email deliverability | Medium | Copy-link is primary; Resend is optional; no tracking pixels |
| Competition from full suites | Medium | Position as change-order-only, faster setup, no client login, lower price; integrate later |
| Use by excluded verticals | Medium | AUP, onboarding attestation, deny list, manual review; no finance/gambling features |
| Halal perception/certification confusion | Medium | State “Halal-aligned design, not certified”; no interest or prohibited features; transparent AUP |
| Real ROI depends on owner follow-through | Medium | Onboarding template, send-link copy, follow-up reminders post-MVP; measure recovered value |

### Open Questions Before Public Launch

1. Does counsel require a specific e-signature consent disclosure or audit-log export?
2. Is $39/month the right entry price, or should there be a $19/month solo tier for micro-businesses?
3. Do owners prefer email or SMS delivery as the primary channel, and what consent flow is required?
4. Is “change order” understood by agencies and consultants, or should the UI say “scope approval” in some verticals?
5. Which two trade verticals should seed the first template pack and landing-page social proof?

---

## 11. Appendices

### A. Seed Copy and Sample Approval Page

**Company:** Northstar HVAC & Plumbing
**Change order:** CO-7A2E91C4
**Title:** Additional return-air drop
**Client:** Dana Whitfield
**Project:** Whitfield kitchen remodel

| Description | Qty | Unit | Total |
|---|---:|---:|---:|
| Additional return-air plenum and 8-inch duct run | 1 | $640.00 | $640.00 |
| Drywall patch and paint after install | 1 | $185.00 | $185.00 |
| Permit amendment filing | 1 | $95.00 | $95.00 |
| **Total** | | | **$920.00** |

**Consent copy:** “I approve this change order and authorize the additional work and amount shown above.”

### B. Source Notes

- US trade establishment counts and size mix: [BRIX, “Trades Business Statistics”](https://www.brix.so/research/trades-business-statistics), summarizing US Census County Business Patterns 2023.
- Proposal e-signature benchmark: [The Trade Script, “Proposals with e-signatures close 15% more often and 60% faster”](https://thetradescript.com/blog/proposals-with-e-signatures-close-more-often-and-faster/), citing Proposify data.
- Proposal timing benchmark: [Nusii, “State of Proposals 2026”](https://nusii.com/state-of-proposals-2026/).
- Contractor quote conversion benchmark: [Level, “Contractor Quote Conversion Rate (2026)”](https://levelcfo.com/blog/quote-conversion-rate-contractors/).

All third-party figures are directional market signals and must be re-checked before being used in public marketing claims.

### C. Final Build Decision

**Build ScopeSeal.** It has the clearest path from a narrow workflow to recovered revenue, the broadest permissible SMB fit among the top ideas, a distinctive no-login client experience, and a realistic 30-minute full-stack delivery with tests and a live deployment.
