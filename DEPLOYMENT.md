# Deployment Record

## Live services

- **Frontend:** <https://nexmentra-connect-web.onrender.com>
- **API health:** <https://nexmentra-connect-api.onrender.com/health>
- **Source repository:** <https://github.com/Cynthia-M-M/NexMentra-Connect>

The app is hosted on Render Free; PostgreSQL is hosted separately on Neon Free. No production credentials are stored in this repository.

## Configuration and release flow

1. Connect the GitHub repository to Render using the [`render.yaml`](./render.yaml) Blueprint.
2. Provision the API web service and static frontend in the Blueprint. The frontend receives `VITE_API_URL` from the API service's external URL.
3. Create a Neon PostgreSQL database and set its direct connection URI as the API service's private `DATABASE_URL` environment variable. Do not copy the value into source control or chat.
4. The Blueprint generates `JWT_SECRET`, sets `JWT_EXPIRES_IN`, and configures `WEB_ORIGIN` to the deployed frontend origin.
5. To enable the demo seed, use a dedicated demo-only Neon database with no real-user or sensitive data. Set `DEMO_SEED_ENABLED=true` and distinct `DEMO_LEARNER_PASSWORD` and `DEMO_MENTOR_PASSWORD` values (at least 16 characters) as private environment variables. API startup applies migrations and runs the idempotent seed. This configuration has been applied to the capstone demo service.
6. Deploy both services and verify the checks below.

## Verification performed

- Render reports the API and static frontend as deployed.
- The seed-enabled API deployment log confirms migrations ran, `prisma:seed` completed successfully, and NestJS started.
- Live `GET /health` returned HTTP 200.
- Live `GET /mentors` returned two seeded mentor profiles.
- The frontend root and `/profile` route and its profile JavaScript bundle were previously verified as available; the static site remains live from its existing deployment.
- Local verification passed: 15 API unit tests, 4 mocked HTTP e2e tests, 1 real PostgreSQL-backed API e2e test (`npm run test:e2e:db`), 2 Playwright full-stack browser E2E tests (`npm run test:e2e:playwright`), 2 Cypress full-stack browser E2E tests (`npm run test:e2e:cypress`), API/web lint, and API/web production builds.
- The Playwright and Cypress suites also support targeting the live deployment (`E2E_BASE_URL` / `CYPRESS_BASE_URL`) when supplied with the private `DEMO_LEARNER_PASSWORD` and `DEMO_MENTOR_PASSWORD` environment variables.
- The seed was run twice against a disposable local PostgreSQL database; the representative record counts remained stable.

The public health and mentor-directory checks are read-only production smoke tests. Full-stack Playwright, Cypress, and PostgreSQL integration suites have been verified locally against PostgreSQL 16; running the authenticated seeded workflow directly against Render requires supplying the private Render demo account passwords at runtime. Full accessibility auditing remains future work.

## Latest confirmed production release

The Render API seed-enabled release is commit `3ec32a6` (`Add demo seed and mentorship journey coverage`). The static frontend remains on its existing deployment from commit `4784954` (`feat: add self-service mentor profiles`); no frontend source changed in the seed release.

- API `GET /health` returned HTTP 200.
- API `GET /mentors` returned two seeded mentor profiles.
- Render logs confirm the migration command, successful seed execution, and NestJS startup.
- The live Swagger document includes `PATCH /profiles/me`, `GET /admin/users`, and `PATCH /sessions/{id}`.
- The production frontend and its profile route/bundle were previously verified as available.

The database is configured as a demo-only environment. The seed upserts fixed synthetic identities and sample workflow records; it does not delete unrelated records. Do not enable this seed against a database containing real users or sensitive data. Production verification has not included signing into the demo accounts or mutating request/session records.

No schema migration is required for the profile change.

## Issues resolved

- Changed the static frontend Blueprint to Render's `type: web` with `runtime: static`.
- Removed the incompatible combination of `generateValue` and `sync` for the generated JWT secret.
- Corrected the Render `DATABASE_URL` after the first API startup attempted `localhost:5432`; the Neon connection URI is now stored privately in Render.
- Added `WEB_ORIGIN` to the Blueprint after the first live API response still allowed only the local development origin.
- Manually synced the Blueprint to create the missing static frontend resource and apply the final environment configuration.

## Free-tier constraints and safety

- Render Free web services sleep after inactivity and can take about a minute to resume.
- Neon Free compute scales to zero and has usage limits.
- Password recovery is not configured; some catalogue links are examples.
- The seed upserts fixed demo records and does not delete existing data, but its accounts and sample workflow are intended only for the capstone demo. Do not enable demo seeding for an environment with real users or sensitive data.
