# PLP Software Engineering Capstone Project Submission

## NexMentra Connect — Connect. Learn. Advance.

| Submission attribute | Details |
|---|---|
| Learner name | Cynthia Moraa Mogaka |
| Learner ID | PLP-AIS-2602-3604 |
| Email | cynthiamogaka49@gmail.com |
| Programme | Power Learn Project (PLP) – Software Engineering (Full-Stack Track) |
| Project name | NexMentra Connect |
| Submission type | Individual / Solo Project |
| Submission date | 13 December 2026 |

## 1. Project Overview

NexMentra Connect is a full-stack mentorship and career-growth MVP that brings mentor discovery, mentorship requests, session scheduling, and learner goal tracking into one application.

The frontend is built with React and TypeScript. It communicates with a NestJS REST API, which uses Prisma ORM to interact with a PostgreSQL database. The application includes learner, mentor, and administrator workflows, with authentication and role and ownership checks on protected API operations.

The frontend and API are deployed on Render, with PostgreSQL hosted on Neon. The dedicated capstone demo database has been seeded during deployment with a learner, two mentor profiles, and representative request, session, goal/progress, and resource records. The seed is idempotent and uses deployment-configured passwords; no credentials are included in this repository or submission.

## 2. UN Sustainable Development Goal Alignment

**SDG 4 — Quality Education:** The project explores ways to support structured career guidance, mentorship, and goal-oriented learning.

**SDG 8 — Decent Work and Economic Growth:** The project explores connections between learners, industry mentors, and career-development opportunities.

These goals describe the project’s intended focus. The MVP does not claim proven or measured social impact.

## 3. Individual Project Information

This project was completed as an individual submission. Cynthia Moraa Mogaka was the sole student contributor and completed the product design, implementation, testing, deployment configuration, and documentation.

AI tools assisted with coding, debugging, and documentation. AI-generated suggestions were reviewed and adapted during development. No additional human contributors or peer reviewers are claimed.

## 4. Project Links and Deliverables

