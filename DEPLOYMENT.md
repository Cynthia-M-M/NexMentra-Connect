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
5. To enable the demo seed, use a dedicated demo-only Neon database with no real-user or sensitive data. Set `DEMO_SEED_ENABLED=true` and distinct `DEMO_LEARNER_PASSWORD` and `DEMO_MENTOR_PASSWORD` values (at least 16 characters) as private environment variables. API startup applies migrations and runs the idempotent seed.
6. Deploy both services and verify the checks below.

## Verification performed

- Render reports the API and static frontend as deployed.
- `GET /health` returned HTTP 200.
- Frontend `/` and `/login` returned HTTP 200, including a direct request to `/login` for SPA route fallback.
- An `OPTIONS` preflight from the deployed frontend origin returned HTTP 204 and the expected `Access-Control-Allow-Origin`.
- Prior live API smoke tests covered registration, login, and authenticated `GET /users/me`. The new seed configuration has not been applied to the live service or database in this workspace session.

Full multi-page browser acceptance and accessibility testing remain to be completed.

## Latest confirmed production release

The Render API and frontend were manually deployed from commit `4784954` (`feat: add self-service mentor profiles`).

- API `GET /health` returned HTTP 200 after deployment.
- The live Swagger document includes `PATCH /profiles/me`, `GET /admin/users`, and `PATCH /sessions/{id}`.
- The production frontend returned HTTP 200 and its current entry bundle references the profile editor chunk.
- The API deployment reported no pending database migrations; the earlier session-to-goal migration remains applied.

These checks verify deployment and route availability, not authenticated workflows with the new seed. The hosted database remains unseeded; this workspace has not pushed the seed configuration or written to the hosted database. Do not enable demo seeding against a database containing real users or sensitive data.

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
