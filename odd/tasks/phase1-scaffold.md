# Phase 1 — Project Scaffold + TDD Domain Core + SQLite Database

## Specs

S1: In `~/projects/scopeseal`, inspect `SPEC.md` and `AGENTS.md`, then build Phase 1 without overwriting `SPEC.md` or `AGENTS.md`.
S2: Initialize a clean Next.js App Router project in `~/projects/scopeseal` (TypeScript strict mode, Tailwind CSS, `pnpm`). Install `better-sqlite3`, `@types/better-sqlite3`, `zod`, and `vitest`.
S3: Following `test-driven-development`, implement and test `lib/domain/change-orders.ts` (`lib/domain/change-orders.test.ts`) covering all rules in `SPEC.md` §5: integer-cents money math (`computeTotals`), Zod draft and decision validation (`validateDraft`, `validateDecision`), state transitions (`canTransition`), high-entropy base64url token generation, canonical JSON serialization, and SHA-256 snapshot hashing/verification (`buildSnapshot`, `verifySnapshot`).
S4: Implement SQLite schema initialization and deterministic seed helper (`lib/db.ts` and `lib/seed.ts`) mirroring `SPEC.md` §5.6 & §6.5 (`Northstar HVAC & Plumbing` workspace, demo owner `demo@scopeseal.app` / `ScopeSeal-demo-2026`, and the 3 seeded change orders: `sent`, `approved`, `draft`).
S5: Run `pnpm tsc --noEmit` and `pnpm test` unpiped, save the full verification output to `/tmp/scopeseal-phase1.md`, and do NOT git commit yet.

## Tasks

- T1 scaffold — Next.js App Router + deps (S1, S2)
- T2 domain — TDD domain core + tests (S3)
- T3 database — SQLite schema + deterministic seed (S4)
- T4 verify — typecheck + tests + /tmp report, no commit (S5)

## Log

L1: In `SPEC.md` and `AGENTS.md` in `~/projects/scopeseal`, inspect, then build Phase 1 (Project Scaffold + TDD Domain Core + SQLite Database): 1. Initialize a clean Next.js App Router project in `~/projects/scopeseal` (TypeScript strict mode, Tailwind CSS, `pnpm`) without overwriting `SPEC.md` or `AGENTS.md`. Install `better-sqlite3`, `@types/better-sqlite3`, `zod`, and `vitest`. 2. Following `test-driven-development`, implement and test `lib/domain/change-orders.ts` (`lib/domain/change-orders.test.ts`) covering all rules in `SPEC.md` §5: integer-cents money math (`computeTotals`), Zod draft and decision validation (`validateDraft`, `validateDecision`), state transitions (`canTransition`), high-entropy base64url token generation, canonical JSON serialization, and SHA-256 snapshot hashing/verification (`buildSnapshot`, `verifySnapshot`). 3. Implement SQLite schema initialization and deterministic seed helper (`lib/db.ts` and `lib/seed.ts`) mirroring `SPEC.md` §5.6 & §6.5 (`Northstar HVAC & Plumbing` workspace, demo owner `demo@scopeseal.app` / `ScopeSeal-demo-2026`, and the 3 seeded change orders: `sent`, `approved`, `draft`). 4. Run `pnpm tsc --noEmit` and `pnpm test` unpiped, save the full verification output to `/tmp/scopeseal-phase1.md`, and do NOT git commit yet.
