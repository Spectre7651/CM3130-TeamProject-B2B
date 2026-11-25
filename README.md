# RGU Robotics Lab – Equipment Booking & Inventory

A web app for the Robotics Lab (room N426) at Robert Gordon University. Staff and
students can browse the lab's robots and development kits, see where each one is
kept, and request a booking with their RGU account.

Built by team **Better Than Business (BTB)** for CM3130 Interdisciplinary Team
Project, 2026/27. Client: James Philp (Lecturer, School of Computing, Engineering
& Technology).

> **Handover status (Sprint 2):** The equipment catalogue, RGU-only accounts and
> the booking form work. Bookings are **validated but not yet saved** to the
> database. See [Current status](#current-status) and
> [Further work](#further-work).

---

## Contents

- [What it does](#what-it-does)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Local Supabase (optional)](#local-supabase-optional)
- [Setting up your own hosting](#setting-up-your-own-hosting)
- [Project structure](#project-structure)
- [Database](#database)
- [How the main features work](#how-the-main-features-work)
- [Current status](#current-status)
- [Further work](#further-work)
- [Contributing](#contributing)

---

## What it does

| Page                   | Route               | What it does                                                                                       |
| ---------------------- | ------------------- | -------------------------------------------------------------------------------------------------- |
| Home                   | `/`                 | Intro to the lab, live stats (types of equipment, units, how many need approval), lab offerings    |
| Equipment              | `/equipment`        | All equipment grouped by model, with number of units, room and an "Approval needed" badge          |
| Equipment item         | `/equipment/[slug]` | Details for one model and the booking form (log in required)                                       |
| Log in                 | `/login`            | Email and password login; returns you to the page you came from                                    |
| Create an account      | `/register`         | Sign up, **only with an `@rgu.ac.uk` email**                                                       |
| Contact                | `/contact`          | Lab contact details                                                                                |
| Projects               | `/projects`         | Placeholder, empty for now                                                                         |

Requirements came from client meeting 1: students, staff and researchers need to
keep track of a lot of equipment, sign items out, book them in advance, and use
it from a tablet in the lab, tied to RGU email accounts.

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router, Server Components, Server Actions)
- [React](https://react.dev) 19
- [TypeScript](https://www.typescriptlang.org) 5
- [Tailwind CSS](https://tailwindcss.com) 4
- [Supabase](https://supabase.com): PostgreSQL database and authentication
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

   | Variable                               | What it is                                                       |
   | -------------------------------------- | ---------------------------------------------------------------- |
   | `NEXT_PUBLIC_SUPABASE_URL`             | URL of the Supabase project                                      |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public (anon) key, safe in the browser                           |
   | `SUPABASE_SERVICE_ROLE_KEY`            | Admin key, **server only, never commit it or expose it to users** |

   Want your own throwaway database instead? See
   [Local Supabase](#local-supabase-optional).

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

| Command                | Description                         |
| ---------------------- | ----------------------------------- |
| `npm run dev`          | Start the development server        |
| `npm run build`        | Create a production build           |
| `npm run start`        | Run the production build            |
| `npm run lint`         | Run ESLint                          |
| `npm run format`       | Format all files with Prettier      |
| `npm run format:check` | Check formatting without changing   |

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

3. Run `npm run dev` and log in as `user@rgu.ac.uk` / `password`.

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

3. Add the lab inventory. `supabase/seed.sql` only runs locally, so copy the
   `INSERT INTO "public"."robots"` statement from it into the Supabase
   **SQL Editor** and run it. (Skip the test user part.)
4. In **Project Settings → API**, copy the project URL, publishable (anon) key
   and service role key into `.env` (see [Getting started](#getting-started)).
5. In **Authentication → URL Configuration**, set the Site URL to where the app
   runs (e.g. `http://localhost:3000` or your deployed address).
6. Run `npm run dev`, or deploy the app to any host that supports Next.js
   (e.g. Vercel) with the same three environment variables.

## Project structure

```
├── src/
│   ├── app/                  # Pages (Next.js App Router)
│   │   ├── page.tsx          # Home
│   │   ├── equipment/        # Equipment list + [slug] item & booking page
│   │   ├── login/  register/ # Auth pages
│   │   ├── contact/  projects/
│   │   ├── layout.tsx        # Header, footer, notices on every page
│   │   └── globals.css       # Tailwind + brand colours
│   ├── actions/              # Server Actions (run on the server)
│   │   ├── auth.ts           # login, signup, logout
│   │   └── booking.ts        # createBooking
│   ├── components/           # UI components (auth, equipment, home, header/footer)
│   ├── data/robots.ts        # Loads robots from Supabase, groups them by model
│   ├── utils/
│   │   ├── booking.ts        # Booking rules (e.g. max hours without approval)
│   │   └── supabase/         # Supabase clients: browser, server, admin, session
│   └── proxy.ts              # Refreshes the login session on every request
├── supabase/
│   ├── migrations/           # Database schema, applied in date order
│   ├── seed.sql              # Local test data
│   └── config.toml           # Local Supabase settings
└── .env.example              # Environment variables to copy
```

## Database

Supabase (PostgreSQL). Row Level Security (RLS) is on for every table.

```mermaid
erDiagram
    AUTH_USERS ||--o{ BOOKINGS : "makes (bookings.userid)"
    ROBOTS }o--o{ BOOKINGS : "listed in bookings.assets"

    AUTH_USERS {
        uuid id PK
        text email "must end in @rgu.ac.uk"
    }
    ROBOTS {
        uuid id PK
        timestamptz created_at
        text name "model name, units grouped by it"
        text description
        boolean approval_needed
        json home_location "room + sublocation"
        json current_status "not used yet"
        json desired_status "not used yet"
    }
    BOOKINGS {
        bigint id PK
        timestamptz created_at
        timestamp booking_start
        timestamp booking_end
        text location
        uuid userid "user who booked"
        json assets "booked robots"
        smallint approved
        text reason
    }
```

`auth.users` is Supabase's built-in users table. There are no foreign key
constraints yet: `bookings.userid` and `bookings.assets` link to users and
robots by convention only.

**`robots`**: one row per physical unit. Units with the same `name` are shown
together as one model on the Equipment page.

| Column            | Type        | Notes                                                       |
| ----------------- | ----------- | ----------------------------------------------------------- |
| `id`              | uuid        | Primary key                                                 |
| `name`            | text        | Model name, e.g. "Turtlebot 3"                              |
| `description`     | text        | Short description                                           |
| `approval_needed` | boolean     | Booking always needs a technician's approval                |
| `home_location`   | json        | Where it lives, e.g. `{"room": "N426", "sublocation": "Top of Filing Cabinet"}` |
| `current_status`  | json        | Reserved for tracking where it is now (not used yet)        |
| `desired_status`  | json        | Reserved for where it should be (not used yet)              |

**`bookings`**: equipment bookings.

| Column                          | Type      | Notes                                   |
| ------------------------------- | --------- | --------------------------------------- |
| `id`                            | bigint    | Primary key                             |
| `booking_start`, `booking_end`  | timestamp | Booking period                          |
| `userid`                        | uuid      | The user who booked                     |
| `assets`                        | json      | Booked items                            |
| `location`                      | text      | Where the equipment will be used        |
| `approved`                      | smallint  | Approval state                          |
| `reason`                        | text      | What the booking is for                 |

**Security rules (migrations from 18 Nov):**

- Anyone, logged in or not, can read `robots` (the public catalogue).
- A database trigger on `auth.users` rejects any email that is not
  `@rgu.ac.uk`, so the rule can't be bypassed from the front end.
- `bookings` has RLS on but **no policies yet**, so nobody can read or write it
  through the public key.

To change the schema, add a new file in `supabase/migrations/` (don't edit old
ones). Test data goes in `supabase/seed.sql`.

## How the main features work

**Equipment catalogue.** `src/data/robots.ts` fetches all robots and groups
units by name into models. Each model gets a URL slug (`Turtlebot 3` →
`/equipment/turtlebot-3`). The home page stats use the same data.

**Accounts.** Supabase Auth with email and password. Only `@rgu.ac.uk`
addresses are accepted: checked in the form, in the server action and by the
database trigger. After logging in, users go back to the page they came from
(the `next` parameter is checked so it can only point inside the site).

**Booking.** On an equipment page, logged-in users choose a date, start time
(09:00–17:00, 30-minute steps), number of hours and a reason. The server checks
the booking isn't in the past, is at least one whole hour and has a reason.
A booking needs a technician's approval if the item is marked
`approval_needed` or is longer than 8 hours (`MAX_HOURS_WITHOUT_APPROVAL` in
`src/utils/booking.ts`).

## Current status

| Feature                                           | Status                                   |
| ------------------------------------------------- | ---------------------------------------- |
| Equipment catalogue from the database             | Done                                     |
| Lab inventory imported (snapshot 6 Nov)           | Done                                     |
| RGU-only registration, login, logout              | Done                                     |
| Booking form and validation                       | Done                                     |
| Saving bookings to the database                   | Not done (TODO in `src/actions/booking.ts`) |
| Admin page to approve bookings                    | Not in the `main` branch                 |
| Hosting / public deployment                       | Not done                                 |
| Projects page                                     | Placeholder                              |

## Further work

In rough priority order, based on the client's requests and our product backlog:

1. **Save bookings.** Insert into `bookings` in `createBooking`, add RLS
   policies (users see and create their own bookings, admins see all) and stop
   double-booking when all units are taken.
2. **Admin view.** Technicians see pending requests, approve or reject them and
   see what is currently checked out.
3. **Deploy** (for example Vercel + the hosted Supabase project) so the lab
   tablet can use it, and test on an Android tablet.
4. **Check in / check out** with a return checklist (batteries charged, etc.).
5. **Email reminders** to return equipment, using RGU email.
6. **Tracking where items are**, using `current_status` and `desired_status`.
7. **Usage stats** for the lab (most-booked equipment).
8. **Admin tools** to add, edit and remove equipment, with photos.
9. **Branding.** The client mentioned RGU blue and gold; the site currently
   uses a purple/pink palette in `src/app/globals.css`.

## Contributing

- Work on a branch and open a pull request into `main`.
- Formatting and linting run automatically when you commit; you can also run
  `npm run lint` and `npm run format`.
- Never commit `.env` or `.env.local`.
