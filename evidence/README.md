# Codex Evidence Pack — API Incident & Retry Dashboard

- Participant: Kolli Jureesh Babu · Workshop: 25 Dec 2026, Build with Codex
- Project: API Incident & Retry Dashboard (backend incident/retry tracking)
- Repo: https://github.com/jureeshbabu/api-incident-retry-dashboard
- Live URL: pending GitHub Pages enablement (see PROJECT_STATUS.md)
- Workshop PR (separate exercise): https://github.com/JayanGupta/ShopLedger/pull/692

## Problem
Backend teams lose time at 2 AM figuring out which downstream API is down,
how severe it is, and how many retries already happened. This dashboard gives
one board: service health derived from open incidents, severity, retry counts.

## Architecture
Browser UI (HTML/CSS/JS + localStorage) + zero-dependency Node REST API
sharing `lib/core.js` domain logic; tests via node:test; CI on GitHub Actions;
Dockerfile for container deployment. Production path: Spring Boot + Kafka +
Resilience4j + Redis + MySQL (documented in README).

## Test results (actually executed)
`npm test` on Node v24.22.1, 25 Dec 2026: 9 tests, 9 pass, 0 fail
(core validation/status/stats/filters/XSS + API health/create/retry/resolve/404/static).

## Codex usage evidence
- Codex CLI signed in with ChatGPT during workshop; activation form submitted
  25 Dec 20:36 IST with screenshot evidence (certificate 3-5 business days).
- ShopLedger issue #2 fixed with Codex, PR #692 (commit cd803c5).
- This repo's AGENTS.md documents the Codex agent workflow for the build.
Workshop evidence screenshots live in the participant workspace
(`Workshop evidence/01-codex-activation.png` etc.) — attach originals to the
form upload; do not recreate/fabricate them.

## Demo video plan (60-90s)
1. Open live URL, show stats + services board. 2. Add Critical incident,
service flips to down. 3. Retry +1 twice. 4. Mark resolved, health restores.
5. Show GitHub repo, AGENTS.md, CI green, `npm test` passing.

## Submission checklist
- [ ] Public repo with commit history + AGENTS.md + tests
- [ ] Live URL verified
- [ ] Evidence pack uploaded
- [ ] Kolli approves final submission
