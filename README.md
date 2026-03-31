# Scheduling System

## Stack

- Frontend: React 19 + Bun
- Backend: Bun + GraphQL
- ORM: Prisma
- Current local database: SQLite

## What works today

- Sign up and login
- Create one-off availability windows
- Generate one public booking link per user
- Open a public booking page from that link
- Book an available slot
- Prevent double-booking for the same slot
- Persist dashboard availability and booking link after refresh
- Open a slot modal from each availability card and view booked vs available slots for that exact window
<img width="1916" height="976" alt="image" src="https://github.com/user-attachments/assets/6c473bd3-0940-46e9-8f47-446f68162917" />
<img width="1916" height="990" alt="image" src="https://github.com/user-attachments/assets/47631f5f-3988-4372-8e4b-8e67459cb7f6" />
<img width="1916" height="984" alt="image" src="https://github.com/user-attachments/assets/21cb41a6-1182-4580-a29e-2d3904671381" />
<img width="1919" height="858" alt="image" src="https://github.com/user-attachments/assets/1de845c0-6961-4bed-8cb5-308e2c2ff8a1" />


## Missing features

The app is usable, but it is not finished as a production booking system yet.

- Recurring availability with RRULE support is not implemented
- Booking management for the host is missing
  Host cannot reschedule, cancel, confirm, or mark no-show from a management screen
- Full admin booking history view is missing
- Availability editing and deletion are missing
- Buffer time, blackout dates, timezone controls, and meeting limits are missing
- Notifications and reminders are missing
- Public booking UX is still basic

## Project layout

```text
fe/  frontend app
be/  graphql api and prisma schema
```

## Install

From the repo root:

```bash
bun install
```

## Run

Start frontend:

```bash
bun run dev:fe
```

Start backend:

```bash
bun run dev:be
```

URLs:

- Frontend: `http://localhost:3000`
- Backend GraphQL: `http://localhost:4000/graphql`

## Environment

Frontend:

```bash
copy fe/.env.example fe/.env
```

Backend:

```bash
copy be/.env.example be/.env
```

## Database

### Current local setup

The current Prisma datasource is SQLite and uses:

```env
DATABASE_URL="file:./prisma/dev.db"
```

### If you want MySQL

1. Change the Prisma datasource in [schema.prisma](d:\task\be\prisma\schema.prisma) from `sqlite` to `mysql`
2. Update `DATABASE_URL` in `be/.env`
3. Generate the Prisma client:

```bash
cd be
bun run prisma:generate
```

4. Create a migration:

```bash
cd be
bunx prisma migrate dev --name init
```

5. Push schema changes directly when needed:

```bash
cd be
bun run prisma:push
```

Use `migrate dev` when you want migration files tracked.
Use `db push` when you want to sync schema quickly without creating a migration.

## Notes

- The current backend schema and flow were built around the interview task scope
- If you want the next step, the biggest missing piece is proper host-side booking management
