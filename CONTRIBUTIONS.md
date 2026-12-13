# Individual Contribution Log

## Cynthia M. M. — solo project owner

This is an individual submission. Cynthia Moraa Mogaka was the sole student contributor; there are no additional team-member or peer-review claims. Copilot assistance was used for implementation, debugging, verification, deployment configuration, and documentation, with suggestions reviewed and adapted.

- **Product and architecture:** Defined the mentorship and career-growth MVP scope, selected the application architecture and technology stack, and designed the relational data model.
- **Backend:** Built NestJS REST API workflows, request validation, JWT authentication, role and ownership checks, and Prisma/PostgreSQL persistence.
- **Frontend:** Built React and TypeScript interfaces for learner, mentor, and administrator workflows, including mentor discovery, profile editing, requests, sessions, goals, and progress.
- **Testing and quality:** Added and ran 15 API unit tests, 4 mocked HTTP e2e tests, 1 PostgreSQL-backed API e2e integration test, 2 Playwright full-stack browser E2E tests, and 2 Cypress full-stack browser E2E tests; captured UI screenshots of all core workflows; ran API/web lint and build checks and verified the demo seed against PostgreSQL 16.
- **Deployment:** Deployed the seed-enabled API release to Render with the demo passwords supplied as private environment variables. Render logs confirm successful migration, seed execution, and API startup; live health and mentor discovery checks passed. No production credentials are stored in the repository.
- **Documentation:** Authored the project README, deployment record, system design, presentation guide, and capstone submission.

## Evidence

- Repository: <https://github.com/Cynthia-M-M/NexMentra-Connect>
- Live frontend: <https://nexmentra-connect-web.onrender.com>
- Live API health: <https://nexmentra-connect-api.onrender.com/health>
