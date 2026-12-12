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
| GitHub repository | [Cynthia-M-M/NexMentra-Connect](https://github.com/Cynthia-M-M/NexMentra-Connect) |

The API health endpoint returns HTTP 200; the frontend root and `/login` return HTTP 200; a preflight from the deployed frontend origin returns HTTP 204. Live API registration, login, and authenticated profile lookup were also smoke-tested.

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

Hosted accounts are created through registration; the hosted database was not seeded. Password recovery email is not configured; the recovery page clearly says no email is sent.

## Course capstone alignment

NexMentra Connect is a solo, SDG 4-aligned mentorship and career-growth project. The later Week 6 capstone brief allows individual projects and assesses each application's own core workflows; it is not limited to an LMS. This project demonstrates React/TypeScript, a NestJS REST API, authentication and authorization, Prisma/PostgreSQL, tests, and deployment.

| Rubric area | Project evidence |
|---|---|
| Core functionality | Filterable mentor discovery, mentor-reviewed requests, goal-linked sessions, progress tracking, searchable catalogues, and an administrator account/request dashboard. |
| Code quality & Git | TypeScript codebase and truthful solo contribution log. Do not claim multi-contributor history or peer review. |
| Testing & deployment | Unit/HTTP-level tests, public frontend and API, and deployment checks documented below and in [DEPLOYMENT.md](./DEPLOYMENT.md). Full browser acceptance and accessibility testing remain outstanding. |
| UI/UX | Responsive React interface; mobile navigation has been verified at narrow viewport sizes. Full accessibility review remains outstanding. |
| Advanced feature | Integrated mentorship journey linking requests and mentor responses to goal-linked sessions and learner progress. Manual local two-role browser walkthrough passed; automated browser tests remain outstanding. |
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
| Tests | Vitest 4.1.12 and Supertest 7.3.2 | Focused service and HTTP-level tests for risky API behavior |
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

These captures are from the deployed app:

### Registration

![NexMentra Connect registration page](./docs/screenshots/registration.png)

### Sign in

![NexMentra Connect sign-in page](./docs/screenshots/sign-in.png)

The hosted database is not seeded with sample mentor or learner records. Do not include account credentials or private data in screenshots.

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

The current local checks passed: 15 API service/controller tests, 3 HTTP-level tests, API lint/build, and web lint/build. Service tests cover request ownership, goal ownership, future session scheduling, session notes, completion, participant access, admin account safeguards, and profile skill persistence. HTTP-level tests use mocked Prisma/JWT dependencies; they are not database-backed end-to-end tests. Manual local browser testing verified learner/mentor workflows and admin account suspension/reactivation; mentor filters, catalogue filters, goal-linked sessions, notes/completion, and mentor visibility of linked progress were also checked. Automated browser tests and a full accessibility review remain outstanding.

The API and frontend were manually deployed to Render from commit `4784954`. API health returned HTTP 200, Swagger includes the profile update route, and the deployed frontend bundle includes the profile editor. The hosted database is not seeded; create demo accounts through registration and update a mentor profile before demonstrating discovery. Production profile saving with a newly registered account has not been separately exercised.

## Deployment

The Render Blueprint is in [`render.yaml`](./render.yaml); deployment history and verification steps are in [`DEPLOYMENT.md`](./DEPLOYMENT.md). The API uses Neon PostgreSQL through a private Render `DATABASE_URL`; `WEB_ORIGIN` is configured for the deployed frontend. Production startup applies committed migrations with `prisma migrate deploy`.

Render's free web service can sleep after inactivity and take about a minute to wake. Neon Free compute scales to zero and has usage limits. This is a capstone demo, not a production service for real or sensitive user data.

## Capstone documents

- [System design](./docs/SYSTEM_DESIGN.md)
- [Presentation and demo guide](./docs/PRESENTATION_AND_DEMO.md)
- [Capstone submission](./docs/CAPSTONE_SUBMISSION.md)
- [Deployment record](./DEPLOYMENT.md)
- [Individual contribution log](./CONTRIBUTIONS.md)
- [Engineering playbook](./docs/ENGINEERING_PLAYBOOK.md)
