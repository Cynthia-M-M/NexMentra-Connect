# NexMentra Connect — System Design

| | |
|---|---|
| Document status | Prototype design, aligned to the current source tree |
| Product status | Mentorship/admin workflow release deployed on Render from `1b61e17`; current source adds self-service profile/skill editing, pending a new deployment; automated browser and accessibility testing remain pending |
| Author, product owner, and engineer | Cynthia M. M. |
| Name status | “NexMentra Technologies” and “NexMentra Connect” are proposed names pending official clearance. No registration or trademark is claimed. |

## 1. Product problem and intent

Career growth often involves several disconnected activities: finding a suitable mentor, agreeing on a next step, keeping a session, and following through on a goal. NexMentra Connect explores a focused workflow for bringing those activities together for learners and mentors.

The MVP is intentionally narrow. It connects a learner to a mentor, records mentorship requests and sessions, and gives the learner a place to record goals and progress. Resources and opportunities provide supporting catalogue views. It is a prototype for evaluating this workflow, not a production-ready mentoring marketplace.

### Users

- **Learner:** discovers mentors, sends a request, tracks sessions, and records goals and progress.
- **Mentor:** reviews and accepts or declines requests in a role-specific dashboard, and views sessions, notes, and progress for goals linked to those sessions.
- **Administrator:** reviews account and mentorship-request summaries, lists accounts, and activates or suspends non-administrator accounts.

### Core success path

1. A learner registers or signs in.
2. They discover active mentors and send a request.
3. The mentor accepts or declines it.
4. The learner schedules a session against an accepted request and may link one of their goals.
5. Learner and mentor view session details, record notes/takeaways, and mark the session complete.
6. The learner records goal progress; the latest progress is visible to both participants on its linked session.

The resources and opportunities catalogues are supporting discovery experiences; their seeded links are examples and must be verified before use.

## 2. Scope and requirements

### In scope

- Responsive browser UI for landing, authentication, mentor discovery, learner dashboard, goals, sessions, resources, and opportunities.
- Self-service profile editing for display name, biography, location, skills, and availability; mentor skills feed discovery filters.
- Role-specific mentor request review and session views; learner session scheduling and goal tracking.
- Search and category filters for catalogue entries, plus expertise and location filters for mentor discovery.
- REST API with validation, JSON responses, and Swagger documentation.
- PostgreSQL persistence through Prisma for users, profiles, skills, requests, sessions, goals, progress, resources, and opportunities.
- Password hashing and bearer-token authentication for protected API routes.
- Role checks and ownership checks on selected operations.
- Local development using PostgreSQL 16 through Docker Compose.

### Not implemented or not production-ready

- Password-recovery email, email verification, MFA, and self-service account lifecycle workflows.
- Token revocation/refresh, server-side logout, and secure cookie/BFF authentication.
- Administrative CRUD for resource/opportunity catalogue entries or changes to administrator accounts.
- Resource/opportunity management endpoints; the current API exposes read-only catalogue routes.
- Video calls, notifications, payments, or file storage.
- Verified third-party catalogue content, production operational monitoring, or a privacy/retention policy.

## 3. Architecture

```text
┌─────────────────────────────────────┐
│ Browser                             │
│ React 19 + TypeScript + Fluent UI   │
│ Vite SPA, React Router              │
└──────────────────┬──────────────────┘
                   │ HTTPS in production; JSON + Bearer JWT
                   ▼
┌─────────────────────────────────────┐
│ NestJS 11 REST API                  │
│ DTO validation · Auth/role guards   │
│ Swagger at /docs · health at /health│
└──────────────────┬──────────────────┘
                   │ Prisma 6
                   ▼
┌─────────────────────────────────────┐
│ PostgreSQL                          │
│ Local Docker Compose; Neon for demo │
└─────────────────────────────────────┘
```

The web client and API are separate applications in one project. The browser calls the API through a small shared fetch helper, which sets JSON headers, attaches the stored access token, and surfaces API errors. The API owns validation, authentication, authorization, business rules, and persistence; it does not trust UI-only role checks.

### Technology choices

