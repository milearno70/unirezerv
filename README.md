# UniRezerv — BMU resource and event management

UniRezerv is a university hall-reservation and event-operations platform. The feature branch contains a React + TypeScript client connected to an ASP.NET Core 10 API backed by PostgreSQL.

## Run locally

Requirements: Node.js 24+, .NET 10 SDK, Docker Desktop.

1. Copy `.env.example` to `.env`.
2. Replace the database password, bootstrap administrator password and JWT secret with local-only values. Use a JWT secret of at least 32 UTF-8 bytes.
3. Keep `VITE_API_BASE_URL=http://localhost:8080` in `.env`.
4. Start PostgreSQL and the API:
   ```bash
   docker compose up --build -d
   ```
5. Install and start the React client:
   ```bash
   npm ci
   npm run dev
   ```
6. Open the Vite URL printed in the terminal. API health: `http://localhost:8080/health`; Swagger: `http://localhost:8080/swagger`.

The bootstrap administrator is created from the `BOOTSTRAP_ADMIN_*` variables if that email does not already exist. Change the credentials after first sign-in. Never commit `.env`.

## Implemented in this branch

- React client adapters for JWT login/session, reservations, halls, calendar, action history and persisted in-app notifications. The frontend falls back to localStorage demo data only when `VITE_API_BASE_URL` is empty.
- PostgreSQL-backed reservations, hall configuration, users, organization units, role definitions, priority levels, change requests, operational tasks, notifications and audit records.
- Admin pages for user activation/role/priority/unit assignment, dynamic role-permission editing, P1+ priority configuration, organization-unit hierarchy, hall access/maintenance/capacity/equipment configuration, audit history and reporting.
- Daily, weekly and monthly calendar views, including hall filtering, backed by `GET /api/calendar`.
- Reservation creation with event title, purpose, attendee count, sound/media requirements, access checks, capacity checks when a capacity is configured, and date/time validation.
- Human approval decisions with separate permission and priority checks. Approved-booking overlaps are protected by a PostgreSQL exclusion constraint; a higher-priority request does not silently cancel an existing approval.
- 24-hour change-request flow, direct edit/cancel endpoints, decision reasons and audit records.
- Task generation on approval for coordination, room preparation, general supervision and requested sound/media support; coordinator assignment, task status and issue notes; daily operations report.
- Persisted in-app notifications with read state.
- CI for frontend build/tests, .NET build, PostgreSQL-backed API smoke test and Playwright browser E2E tests for administrator workflows.

## PDF-specific configuration notes

The PDF says the official BMU organization hierarchy and approval authority must be confirmed. Seeded organization units, roles and initial permissions are editable configuration, not verified official policy. An administrator must confirm the approval matrix before production use.

The PDF does not specify exact hall capacity, building, floor or equipment values. These fields are not fabricated; an administrator must enter verified data before relying on capacity decisions. Capacity enforcement is only possible after a hall's capacity is configured.

## Production readiness limits

This branch is a substantial working implementation, but it is not certified production-ready until the PostgreSQL-backed integration workflow passes and BMU validates the organization/approval matrix. The API currently uses `EnsureCreated` plus idempotent schema adjustments rather than a reviewed EF Core migration history. JWTs are held in browser session storage; production should move to an appropriately protected HttpOnly-cookie/session design and add refresh/session revocation, password reset, backup/restore drills, structured monitoring, and a formal security review. Email/SMS/push delivery is not configured; notifications are persisted and delivered in-app.

## CI and review

- Draft PR: [#3 — UniRezerv PDF requirements implementation](https://github.com/milearno70/unirezerv/pull/3)
- API integration smoke test: `scripts/api-smoke-test.mjs`
- Browser E2E test: `scripts/ui-e2e-test.mjs`
- Backend setup details: [backend/README.md](./backend/README.md)
