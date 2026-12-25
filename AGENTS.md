# AGENTS.md — API Incident & Retry Dashboard

## Project overview
Internal-tool style dashboard for backend teams to track downstream API health,
incidents, severity, status (up/degraded/down) and retry attempts. Built by
Kolli Jureesh Babu for the GeeksforGeeks x OpenAI Build with Codex Challenge
(workshop 25 Dec 2026; submission within 30 days, i.e. by ~24 Jan 2027).
Separate from the ShopLedger workshop fork/PR #692 — do not mix the two.

## Technology stack
- Frontend: HTML/CSS/vanilla JS, no build step, `localStorage` persistence.
- Backend: zero-dependency Node.js (>=18) HTTP server (`server.js`) exposing a
  JSON REST API with an in-memory store seeded from `lib/core.js`.
- Shared domain logic in `lib/core.js` (UMD: browser + Node + tests).
- Tests: built-in `node:test`. CI: GitHub Actions. Container: `Dockerfile`.

## Architecture / folders
```
index.html styles.css app.js   UI (app.js renders, delegates logic to core)
lib/core.js                    validation, status derivation, stats, filters
server.js                      static hosting + /api/* REST endpoints
test/                          core.test.js, api.test.js
evidence/                      challenge evidence pack (no fabricated proof)
.github/workflows/ci.yml       syntax check + npm test on push/PR
```

## API
- `GET /api/health` -> `{status:"UP"}`
- `GET /api/services`, `GET /api/stats`
- `GET /api/incidents?filter=all|up|degraded|down|resolved`
- `POST /api/incidents` (validated; 400 with `errors[]` on bad input)
- `POST /api/incidents/:id/retry`, `POST /api/incidents/:id/resolve` (404 if unknown)

## Build / run / test
```bash
npm start          # http://localhost:8000  (PORT env to override)
npm test           # node --test, must pass before any commit
docker build -t api-incident-retry-dashboard . && docker run -p 8000:8000 api-incident-retry-dashboard
```
Static-only hosting (GitHub Pages) also works: open `index.html`; API calls are
optional enhancement, UI state falls back to localStorage.

## Coding conventions
- `"use strict"`, small pure functions in core, no new dependencies without need.
- Escape all user text before injecting HTML (`core.esc`).
- Validate at the API boundary (`core.validateIncident`); never trust client input.
- Keep seed data generic — no employer/customer confidential names or data.

## Security rules
- No hardcoded credentials, tokens, or `.env` values in git. Ever.
- No paid services/subscriptions without Kolli's explicit permission.
- Report only tests actually executed; never fabricate screenshots/evidence.

## Git workflow
- Meaningful commits (`feat:`, `test:`, `docs:`, `ci:`), no force-push, no repo deletion.
- Run `npm test` before pushing; CI must stay green.

## Instructions for future Codex agents
1. Read this file + `PROJECT_STATUS.md` first.
2. Prefer extending `lib/core.js` + tests over adding features to `app.js` alone.
3. Production evolution path: Spring Boot API, Kafka incident events,
   Resilience4j health checks, Redis health cache, MySQL history (see README).
4. Update `PROJECT_STATUS.md` and `evidence/` honestly at each milestone.
