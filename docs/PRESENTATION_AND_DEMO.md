# NexMentra Connect — Presentation and Demo

| | |
|---|---|
| Presenter / project author | Cynthia M. M. |
| Project status | The seed-enabled API is live on Render from `3ec32a6`; the frontend remains live from `4784954`. The production seed and public mentor listing are verified. Authenticated production workflow testing and automated browser/accessibility testing remain pending. |
| Name status | NexMentra Connect is a proposed name pending official clearance. |

## 1. The story

Frame this as a problem you chose to investigate, not as a personal experience unless it is genuinely yours:

> “I wanted to explore a practical gap in career growth: mentorship, goal-setting, and follow-through are often treated as separate activities. A learner may find advice, but still lack a clear next step and a way to see progress. I built NexMentra Connect as a focused workflow that links mentor discovery to a request, a session, and measurable learner goals. The MVP tests that product idea end to end; it is not claiming to solve every barrier to career access.”

Personalize the opening only with details that are true for you. The technical story is the choices you made to test the hypothesis, what works today, and what you would validate next.

## 2. Short pitch

> **NexMentra Connect is a mentorship and career-growth MVP that brings mentor discovery, mentor-reviewed requests, goal-linked sessions, and learner progress into one focused workflow. It uses React and TypeScript, a NestJS REST API, Prisma, and PostgreSQL. The API and frontend are live on Render. The dedicated demo database is seeded with learner and mentor records; the public mentor directory returns two profiles. Authenticated production workflow acceptance and accessibility testing remain to be completed.**

## 3. Suggested presentation

Confirm the presentation duration and format with the facilitator. Keep the walkthrough focused and leave time for questions.

1. State the problem and target user; avoid promising outcomes.
2. Explain why connecting mentor discovery to follow-through is the product idea.
3. Show the learner journey, mentor request/session workspace, and admin account/request overview.
4. Explain the browser → NestJS API → Prisma → PostgreSQL architecture and key data relationships.
5. Highlight DTO validation, hashed passwords, role/status checks, ownership rules, and test/build gates. Be candid about localStorage token storage as a prototype trade-off.
6. Demonstrate the workflow only after verifying it against the current build. Distinguish mocked HTTP tests from database-backed checks and distinguish route availability from authenticated production acceptance.
7. Close with one limitation, the next validation milestone, and time for questions.

### Technical visual

```text
React + Fluent UI browser app
        │ JSON / bearer access token
        ▼
NestJS REST API — validation, auth/role guards, workflow rules
        │ Prisma
        ▼
PostgreSQL — users/profiles, requests, sessions, goals/progress, catalogues
```

## 4. Live demo runbook

### Before presenting

- For the local walkthrough, start PostgreSQL, apply migrations, and use local demo data.
- For the live walkthrough, follow [the deployment record](../DEPLOYMENT.md). Use the seeded demo accounts and sample workflow; their passwords are private Render environment values and must not be shown on screen. Never display secrets or personal data.
- Confirm each step below against the actual running build. Keep a second browser tab on the API health response.
- Prepare screenshots or a short recording as backup; do not imply a recording is a live deployment.

### Suggested flow

1. Start on the landing page and state the target user and core problem.
2. Open mentor discovery and show the two pre-seeded mentor profiles and search/filter interface.
3. If using the authenticated demo, sign in with the learner demo account and show the seeded request, scheduled session, goal, and progress update.
4. Demonstrate goal creation and a progress update; explain that the API updates the goal state with the recorded progress.
5. Explain that mentor registration/profile editing is an additional path; do not claim it was part of the production smoke test.
6. Show the live API health endpoint and mentor directory. Use Swagger only in a local environment if it is available.
7. Distinguish the automated local request/acceptance/scheduling tests from production verification: live health and seeded mentor discovery are verified, but the authenticated workflow has not been independently exercised against production.
8. Close with one honest limitation and the next validation step.

**Fallback:** If the database, API, or network fails, switch to the prepared recording/screenshots and label them as a local prototype walkthrough. Do not live-edit code or expose credentials during the presentation.

## 5. Demo narration cues

- “The UI is a client of the API; route hiding is not my security boundary.”
- “The API verifies the token and re-reads the account role/status before protected work.”
- “Requests and sessions are relational records, so participant relationships and status transitions matter.”
- “The deployed API release runs migrations and the idempotent demo seed. I verified the live health endpoint and two seeded mentor profiles; the core request-and-scheduling journey is covered by local HTTP tests but has not been independently run against the production database.”
- “Password recovery email is not configured, some resource links are examples, and the free-tier service may cold-start.”

## 6. Evidence to show or link

- [System design](./SYSTEM_DESIGN.md)
- [Engineering playbook](./ENGINEERING_PLAYBOOK.md)
- Actual test/build output, labeled with date/environment.
- [Public GitHub repository](https://github.com/Cynthia-M-M/NexMentra-Connect)
- [Live frontend](https://nexmentra-connect-web.onrender.com)
- [Live API health](https://nexmentra-connect-api.onrender.com/health)
- Optional short demo recording captured with Tella or Loom; review it for secrets, private data, and unsupported claims before sharing.

- **GitHub:** [NexMentra Connect](https://github.com/Cynthia-M-M/NexMentra-Connect).
- **Pitch deck:** [Open the Canva presentation](https://canva.link/6wuk5a3wbknbts4).
- **Video demo:** [Watch the NexMentra Connect walkthrough](https://app.heygen.com/videos/nexmentra-connect-founder-product-walkthrough-066736fba1ac0a63c3fd094d120db6e4).
- **Live demo:** [Frontend](https://nexmentra-connect-web.onrender.com) · [API health](https://nexmentra-connect-api.onrender.com/health).
