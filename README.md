# NexMentra Connect

A standalone mentorship and career-growth MVP using React, Vite, TypeScript, NestJS, Prisma, and PostgreSQL.

> **Name status:** NexMentra Technologies / NexMentra Connect is proposed and pending official clearance. It is not represented as registered or trademarked.
>
> **Ownership:** Project author, product owner, and engineer: Cynthia M. M.

## Capstone documentation

- [System design](./docs/SYSTEM_DESIGN.md) — problem, architecture, technology rationale, security, verification, and deployment plan.
- [Presentation and demo](./docs/PRESENTATION_AND_DEMO.md) — product story, pitch, technical walkthrough, and fallback plan.
- [Engineering playbook](./docs/ENGINEERING_PLAYBOOK.md) — verification steps, honest commit workflow, tools, and bounded prompts for assisting agents.

## Quick start

### API

```bash
cd apps/api
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run start:dev
```

Start PostgreSQL from the project root using `npm run db:up`; the credentials in `docker-compose.yml` are for local development only. Replace the sample API JWT secret and other credentials before any public deployment.

API: http://localhost:3000 — Swagger: http://localhost:3000/docs

### Web

```bash
cd apps/web
cp .env.example .env
npm install
npm run dev
```

Web: http://localhost:5173

## Local implementation status

The API is implemented to persist application records in PostgreSQL through Prisma. Local API build, unit/e2e tests, schema validation, migration, and a core database-backed API smoke workflow have passed. The frontend uses route-level lazy loading; its largest emitted JavaScript chunk is 302.90 kB (previously 527.71 kB). Browser acceptance/accessibility testing and public deployment remain pending. Password recovery intentionally returns an explicit "not configured" response; set up and verify an email provider before advertising that feature. The UI is learner-focused; the admin API currently exposes a summary only, and resources/opportunities have read-only API routes.

The demo accounts below are created by the seed script only. Change their passwords and all local database/JWT credentials before any public deployment. The sample `example.com` resource links are placeholders, not endorsed or verified programs.

### Demo accounts

Seeded locally:

- learner@nexmentra.local / Learner123!
- mentor@nexmentra.local / Mentor123!
- admin@nexmentra.local / Admin123!

## Features

- Landing, authentication, learner dashboard, mentor discovery, and an administrator summary screen
- Mentorship request lifecycle and sessions
- Goals and progress updates
- Resources and opportunities
- Role-aware API access; the administrator API currently provides summary data only
- API-backed authentication, mentor search, requests, sessions, goals, and catalogues

## Tests and builds

From `apps/api`, run `npm test` and `npm run test:e2e`. From the project root, `npm run build` builds the API and web client. Start the local PostgreSQL service before running API/database verification.

## Deployment

**GitHub:** [NexMentra Connect](https://github.com/Cynthia-M-M/NexMentra-Connect) (public repository; `main` branch pushed).

No deployment has been performed. The [Render Blueprint](./render.yaml) defines a free API service and static frontend; create a Neon PostgreSQL database separately and set its direct connection string as the Render `DATABASE_URL` secret. After both services are created, set the API's `WEB_ORIGIN` to the frontend's Render URL. Render's free API sleeps after 15 minutes without traffic, and its free PostgreSQL databases expire after 30 days, so this configuration uses Neon Free for the demo database. This setup is for a capstone demo, not production user data.
