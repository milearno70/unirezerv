# UniRezerv API

ASP.NET Core 10 API with PostgreSQL persistence. The first implementation establishes the server-side domain model and core booking workflow; it is intentionally separate from the existing Vite client until the client adapters are migrated from local mock storage.

## Run locally

1. Install .NET 10 SDK and Docker.
2. Start PostgreSQL: `docker compose up -d db` (from the repository root).
3. Set `JWT_SECRET` to a random value of at least 32 UTF-8 bytes.
4. Set `UNIREZERV_DB` to `Host=localhost;Port=5432;Database=unirezerv;Username=unirezerv;Password=change-me`.
5. Run `dotnet run --project backend/UniRezerv.Api`.

Swagger is available at `/swagger`; health check at `/health`.

## Implemented API surface

- JWT login/session validation.
- Eight ordered halls seeded from the requirements PDF; unknown capacity/building/floor/equipment values remain unset rather than invented.
- Initial BMU organization units, including four faculties, rectorates, finance/facilities units, TEC, TGT and THIK.
- Authenticated room, booking and organization-unit reads; admin room create/update and initial user creation.
- Booking submission with hall access, date/time and capacity validation.
- Approved-booking overlap protection; pending requests remain available for priority-based human review.
- Separate approval authorization and P1-P5 priority comparison. A high-priority request never silently cancels an approved booking.
- Decision reasons, user notifications, change-request submission and decision endpoints for requests inside the 24-hour window, direct reservation edits outside that window, cancellation, and audit entries.
- Approved/pending calendar feed and overview reporting.

## Important remaining integration work

The current React application still defaults to its localStorage demo adapter and its existing six-role UI model. Configure `VITE_API_BASE_URL` only after the client is updated to store the JWT securely and map the API DTOs. The API is not yet a complete production implementation. Full role/permission editing, organization-unit create/update UI, frontend JWT handling and API integration, per-hall availability UI, task assignment and completion queues, coordinator/sound/media/room-supervisor workflows, detailed reporting and exports, and email delivery remain. Urgent change requests currently have basic decision handling; policy-specific approver routing still needs to be configured against BMU's confirmed authority matrix.

The PDF explicitly says the official BMU department hierarchy and approval authority must be confirmed. The seeded units are an editable initial proposal, not an assertion of the university's final official structure.

## Security and deployment notes

- Never commit real JWT secrets, database passwords, or user credentials.
- Provision the first administrator through a controlled bootstrap process before enabling public access.
- Replace startup `EnsureCreated` with reviewed EF Core migrations before production deployment.
- Add rate limiting, password reset, refresh-token/session revocation, account lockout, CSRF strategy if cookie auth is adopted, structured logging, backups, and integration tests before go-live.
