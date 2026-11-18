# Robotics Lab Inventory Management

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example environment file and fill in the values for the shared
   hosted Supabase project (ask the team for them):

   ```bash
   cp .env.example .env
   ```

   Want your own throwaway database instead? See
   [Local Supabase](#local-supabase-optional).

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Command          | Description                  |
| ---------------- | ---------------------------- |
| `npm run dev`    | Start the development server |
| `npm run build`  | Create a production build    |
| `npm run start`  | Run the production build     |
| `npm run lint`   | Run ESLint                   |
| `npm run format` | Run Prettier formatter       |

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

Database changes go in a new file in `supabase/migrations/`, test data in
`supabase/seed.sql`.

## Tech Stack

- [Next.js](https://nextjs.org) 16 (App Router)
- [React](https://react.dev) 19
- [Tailwind CSS](https://tailwindcss.com) 4
- [Supabase](https://supabase.com)
