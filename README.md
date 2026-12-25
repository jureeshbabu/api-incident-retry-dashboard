# API Incident & Retry Dashboard

A single-page dashboard for tracking downstream API health, incidents, and retry attempts — the kind of internal tool a backend team uses when integrations start failing at 2 AM.

Built for **GeeksforGeeks Build with Codex** (25 Dec 2026) by **Kolli Jureesh Babu**, Java Backend Developer (Spring Boot · Microservices · Kafka · REST APIs).

## Features

- **Service health board** — Customer, Order, Payment Gateway, Notification, Inventory, and Auth services, each derived live as **up / degraded / down** from its open incidents
- **Add incident** — service, title, severity (Low–Critical), and status
- **Retry tracking** — one-click `Retry +1` per incident, with a running total
- **Mark resolved** — closes the incident and restores service health
- **Filter by status** — All / Up / Degraded / Down / Resolved
- **Stats strip** — total, open, resolved, total retries, services up
- **Seed data** so the demo is alive on first load, persisted in `localStorage`

## Tech stack

Plain HTML, CSS, and vanilla JavaScript — no build step, no dependencies. State is kept in `localStorage`.

## How to run

Open `index.html` in any browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Architecture notes

The UI mirrors how I'd build this in production with my usual stack:

- **Spring Boot REST API** for incidents (`POST /incidents`, `PATCH /incidents/{id}/resolve`, `POST /incidents/{id}/retry`)
- **Kafka** events (`incident-created`, `incident-resolved`) so downstream teams get notified without polling
- **Resilience4j** circuit breaker + retry on the health-check calls to each downstream service
- **Redis** cache for the service-health summary, **MySQL** for incident history
- **Docker + Kubernetes** deployment with actuator health endpoints

## What I'd add next

- Incident trend chart (incidents per day, MTTR)
- Webhook/Slack alerts on Critical incidents
- Auth and role-based access (viewer vs. on-call engineer)
- Auto-retry scheduler with exponential backoff instead of manual retry clicks
