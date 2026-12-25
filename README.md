# UniRezerv — BMU resource and event management

UniRezerv is a university hall-reservation and event-operations platform. The feature branch contains a React + TypeScript client connected to an ASP.NET Core 10 API backed by PostgreSQL.

## One-command presentation setup

Requirements: Docker Desktop with Docker Compose, and a modern browser.

1. Copy `.env.example` to `.env`.
2. Change `POSTGRES_PASSWORD`, `JWT_SECRET` (at least 32 random bytes), and `BOOTSTRAP_ADMIN_PASSWORD`.
3. Run the full stack:
   ```bash
   docker compose up --build -d
   ```
4. Open the application at [http://localhost:3000](http://localhost:3000).
5. API health: [http://localhost:8080/health](http://localhost:8080/health). Swagger: [http://localhost:8080/swagger](http://localhost:8080/swagger).

The stack includes PostgreSQL, the ASP.NET Core API and an Nginx-served production frontend build. The bootstrap administrator is created once from `BOOTSTRAP_ADMIN_*` variables if that email does not already exist. Change the credentials after first sign-in. Never commit `.env`.

To stop the stack without deleting database data: `docker compose down`. To reset the local database completely: `docker compose down -v` (destructive).

## Database backup and restore

Create a PostgreSQL custom-format backup:

```bash
sh scripts/backup-db.sh
```

Restore a backup (destructive; the script asks for explicit confirmation):

```bash
sh scripts/restore-db.sh backups/unirezerv-YYYYMMDDTHHMMSSZ.dump
```

Keep backups outside the project directory for real deployments. Test restore procedures before relying on a backup.

## Implemented in this branch

- JWT authentication, password hashing, login lockout and role/permission-based authorization.
- Eight halls in the exact PDF order, each with configurable capacity, location, equipment, usage rules, access rules and maintenance status.
- Configurable organization units, role definitions and P1–P5 priority levels.
- Reservation form with event name/purpose, organizer unit, hall, date/time, attendee count, sound/media requests and notes.
- Hall availability and calendar views (daily, weekly and monthly); capacity and overlap validation.
- Approval/rejection with reason and history. Priority and approval authority are separate; a higher-priority request never silently cancels an already approved booking.
- Direct changes when at least 24 hours remain; otherwise a change request with old/new values, reason, requester and approver decision.
- Cancellation, persisted in-app notifications, audit history and reservation/usage reports.
- Operational task workflow: coordinator, sound, media (only when requested), room preparation, general supervision and facilities tasks; status and issue notes are recorded.
- Admin interfaces for users, roles/permissions, priorities, halls, organization units, audit and reports.

## PDF-specific configuration notes

The PDF explicitly says the official BMU organization hierarchy and approval authority must be confirmed. Seeded units, roles and permissions are initial editable configuration, not verified official policy. BMU must validate the approval matrix before real institutional use.

The PDF does not provide exact hall capacities, buildings, floors or equipment inventories. These values are not fabricated; an authorized administrator must enter verified data before capacity decisions are relied upon. Capacity validation applies once a hall's capacity is configured.

## Verification

GitHub Actions run #184 completed successfully:
- Frontend TypeScript/Vite build and test suite.
- .NET 10 Release build.
- PostgreSQL-backed API smoke test covering seed data, authentication, role/user administration, reservation, calendar, approval, tasks, reports, notifications and audit.
- Playwright browser E2E for administrator login and hall/user/role/calendar/task/change-request/audit screens.

## Remaining institutional / production work

This is a presentation-ready local deployment package, not a certified BMU production deployment. Before live institutional use:
- BMU must approve official unit names, reporting lines, who may approve which reservation, and the real hall data.
- Replace startup `EnsureCreated`/schema adjustments with reviewed, versioned EF Core migrations and a controlled migration deployment.
- Configure a real HTTPS domain/reverse proxy, secrets management, monitored backup storage and restore drills.
- Complete a formal security review and production session strategy. The current browser client stores a short-lived JWT in sessionStorage; production should use a hardened server-managed session / HttpOnly cookie design with CSRF protection and revocation.
- Configure external email/SMS delivery only if BMU requires it; the PDF's required in-app notifications are implemented.

## Repository workflow

- Draft PR: [#3 — UniRezerv PDF requirements implementation](https://github.com/milearno70/unirezerv/pull/3)
- API smoke test: `scripts/api-smoke-test.mjs`
- Browser E2E test: `scripts/ui-e2e-test.mjs`
- Backend setup details: [backend/README.md](./backend/README.md)
