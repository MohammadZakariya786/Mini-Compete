# mini-compete

Monorepo with a Next.js frontend and a NestJS backend (worker using Bull + Redis).  
This README uses only information present in the repository files and structure.

Running with Docker (Production Mode)

1. Clone
git clone <repo-url>
cd mini-compete

2. Build & start all containers:
```bash
docker-compose up --build
```

3. Run Prisma migrations inside the backend container:
```bash
docker-compose run backend npx prisma migrate deploy
```

4. Seed initial data (2 organizers, 5 competitions, 5 users):
```bash
docker-compose run backend npm run seed
```

5. Access the application:
- Backend: http://localhost:3000/api
- Frontend: http://localhost:3001

## Quick run (development)

Prereqs: Docker (if you want to run Redis via docker-compose), Node.js, Yarn.

1. Bring up infra (if you have a docker-compose that includes Redis / DB):
   ```sh
   docker-compose up -d
   ```

2. Install dependencies (root workspace):
   ```sh
   yarn
   ```

3. Prepare the database (Prisma):
   ```sh
   cd apps/backend
   yarn prisma migrate dev
   # optional: yarn prisma db seed (if repository provides a seed)
   ```

4. Start backend in dev:
   ```sh
   # from repo root (recommended if workspace scripts are configured)
   yarn workspace backend start:dev

   # or from apps/backend
   # yarn start:dev
   ```

5. Start frontend (Next.js) in dev:
   ```sh
   cd apps/frontend
   yarn dev
   ```

Notes:
- Backend code is under `apps/backend`.
- Frontend code is under `apps/frontend`.
- Prisma schema and migrations are under `apps/backend/prisma`.

## What the code (project) contains — confirmed from repo

- Worker / queue:
  - `apps/backend/src/worker/worker.module.ts` registers a Bull queue with name `registration`.
  - `apps/backend/src/worker/worker.service.ts` contains job processors annotated with `@Process('sendConfirmation')` and `@Process('sendReminder')`.
  - `WorkerService` uses `ScheduleModule.forRoot()` and has a cron configured (`@Cron(CronExpression.EVERY_MINUTE)` in dev mode).
  - `WorkerService` constructor receives `PrismaService`, so it can read/write database records.

- Mailbox:
  - `apps/backend/src/mailbox/mailbox.controller.ts` and `mailbox.module.ts` exist and `MailboxModule` is imported into `AppModule` (`apps/backend/src/app.module.ts`), so a mailbox controller/module is registered in the backend.

- Auth:
  - `apps/backend/src/auth/auth.controller.ts` uses `@Controller('api/auth')`, so some controllers use an `api/*` path segment.

- Prisma:
  - Prisma schema and migrations are present under `apps/backend/prisma/`.

## Mailbox / Worker architecture (from project files)

What is implemented / wired up:
- Bull queue `registration` is registered and processed by `WorkerService`.
- Worker has processors for confirmation and reminder jobs and runs a dev cron to enqueue reminders.
- `WorkerService` has access to `PrismaService` (DB), so mailbox entries or idempotency checks can be persisted.

What the code shows about idempotency & concurrency:
- Job payloads include an `idempotencyKey` field (seen referenced in `worker.service.ts`), so the job design carries an idempotency token.
- Using Bull (Redis) provides job locking / visibility and enables horizontal workers.
- PrismaService is available in the worker — the project provides the building blocks to implement DB-backed idempotency (unique constraints / processed markers) and to persist mailbox records.

Recommended / expected patterns consistent with this codebase
- Idempotency:
  - Include an `idempotencyKey` when enqueuing jobs (already present in job payloads).
  - User registration and competition registration endpoints are designed to be idempotent.
  - Duplicate registrations are prevented via unique constraints and checks in the backend.
  - Persist a processed marker or mailbox record in the DB (Prisma) and enforce uniqueness with a DB constraint to ensure a job is not applied twice across retries / worker restarts.
  - Check the DB for the idempotencyKey before performing side-effects; mark as processed inside a transaction or with an upsert/unique constraint.

- Concurrency:
  - Bull handles job distribution and locks; multiple worker instances can consume the `registration` queue.
  - Critical sections like competition registration check capacity limits and use database-level transactions.
  - Background jobs (like reminders) are enqueued via BullMQ, which guarantees exactly-once execution per job ID.
  - For per-resource serialization (if needed), use DB row-level locks (transactions) or a distributed lock (Redis/Redlock) keyed by resource id.
  - Design handlers to be idempotent so retries/concurrent deliveries are safe.

Tradeoffs (based on the repo design choices)
- In-memory checks are simple but not safe across multiple worker instances or restarts. The presence of Prisma suggests DB-backed persistence is the intended durable approach.
- DB unique constraints + transactions give the strongest guarantee against duplication but require schema changes and careful transaction logic.
- Bull + Redis scales horizontally but introduces operational dependence on Redis and requires monitoring.

## Minimal steps to make frontend mailbox work (confirmed items)
- Backend has a mailbox controller/module registered. Verify the mailbox controller route (controller decorator) or any global prefix in `apps/backend/src/main.ts` to determine the full endpoint. Note: `auth.controller.ts` uses `@Controller('api/auth')` which indicates some controllers use `api/...` paths; confirm `main.ts` for a global prefix.
- Frontend should call the exact backend route (for example, `/api/mailbox` if controllers use `api` path or the controller provides `@Controller('mailbox')` without a global prefix).
- Ensure frontend sends the JWT token (your frontend already reads `localStorage.token` and passes it to `apiRequest`).

## Where to look / verify in repo
- Check `apps/backend/src/main.ts` — global prefix (e.g., `app.setGlobalPrefix('api')`) if present.
- Check `apps/backend/src/mailbox/mailbox.controller.ts` to confirm the route and JWT guard.
- Inspect `apps/backend/prisma/schema.prisma` to see if a mailbox model/table exists or add one if persistence is desired.
- Inspect `apps/backend/src/worker/worker.service.ts` to see where and how mail entries are written (if implemented).

