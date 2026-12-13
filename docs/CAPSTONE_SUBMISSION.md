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
| Submission date | 12 December 2026 |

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

The seed-enabled API release was deployed from commit `3ec32a6`. Render logs confirm that migrations completed, the seed command reported success, and the NestJS application started. The live API health endpoint returned HTTP 200, and `GET /mentors` returned two seeded mentor profiles. The static frontend remains live from commit `4784954`; it was not rebuilt for this API-only release because frontend source did not change.

The frontend root and profile route and the profile JavaScript bundle were previously verified as available. These production checks verify service availability and seeded public mentor discovery, not the authenticated request-and-scheduling workflow. That workflow is covered by local HTTP end-to-end tests, but has not been independently executed against the live database.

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
| Testing | Vitest and Supertest | API service and HTTP-level tests |
| Hosting | Render and Neon | Frontend/API deployment and hosted PostgreSQL |

## 7. Testing and Production Verification

| Check | Result |
|---|---|
| API service/controller tests | 15 passed |
| HTTP end-to-end journey tests | 4 passed |
| API lint and build | Passed |
| Web lint and build | Passed |
| Live API health endpoint | HTTP 200 |
| Live mentor discovery | `GET /mentors` returned two seeded profiles |
| Production seed | Render logs confirm successful execution after migrations |
| Live API documentation | Includes profile, admin-user, and session-update routes |
| Live frontend profile route | HTTP 200 |
| Deployed profile JavaScript bundle | HTTP 200 |

The HTTP end-to-end journey tests use mocked Prisma and JWT dependencies; they are not database-backed tests. The seed was also run twice against a disposable PostgreSQL database locally, with stable counts on reruns. Authenticated production request/session verification, automated browser acceptance tests, and a full accessibility review remain future work.

## 8. Application Screenshots

### Registration

![NexMentra Connect registration page](https://raw.githubusercontent.com/Cynthia-M-M/NexMentra-Connect/main/docs/screenshots/registration.png)

### Sign in

![NexMentra Connect sign-in page](https://raw.githubusercontent.com/Cynthia-M-M/NexMentra-Connect/main/docs/screenshots/sign-in.png)

## 9. Individual Contribution and Reflection

As the sole student contributor, I designed and implemented NexMentra Connect across the frontend, backend, and database layers.

- **System and data modeling:** Designed the application workflows and relational data model.
- **Backend engineering:** Implemented NestJS API routes, validation DTOs, authentication, and authorization rules.
- **Frontend engineering:** Built React and TypeScript interfaces for learners, mentors, administrators, and profile editing.
- **Core feature delivery:** Implemented mentor discovery, mentorship requests, sessions, goal tracking, and progress workflows.
- **Quality and deployment:** Added API tests, verified frontend and API builds, configured Render and Neon deployment, and authored project documentation.

Developing NexMentra Connect strengthened my understanding of how frontend workflows, API boundaries, authorization rules, and relational data design fit together. Deployment work also provided practical experience configuring services, validating API health, and verifying a production frontend against its backend.

## 10. Repository Documentation

- [README](../README.md) — Features, technology stack, setup instructions, and project links.
- [Deployment record](../DEPLOYMENT.md) — Deployment process and verification record.
- [Individual contribution log](../CONTRIBUTIONS.md) — Solo contribution record.
- [System design](./SYSTEM_DESIGN.md) — Application architecture and design trade-offs.
- [Presentation and demo guide](./PRESENTATION_AND_DEMO.md) — Demo flow and presentation resources.
