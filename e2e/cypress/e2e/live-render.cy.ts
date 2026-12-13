const LIVE_API_URL = 'https://nexmentra-connect-api.onrender.com';

describe('Live Render deployment verification (Cypress)', () => {
  it('verifies live Render health, seeded mentor discovery, search/filters, resources, and auth gating', function () {
    cy.env(['RUN_LIVE_RENDER']).then((cfg) => {
      if (cfg.RUN_LIVE_RENDER !== 'true' && cfg.RUN_LIVE_RENDER !== true) {
        this.skip();
        return;
      }

      cy.request({ url: `${LIVE_API_URL}/health`, timeout: 90_000 }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body.status).to.eq('ok');
        expect(response.body.service).to.eq('nexmentra-api');
      });

      cy.visit('/');
      cy.contains('Connect with people who can help you move forward.').should('be.visible');

      cy.contains('button', 'Browse mentors').click();
      cy.url().should('match', /\/mentors$/);
      cy.contains('.mentorCard', 'Zuri Okafor', { timeout: 30_000 }).should('be.visible');
      cy.contains('.mentorCard', 'David Kimani').should('be.visible');

      cy.get('select[aria-label="Filter mentors by country"]').select('Nigeria');
      cy.contains('.mentorCard', 'Zuri Okafor').should('be.visible');
      cy.contains('.mentorCard', 'David Kimani').should('not.exist');
      cy.get('select[aria-label="Filter mentors by country"]').select('');

      cy.get('input[aria-label="Search mentors by name or skill"]').type('TypeScript');
      cy.contains('.mentorCard', 'David Kimani').should('be.visible');
      cy.contains('.mentorCard', 'Zuri Okafor').should('not.exist');

      cy.contains('a', 'Resources').click();
      cy.url().should('match', /\/resources$/);
      cy.contains('Career portfolio guide').should('be.visible');

      cy.visit('/dashboard');
      cy.url().should('match', /\/login$/);
      cy.contains('Welcome back').should('be.visible');
    });
  });
});
