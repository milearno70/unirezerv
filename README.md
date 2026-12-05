# UniRezerv

UniRezerv is a multilingual university resource reservation prototype built with React, TypeScript, and Tailwind CSS. It includes user and superadmin views, reservation management, a weekly room schedule, conflict warnings, reports, and Azerbaijani, English, and Russian interfaces.

Authentication and reservation data are mock-backed and stored locally in the browser. The prototype is intended for demonstration; local role checks are not a replacement for server-side authentication or authorization.

## Setup

```bash
npm install
npm run dev
```

For production validation:

```bash
npm run build
npm run lint
```

The app uses local mock APIs by default. To point it at a backend, copy `.env.example` to `.env` and set `VITE_API_BASE_URL`. See the [API contract](./src/api/README.md) for endpoint payloads and responses.

## Demo accounts

All demo accounts use the password `demo123`.

| Role | Email |
| --- | --- |
| Rector | `rector@unirezerv.az` |
| Vice rector | `prorektor@unirezerv.az` |
| Dean | `dekan@unirezerv.az` |
| Department | `department@unirezerv.az` |
| Student organization | `students@unirezerv.az` |
| Superadmin | `admin@unirezerv.az` |

## Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Landing page |
| `/login` | Public | Demo sign-in |
| `/dashboard` | Signed-in user | User dashboard |
| `/reservations` | Signed-in user | Resource list and weekly schedule |
| `/reservations/new` | Signed-in user | Create a reservation request |
| `/my-requests` | Signed-in user | View and manage personal requests |
| `/admin` | Superadmin | Admin dashboard |
| `/admin/requests` | Superadmin | Search, review, and decide requests |
| `/admin/users` | Superadmin | Demo user directory |
| `/admin/priority` | Superadmin | Priority rules |
| `/admin/reports` | Superadmin | Pilot reports and CSV export |
| `/admin/settings` | Superadmin | Read-only university configuration |

Unknown routes show the 404 page. Admin routes require the superadmin role.

## Project structure

```text
src/
  auth/          Session context and route protection
  components/    Shared UI, modals, layout, and landing sections
  hooks/         Shared React hooks
  i18n/          Translation setup and az/en/ru locale files
  mocks/         Demo users, rooms, reservations, and local store
  pages/         Landing, user, and admin route components
  utils/         Reservation conflict and supporting utilities
```
