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

The API is implemented to persist application records in PostgreSQL through Prisma. Local API build, unit/e2e tests, schema validation, migration, and a core database-backed API smoke workflow have passed. The frontend uses route-level lazy loading; its largest emitted JavaScript chunk is 302.90 kB (previously 527.71 kB). The public demo is deployed on Render; the frontend, login route, API health endpoint, and frontend-origin CORS preflight have been checked. Full remote authentication, accessibility, and browser acceptance testing remain pending. Password recovery intentionally returns an explicit "not configured" response; set up and verify an email provider before advertising that feature. The UI is learner-focused; the admin API currently exposes a summary only, and resources/opportunities have read-only API routes.

The demo accounts below are created by the local seed script only; the hosted database was not seeded, so these accounts are not available on the public demo. The sample `example.com` resource links are placeholders, not endorsed or verified programs.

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

**Live demo:** [Frontend](https://nexmentra-connect-web.onrender.com) · [API health](https://nexmentra-connect-api.onrender.com/health)

The [Render Blueprint](./render.yaml) deploys the API and static frontend; Neon Free provides PostgreSQL. The API health check returned HTTP 200, the frontend and `/login` route returned HTTP 200, and a browser-origin CORS preflight returned HTTP 204. The database connection is stored as Render's private `DATABASE_URL`; the Blueprint sets `WEB_ORIGIN` to the deployed frontend. Do not run the seed script against the hosted database. Render's free API sleeps after 15 minutes without traffic and can take about a minute to resume; Neon Free compute scales to zero and has usage limits. This is a capstone demo, not a production service for real or sensitive user data.
