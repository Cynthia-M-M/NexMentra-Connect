# NexMentra Connect — Engineering Playbook

- **Owner / engineer:** Cynthia M. M.
- **Purpose:** Turn the local MVP into a verifiable capstone submission without inventing commits, test results, repository links, or deployment evidence.

## 1. Recommended next steps

1. **Source control:** this workspace has a local Git repository linked to the confirmed public GitHub repository; the `main` branch is pushed.
2. **Create evidence-bearing commits:** the baseline, route-splitting change, and capstone documentation are kept as separate, reviewable commits. Do not backdate or fabricate a history.
3. **Verify the API:** locally completed—dependencies installed, Prisma Client generated, schema validated, build and tests passed, migrations applied, and a seeded database-backed smoke test passed. Repeat in CI or on a clean environment before submission.
4. **Verify the UI:** lint/build and browser smoke checks passed for landing, mentor discovery, login/dashboard, resources, and opportunities. Still walk through the complete learner workflow and error states in a repeatable browser test, and complete accessibility checks.
5. **Production hardening:** review authentication/token storage, authorization tests, secrets, CORS, rate limiting, account recovery, privacy, and catalogue data before accepting real users.
6. **Deployment:** the seed-enabled API release is live on Render, migrations and demo seeding were confirmed in logs, and live health/mentor-discovery checks passed. Keep production claims limited to those verified checks.
7. **Prepare the presentation:** use the demo runbook, rehearse with the seeded demo records, record a labeled backup, and show only captured evidence.

## 2. Useful tools

| Need | Tool | Use |
|---|---|---|
| Tasks, acceptance criteria, demo risks | GitHub Projects or Trello | Track a small Week 6 board: Backlog → In progress → Verification → Done. Attach evidence to each card. |
| API inspection | Swagger UI (`/docs`) or Postman | Exercise routes with test accounts; never store real credentials in a shared collection. |
| Automated checks | npm scripts, Vitest, Supertest | Repeatable builds and API tests; add explicit database integration checks separately. |
| Browser workflows | Playwright (if added/available) | Validate learner flows, errors, keyboard interaction, and responsive behavior. |
| Source control / review | GitHub and pull requests | Review focused changes and preserve traceable, honest history. Do not publish without approval. |
| Demo capture | Tella or Loom | Record a short fallback walkthrough; inspect the recording for secrets and private information. |
| Deployment evidence | GitHub Actions and the chosen host's logs/health checks | Automate checks and retain a reproducible deployment record; do not treat a green build as a live-service test. |

Do not install extra tooling until the repository needs it. Prefer the existing npm scripts and tooling first.

## 3. Commit history and next steps

The history records the application baseline, route-level lazy-loading optimization, capstone documentation, and the seed/journey-test release (`3ec32a6`). The seed-enabled API is deployed; the static frontend remains on its previous live deployment because no frontend source changed. Keep future commits focused and use a pull request if the confirmed GitHub workflow supports it.

## 4. Agent prompts

Give agents bounded, non-overlapping tasks. Share the project files they need, not `.env` files, secrets, personal data, or private credentials. Ask them to report findings and proposed changes; do not authorize a push or cloud provisioning by default.

### A. API test engineer

> Work only in `apps/api` on tests for NexMentra Connect. Inspect the current controller, service, guards, schema, and test setup before changing anything. Add focused tests for authorization boundaries (a learner cannot read or change another learner's goal/request/session; a mentor can only respond to their own request; invalid status transitions are rejected) and report whether coverage is mocked or database-backed. Run the smallest relevant test command and the API build. Do not change production behavior unless a test exposes a specific bug; explain that bug and make the smallest fix. Do not alter secrets, install unrequested services, commit, push, or claim a database test passed without a live database.

### B. Frontend accessibility and UX reviewer

> Review the NexMentra Connect web app for keyboard access, semantic labels, focus behavior, loading/error/empty states, responsive layout, and clarity of the learner workflow. First inspect existing components and styles. Make only directly relevant fixes, add a focused test if the project already has a suitable browser-test setup, then run web lint and build. Return a concise list of changed files, checks run, remaining issues, and a short demo note. Do not redesign unrelated screens, add mock success states, commit, or push.

### C. Security reviewer

> Perform a read-only security review of NexMentra Connect's authentication, token handling, DTO validation, role/ownership authorization, CORS/configuration, seed data, and deployment assumptions. Trace each finding to the exact file and line, prioritize by impact and exploitability, and distinguish confirmed issues from hardening recommendations. Do not attempt exploitation, access external systems, modify files, inspect or disclose secret values, or treat route hiding as authorization. Return only evidence-based findings and practical remediation guidance.

### D. Deployment/CI planner

> Inspect NexMentra Connect's manifests, build/test scripts, Docker Compose, environment examples, and deployment status. Propose a minimal CI workflow and one deployment option for the static web app, NestJS API, and PostgreSQL, including required secrets, migration order, health checks, rollback considerations, and cost/security risks. Do not create cloud resources, alter subscriptions, write credentials, deploy, or publish a repository. Clearly label unverified assumptions and include commands/checks the owner must run before approval.

## 5. Completion checklist

- [x] Correct project folder is a local Git repository; `.env`, credentials, generated files, and database volumes are excluded.
- [ ] Every commit represents work actually performed and can be explained.
- [x] API install, Prisma generation/schema validation, build, and unit/e2e tests pass locally.
- [x] Database-backed migration and core API smoke test pass in the local environment.
- [x] Idempotent demo seed runs on API deployment; live seed completion and public mentor discovery verified.
- [x] Web lint/build pass; largest emitted JavaScript chunk is 302.90 kB after route-level lazy loading.
- [x] Full-stack Playwright and Cypress browser E2E suites pass against real PostgreSQL 16; WCAG accessibility audit remains optional future work.
- [x] Real PostgreSQL authorization tests (`test:e2e:db`) cover cross-user and cross-role access.
- [x] Known prototype limitations and security follow-ups are visible in docs.
- [ ] Demo is rehearsed and has a clearly labeled fallback.
- [x] Confirm the exact GitHub remote and push `main`; verify any deployment link before including it.
- [ ] No public push or cloud deployment occurs without the owner's approval.
