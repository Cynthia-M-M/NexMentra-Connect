const LEARNER_EMAIL = 'learner.demo@nexmentra.local';
const MENTOR_EMAIL = 'mentor.demo@nexmentra.local';

describe('Seeded learner-to-mentor mentorship workflow (Cypress)', () => {
  it('logs in as the seeded learner, submits a request, and verifies it appears in the seeded mentor view', function () {
    const baseUrl = Cypress.config('baseUrl') || 'http://localhost:5173';
    const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(baseUrl);

    cy.env(['DEMO_LEARNER_PASSWORD', 'DEMO_MENTOR_PASSWORD']).then((secrets) => {
      const learnerPassword =
        (secrets.DEMO_LEARNER_PASSWORD as string | undefined) ||
        (isLocal ? 'LocalDemoLearnerPass123!' : '');
      const mentorPassword =
        (secrets.DEMO_MENTOR_PASSWORD as string | undefined) ||
        (isLocal ? 'LocalDemoMentorPass123!' : '');

      if (!learnerPassword || !mentorPassword) {
        this.skip();
        return;
      }

      // 1. Sign in with the seeded learner account.
      cy.visit('/login');
      cy.contains('Welcome back').should('be.visible');
      cy.contains('label', 'Email').find('input').clear().type(LEARNER_EMAIL);
      cy.contains('label', 'Password').find('input').clear().type(learnerPassword, { log: false });
      cy.get('form.authForm').contains('button', 'Sign in').click();

      cy.url().should('match', /\/dashboard$/);
      cy.contains('Welcome, Amina Yusuf').should('be.visible');

      // 2. Navigate to Find mentors, search for Zuri Okafor, and submit a mentorship request.
      cy.contains('a', 'Find mentors').click();
      cy.url().should('match', /\/mentors$/);
      cy.get('input[aria-label="Search mentors by name or skill"]').clear().type('Product');

      cy.contains('.mentorCard', 'Zuri Okafor')
        .should('be.visible')
        .within(() => {
          cy.contains('button', 'Request mentorship').click();
        });

      cy.contains('Mentorship request sent.').should('be.visible');

      // 3. Verify the request appears in the learner's Requests tab.
      cy.visit('/dashboard');
      cy.contains('[role="tab"]', 'Requests').click();
      cy.get('.contentCard')
        .filter(':contains("Zuri Okafor")')
        .filter(':contains("PENDING")')
        .first()
        .should('be.visible');

      // 4. Sign out and sign in as the seeded mentor.
      cy.contains('button', 'Sign out').click();
      cy.url().should('match', /\/login$/);

      cy.contains('label', 'Email').find('input').clear().type(MENTOR_EMAIL);
      cy.contains('label', 'Password').find('input').clear().type(mentorPassword, { log: false });
      cy.get('form.authForm').contains('button', 'Sign in').click();

      cy.url().should('match', /\/dashboard$/);
      cy.contains('Mentorship workspace').should('be.visible');

      // 5. Verify the incoming PENDING request from Amina Yusuf appears and accept it.
      cy.get('.contentCard')
        .filter(':contains("Amina Yusuf")')
        .filter(':contains("PENDING")')
        .first()
        .should('be.visible')
        .within(() => {
          cy.contains('I would like to discuss my learning and career goals.').should('be.visible');
          cy.contains('label', 'Response (optional)').find('input').type('Glad to connect on your goals.');
          cy.contains('button', 'Accept').click();
        });

      cy.contains('Request accepted.').should('be.visible');
      cy.get('.contentCard')
        .filter(':contains("Amina Yusuf")')
        .filter(':contains("ACCEPTED")')
        .first()
        .should('be.visible');
    });
  });
});
