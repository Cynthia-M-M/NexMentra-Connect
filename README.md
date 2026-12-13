# NexMentra Connect

**Connect. Learn. Advance.** A mentorship and career-growth MVP that connects mentor discovery with requests, sessions, and learner goals.

> **SDG alignment:** The product explores themes related to UN Sustainable Development Goal 4 (Quality Education) and Goal 8 (Decent Work and Economic Growth). It is a prototype, not a claim of measurable impact.
>
> **Project owner:** Cynthia Moraa Mogaka
> **Name status:** “NexMentra Connect” is a proposed name pending official clearance; no registration or trademark is claimed.

## Live links

| Resource | Link |
|---|---|
| Live frontend | [nexmentra-connect-web.onrender.com](https://nexmentra-connect-web.onrender.com) |
| API health | [nexmentra-connect-api.onrender.com/health](https://nexmentra-connect-api.onrender.com/health) |
| Mentor directory API | [nexmentra-connect-api.onrender.com/mentors](https://nexmentra-connect-api.onrender.com/mentors) |
| GitHub repository | [Cynthia-M-M/NexMentra-Connect](https://github.com/Cynthia-M-M/NexMentra-Connect) |

The seed-enabled API is deployed from commit `3ec32a6`; Render logs confirm successful migration and seed startup. The live health endpoint returns HTTP 200, and the mentor directory currently returns two seeded profiles. The frontend remains live from its existing deployment; no frontend code changed in the seed release.

## Presentation links

- **Pitch deck:** [Open the Canva pitch deck](https://canva.link/6wuk5a3wbknbts4)
- **Video demo:** [Watch the NexMentra Connect walkthrough](https://app.heygen.com/videos/nexmentra-connect-founder-product-walkthrough-066736fba1ac0a63c3fd094d120db6e4)

## The problem and product idea

Finding career advice, arranging mentorship, and following through on goals are often separate activities. NexMentra Connect explores a focused workflow that links mentor discovery to a request, a session, and learner progress. The MVP tests that product idea; it does not claim to solve every barrier to career access.

## Core functionality

- Learner and mentor account registration and sign-in
- Self-service profiles with mentor skills, location, and availability editing
- Mentor search with name/skill text matching and expertise/location filters
- Learner mentorship requests with a mentor dashboard for accepting or declining
- Session scheduling for accepted requests, shared notes/takeaways, and completion tracking
- Learner goals and progress updates, with optional goal links and latest progress shown on sessions
- Searchable, category-filtered resource and opportunity catalogues with external detail links
- Administrator dashboard for account oversight, safe activation/suspension, and mentorship-request monitoring
- Role-aware API access and ownership checks

The deployed demo database contains synthetic mentor and learner records and a representative request/session workflow. Demo accounts use passwords supplied as deployment secrets; no passwords are committed to the repository. The seed runs after migrations at API startup and upserts stable demo records. Password recovery email is not configured; the recovery page clearly says no email is sent.

## Course capstone alignment

NexMentra Connect is a solo, SDG 4-aligned mentorship and career-growth project. The later Week 6 capstone brief allows individual projects and assesses each application's own core workflows; it is not limited to an LMS. This project demonstrates React/TypeScript, a NestJS REST API, authentication and authorization, Prisma/PostgreSQL, tests, and deployment.

| Rubric area | Project evidence |
|---|---|
| Core functionality | Filterable mentor discovery, mentor-reviewed requests, goal-linked sessions, progress tracking, searchable catalogues, and an administrator account/request dashboard. |
| Code quality & Git | TypeScript codebase and truthful solo contribution log. Do not claim multi-contributor history or peer review. |
| Testing & deployment | Unit tests, mocked HTTP e2e tests, real PostgreSQL API e2e tests, Playwright and Cypress full-stack browser suites, public frontend/API, and deployment checks documented below and in [DEPLOYMENT.md](./DEPLOYMENT.md). Full accessibility audit remains outstanding. |
| UI/UX | Responsive React interface with visual evidence of registration, sign-in, mentor discovery, request acceptance, session notes, goal tracking, and profile editing in `docs/screenshots/`. Full accessibility review remains outstanding. |
| Advanced feature | Integrated mentorship journey linking requests and mentor responses to goal-linked sessions and learner progress, verified end-to-end against PostgreSQL with Playwright and Cypress. |
| Presentation & documentation | README, deployment record, system design, demo guide, and individual contribution log. |

The later Week 6 submission rubric assigns weights of 25%, 5%, 5%, 10%, 5%, and 50% respectively. The LMS-specific catalog/borrowing/space-booking examples in the course materials are not requirements for this SDG-aligned project under that brief.

## Technology choices

| Layer | Technology | Why it fits this MVP |
|---|---|---|
| Web client | React 19.3.1, React Router 7.18.7, TypeScript 7.0.2, Vite 8.4.1, Fluent UI 9.75.3 | Typed component UI with fast development builds and reusable accessible controls |
| API | NestJS 11.2.12, TypeScript 6.0.3, REST | Clear module/controller/service boundaries for validating and evolving workflow endpoints |
| Data access | Prisma 6.19.3 | Typed schema and client for relational application records and migrations |
| Database | PostgreSQL | Relational users, profiles, requests, sessions, goals, and progress |
| Authentication | JWT and bcryptjs | Bearer-token API access with hashed passwords |
| Tests | Vitest 4.1.12, Supertest 7.3.2, Playwright, Cypress | Service unit tests, database-backed API integration tests, and full-stack browser E2E suites |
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

`registration.png` and `sign-in.png` were captured from the deployed app; the remaining workflow screenshots were captured from the built web app running against the compiled NestJS API and seeded PostgreSQL 16 database during Playwright E2E verification:

### Registration

![NexMentra Connect registration page](./docs/screenshots/registration.png)

### Sign in

![NexMentra Connect sign-in page](./docs/screenshots/sign-in.png)

### Mentor discovery & search

![NexMentra Connect mentor discovery page](./docs/screenshots/mentor-discovery.png)

### Learner mentorship requests

![NexMentra Connect learner dashboard requests](./docs/screenshots/learner-dashboard-requests.png)

### Mentor request review & acceptance

![NexMentra Connect mentor dashboard requests](./docs/screenshots/mentor-dashboard-requests.png)

### Session scheduling & notes

![NexMentra Connect session notes and linked goal progress](./docs/screenshots/session-notes.png)

### Goal tracking & progress updates

![NexMentra Connect learner goal tracking](./docs/screenshots/goal-tracking.png)

### Self-service profile editing

![NexMentra Connect mentor profile management](./docs/screenshots/profile-management.png)

The live hosted database was seeded by the API deployment after migrations. The seed is enabled only for the dedicated demo database and requires private demo passwords. Do not include account credentials or private data in screenshots.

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
```

Set `DEMO_SEED_ENABLED=true` and distinct `DEMO_LEARNER_PASSWORD` and `DEMO_MENTOR_PASSWORD` values (at least 16 characters each) in `apps/api/.env` before running the demo seed. Keep them private.

```bash
npm --prefix apps/api run prisma:seed
```

The seed is idempotent and only upserts records with fixed demo identifiers; it does not delete existing users or application data. The same seed runs at startup in the explicitly configured demo deployments after migrations. Do not enable it for an environment that should not contain demo accounts.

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
npm run test:e2e:db
npm run test:e2e:playwright
npm run test:e2e:cypress
npm run test:e2e:render
npm --prefix apps/api run lint
npm --prefix apps/web run lint
npm run build
```

Current checks: 15 API unit tests, 4 mocked HTTP end-to-end tests, 1 comprehensive PostgreSQL-backed API integration test (`test:e2e:db`, covering auth/RBAC, ownership checks, request transitions, goal-linked sessions, and admin suspension), 2 Playwright full-stack browser E2E tests, 2 Cypress full-stack browser E2E tests, API/web lint, and API/web production builds pass locally against PostgreSQL 16. `npm run test:e2e:render` also passed live Playwright and Cypress verification against `https://nexmentra-connect-web.onrender.com` and `https://nexmentra-connect-api.onrender.com` (health, seeded mentor discovery/filters, resources, and auth gating).

To also run the authenticated seeded learner-to-mentor workflow against the live Render deployment with your private demo passwords:

```bash
DEMO_LEARNER_PASSWORD="<learner-pass>" DEMO_MENTOR_PASSWORD="<mentor-pass>" npm run test:e2e:render
```

## Deployment

The Render Blueprint is in [`render.yaml`](./render.yaml), and deployment verification steps are in [`DEPLOYMENT.md`](./DEPLOYMENT.md). The API applies committed migrations and can run the idempotent demo seed at startup when demo seeding is explicitly enabled. Configure unique demo passwords as platform secrets; never put the values in source control. Use a dedicated demo database, not a database containing real users or sensitive data. The Render API uses PostgreSQL through a private `DATABASE_URL`; `WEB_ORIGIN` is restricted to the deployed frontend.

Render's free web service can sleep after inactivity and take about a minute to wake. Neon Free compute scales to zero and has usage limits. This is a capstone demo, not a production service for real or sensitive user data.

## Capstone documents

- [System design](./docs/SYSTEM_DESIGN.md)
- [Presentation and demo guide](./docs/PRESENTATION_AND_DEMO.md)
- [Capstone submission](./docs/CAPSTONE_SUBMISSION.md)
- [Deployment record](./DEPLOYMENT.md)
- [Individual contribution log](./CONTRIBUTIONS.md)
- [Engineering playbook](./docs/ENGINEERING_PLAYBOOK.md)
