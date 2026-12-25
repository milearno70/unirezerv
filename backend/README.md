# UniRezerv API

ASP.NET Core 10 minimal API with PostgreSQL persistence.

## Run the full presentation stack

From the repository root, copy `.env.example` to `.env`, replace the local secrets, then run:

```bash
docker compose up --build -d
```

The frontend is available at `http://localhost:3000`, API health at `http://localhost:8080/health`, and Swagger at `http://localhost:8080/swagger`.

For backend-only development, start PostgreSQL with `docker compose up -d db`, set `UNIREZERV_DB` and `JWT_SECRET`, then run `dotnet run --project backend/UniRezerv.Api`.

## API areas

- `/api/auth`: login and session validation; failed logins trigger account lockout and login is rate-limited.
- `/api/rooms`, `/api/reservations`, `/api/calendar`: hall data, booking operations and date/hall-filtered calendar events.
- `/api/admin/users`, `/api/admin/roles`, `/api/admin/priorities`, `/api/admin/org-units`: administrative configuration.
- `/api/tasks`, `/api/operations/assignees`: task assignment, role-scoped queues and completion notes.
- `/api/notifications`: persisted in-app notifications and read state.
- `/api/reports`, `/api/audit`: overview/detailed/daily reporting and audit history.

## Integrity and authorization

- Passwords are hashed with ASP.NET Core Identity's password hasher.
- JWT claims are populated from the current role definition. Role and permission changes take effect after the user signs in again.
- Approval permission is separate from priority rank.
- P1–P5 levels and ranks are stored in PostgreSQL and are administrator-editable.
- PostgreSQL exclusion constraint prevents overlapping approved bookings for the same hall/time range.
- Reservation changes inside the 24-hour window are routed through a change request.
- Notifications and audit events are stored in the database.
- The Conference Hall and Club Meeting Room restrictions are represented in the seeded hall access configuration.

## Database operations

Create a custom-format PostgreSQL backup with `sh scripts/backup-db.sh`. Restore with `sh scripts/restore-db.sh <backup-file>`; the restore script requires explicit confirmation. Store production backups outside the application host and test restores regularly.

## Important institutional and production limits

- The PDF requires BMU to confirm the official organization hierarchy and approval-authority matrix. Seeded units and permissions are editable initial configuration, not verified official policy.
- Hall capacities and equipment/location details are not specified in the PDF; configure verified values before relying on capacity validation.
- Startup currently uses `EnsureCreated` plus idempotent schema adjustments, not a reviewed EF Core migration history. A formal production rollout still needs versioned migrations and a controlled migration deployment.
- Browser JWT storage is currently `sessionStorage`. Use a hardened server-managed session / HttpOnly-cookie strategy with CSRF protection and revocation for production.
- Email/SMS delivery is not configured. The PDF's required persisted in-app notifications are implemented.
- Production use also requires HTTPS, secret management, monitored off-host backups, restore drills and a formal security review.

## Automated validation

- `scripts/api-smoke-test.mjs` exercises PostgreSQL-backed login, role administration, user creation, booking, calendar, approval, tasks, reports, notifications and audit.
- `scripts/ui-e2e-test.mjs` verifies administrator login and the hall, user, role, calendar, task, change-request and audit screens in a real browser.
- GitHub Actions runs frontend build/tests, .NET Release build, PostgreSQL-backed API smoke tests and browser E2E.