| Technology | Why it fits this MVP | Trade-off / follow-up |
|---|---|---|
| React 19 + TypeScript | Component-based UI and type checking across client code. | Keep API response types explicit and avoid duplicating contracts as the app grows. |
| Vite 8 | Fast local feedback and a static production build. | The API remains a separate deployable service. |
| Fluent UI v9 | Consistent accessible UI primitives and styling for a product-oriented interface. | Validate keyboard, contrast, and responsive behavior in real browser tests. |
| React Router 7 | Client-side navigation between product flows. | Route gating is convenience only; API authorization remains authoritative. |
| NestJS 11 | Modular, typed REST API with guards, DTO validation, and Swagger integration. | A structured framework adds setup overhead relative to a tiny single-purpose API. |
| Prisma 6 + PostgreSQL | Relational entities and constraints suit user-owned requests, sessions, and goals; Prisma makes persistence explicit. | Requires migrations and a running database; production backup and migration policy are not yet established. |
| JWT + bcryptjs | Simple stateless bearer authentication for a local MVP; passwords are hashed rather than stored directly. | `localStorage` access-token storage and lack of revocation are demo-level choices, not a production security design. |
| Vitest + Supertest | Fast API unit and HTTP-level tests using the project's existing TypeScript setup. | Current test setup uses mocked dependencies; it does not prove a live PostgreSQL integration. |

This stack favors a clear end-to-end learning path—from typed UI to validated HTTP boundary to relational persistence—without introducing cloud services before the core workflow is verified.

## 4. Data model

- **User** has a unique email, password hash, role, account status, and optional profile.
- **Profile** belongs one-to-one to a user and contains display name, biography, location, interests, and availability. **Skill** records are related to a profile.
- **MentorshipRequest** joins a learner and mentor with a request message, response message, status, timestamps, and indexes for each participant/status.
- **Session** joins a learner and mentor, optionally references an accepted request and a learner-owned goal, and records schedule, duration, status, and notes/takeaways.
- **Goal** belongs to a learner and can contain multiple **ProgressUpdate** records.
- **Resource** and **Opportunity** hold catalogue entries and may reference their creator.

The schema uses enums for roles, account status, request status, session status, and goal status. The API should continue to enforce participant ownership in addition to relying on database relations.

## 5. API and authentication

The current controller exposes:

| Area | Routes / behavior |
|---|---|
| Health | `GET /health` |
| Authentication | `POST /auth/register`, `POST /auth/login`; recovery returns an explicit not-configured response |
| Profiles | `GET /users/me`, `PATCH /profiles/me` (profile fields and mentor skills) |
| Mentors | `GET /mentors`, `GET /mentors/:id` |
| Requests | `GET /mentorship-requests`, `POST /mentorship-requests`, `PATCH /mentorship-requests/:id/status` |
| Sessions | `GET /sessions`, `POST /sessions`, `PATCH /sessions/:id` (notes), `PATCH /sessions/:id/status` |
| Goals | `GET /goals`, `POST /goals`, `PATCH /goals/:id`, `POST /goals/:id/progress` |
| Catalogues | `GET /resources`, `GET /opportunities` |
| Administration | `GET /admin/summary`, `GET /admin/users`, `PATCH /admin/users/:id/status` (administrator role required); lists mentorship requests through `GET /mentorship-requests` |
| API reference | Swagger UI at `/docs` |

Registration disallows self-registering as an administrator. Login checks account status and compares a bcryptjs password hash. Protected routes verify the bearer JWT, then reload the account's role and status from PostgreSQL. Role guards and service-level participant/ownership checks restrict selected operations. Administrative account controls can activate or suspend learner/mentor accounts, but cannot modify administrator accounts or assign new administrator roles. Global DTO validation rejects unknown fields.

### Typical request flow

```text
Browser ── register/login ──> API ── bcrypt + Prisma ──> PostgreSQL
Browser <── access token + user ── API
Browser ── Bearer token + request ──> JWT guard ── account status/role lookup
                                      └── controller validation and service authorization
                                           └── Prisma query/update ──> PostgreSQL
```

## 6. Security and privacy

The prototype has useful foundations—password hashing, environment-configured JWT secret, request validation, account-status checks, role guards, and ownership checks—but it is not ready for public users.

Before accepting real or sensitive user data:

