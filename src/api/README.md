# Reservation API contract

The client uses mock storage when `VITE_API_BASE_URL` is empty. Set it to the API origin (including any common prefix, such as `https://api.example.edu/v1`) to enable fetch requests. Mock calls wait approximately 200 ms. A server may return HTTP `501` while an endpoint is unavailable; the client surfaces that as a `Not implemented` error.

All successful responses use `application/json`. Dates use `YYYY-MM-DD`; reservation time ranges use `HH:mm – HH:mm`. Reservation status is `Pending`, `Approved`, `Rejected`, or `Cancelled`. Priority is `P1` through `P5`.

## Reservation endpoints

### `GET /reservations` — `listReservations`

Response: an array of reservations.

```json
[
  {
    "id": "#UR-2046",
    "applicant": "Emin Məmmədov",
    "department": "İT kafedrası",
    "room": "Konfrans zalı 204",
    "location": "Əsas korpus · 2-ci mərtəbə",
    "date": "2026-12-10",
    "time": "10:00 – 12:00",
    "priority": "P4",
    "status": "Pending",
    "purpose": "Kafedra iclası",
    "notes": "Proyektor lazımdır"
  }
]
```

### `GET /reservations/{id}` — `getReservation`

Response: one reservation object in the same shape as the list item above. The client URL-encodes the ID.

### `POST /reservations` — `createReservation`

Request body:

```json
{
  "applicant": "Emin Məmmədov",
  "department": "İT kafedrası",
  "room": "Konfrans zalı 204",
  "location": "Əsas korpus · 2-ci mərtəbə",
  "date": "2026-12-10",
  "time": "10:00 – 12:00",
  "priority": "P4",
  "purpose": "Kafedra iclası",
  "notes": "Proyektor lazımdır"
}
```

Response: the created reservation, including the server-assigned `id` and `status: "Pending"`. The server should derive or validate `applicant`, `department`, and `priority` from the authenticated session rather than trusting those request fields.

### `POST /reservations/{id}/approve`, `/reject`, `/cancel`

Request body:

```json
{
  "by": "Kamran Abbasov"
}
```

Response: the updated reservation object. Only pending reservations can be changed. Each successful action should also be recorded in the action log. The client URL-encodes the ID.

### `GET /reservations/log` — `listLog`

Response: newest entries first.

```json
[
  {
    "reservationId": "#UR-2046",
    "action": "Approved",
    "by": "Kamran Abbasov",
    "at": "2026-12-05T16:30:00.000Z"
  }
]
```

`action` is `Submitted`, `Approved`, `Rejected`, or `Cancelled`; `at` is an ISO 8601 timestamp.

## Room endpoint

### `GET /rooms` — `listRooms`

Response: an array of rooms.

```json
[
  {
    "id": "room-204",
    "name": "Konfrans zalı 204",
    "building": "Əsas korpus",
    "location": "Əsas korpus · 2-ci mərtəbə",
    "locationKey": "loc204",
    "capacity": 40,
    "equipment": ["Proyektor", "Səs sistemi", "Wi-Fi"],
    "equipmentKey": "eq204"
  }
]
```

## Authentication endpoints

### `POST /auth/login` — `login`

Request body:

```json
{
  "email": "department@unirezerv.az",
  "password": "demo123"
}
```

Response:

```json
{
  "user": {
    "name": "Emin Məmmədov",
    "email": "department@unirezerv.az",
    "initials": "EM",
    "department": "İT kafedrası",
    "role": "department",
    "priority": "P4"
  }
}
```

### `POST /auth/logout` — `logout`

Request body: empty. Response:

```json
{
  "success": true
}
```

### `GET /auth/session` — `getSession`

Response for an authenticated session:

```json
{
  "user": {
    "name": "Emin Məmmədov",
    "email": "department@unirezerv.az",
    "initials": "EM",
    "department": "İT kafedrası",
    "role": "department",
    "priority": "P4"
  }
}
```

When there is no authenticated session, return `{"user": null}`.

## Errors

Non-2xx responses are rejected by the client. HTTP `501` is surfaced as `Not implemented`; other HTTP errors include the status code in the error. A consistent backend error body is recommended:

```json
{
  "error": "reservation_conflict",
  "message": "The requested time overlaps another reservation."
}
```