| Resource | Link |
|---|---|
| GitHub repository | [Cynthia-M-M/NexMentra-Connect](https://github.com/Cynthia-M-M/NexMentra-Connect) |
| Live frontend | [nexmentra-connect-web.onrender.com](https://nexmentra-connect-web.onrender.com) |
| API health endpoint | [nexmentra-connect-api.onrender.com/health](https://nexmentra-connect-api.onrender.com/health) |
| Live mentor directory API | [nexmentra-connect-api.onrender.com/mentors](https://nexmentra-connect-api.onrender.com/mentors) |
| Pitch deck | [Open the Canva presentation](https://canva.link/6wuk5a3wbknbts4) |
| Video walkthrough | [Watch the NexMentra Connect video](https://app.heygen.com/videos/nexmentra-connect-founder-product-walkthrough-066736fba1ac0a63c3fd094d120db6e4) |

The seed-enabled API release was deployed from commit `3ec32a6`. Render logs confirm that migrations completed, the seed command reported success, and the NestJS application started. Live `GET /health` returns HTTP 200, live `GET /mentors` returns two seeded mentor profiles (`David Kimani` and `Zuri Okafor`), and the live frontend at [nexmentra-connect-web.onrender.com](https://nexmentra-connect-web.onrender.com) returns HTTP 200. The static frontend remains live from commit `4784954`.

End-to-end database-backed API integration tests (`test:e2e:db`), Playwright browser tests, and Cypress browser tests verify the complete authenticated mentorship workflow against a live PostgreSQL 16 database locally. Live browser smoke checks in both Playwright and Cypress verify the deployed Render frontend and public Neon-backed mentor and resource endpoints; running the authenticated seeded learner-to-mentor test directly against Render is supported via `npm run test:e2e:render` when supplied with the private `DEMO_LEARNER_PASSWORD` and `DEMO_MENTOR_PASSWORD` environment variables.

## 5. Core Features

- **Authentication and access:** Learner and mentor account registration and sign-in.
- **Mentor discovery:** Search by name or skill and filter by expertise and country.
- **Profile management:** Edit display name, biography, location, skills, and availability.
- **Mentorship requests:** Learners submit requests; mentors can accept or decline them.
- **Session management:** Schedule sessions for accepted requests, add notes, and track completion.
- **Goal tracking:** Learners create goals and record progress updates. Sessions can optionally link to a learner goal.
- **Resource and opportunity catalogues:** Searchable, category-filtered catalogue views.
- **Administration:** Review accounts and mentorship requests; activate or suspend non-administrator accounts.
- **API security:** Protected routes enforce authentication, role checks, and ownership checks.

The deployed demo database contains two discoverable mentor profiles without requiring a reviewer to create accounts. It also contains a demo learner and a representative accepted mentorship request, scheduled session, goal/progress update, and resources. Demo account passwords are configured privately in Render and are not published in this document.

## 6. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React, TypeScript, Vite, Fluent UI | Responsive, component-based web interface |
| Routing | React Router | Client-side navigation and protected views |
| Backend | NestJS, TypeScript, REST API | Validated API routes and application workflows |
| Data access | Prisma ORM | Type-safe database access and migrations |
| Database | PostgreSQL on Neon | Relational storage for users, profiles, requests, sessions, goals, and progress |
| Authentication | JWT and bcryptjs | Bearer-token authentication and hashed passwords |
| Testing | Vitest, Supertest, Playwright, Cypress | API unit/integration tests and full-stack browser E2E suites |
| Hosting | Render and Neon | Frontend/API deployment and hosted PostgreSQL |

## 7. Testing and Production Verification

| Check | Result |
|---|---|
| API service/controller unit tests | 15 passed |
| HTTP end-to-end tests (mocked Prisma) | 4 passed |
| Real PostgreSQL API e2e integration test (`test:e2e:db`) | 1 passed (auth/RBAC, ownership checks, goal-linked sessions, admin suspension) |
| Playwright full-stack browser E2E (`test:e2e:playwright`) | 2 passed against real PostgreSQL + built API/web |
| Cypress full-stack browser E2E (`test:e2e:cypress`) | 2 passed against real PostgreSQL + built API/web |
| API lint and build | Passed |
| Web lint and build | Passed |
| Playwright live Render verification (`test:e2e:render`) | 1 passed (live health, seeded mentors, filters, resources, auth gating); seeded login spec ready with live credentials |
| Cypress live Render verification (`test:e2e:render`) | 1 passed (live health, seeded mentors, filters, resources, auth gating); seeded login spec ready with live credentials |
| Live API health endpoint | HTTP 200 |
| Live mentor discovery | `GET /mentors` returned two seeded profiles |
| Production seed | Render logs confirm successful execution after migrations |
| Live API documentation | Includes profile, admin-user, and session-update routes |
| Live frontend profile route | HTTP 200 |
| Deployed profile JavaScript bundle | HTTP 200 |

All database-backed API integration tests and Playwright/Cypress browser E2E tests run locally against a live PostgreSQL 16 instance, compiled NestJS API, and built Vite frontend. Both Playwright and Cypress suites also support targeting the live Render deployment via `E2E_BASE_URL` / `CYPRESS_BASE_URL` and private `DEMO_LEARNER_PASSWORD` / `DEMO_MENTOR_PASSWORD` environment variables. A full WCAG accessibility audit remains future work.

## 8. Application Screenshots

Registration and sign-in screenshots were captured from the live deployed application; mentor discovery, request review, session notes, goal tracking, and profile management screenshots were captured from the built application against the NestJS API and seeded PostgreSQL 16 database during Playwright E2E verification. All captures are stored under `docs/screenshots/`:

### Registration

![NexMentra Connect registration page](./screenshots/registration.png)

### Sign in

![NexMentra Connect sign-in page](./screenshots/sign-in.png)

### Mentor discovery and search

![NexMentra Connect mentor discovery page](./screenshots/mentor-discovery.png)

### Learner mentorship requests

![NexMentra Connect learner dashboard requests](./screenshots/learner-dashboard-requests.png)

### Mentor request review and acceptance

![NexMentra Connect mentor dashboard requests](./screenshots/mentor-dashboard-requests.png)

### Session scheduling and notes

![NexMentra Connect session notes and linked goal progress](./screenshots/session-notes.png)

### Goal tracking and progress updates

![NexMentra Connect learner goal tracking](./screenshots/goal-tracking.png)

### Self-service profile editing

![NexMentra Connect mentor profile management](./screenshots/profile-management.png)

## 9. Individual Contribution and Reflection

As the sole student contributor, I designed and implemented NexMentra Connect across the frontend, backend, and database layers.

- **System and data modeling:** Designed the application workflows and relational data model.
- **Backend engineering:** Implemented NestJS API routes, validation DTOs, authentication, and authorization rules.
- **Frontend engineering:** Built React and TypeScript interfaces for learners, mentors, administrators, and profile editing.
- **Core feature delivery:** Implemented mentor discovery, mentorship requests, sessions, goal tracking, and progress workflows.
- **Quality and deployment:** Added API unit tests, real PostgreSQL API integration tests (`test:e2e:db`), Playwright and Cypress full-stack browser E2E suites, verified frontend and API builds, captured workflow screenshots, configured Render and Neon deployment, and authored project documentation.

Developing NexMentra Connect strengthened my understanding of how frontend workflows, API boundaries, authorization rules, and relational data design fit together. Deployment work also provided practical experience configuring services, validating API health, and verifying a production frontend against its backend.

## 10. Repository Documentation

- [README](../README.md) — Features, technology stack, setup instructions, and project links.
- [Deployment record](../DEPLOYMENT.md) — Deployment process and verification record.
- [Individual contribution log](../CONTRIBUTIONS.md) — Solo contribution record.
- [System design](./SYSTEM_DESIGN.md) — Application architecture and design trade-offs.
- [Presentation and demo guide](./PRESENTATION_AND_DEMO.md) — Demo flow and presentation resources.
