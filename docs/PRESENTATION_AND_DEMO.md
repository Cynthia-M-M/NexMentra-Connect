# NexMentra Connect — Presentation and Demo

| | |
|---|---|
| Presenter / project author | Cynthia M. M. |
| Project status | Local MVP; a core API workflow is verified against local PostgreSQL. The public GitHub repository is available; no deployment URL exists yet. |
| Name status | NexMentra Connect is a proposed name pending official clearance. |

## 1. The story

Frame this as a problem you chose to investigate, not as a personal experience unless it is genuinely yours:

> “I wanted to explore a practical gap in career growth: mentorship, goal-setting, and follow-through are often treated as separate activities. A learner may find advice, but still lack a clear next step and a way to see progress. I built NexMentra Connect as a focused workflow that links mentor discovery to a request, a session, and measurable learner goals. The MVP tests that product idea end to end; it is not claiming to solve every barrier to career access.”

Personalize the opening only with details that are true for you. The technical story is the choices you made to test the hypothesis, what works today, and what you would validate next.

## 2. Short pitch

> **NexMentra Connect is a mentorship and career-growth MVP that brings mentor discovery, mentorship requests, sessions, and learner goals into one focused workflow. I built it with React and TypeScript, a NestJS REST API, Prisma, and PostgreSQL. The engineering emphasis is on explicit data relationships, validated API boundaries, authentication, and participant-aware workflows. I have verified a core API workflow against local PostgreSQL; the next milestone is browser acceptance testing, broader authorization coverage, and a carefully secured deployment.**

## 3. Suggested 7–9 minute presentation

1. **Opening — 30 seconds:** State the gap and who experiences it. Keep the claim grounded and avoid promising outcomes.
2. **The product hypothesis — 45 seconds:** Explain why connecting mentor discovery to follow-through is the core idea.
3. **Who and what — 45 seconds:** Learners are the primary UI journey; mentors participate through request/session flows; the admin surface is limited.
4. **System design — 90 seconds:** Show the browser → NestJS API → Prisma → PostgreSQL diagram. Explain why relational persistence suits requests, users, sessions, and goals.
5. **Engineering decisions — 60 seconds:** Highlight DTO validation, hashed passwords, role/status checks, ownership rules, and test/build gates. Be candid about localStorage token storage as a prototype trade-off.
6. **Live walkthrough — 2–3 minutes:** Demonstrate the path below.
7. **Quality and status — 60 seconds:** Show actual passing checks only; distinguish mocked tests from live database testing.
8. **Next milestone — 30 seconds:** Name the specific next verification or product experiment.
9. **Close — 15 seconds:** Invite feedback on whether connecting the steps improves clarity and follow-through.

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

- Start PostgreSQL, apply migrations, and seed only the local demo data.
- Start the API and web app; verify `GET /health`, the UI, and Swagger at `/docs`.
- Use only the seeded local demo accounts. Never show real passwords, secrets, or personal data on screen.
- Confirm each step below against the actual running build. Keep a second browser tab on the API health response.
- Prepare screenshots or a short recording as backup; do not imply a recording is a live deployment.

### Suggested flow

1. Start on the landing page and state the target user and core problem.
2. Open mentor discovery and show the catalogue/search interface.
3. Sign in as a learner and show the dashboard's requests, sessions, and goals.
4. Demonstrate goal creation and a progress update; explain that the API updates the goal state with the recorded progress.
5. Show the seeded accepted request and scheduled session on the learner dashboard. The mentor-acceptance path has been smoke-tested through the API; do not imply that a full two-role browser interaction has been tested.
6. Open Swagger to show the documented API boundary and a health check.
7. Close with one honest limitation and the next validation step.

**Fallback:** If the database, API, or network fails, switch to the prepared recording/screenshots and label them as a local prototype walkthrough. Do not live-edit code or expose credentials during the presentation.

## 5. Demo narration cues

- “The UI is a client of the API; route hiding is not my security boundary.”
- “The API verifies the token and re-reads the account role/status before protected work.”
- “Requests and sessions are relational records, so participant relationships and status transitions matter.”
- “One core workflow has been verified against local PostgreSQL; the HTTP-level tests also use mocks, and browser-level acceptance testing is still pending.”
- “Password recovery is not configured, resource links are examples, and there is no public deployment yet.”

## 6. Evidence to show or link

- [System design](./SYSTEM_DESIGN.md)
- [Engineering playbook](./ENGINEERING_PLAYBOOK.md)
- Actual test/build output, labeled with date/environment.
- A real repository link only after it has been created and verified.
- A real deployment link only after deployment and a health/workflow check.
- Optional short demo recording captured with Tella or Loom; review it for secrets, private data, and unsupported claims before sharing.

- **GitHub:** [NexMentra Connect](https://github.com/Cynthia-M-M/NexMentra-Connect) (public; `main` branch pushed).
- **Live demo:** Pending; not deployed.
