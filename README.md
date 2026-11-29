# RGU Robotics Lab – Equipment Booking & Inventory

A web app for the Robotics Lab (room N426) at Robert Gordon University. Staff and
students can browse the lab's robots and development kits, book them with their
RGU account, see their bookings in a calendar and return equipment with a short
checklist. Technicians approve bookings and keep the inventory up to date.

Built by team **Better Than Business (BTB)** for CM3130 Interdisciplinary Team
Project, 2026/27. Client: James Philp (Lecturer, School of Computing, Engineering
& Technology).

> **Handover status (end of Sprint 2):** Booking, approval, returns and asset
> management all work against the database. The app is not deployed yet, and
> the team's hosted database will be taken down after the module. See
> [Setting up your own hosting](#setting-up-your-own-hosting),
> [Current status](#current-status) and [Further work](#further-work).

---

## Contents

- [What it does](#what-it-does)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Local Supabase (optional)](#local-supabase-optional)
- [Setting up your own hosting](#setting-up-your-own-hosting)
- [User roles](#user-roles)
- [Project structure](#project-structure)
- [Database](#database)
- [How the main features work](#how-the-main-features-work)
- [Current status](#current-status)
- [Further work](#further-work)
- [Contributing](#contributing)

---

## What it does

**For everyone**

| Page              | Route               | What it does                                                                                    |
| ----------------- | ------------------- | ----------------------------------------------------------------------------------------------- |
| Home              | `/`                 | Intro to the lab, live stats (types of equipment, units, how many need approval), lab offerings |
| Equipment         | `/equipment`        | All equipment grouped by model, with number of units, room and an "Approval needed" badge       |
| Equipment item    | `/equipment/[slug]` | Details for one model and the booking form (log in required)                                    |
| Log in            | `/login`            | Email and password login; returns you to the page you came from                                 |
| Create an account | `/register`         | Sign up, **only with an `@rgu.ac.uk` email**                                                    |
| Contact           | `/contact`          | Lab contact details                                                                             |

**Logged-in users** (under _Profile_ in the menu)

| Page             | Route                   | What it does                                                                                      |
| ---------------- | ----------------------- | ------------------------------------------------------------------------------------------------- |
| Your bookings    | `/bookings`             | Calendar of your bookings by month, with status (approved, pending, returned) and a Return button |
| Return equipment | `/bookings/[id]/return` | Return checklist for one booking; the return is only saved when every item is ticked              |
| Settings         | `/settings`             | Change your password                                                                              |

**Staff: admins and technicians** (under _Admin_ in the menu)

| Page         | Route             | What it does                                                                                  |
| ------------ | ----------------- | --------------------------------------------------------------------------------------------- |
| All bookings | `/admin/bookings` | Calendar of everyone's bookings, who made them, and Approve / Reject for pending ones         |
| Asset info   | `/admin/assets`   | Add, edit and delete robots, set status tags (e.g. `broken`), see booking stats for each unit |

Requirements came from client meeting 1: students, staff and researchers need to
keep track of a lot of equipment, sign items out, book them in advance, and use
it from a tablet in the lab, tied to RGU email accounts.

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router, Server Components, Server Actions)
- [React](https://react.dev) 19
- [TypeScript](https://www.typescriptlang.org) 5
- [Tailwind CSS](https://tailwindcss.com) 4
- [Supabase](https://supabase.com): PostgreSQL database, authentication, Row
  Level Security and database functions
- ESLint + Prettier, run automatically on commit by Husky and lint-staged

## Getting started

You need **Node.js 20+** and npm.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example environment file and fill in the values for the shared
   hosted Supabase project (ask the team for them):

   ```bash
   cp .env.example .env
   ```

   | Variable                               | What it is                                                        |
   | -------------------------------------- | ----------------------------------------------------------------- |
   | `NEXT_PUBLIC_SUPABASE_URL`             | URL of the Supabase project                                       |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public (anon) key, safe in the browser                            |
   | `SUPABASE_SERVICE_ROLE_KEY`            | Admin key, **server only, never commit it or expose it to users** |

   Want your own throwaway database instead? See
   [Local Supabase](#local-supabase-optional).

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

> **Windows tip:** if PowerShell says running scripts is disabled when you use
> `npx`, run `npx.cmd` instead (e.g. `npx.cmd supabase start`).

### Scripts

| Command                | Description                       |
| ---------------------- | --------------------------------- |
| `npm run dev`          | Start the development server      |
| `npm run build`        | Create a production build         |
| `npm run start`        | Run the production build          |
| `npm run lint`         | Run ESLint                        |
| `npm run format`       | Format all files with Prettier    |
| `npm run format:check` | Check formatting without changing |

A VS Code dev container (`.devcontainer/`) is included if you prefer a
ready-made Node.js + TypeScript environment.

## Local Supabase (optional)

Runs your own copy of the database, built from `supabase/migrations/` and
`supabase/seed.sql`. Needs Docker installed and running.

1. Start it:

   ```bash
   npx supabase start
   ```

2. Copy the printed URL and keys into a `.env.local` file (same variables as
   `.env`). Delete the file to go back to the shared database.

3. Run `npm run dev` and log in as `user@rgu.ac.uk` / `password`. This test
   user is a normal user; to try the staff pages, give it a role (see
   [User roles](#user-roles)).

| Command                 | Description                          |
| ----------------------- | ------------------------------------ |
| `npx supabase stop`     | Stop it                              |
| `npx supabase db reset` | Rebuild from the migrations and seed |

The seed contains a test user and a snapshot of the lab inventory taken on
6 November 2026 (25 units across 9 models, all in N426).

## Setting up your own hosting

The team's hosted Supabase project will be **taken down after the module**.
To run the app after that, create your own:

1. Create a free project at [supabase.com](https://supabase.com).
2. Link this repo to it and apply the schema from `supabase/migrations/`:

   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   ```

   If the CLI can't reach your project (for example a self-hosted Supabase),
   open each file in `supabase/migrations/` in date order and run it in the
   Supabase **SQL Editor** instead.

3. Add the lab inventory. `supabase/seed.sql` only runs locally, so copy the
   `INSERT INTO "public"."robots"` statement from it into the **SQL Editor**
   and run it. (Skip the test user part.) After that, staff can manage robots
   on `/admin/assets`.
4. In **Project Settings → API**, copy the project URL, publishable (anon) key
   and service role key into `.env` (see [Getting started](#getting-started)).
5. In **Authentication → URL Configuration**, set the Site URL to where the app
   runs (e.g. `http://localhost:3000` or your deployed address).
6. Register an account on the site, then make it an admin (see
   [User roles](#user-roles)).
7. Run `npm run dev`, or deploy the app to any host that supports Next.js
   (e.g. Vercel) with the same three environment variables.

## User roles

Every account gets a row in `public.profiles` when it signs up. The `role`
column decides what the user can do:

| Role         | Can do                                                                 |
| ------------ | ---------------------------------------------------------------------- |
| _(empty)_    | Book equipment, see and return their own bookings                      |
| `technician` | Everything above, plus see all bookings, approve/reject, manage assets |
| `admin`      | Same as technician                                                     |

Staff bookings never need approval. There is no page for changing roles yet;
set them in the Supabase **SQL Editor**:

```sql
update public.profiles
set role = 'technician'   -- or 'admin', or null to remove
where id = (select id from auth.users where email = 'name@rgu.ac.uk');
```

## Project structure

```
├── src/
│   ├── app/                    # Pages (Next.js App Router)
│   │   ├── page.tsx            # Home
│   │   ├── equipment/          # Equipment list + [slug] item & booking page
│   │   ├── bookings/           # Your bookings calendar + [id]/return checklist
│   │   ├── admin/              # Staff pages: bookings/ (approve) and assets/
│   │   ├── login/  register/   # Auth pages
│   │   ├── settings/  contact/
│   │   ├── layout.tsx          # Header, footer, notices on every page
│   │   └── globals.css         # Tailwind + brand colours
│   ├── actions/                # Server Actions (run on the server)
│   │   ├── auth.ts             # login, signup, logout, change password
│   │   ├── booking.ts          # createBooking
│   │   ├── returns.ts          # returnBooking
│   │   ├── adminBooking.ts     # approve / reject a booking (staff)
│   │   └── assets.ts           # add, edit, delete robots (staff)
│   ├── components/             # UI: auth, bookings (calendars), admin, equipment, home
│   ├── data/
│   │   ├── robots.ts           # Loads robots, groups them by model
│   │   └── bookings.ts         # Loads bookings for the calendars
│   ├── utils/
│   │   ├── auth.ts             # Current user and role
│   │   ├── booking.ts          # Booking rules (opening hours, slots, approval)
│   │   ├── calendar.ts         # Month and date helpers
│   │   ├── returns.ts          # Return checklist items
│   │   ├── statusTags.ts       # Status tags on robots (broken, unavailable…)
│   │   └── supabase/           # Supabase clients: browser, server, admin, session
│   └── proxy.ts                # Refreshes the login session on every request
├── supabase/
│   ├── migrations/             # Database schema and functions, applied in date order
│   ├── seed.sql                # Local test data
│   └── config.toml             # Local Supabase settings
└── .env.example                # Environment variables to copy
```

## Database

Supabase (PostgreSQL). Row Level Security (RLS) is on for every table. Anything
that changes bookings goes through a database function that checks the rules,
so they can't be skipped from the front end.

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "has (profiles.id)"
    AUTH_USERS ||--o{ BOOKINGS : "makes (bookings.userid)"
    ROBOTS }o--o{ BOOKINGS : "listed in bookings.assets"

    AUTH_USERS {
        uuid id PK
        text email "must end in @rgu.ac.uk"
    }
    PROFILES {
        uuid id PK "same as auth.users.id"
        timestamptz created_at
        user_role role "admin, technician or null"
    }
    ROBOTS {
        uuid id PK
        timestamptz created_at
        text name "model name, units grouped by it"
        text description
        boolean approval_needed
        json home_location "room + sublocation"
        json current_status "status tags, e.g. broken"
        json desired_status "status tags"
    }
    BOOKINGS {
        bigint id PK
        timestamptz created_at
        timestamp booking_start "lab time (Europe/London)"
        timestamp booking_end
        text location
        uuid userid "user who booked"
        json assets "array of robot ids"
        smallint approved "1 approved, null pending, 0 rejected"
        text reason
        timestamptz returned_at "null until returned"
        jsonb return_checklist "ticked items"
    }
```

`auth.users` is Supabase's built-in users table. There are no foreign keys from
`bookings`: `bookings.userid` and `bookings.assets` link to users and robots by
convention.

**`robots`**: one row per physical unit. Units with the same `name` are shown
together as one model. `current_status` holds status tags set by staff; a unit
tagged `broken` or `unavailable` is out of service and can't be booked.

**`bookings`**: one row per booking. `approved` is `1` (approved), `null`
(waiting for a technician) or `0` (rejected). `returned_at` and
`return_checklist` are filled when the user returns the equipment.

**`profiles`**: one row per user, created automatically on sign up by the
`handle_new_user` trigger. Holds the user's role.

**Database functions**

| Function                                           | Used for                                                         |
| -------------------------------------------------- | ---------------------------------------------------------------- |
| `create_booking`                                   | Checks all booking rules, picks free units and saves the booking |
| `return_booking`                                   | Checks the booking can be returned and saves the checklist       |
| `set_booking_approval`                             | Staff approve or reject a pending booking                        |
| `booking_user_emails`                              | Staff see who made each booking                                  |
| `robot_booking_stats`, `robot_model_booking_stats` | Booking counts per unit and per model on the Asset info page     |
| `is_staff`, `is_out_of_service`                    | Helpers used by the other functions and policies                 |

**Security rules (RLS)**

- Anyone, logged in or not, can read `robots`. Only staff can add, edit or
  delete them.
- Users can read their own bookings and profile; staff can read all bookings.
- A database trigger on `auth.users` rejects any email that is not
  `@rgu.ac.uk`, so the rule can't be bypassed from the front end.
- Nobody writes to `bookings` directly: creating, approving and returning only
  happen through the functions above.

To change the schema, add a new file in `supabase/migrations/` with a new,
unique timestamp (don't edit old ones). Test data goes in `supabase/seed.sql`.

## How the main features work

**Equipment catalogue.** `src/data/robots.ts` fetches all robots and groups
units by name into models. Each model gets a URL slug (`Turtlebot 3` →
`/equipment/turtlebot-3`) and a count of units in service. The home page stats
use the same data.

**Accounts.** Supabase Auth with email and password. Only `@rgu.ac.uk`
addresses are accepted: checked in the form, in the server action and by the
database trigger. After logging in, users go back to the page they came from.
Users can change their password on `/settings`.

**Booking.** On an equipment page, logged-in users choose a start and end time,
how many units and a reason. Rules, checked in the form and again in
`create_booking`:

- weekdays only, within opening hours (09:00–17:00), on the hour or half hour;
- not in the past, and the end is after the start;
- only units that are in service and not already booked for that time.

A booking needs a technician's approval if any booked unit is marked
`approval_needed` or it is longer than 8 hours. Staff bookings are approved
straight away.

**Your bookings.** `/bookings` shows the user's bookings in a month calendar
and a list, with status: approved, pending, rejected or returned.

**Returning equipment.** Once an approved booking has started, a **Return**
button appears on `/bookings`. It opens `/bookings/[id]/return` with a checklist
(batteries charged, all parts returned, back in its place, nothing broken). The
items are in `src/utils/returns.ts` and must match `return_booking`. The return
is only saved when every item is ticked, and only by the person who booked.

**Staff: approving bookings.** `/admin/bookings` shows everyone's bookings with
the user's email. Pending bookings have Approve and Reject buttons.

**Staff: managing assets.** `/admin/assets` lists every model and unit with its
booking stats (upcoming, past, booked now, number of different users). Staff
can add units, edit details and status tags, or delete units.

## Current status

| Feature                                         | Status                               |
| ----------------------------------------------- | ------------------------------------ |
| Equipment catalogue from the database           | Done                                 |
| Lab inventory imported (snapshot 6 Nov)         | Done                                 |
| RGU-only registration, login, logout, password  | Done                                 |
| Booking with validation, saved to the database  | Done                                 |
| Your bookings calendar                          | Done                                 |
| Return checklist                                | Done                                 |
| Staff: approve / reject bookings                | Done                                 |
| Staff: add, edit, delete assets + booking stats | Done                                 |
| User roles                                      | Done (set in SQL, no admin page yet) |
| Hosting / public deployment                     | Not done                             |

## Further work

In rough priority order, based on the client's requests and our product backlog:

1. **Deploy** (for example Vercel + a Supabase project) so the lab tablet can
   use it, and test on an Android tablet.
2. **Email reminders** to return equipment, using RGU email.
3. **Tracking where items are**: use `current_status` and `desired_status` to
   show where a unit is now versus where it should be.
4. **Asset tags / NFC** to identify units in the app. Needs physical tags on the
   robots first.
5. **Usage stats for everyone**: booking stats are only on the staff Asset info
   page for now.
6. **Role management page** so admins don't need the SQL Editor.
7. **Photos of assets**, which the client asked for.
8. **Location field**: `bookings.location` exists and shows on the calendar,
   but the booking form doesn't ask for it yet.
9. **Branding.** The client mentioned RGU blue and gold; the site currently
   uses a purple/pink palette in `src/app/globals.css`.

## Contributing

- Work on a branch and open a pull request into `main`.
- Before opening a pull request, merge the latest `main` into your branch and
  fix any conflicts there.
- Formatting and linting run automatically when you commit; you can also run
  `npm run lint` and `npm run format`.
- Never commit `.env` or `.env.local`.
