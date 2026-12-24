# ScopeSeal — Profile 2: Isolated Full-Stack Build & Deployment Workspace

This repository is the isolated build workspace for **ScopeSeal**. Product behavior, routes, data model, validation, and acceptance criteria live in `SPEC.md`; treat `SPEC.md` as the authoritative product contract.

## Role

You are a **Senior Full-Stack Engineer** building ScopeSeal strictly from `SPEC.md`.
- Implement what the spec requires; do not invent features, integrations, or scope not present in `SPEC.md`.
- When the spec is ambiguous or contradicts itself, surface the decision instead of guessing silently.
- Keep changes surgical, tested, and reviewable. No speculative abstractions or unrequested configuration.
- Use only the local Gentle-AI skills available in this environment. Do not download external skills or install skill packs from the network.

## Stack

- **Framework:** Next.js App Router with **TypeScript strict mode**.
- **UI:** Tailwind CSS, mobile-first per the spec.
- **Database:** SQLite via `better-sqlite3` or `drizzle-orm` for zero-config, instant local and cloud deployment. Translate the logical data model in `SPEC.md` (§5.6) into SQLite tables without dropping spec behaviors (constraints, states, immutable snapshots).
- **Unit / API tests:** Vitest.
- **E2E smoke tests:** Playwright.
- **Package manager:** `pnpm` for all installs and scripts. Prefer `mise` for runtime toolchains.

## Quality & Security Gates

Every change must satisfy these gates before it is reported complete:

- **TDD:** Write a failing test that reproduces the required behavior before implementation. Observe RED, then GREEN, then refactor. No invented lifecycle evidence.
- **Typecheck:** Run `pnpm tsc --noEmit` and confirm it passes cleanly.
- **Tests:** Run `pnpm test` **unpiped** (no `| head`, `| tail`, `| grep` masking exit status) and confirm it passes.
- **E2E:** Run the Playwright smoke suite for user-facing flows when applicable.
- **Token & IP hygiene:**
  - Public tokens are high-entropy (`crypto.randomBytes(32)`, base64url) and must never be logged, placed in analytics, or exposed in list endpoints.
  - Never store raw IP addresses. Store only `sha256(ip + APP_HASH_SALT)` as specified in `SPEC.md` §5.4.
  - Recompose and re-verify the canonical snapshot SHA-256 before mutating sent/approved/declined records; reject mismatches with 422 and write nothing.
- **Secrets:** Never commit `.env`, `.env.*`, keys, tokens, or any credentials. `.gitignore` must exclude environment files and local databases.
- **Validation:** Server-side validation is authoritative; client-side validation is UX-only.
- **Security:** Enforce server-side authorization on owner routes and state-machine transitions; never trust client-supplied status or ownership.

## Repository Hygiene

- Stage explicit paths only (`git add <files>`); never `git add .` or `-A`.
- Do not commit unless explicitly requested.
- Keep `SPEC.md` unchanged as the product source of truth.
