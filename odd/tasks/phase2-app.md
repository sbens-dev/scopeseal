# Phase 2 — UI Routes + API Endpoints + Auth/Token Security + Production Build

## Specs

S1: Use `context7` MCP to verify current Next.js App Router conventions (`async params`, `cookies()`, Route Handlers) before writing app routes.
S2: Implement server session auth & data-access helpers (`lib/auth.ts`, `lib/repository.ts`) backed by SQLite with auto-seed on first boot so the demo workspace works out of the box.
S3: Build all P0 API endpoints (`/api/health`, `/api/demo-login`, `/api/login`, `/api/logout`, `/api/change-orders/...`, `/api/approve/[token]`) enforcing server-side validation, owner authorization, SHA-256 snapshot verification before mutations (422 on mismatch), and idempotent 409 conflict handling on repeat decisions.
S4: Build all P0 mobile-first UI screens (`/`, `/login`, `/dashboard`, `/change-orders/new`, `/change-orders/[id]`, `/change-orders/[id]/edit`, `/approve/[token]`) using `SPEC.md` §4 copy, palette, and flows.
S5: Add API integration tests (Vitest), then run `pnpm tsc --noEmit`, `pnpm test` (unpiped), and `pnpm build` (unpiped). Save full verification output to `/tmp/scopeseal-phase2.md`; do NOT git commit.

## Tasks

- T1 verify — context7 Next.js conventions (S1)
- T2 backend — schema/session auth, repository, auto-seed, API routes (S2, S3)
- T3 tests — API integration tests RED → GREEN (S5)
- T4 ui — all P0 mobile-first pages/components (S4)
- T5 verify — tsc + test + build + /tmp report, no commit (S5)

## Log

L1: Build Phase 2 of ScopeSeal (UI Routes + API Endpoints + Auth/Token Security + Production Build) strictly following SPEC.md (§4, §5, §6) and AGENTS.md; verify Next.js App Router conventions via context7; server session auth/repository with SQLite auto-seed; P0 API routes; P0 mobile-first screens; API integration tests; run tsc, test, build unpiped, save full output to /tmp/scopeseal-phase2.md, no git commit.
