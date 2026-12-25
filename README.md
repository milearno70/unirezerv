# UniRezerv — BMU resource and event management

UniRezerv is a university hall reservation and event-operations platform. The repository currently contains a React + TypeScript client prototype and an initial ASP.NET Core 10 / PostgreSQL API foundation.

## Frontend (prototype)

```bash
npm install
npm run dev
```

The existing client still uses localStorage demo data when `VITE_API_BASE_URL` is empty. Do not treat that mode as production authentication or persistence.

## Backend API

Requirements: .NET 10 SDK and Docker Desktop.

1. Copy `.env.example` to `.env` and set secure values.
2. Start PostgreSQL and API: `docker compose up --build -d`.
3. API health: `http://localhost:8080/health`.
4. Swagger: `http://localhost:8080/swagger`.

Set `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD`, and `JWT_SECRET` in the local `.env`. The initial administrator is created only when the database has no matching email. Never commit the real `.env`.

## Requirements coverage and status

The PDF-aligned backend foundation seeds the eight halls in the required order and initial organization units, and introduces JWT authentication, PostgreSQL entities, role/priority claims, hall capacity and access checks, approved-booking overlap protection, human approval decisions, reservation edits under the 24-hour rule, urgent change-request submission and decisions, cancellation, notifications, audit entries, and overview reporting.

**This is not yet a production-complete implementation.** The frontend has not yet been migrated from localStorage to the API. The following workflows remain to be implemented and tested end-to-end: complete role and permission administration (the API currently supports initial user creation but not the full permission editor), full organization-unit hierarchy management, frontend authentication/token handling and API integration, live per-hall calendar/availability UI, task assignment and role-specific work queues, media/sound/room-supervisor daily operations, detailed analytics and exports, email/push delivery, and automated integration/E2E tests.

The PDF itself says the official BMU unit hierarchy and approval authority must be confirmed. Seeded organization units are editable initial data, not a claim that the official structure has been verified. Hall capacities, buildings, floors, equipment and usage rules are left for authorized administrators because the PDF does not specify their values.

## Documentation

- [Backend setup and API status](./backend/README.md)
- [Existing frontend API contract](./src/api/README.md)
