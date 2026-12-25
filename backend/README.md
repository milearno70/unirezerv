# UniRezerv API

ASP.NET Core 10 minimal API with PostgreSQL persistence.

## Local setup

From the repository root:

1. Copy `.env.example` to `.env` and configure unique local secrets.
2. Start database and API: `docker compose up --build -d`.
3. API health: `http://localhost:8080/health`.
4. Swagger: `http://localhost:8080/swagger`.

For direct development, start only PostgreSQL with `docker compose up -d db`, set `UNIREZERV_DB` and `JWT_SECRET`, then run `dotnet run --project backend/UniRezerv.Api`.

## API areas

- `/api/auth`: login and session validation; failed logins trigger account lockout and the login endpoint is rate-limited.
- `/api/rooms`, `/api/reservations`, `/api/calendar`: hall data, booking operations and date/hall-filtered calendar events.
- `/api/admin/users`, `/api/admin/roles`, `/api/admin/priorities`, `/api/admin/org-units`: administrative configuration.
- `/api/tasks`, `/api/operations/assignees`: task assignment, role-scoped queues and completion notes.
- `/api/notifications`: persisted user notifications and read state.
- `/api/reports`, `/api/audit`: overview/detailed/daily reporting and audit history.

## Integrity and authorization

- Passwords are hashed with ASP.NET Core Identity's password hasher.
- JWT claims are populated from the current role definition. Role and permission changes take effect after the user signs in again.
- Approval permission is separate from priority rank.
- P1+ levels and ranks are stored in PostgreSQL and are administrator-editable.
- PostgreSQL exclusion constraint prevents overlapping approved bookings for the same hall/time range.
- Reservation changes inside the 24-hour window are routed through a change request.
- Notifications and audit events are stored in the database.

## Important deployment limits

- The PDF requires BMU to confirm the official organization hierarchy and approval-authority matrix. The seeded configuration is editable and must be reviewed.
- Hall capacities and equipment/location details are not in the PDF; configure verified values before relying on capacity validation.
- Startup currently uses `EnsureCreated` and idempotent schema adjustments. Before production, replace this with versioned, reviewed EF Core migrations and a deployment migration process.
- Browser JWT storage is currently sessionStorage. Use an HttpOnly-cookie or equivalent hardened session strategy for production; complete CSRF/session revocation design accordingly.
- Email/SMS/push provider integration, password reset, refresh-token rotation, backup/restore automation and formal penetration testing are not included.

## Automated validation

`scripts/api-smoke-test.mjs` exercises PostgreSQL-backed login, role administration, user creation, booking, calendar, approval, tasks, reports, notifications and audit. `scripts/ui-e2e-test.mjs` verifies administrator login and the hall, user, role, calendar, task, change-request and audit screens in a real browser. GitHub Actions runs both after frontend and backend build jobs.
