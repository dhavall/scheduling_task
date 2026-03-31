# Backend

## Run

Install dependencies from the repo root:

```bash
bun install
```

Start the GraphQL API:

```bash
cd be
bun run start
```

The server runs on `http://localhost:4000/graphql`.

The SQLite database is created automatically on startup through the local schema bootstrap utility in `src/shared/utils/database-init.ts`.

If you need Prisma client artifacts refreshed:

```bash
cd be
bun run prisma:generate
```

If you want to push the schema directly to the database without creating a migration:

```bash
cd be
bun run prisma:push
```

If you switch to MySQL, update `DATABASE_URL` in `be/.env` and change the datasource provider in `prisma/schema.prisma` from `sqlite` to `mysql`.
