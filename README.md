# Scheduling Dashboard

Frontend for the [Bookings API](https://github.com/AnthonyPainchaud/bookings-api) — a
Next.js app for managing bookable resources and their reservations.

> **Status:** Working auth plus the core booking experience — browse resources,
> view a resource's availability, create bookings (with graceful double-booking
> handling), and manage/cancel your own bookings, all against the real backend.

## Features

- **Resources** (`/resources`) — browse bookable resources (paginated) and add new ones.
- **Availability** (`/resources/[id]`) — a per-day timeline showing booked vs. open
  slots; click a slot to pre-fill the booking form.
- **Booking** — pick a time range and book. A double-booking is rejected by the API
  (`409`) and surfaced as a distinct, clear message while the timeline refreshes to
  show the now-taken slot (see [Handling conflicts](#handling-conflicts)).
- **My bookings** (`/bookings`) — see your upcoming bookings (toggle to include past
  &amp; cancelled) and cancel any of them.

## Tech stack

- Next.js 16 (App Router) + React 19
- TypeScript
- Tailwind CSS v4
- Auth via httpOnly session cookie using a backend-for-frontend (BFF) pattern

## Architecture

This app talks to the ASP.NET Core Bookings API using a **backend-for-frontend**
pattern rather than calling the API directly from the browser:

```
browser ──► Next.js route handler (server) ──► Bookings API (.NET)
             sets httpOnly cookie                Bearer <jwt>
```

- The browser only ever calls **same-origin** Next.js routes (`/api/auth/*`).
- Those server-side route handlers call the .NET API, and on success store the
  returned JWT in an **httpOnly cookie** (`sd_session`).
- Server components read that cookie and forward the token as a
  `Bearer` header when calling protected API endpoints.

### Why an httpOnly cookie (not localStorage)?

A JWT in `localStorage` is readable by any JavaScript on the page, so a single
XSS bug leaks the token. An **httpOnly** cookie is invisible to JavaScript,
which removes that entire class of token theft. The cookie is also `sameSite=lax`
(mitigates CSRF for this app's top-level navigations) and `secure` outside
development. The trade-off — the token isn't directly available to client code —
is exactly why the app is structured as a BFF: the browser never needs the token,
because all API calls happen server-side.

## Project structure

```
src/
├── app/
│   ├── (auth)/{login,register}/          # public auth pages
│   ├── (app)/                            # authenticated app (shared nav layout)
│   │   ├── dashboard/                    #   landing hub
│   │   ├── resources/                    #   browse + [id] availability
│   │   └── bookings/                     #   my bookings
│   ├── api/                              # BFF route handlers (client → here → API)
│   │   ├── auth/{login,register,logout}/
│   │   ├── bookings/ + bookings/[id]/cancel/
│   │   └── resources/
│   ├── layout.tsx, page.tsx, globals.css
├── components/
│   ├── app/AppNav.tsx                    # top nav
│   ├── auth/                             # login/register/logout forms
│   ├── resources/                        # ResourceCard, NewResourceForm
│   ├── bookings/                         # AvailabilityView, MyBookingsList
│   └── ui/Time.tsx                       # local-time formatter
├── lib/
│   ├── api/{client,auth,resources,bookings}.ts   # typed fetch wrapper + calls (server-only)
│   ├── auth/{session,constants}.ts       # cookie/session helpers
│   ├── labels.ts, env.ts
├── types/api.ts                          # TS mirrors of the API DTOs
└── proxy.ts                              # route protection (Next 16's renamed middleware)
```

Reads happen in **server components** (calling the API directly server-side with
the cookie's token); **mutations** go through **BFF route handlers** the client
`fetch`es. The browser only ever talks to same-origin Next.js — the JWT stays
server-side.

## Handling conflicts

The API guarantees no double-booking via a PostgreSQL exclusion constraint, so
two users racing for the same slot can't both win — one gets a `409`. The
frontend treats this as a **first-class outcome, not a generic error**: the
create-booking route handler tags a `409` as `kind: "conflict"`, and the booking
form shows a distinct amber message ("That time slot was just taken…") and
**refreshes the availability timeline** so the newly-taken slot immediately shows
as booked. Validation failures (e.g. a start in the past, over-long duration) are
surfaced separately using the API's own message.

## Configuration

| Variable       | Description                                                             | Default                 |
| -------------- | ----------------------------------------------------------------------- | ----------------------- |
| `API_BASE_URL` | Base URL of the Bookings API. Server-only (not exposed to the browser). | `http://localhost:8080` |

Copy `.env.example` to `.env.local` and adjust if your API runs elsewhere.

## Running it

You need the Bookings API running first (it also provides PostgreSQL via Docker):

```bash
# 1) Start the backend (from the sibling folder)
cd ../bookings-api
docker compose up --build          # API on http://localhost:8080

# 2) Start the frontend (from this folder)
cd ../scheduling-dashboard
cp .env.example .env.local          # first time only
npm install                         # first time only
npm run dev                         # http://localhost:3000
```

Then open http://localhost:3000 — you'll be redirected to `/login`. Register an
account, and you'll land on the protected dashboard showing your profile from
`GET /api/v1/users/me`.

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — production build
- `npm start` — run the production build
- `npm run lint` — lint
