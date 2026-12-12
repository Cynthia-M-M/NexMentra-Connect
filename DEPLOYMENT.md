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
5. API startup runs `npm run prisma:deploy` before `npm run start:prod`, applying committed Prisma migrations. The hosted database was not seeded.
6. Deploy both services and verify the checks below.

## Verification performed

- Render reports the API and static frontend as deployed.
- `GET /health` returned HTTP 200.
- Frontend `/` and `/login` returned HTTP 200, including a direct request to `/login` for SPA route fallback.
- An `OPTIONS` preflight from the deployed frontend origin returned HTTP 204 and the expected `Access-Control-Allow-Origin`.
- Live API registration, login, and authenticated `GET /users/me` passed with a non-sensitive learner demo account.

Full multi-page browser acceptance and accessibility testing remain to be completed.

## Latest pushed release

Commit `22eedab` (`feat: complete mentorship and admin workflows`) is pushed to `main`. Post-push checks confirmed the API health endpoint returns HTTP 200, but the live Swagger document does not list the new admin account routes or session-notes route, and the frontend still serves a different build bundle. The update has **not** been deployed to Render, and the production database migration has not been verified or applied.

To publish this release from the Render dashboard:

1. Deploy the API service from the `main` branch and confirm its logs show `202612120001_link_sessions_to_goals` applied successfully and its health check passes.
2. Deploy the frontend from the same `main` branch.
3. Verify the live API Swagger document includes `GET /admin/users`, `PATCH /admin/users/{id}/status`, and `PATCH /sessions/{id}`; confirm the frontend bundle has switched to the new build.
4. Sign in with an administrator, learner, and mentor test account and verify account controls and the mentorship/session flow. Do not run the seed script against production.

Do not claim the latest features are live until these checks pass. The new schema change is additive and nullable, but the production migration still requires deployment verification.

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
- Do not use this deployment for real or sensitive user data. Never run the local seed script against the hosted database.
