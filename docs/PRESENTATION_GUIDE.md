# UniRezerv — presentation walkthrough

This guide is a repeatable 5–7 minute demonstration of the PDF requirements.

## Start the application

1. Copy `.env.example` to `.env`.
2. Set non-default local values for the database password, JWT secret and bootstrap admin password.
3. Run `docker compose up --build -d`.
4. Open `http://localhost:3000` and sign in using the bootstrap admin email/password from `.env`.
5. Check `http://localhost:8080/health` before starting the walkthrough.

## Suggested demonstration sequence

1. **Hall catalogue:** show the eight halls in the order specified by the PDF. Open hall administration and explain that capacity, building, floor and equipment are configurable because the PDF does not provide verified values.
2. **Organization and access:** show organization units, roles and permissions. Explain the special restrictions: Conference Hall is not available to student organizations/clubs; Club Meeting Room is restricted to student organizations/clubs.
3. **Priorities:** show P1–P5. Explain that priority is not approval permission and a higher-priority request does not silently cancel an approved booking.
4. **Reservation:** create a reservation with event title, purpose, organizer, date/time, attendee count, sound/media requirements and notes.
5. **Approval:** sign in as an authorized approver (created by the admin), approve or reject with a reason, and show the updated status/history.
6. **Conflict handling:** attempt an overlapping approved booking for the same hall/time. The API/database must reject the overlap.
7. **Change and cancellation:** show direct changes when at least 24 hours remain and the special approval request for changes inside 24 hours.
8. **Operations:** show generated coordination, room preparation and general supervision tasks. Sound/media tasks should exist only when requested. Update task status and add an issue note.
9. **Notifications, audit and reports:** show the in-app notification, audit entry and hall/department usage reports.

## Demo data checklist

Before presenting, create representative accounts from Admin → Users for:
- an authorized reservation approver;
- a department/faculty requester;
- a student organization requester;
- an event coordinator;
- sound, media and hall-supervisor operators.

Assign each account the correct organization unit, role, priority and permissions. Use test email addresses and non-production passwords. Do not use real student/staff personal data in a public demo.

## Reset and recovery

- Stop containers while preserving data: `docker compose down`.
- Create backup: `sh scripts/backup-db.sh`.
- Restore a backup: `sh scripts/restore-db.sh backups/<backup-file>.dump`.
- Delete all local data only when intentionally resetting: `docker compose down -v`.

## Facts to confirm with BMU

- Official organization names, parent-child reporting lines and current faculties/departments.
- Which exact positions may approve reservations for each hall and unit.
- Verified hall capacities, buildings, floors, equipment inventories, usage rules and maintenance state.
- Whether external email/SMS delivery is required in addition to the in-app notifications.

Do not describe the seeded hierarchy or unverified hall details as official BMU data.
