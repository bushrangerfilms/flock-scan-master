# CLAUDE.md

## What is in this repository

This repository currently holds **two unrelated things**. Read this before editing anything.

### 1. `flock-scan-master` — the livestock / mart application (the actual codebase)

A Vite + React + TypeScript + shadcn/ui + Tailwind app with a Supabase backend and Capacitor
mobile wrappers. Domain: livestock intake, EID tag scanning (Bluetooth LE + camera), clerking,
herd transfers, customer portal, buyer statements and payments.

- Source: `src/` (pages in `src/pages/`, hooks in `src/hooks/`)
- Backend: `supabase/` (migrations + edge functions)
- Mobile: `capacitor.config.ts`, see `MOBILE_IMPLEMENTATION.md`
- `README.md` is the stock Lovable-generated readme

**`README.md` and `MOBILE_IMPLEMENTATION.md` belong to this app. Do not repurpose them.**

### 2. `docs/irish-teacher-planner/` — product research for a separate, unbuilt product

Branch `claude/irish-teacher-scheduling-app-582hbv` carries the discovery and strategy work for
a **new, separate product**: a curriculum planning web app for Irish primary (national) school
teachers. No code for it exists yet. It is documentation only.

Start at `docs/irish-teacher-planner/README.md`.

## Working agreements

- Never mix the two concerns above in one commit.
- The teacher-planner work is **research and strategy only** — do not scaffold an application
  for it in this repo without being asked. It will most likely live in its own repository.
- Facts about the Irish curriculum are load-bearing and change often. Anything not marked
  VERIFIED in the docs must be checked against a primary source (gov.ie, NCCA, curriculumonline.ie,
  Oide, INTO circulars) before it is built on.
- Do not treat Facebook group comments as authoritative on regulation. They are user research,
  not policy.

## Development

```sh
npm i
npm run dev      # Vite dev server
npm run lint     # ESLint
npm run build
```
