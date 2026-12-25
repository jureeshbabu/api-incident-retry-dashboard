# API Incident & Retry Dashboard

[![CI](https://github.com/jureeshbabu/api-incident-retry-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/jureeshbabu/api-incident-retry-dashboard/actions/workflows/ci.yml)

A dashboard for backend teams to track downstream API health, incidents, and
retry attempts — the internal tool you want when integrations fail at 2 AM.

Built by **Kolli Jureesh Babu** (Java Backend Developer · Spring Boot ·
Microservices · Kafka · REST APIs) for the **GeeksforGeeks x OpenAI Build
with Codex Challenge** (workshop 25 Dec 2026).

**Live demo:** pending GitHub Pages enablement · **Repo:** https://github.com/jureeshbabu/api-incident-retry-dashboard

## Features
- Service health board (up/degraded/down derived live from open incidents)
- Add incident with validation (service, title, severity, status)
- Retry tracking (`Retry +1`, running total), mark resolved, status filters
- Stats strip, seed data, `localStorage` persistence, XSS-escaped rendering
- **Backend REST API** (zero-dependency Node): health, services, stats,
  incidents list/create/retry/resolve with proper 400/404 handling

## Architecture
```mermaid
flowchart LR
  UI[Browser UI<br/>index.html + app.js] --> Core[lib/core.js<br/>shared domain logic]
  API[Node server.js<br/>REST /api/*] --> Core
  Core --> Tests[node:test<br/>9 tests]
  CI[GitHub Actions] --> Tests
```
Production evolution: Spring Boot API, Kafka `incident-created/resolved`
events, Resilience4j circuit-breaker health checks, Redis health cache,
MySQL incident history, Docker/Kubernetes with actuator health.

## Run
```bash
npm start        # http://localhost:8000
npm test         # 9 tests
docker build -t api-incident-retry-dashboard . && docker run -p 8000:8000 api-incident-retry-dashboard
```
Or open `index.html` directly / host statically (GitHub Pages).

## API
| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | `{status:"UP"}` |
| GET | `/api/services` | services with derived status |
| GET | `/api/stats` | totals, retries, services up |
| GET | `/api/incidents?filter=down` | filtered incidents |
| POST | `/api/incidents` | create (validated, 201/400) |
| POST | `/api/incidents/:id/retry` | increment retries |
| POST | `/api/incidents/:id/resolve` | resolve incident |

See `AGENTS.md` for agent workflow, `PROJECT_STATUS.md` for challenge
status, and `evidence/` for the Codex Evidence Pack.