1. Replace local credentials; store secrets in a managed secret store, never in the repository.
2. Use HTTPS and a narrowly configured production CORS origin.
3. Reassess browser token storage; prefer a secure HttpOnly cookie/BFF design or document and mitigate the chosen token lifecycle.
4. Add rate limiting, abuse controls, refresh/revocation strategy, email verification, and tested account recovery.
5. Review authorization and privacy behavior for every route; add automated cross-user/role tests.
6. Define consent, data retention/deletion, logging redaction, backups, incident response, and operational monitoring.
7. Verify catalogue links/content and use non-sensitive demo data.

The local `.env.example` and Compose credentials are for development only. Do not copy them into a public deployment.

## 7. Quality and verification plan

The repository includes API unit and HTTP-level test commands and a combined production build. Tests that mock Prisma/JWT are useful for deterministic route behavior, but they are not database integration tests.

| Check | Current evidence |
|---|---|
| Web production build and lint | Passed locally for the current source. Manual two-role browser walkthrough passed locally; automated browser acceptance and accessibility testing remain pending. |
| API dependency install/build | Dependencies installed; Prisma Client generated; NestJS production build passed. |
| API unit/e2e tests | Passed: 14 service/unit tests and 3 HTTP-level tests. Service tests cover mentor request ownership, learner goal ownership, future session scheduling, session access, notes, completion, and administrator account safeguards; HTTP tests use mocked Prisma/JWT dependencies. |
| Prisma generation/schema/migrations | Client generation and schema validation passed; the session-goal migration was applied to local PostgreSQL. |
| Database-backed feature workflow | Passed locally: registration, mentor acceptance, learner goal/progress, goal-linked session, mentor-visible progress, notes, and completion. |
| Browser end-to-end and accessibility | Manual local browser workflow passed for learner/mentor features, admin account suspension/reactivation, mentor/catalogue filters, goals, sessions, notes, and completion. No automated browser suite or full accessibility audit exists yet. |
| Public deployment / live demo | The existing deployment is live: [frontend](https://nexmentra-connect-web.onrender.com) and [API health](https://nexmentra-connect-api.onrender.com/health). After `22eedab` was pushed, health still returned HTTP 200 but the served frontend bundle and API Swagger document did not contain the new features. The latest source and migration are pushed but not deployed; follow [DEPLOYMENT.md](../DEPLOYMENT.md) before demonstrating them live. |

Suggested release gate: clean dependency install → Prisma generation and schema validation → API unit/e2e tests → web lint/build → database-backed smoke test → browser workflow test → secrets/deployment review. Record command output and environment in the final submission rather than claiming checks that have not run.

## 8. Deployment and growth path

The existing demo runs on a Render free static frontend and Node web service, with Neon Free PostgreSQL. [The Render Blueprint](../render.yaml) describes both app services; the Neon database is provisioned separately. Its direct connection string is stored as the API's `DATABASE_URL` secret, the API starts with `prisma migrate deploy`, and the Blueprint sets `WEB_ORIGIN` to the frontend origin. HTTP checks passed for `/health`, the frontend root and `/login`, and CORS preflight. Live API registration, login, and authenticated profile lookup passed with a learner smoke-test account. The hosted database was not seeded. Commit `22eedab` is pushed to `main`, but Render still serves the earlier app; local manual browser checks passed, while hosted behavior for new features is not yet verified.

This hosting shape is for a capstone demo only. Render Free web services sleep after 15 minutes of inactivity and can take about a minute to resume; Neon Free compute scales to zero after inactivity and has usage limits. Render Free PostgreSQL is not used because those databases expire after 30 days. Do not store real user or sensitive data on this prototype.

If usage grows, consider pagination and query/index review, connection pooling, structured logs and metrics, backup/restore drills, rate limits, email/notification providers, and a background queue for asynchronous work. These are future design options—not current features.

## 9. Project ownership and references

- **Project author / owner / engineer:** Cynthia M. M.
- **Product:** NexMentra Connect, proposed name pending official clearance.
- **Version:** MVP prototype.
- **GitHub repository:** [NexMentra Connect](https://github.com/Cynthia-M-M/NexMentra-Connect), public; the `main` branch is pushed.
- **Live frontend:** [nexmentra-connect-web.onrender.com](https://nexmentra-connect-web.onrender.com).
- **Live API health:** [nexmentra-connect-api.onrender.com/health](https://nexmentra-connect-api.onrender.com/health).

The free-tier deployment is suitable for the capstone demo only; do not use it for real or sensitive user data.
