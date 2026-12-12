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

## Latest confirmed production release

The Render API and frontend were manually deployed from commit `1b61e17` (`docs: record pending Render rollout`) after commit `22eedab` added the mentorship and admin workflows. The production migration `202612120001_link_sessions_to_goals` applied successfully; API health returned HTTP 200; Swagger exposed the admin account and session update routes; and the deployed frontend served the updated workflow bundle. The hosted database remains unseeded, so no production mentor, learner, or administrator workflow was claimed as personally verified with seeded accounts.

The self-service profile editor and mentor skill persistence are newer source changes and are **not included in that confirmed production deployment**. After pushing those changes, deploy the API and frontend from the same commit:

1. Deploy the API service from `main` and confirm its health check passes and startup/migration logs contain no errors.
2. Deploy the frontend from the same commit.
3. Verify the live frontend includes `/profile`, that an authenticated mentor can save skills and location, and that those skills appear in mentor discovery.
4. Verify learner registration/login, request review, session scheduling/notes, and administrator controls with intentionally created test accounts only if available. Do not run the seed script against production.

Do not claim the profile editor is live until its frontend/API release and end-to-end profile-to-discovery workflow are verified. No new database migration is required for the profile change; the session-to-goal migration was applied during the previously confirmed release.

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
