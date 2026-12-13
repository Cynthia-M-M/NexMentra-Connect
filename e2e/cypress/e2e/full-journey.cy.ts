function futureDatetimeLocal(daysAhead = 6) {
  const date = new Date(Date.now() + daysAhead * 86_400_000);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

describe('Full-stack multi-role journey against PostgreSQL (Cypress)', () => {
  it('completes registration, profile update, discovery, request acceptance, goal-linked session, notes, and completion', function () {
    cy.env(['E2E_SKIP_REGISTRATION_TESTS']).then((cfg) => {
      if (cfg.E2E_SKIP_REGISTRATION_TESTS === true || cfg.E2E_SKIP_REGISTRATION_TESTS === 'true') {
        this.skip();
        return;
      }

      const runId = `${Date.now()}`;
      const mentorEmail = `cy.mentor.${runId}@example.test`;
      const learnerEmail = `cy.learner.${runId}@example.test`;
      const password = 'StrongCypressPassword123!';
      const mentorName = `Prof. Kofi Mensah ${runId.slice(-4)}`;
      const learnerName = `Grace Wanjiku ${runId.slice(-4)}`;
      const goalTitle = `Verify Cypress E2E ${runId.slice(-4)}`;

      // 1. Register a mentor and update self-service profile.
      cy.visit('/register');
      cy.contains('label', 'Full name').find('input').type(mentorName);
      cy.contains('label', 'Email').find('input').type(mentorEmail);
      cy.contains('label', 'Password').find('input').type(password, { log: false });
      cy.contains('label', 'I want to join as').find('select').select('MENTOR');
      cy.contains('button', 'Create account').click();

      cy.url().should('match', /\/dashboard$/);
      cy.contains('a', 'My profile').click();
      cy.url().should('match', /\/profile$/);

      cy.contains('label', 'About me').find('textarea').type('QA and platform engineering mentor.');
      cy.contains('label', 'City').find('input').type('Accra');
      cy.contains('label', 'Country').find('input').type('Ghana');
      cy.contains('label', 'Skills (comma-separated)').find('input').type('Cypress E2E, NestJS');
      cy.contains('label', 'Availability (comma-separated)').find('input').type('Tuesday, Thursday');
      cy.contains('button', 'Save profile').click();
      cy.contains('Profile saved.').should('be.visible');

      cy.contains('button', 'Sign out').click();

      // 2. Register a learner, discover the new mentor, and submit a mentorship request.
      cy.visit('/register');
      cy.contains('label', 'Full name').find('input').type(learnerName);
      cy.contains('label', 'Email').find('input').type(learnerEmail);
      cy.contains('label', 'Password').find('input').type(password, { log: false });
      cy.contains('label', 'I want to join as').find('select').select('LEARNER');
      cy.contains('button', 'Create account').click();

      cy.url().should('match', /\/dashboard$/);
      cy.contains('a', 'Find mentors').click();
      cy.get('input[aria-label="Search mentors by name or skill"]').type('Cypress E2E');
      cy.get('select[aria-label="Filter mentors by country"]').select('Ghana');

      cy.contains('.mentorCard', mentorName)
        .should('be.visible')
        .within(() => {
          cy.contains('button', 'Request mentorship').click();
        });
      cy.contains('Mentorship request sent.').should('be.visible');
      cy.contains('button', 'Sign out').click();

      // 3. Mentor accepts the request.
      cy.visit('/login');
      cy.contains('label', 'Email').find('input').type(mentorEmail);
      cy.contains('label', 'Password').find('input').type(password, { log: false });
      cy.get('form.authForm').contains('button', 'Sign in').click();

      cy.contains('Mentorship workspace').should('be.visible');
      cy.contains('.contentCard', learnerName)
        .should('be.visible')
        .within(() => {
          cy.contains('button', 'Accept').click();
        });
      cy.contains('Request accepted.').should('be.visible');
      cy.contains('button', 'Sign out').click();

      // 4. Learner creates a goal, records progress, schedules a linked session, and saves notes.
      cy.visit('/login');
      cy.contains('label', 'Email').find('input').type(learnerEmail);
      cy.contains('label', 'Password').find('input').type(password, { log: false });
      cy.get('form.authForm').contains('button', 'Sign in').click();

      cy.contains('[role="tab"]', 'Goals').click();
      cy.contains('label', 'Goal title').find('input').type(goalTitle);
      cy.contains('button', 'Add goal').click();
      cy.contains('Goal created.').should('be.visible');

      cy.contains('.contentCard', goalTitle).within(() => {
        cy.contains('label', 'Update progress').find('input').type('80');
        cy.contains('button', 'Save progress').click();
      });
      cy.contains('Goal progress updated.').should('be.visible');
      cy.contains('.contentCard', goalTitle).contains('80% complete').should('be.visible');

      cy.contains('[role="tab"]', 'Sessions').click();
      cy.contains('label', 'Link a learner goal (optional)').find('select').select(goalTitle);
      cy.contains('label', 'Date and time').find('input').type(futureDatetimeLocal(6));
      cy.contains('label', 'Duration').find('select').select('60');
      cy.contains('label', 'Initial notes (optional)').find('textarea').type('Agenda: Cypress E2E review.');
      cy.contains('button', 'Create session').click();

      cy.contains('Session scheduled.').should('be.visible');
      cy.get('.sessionCard')
        .first()
        .within(() => {
          cy.contains(`Linked learner goal: ${goalTitle}`).should('be.visible');
          cy.contains('Latest progress: 80%').should('be.visible');
          cy.contains('label', 'Session notes and takeaways')
            .find('textarea')
            .clear()
            .type('Updated Cypress session notes for mentor review.');
          cy.contains('button', 'Save notes').click();
        });
      cy.contains('Session notes saved.').should('be.visible');
      cy.contains('button', 'Sign out').click();

      // 5. Mentor verifies linked goal progress, notes, and marks session completed.
      cy.visit('/login');
      cy.contains('label', 'Email').find('input').type(mentorEmail);
      cy.contains('label', 'Password').find('input').type(password, { log: false });
      cy.get('form.authForm').contains('button', 'Sign in').click();

      cy.contains('[role="tab"]', 'Sessions').click();
      cy.get('.sessionCard')
        .first()
        .within(() => {
          cy.contains(`Linked learner goal: ${goalTitle}`).should('be.visible');
          cy.contains('Latest progress: 80%').should('be.visible');
          cy.contains('label', 'Session notes and takeaways')
            .find('textarea')
            .should('have.value', 'Updated Cypress session notes for mentor review.');
          cy.contains('button', 'Mark completed').click();
        });

      cy.contains('Session marked completed.').should('be.visible');
      cy.get('.sessionCard').first().contains('COMPLETED').should('be.visible');
    });
  });
});
