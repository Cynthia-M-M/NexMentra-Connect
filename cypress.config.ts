import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || 'http://localhost:5173',
    specPattern: 'e2e/cypress/e2e/**/*.cy.{js,ts}',
    supportFile: 'e2e/cypress/support/e2e.ts',
    viewportWidth: 1280,
    viewportHeight: 800,
    defaultCommandTimeout: 15_000,
    requestTimeout: 15_000,
    video: false,
    screenshotOnRunFailure: false,
    env: {
      DEMO_LEARNER_PASSWORD:
        process.env.CYPRESS_DEMO_LEARNER_PASSWORD ||
        process.env.DEMO_LEARNER_PASSWORD ||
        '',
      DEMO_MENTOR_PASSWORD:
        process.env.CYPRESS_DEMO_MENTOR_PASSWORD ||
        process.env.DEMO_MENTOR_PASSWORD ||
        '',
      E2E_SKIP_REGISTRATION_TESTS: process.env.E2E_SKIP_REGISTRATION_TESTS || '',
      RUN_LIVE_RENDER: process.env.RUN_LIVE_RENDER || '',
    },
  },
});
