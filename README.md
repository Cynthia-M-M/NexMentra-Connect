# NexMentra Connect

**Connect. Learn. Advance.** A mentorship and career-growth MVP that connects mentor discovery with requests, sessions, and learner goals.

> **SDG alignment:** The product explores themes related to UN Sustainable Development Goal 4 (Quality Education) and Goal 8 (Decent Work and Economic Growth). It is a prototype, not a claim of measurable impact.
>
> **Project owner:** Cynthia M. M.
> **Name status:** “NexMentra Connect” is a proposed name pending official clearance; no registration or trademark is claimed.

## Live links

| Resource | Link |
|---|---|
| Live frontend | [nexmentra-connect-web.onrender.com](https://nexmentra-connect-web.onrender.com) |
| API health | [nexmentra-connect-api.onrender.com/health](https://nexmentra-connect-api.onrender.com/health) |
| GitHub repository | [Cynthia-M-M/NexMentra-Connect](https://github.com/Cynthia-M-M/NexMentra-Connect) |

The API health endpoint returns HTTP 200; the frontend root and `/login` return HTTP 200; a preflight from the deployed frontend origin returns HTTP 204. Live API registration, login, and authenticated profile lookup were also smoke-tested.

## Presentation links

- **Pitch deck:** `[Add Google Slides, Canva, or PowerPoint link before submission]`
- **Video demo (Tella/Loom):** `[Add shareable video link before submission]`

Keep the deck and recording free of credentials, database connection strings, and personal data.

## The problem and product idea

Finding career advice, arranging mentorship, and following through on goals are often separate activities. NexMentra Connect explores a focused workflow that links mentor discovery to a request, a session, and learner progress. The MVP tests that product idea; it does not claim to solve every barrier to career access.

## Core functionality

- Learner and mentor account registration and sign-in
- Mentor discovery and search
- Mentorship request lifecycle and session records
- Learner goals and progress updates
- Resource and opportunity catalogues
- Role-aware API access, with a limited administrator summary

Hosted accounts are created through registration; the hosted database was not seeded. Password recovery is not configured, so use an email address you control for accounts you intend to keep.

## Technology choices

| Layer | Technology | Why it fits this MVP |
|---|---|---|
| Web client | React, TypeScript, Vite, Fluent UI | Typed component UI with fast development builds and reusable accessible controls |
| API | NestJS, TypeScript, REST | Clear module/controller/service boundaries for validating and evolving workflow endpoints |
| Data access | Prisma | Typed schema and client for relational application records and migrations |
| Database | PostgreSQL | Relational users, profiles, requests, sessions, goals, and progress |
| Authentication | JWT and bcryptjs | Bearer-token API access with hashed passwords |
| Tests | Vitest and Supertest | Focused service and HTTP-level tests for risky API behavior |
| Hosting | Render and Neon | Free-tier static frontend/API hosting with a separate PostgreSQL provider |

See [System Design](./docs/SYSTEM_DESIGN.md) for the architecture and trade-offs, including prototype limitations.

## Architecture

```text
React + Fluent UI
       │ JSON / bearer token
       ▼
NestJS REST API ── Prisma ── PostgreSQL
       │
       ├── Render web service
       └── Neon database

React static build ── Render static site
```

## Screenshots

Add current screenshots from the deployed app before submission. Suggested captures:

- Landing page
- Mentor discovery
- Learner dashboard after sign-in

Store approved captures under `docs/screenshots/` and link them here. Do not include account credentials or private data in screenshots.

## Run locally

### Prerequisites

- Node.js and npm
- Docker Desktop (for the local PostgreSQL container)

### Install and configure

From the repository root, copy the example environment files and install each app's dependencies:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
npm install --prefix apps/api
npm install --prefix apps/web
```

Review the local `.env` files and keep their values local. Do not copy development credentials into Render or commit `.env` files.

Start PostgreSQL and apply the local schema:

```bash
npm run db:up
npm --prefix apps/api run prisma:generate
npm --prefix apps/api run prisma:migrate
npm --prefix apps/api run prisma:seed
```

The seed command is for local development only. **Do not run it against the hosted database.**

Run the API and web client in separate terminals:

```bash
npm run dev
npm run dev:web
```

- Web: <http://localhost:5173>
- API: <http://localhost:3000>
- API health: <http://localhost:3000/health>
- Swagger: <http://localhost:3000/docs>

## Tests and builds

From the repository root:

```bash
npm test
npm --prefix apps/api run test:e2e
npm --prefix apps/web run lint
npm run build
```

The recorded local checks passed: 2 API unit tests, 3 HTTP-level tests, and production builds. HTTP-level tests use mocked Prisma/JWT dependencies; the local database-backed smoke workflow was tested separately. The optimized web build's largest emitted JavaScript chunk is 302.90 kB, down from 527.71 kB.

## Deployment

The Render Blueprint is in [`render.yaml`](./render.yaml); deployment history and verification steps are in [`DEPLOYMENT.md`](./DEPLOYMENT.md). The API uses Neon PostgreSQL through a private Render `DATABASE_URL`; `WEB_ORIGIN` is configured for the deployed frontend. Production startup applies committed migrations with `prisma migrate deploy`.

Render's free web service can sleep after inactivity and take about a minute to wake. Neon Free compute scales to zero and has usage limits. This is a capstone demo, not a production service for real or sensitive user data.

## Capstone documents

- [System design](./docs/SYSTEM_DESIGN.md)
- [Presentation and demo guide](./docs/PRESENTATION_AND_DEMO.md)
- [Deployment record](./DEPLOYMENT.md)
- [Individual contribution log](./CONTRIBUTIONS.md)
- [Engineering playbook](./docs/ENGINEERING_PLAYBOOK.md)

Before submission, replace the presentation placeholders, add screenshots, and review the contribution log for accuracy.
