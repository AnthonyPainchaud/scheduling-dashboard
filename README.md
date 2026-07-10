# Scheduling Dashboard

Frontend for the [Bookings API](https://github.com/AnthonyPainchaud/bookings-api) — a
Next.js app for managing bookable resources and their reservations.

> **Status:** Working auth, the core booking experience, an admin section, and a
> polish pass — browse resources, view availability, create bookings (with
> graceful double-booking handling), manage/cancel your own bookings, and —
> for admins — manage all resources and see every booking across every user.
> Every data view has a loading skeleton and a real error state, the layout is
> responsive, and the key flows have automated tests running in CI.

## Features

- **Resources** (`/resources`) — browse bookable resources (paginated).
- **Availability** (`/resources/[id]`) — a per-day timeline showing booked vs. open
  slots; click a slot to pre-fill the booking form.
- **Booking** — pick a time range and book. A double-booking is rejected by the API
  (`409`) and surfaced as a distinct, clear message while the timeline refreshes to
  show the now-taken slot (see [Handling conflicts](#handling-conflicts)).
- **My bookings** (`/bookings`) — see your upcoming bookings (toggle to include past
  &amp; cancelled) and cancel any of them.
- **Admin** (`/admin`, admins only) — create/edit/delete resources
  (`/admin/resources`) and see every booking across every user, with resource
  and owner names resolved (`/admin/bookings`). See [Admin section](#admin-section).

## Tech stack

- Next.js 16 (App Router) + React 19
- TypeScript
- Tailwind CSS v4
- Auth via httpOnly session cookie using a backend-for-frontend (BFF) pattern
- Vitest + React Testing Library, GitHub Actions CI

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
│   ├── error.tsx                         # root error boundary
│   ├── (auth)/{login,register}/          # public auth pages
│   ├── (app)/                            # authenticated app (shared nav layout)
│   │   ├── error.tsx                     #   error boundary that keeps the nav visible
│   │   ├── dashboard/                    #   landing hub (+ loading.tsx)
│   │   ├── resources/                    #   browse (+ loading.tsx) + [id] availability (+ loading.tsx)
│   │   ├── bookings/                     #   my bookings (+ loading.tsx)
│   │   └── admin/                        #   admin-only (requireAdmin() in layout.tsx)
│   │       ├── resources/                #     create/edit/delete resources (+ loading.tsx)
│   │       └── bookings/                 #     all bookings, every user (+ loading.tsx)
│   ├── api/                              # BFF route handlers (client → here → API)
│   │   ├── auth/{login,register,logout}/
│   │   ├── bookings/ + bookings/[id]/cancel/
│   │   └── resources/ + resources/[id]/  # POST, PUT/DELETE (admin-only on the API)
│   ├── layout.tsx, page.tsx, globals.css
├── components/
│   ├── app/AppNav.tsx                    # top nav (shows "Admin" only for admins)
│   ├── admin/                            # AdminSubNav, AdminResourceRow (inline edit/delete)
│   ├── auth/                             # login/register/logout forms (+ LoginForm.test.tsx)
│   ├── resources/                        # ResourceCard, NewResourceForm
│   ├── bookings/                         # AvailabilityView, MyBookingsList (+ .test.tsx)
│   └── ui/                               # Time, Skeleton (loading states), ErrorState
├── lib/
│   ├── api/{client,auth,resources,bookings}.ts   # typed fetch wrapper + calls (server-only)
│   ├── auth/{session,constants}.ts       # cookie/session helpers incl. requireAdmin()
│   ├── labels.ts, env.ts, useIsClient.ts
├── types/api.ts                          # TS mirrors of the API DTOs
└── proxy.ts (+ proxy.test.ts)            # route protection (Next 16's renamed middleware)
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

## Admin section

Every account has a `role` (`User` or `Admin`), sourced from the API's `/me`
endpoint — the frontend never decodes the JWT itself, it just reads the role
off the same authenticated profile call it already makes. Sign in with the
API's seeded admin account to try it:

```
email:    admin@bookings.local
password: AdminPass123!
```

`/admin/resources` and `/admin/bookings` are protected in **two layers**:

1. `proxy.ts` does a cheap, optimistic check — if there's no session cookie at
   all, redirect to `/login`. It matches `/admin/:path*` alongside the other
   authenticated routes.
2. `(app)/admin/layout.tsx` calls `requireAdmin()`, which re-validates the
   session against the API and checks `user.role === "Admin"` on **every**
   navigation into the section — a signed-in non-admin is redirected to
   `/dashboard`, not just blocked at the login gate. This is the real boundary;
   the proxy check is only a fast path since role isn't recoverable from the
   opaque session cookie.

The resource mutation endpoints (`POST`/`PUT`/`DELETE`) are also admin-gated on
the **API itself** (`403` for a non-admin token), so this isn't just a UI-level
restriction — even a direct API call from a non-admin session is rejected.

## Loading & error states

Every data-fetching page has a matching `loading.tsx` — a skeleton shaped like
the real content (a card grid, a table, the availability timeline), not a bare
spinner, shown via React Suspense while the server component's data fetch is
in flight.

Errors are handled at two levels:

- **Expected failures** (the API call itself fails) are handled inline, right
  where they happen — a shared `<ErrorState>` component with a specific
  message and a "Try again" link, not a silent fallback to empty data. Where a
  page has multiple independent fetches (e.g. bookings + resource names), a
  secondary fetch failing degrades gracefully with a visible amber warning
  rather than silently pretending the data is empty or correct.
- **Unexpected exceptions** are caught by `error.tsx` boundaries — one at the
  app shell level (`(app)/error.tsx`, keeps the nav visible) and one at the
  root, using Next 16's `unstable_retry` (the renamed `reset`) to recover
  without a full reload.

One deliberate trade-off, documented in code where it applies
(`resources/[id]/page.tsx`): a route with a `loading.tsx` streams its response,
which means the HTTP status is committed to `200` before an async
`notFound()` can change it to `404` — the not-found UI still renders
correctly, but the raw status code doesn't reflect it. Accepted for the
loading-skeleton win on an authenticated, non-crawled app.

## Testing

```bash
npm run test       # watch mode
npm run test:run   # single run (what CI uses)
```

[Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/react),
set up per Next.js's own guide (`node_modules/next/dist/docs/01-app/02-guides/testing/vitest.md`).
Next's docs are explicit that Vitest doesn't support async Server Components,
so tests target **client components and plain functions** — the async
`page.tsx` files are exercised by manual verification against the real API
instead:

- **`proxy.test.ts`** — the route-protection logic as a pure function: an
  anonymous visitor is redirected off every protected route (including
  `/admin/*`) with the target preserved in `?redirect=`, a signed-in visitor
  is bounced away from `/login`/`/register`.
- **`LoginForm.test.tsx`** — successful sign-in navigates and refreshes; a
  failed login surfaces the API's own message; a network failure shows a
  generic one; the button disables and relabels while submitting.
- **`AvailabilityView.test.tsx`** — the core booking flow: slots render
  Available/Booked correctly against a fixed system time (avoids flakiness
  from the suite's wall-clock run time), clicking a slot fills the form, a
  successful booking shows a success message, **a `409` shows the distinct
  amber conflict message and refreshes the schedule**, a `400` shows the
  validation message without claiming a conflict, and an inactive resource
  disables booking entirely.
- **`MyBookingsList.test.tsx`** — cancelling refreshes the list on success and
  shows an inline, re-enabled error state on failure; a cancelled booking has
  no Cancel button.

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
- `npm run build` — production build (also type-checks)
- `npm start` — run the production build
- `npm run lint` — lint
- `npm run test` — run tests in watch mode
- `npm run test:run` — run tests once (used in CI)

## Continuous integration

[.github/workflows/ci.yml](.github/workflows/ci.yml) runs lint, tests, and a
production build on every push and on pull requests targeting `main` —
mirroring the same three-step shape as the [bookings-api CI](https://github.com/AnthonyPainchaud/bookings-api/blob/main/.github/workflows/ci.yml).
