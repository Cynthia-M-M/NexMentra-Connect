import path from 'node:path';
import { expect, test } from '@playwright/test';

function futureDatetimeLocal(daysAhead = 5) {
  const date = new Date(Date.now() + daysAhead * 86_400_000);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

test.describe('Full-stack multi-role journey against PostgreSQL (Playwright)', () => {
  test('mentor profile update, discovery filter, request acceptance, goal-linked session, notes, and completion', async ({
    page,
  }) => {
    test.skip(
      process.env.E2E_SKIP_REGISTRATION_TESTS === 'true',
      'Skipping account-creating journey when E2E_SKIP_REGISTRATION_TESTS=true.',
    );

    const runId = `${Date.now()}`;
    const mentorEmail = `pw.mentor.${runId}@example.test`;
    const learnerEmail = `pw.learner.${runId}@example.test`;
    const password = 'StrongE2EPassword123!';
    const mentorName = `Dr. Elena Mwangi ${runId.slice(-4)}`;
    const learnerName = `Samuel Otieno ${runId.slice(-4)}`;
    const goalTitle = `Ship full-stack capstone ${runId.slice(-4)}`;
    const captureScreenshots = process.env.CAPTURE_SCREENSHOTS === 'true';
    const screenshotsDir = path.resolve(process.cwd(), 'docs', 'screenshots');

    // 1. Register a mentor and update their self-service profile with skills and location.
    await page.goto('/register');
    await page.getByLabel('Full name').fill(mentorName);
    await page.getByLabel('Email').fill(mentorEmail);
    await page.getByLabel('Password').fill(password);
    await page.getByLabel('I want to join as').selectOption('MENTOR');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await page.getByRole('link', { name: 'My profile' }).click();
    await expect(page).toHaveURL(/\/profile$/);

    await page.getByLabel('About me').fill('Staff full-stack engineer mentoring on testing and cloud.');
    await page.getByLabel('City').fill('Kisumu');
    await page.getByLabel('Country').fill('Kenya');
    await page.getByLabel('Skills (comma-separated)').fill('Playwright Testing, TypeScript');
    await page.getByLabel('Availability (comma-separated)').fill('Wednesday, Saturday');
    await page.getByRole('button', { name: 'Save profile' }).click();
    await expect(page.getByText('Profile saved.')).toBeVisible();

    if (captureScreenshots) {
      await page.screenshot({
        path: path.join(screenshotsDir, 'profile-management.png'),
        fullPage: true,
      });
    }

    await page.getByRole('button', { name: 'Sign out' }).click();

    // 2. Register a learner, discover the newly profiled mentor, and submit a request.
    await page.goto('/register');
    await page.getByLabel('Full name').fill(learnerName);
    await page.getByLabel('Email').fill(learnerEmail);
    await page.getByLabel('Password').fill(password);
    await page.getByLabel('I want to join as').selectOption('LEARNER');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await page.getByRole('link', { name: 'Find mentors' }).click();
    await page.getByLabel('Search mentors by name or skill').fill('Playwright Testing');
    await page.getByLabel('Filter mentors by country').selectOption('Kenya');

    const mentorCard = page.locator('.mentorCard', { hasText: mentorName });
    await expect(mentorCard).toBeVisible();
    await mentorCard.getByRole('button', { name: 'Request mentorship' }).click();
    await expect(page.getByText('Mentorship request sent.')).toBeVisible();

    await page.getByRole('button', { name: 'Sign out' }).click();

    // 3. Sign in as the mentor and accept the learner's mentorship request.
    await page.goto('/login');
    await page.getByLabel('Email').fill(mentorEmail);
    await page.getByLabel('Password').fill(password);
    await page.locator('form.authForm').getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByText('Mentorship workspace')).toBeVisible();
    const requestCard = page.locator('.contentCard', { hasText: learnerName });
    await expect(requestCard).toBeVisible();
    await requestCard.getByRole('button', { name: 'Accept' }).click();
    await expect(page.getByText('Request accepted.')).toBeVisible();

    await page.getByRole('button', { name: 'Sign out' }).click();

    // 4. Sign back in as the learner, create a goal, update progress, and schedule a linked session.
    await page.goto('/login');
    await page.getByLabel('Email').fill(learnerEmail);
    await page.getByLabel('Password').fill(password);
    await page.locator('form.authForm').getByRole('button', { name: 'Sign in' }).click();

    await page.getByRole('tab', { name: 'Goals' }).click();
    await page.getByLabel('Goal title').fill(goalTitle);
    await page.getByRole('button', { name: 'Add goal' }).click();
    await expect(page.getByText('Goal created.')).toBeVisible();

    const goalCard = page.locator('.contentCard', { hasText: goalTitle });
    await goalCard.getByLabel('Update progress').fill('65');
    await goalCard.getByRole('button', { name: 'Save progress' }).click();
    await expect(page.getByText('Goal progress updated.')).toBeVisible();
    await expect(goalCard.getByText('65% complete')).toBeVisible();

    if (captureScreenshots) {
      await page.screenshot({
        path: path.join(screenshotsDir, 'goal-tracking.png'),
        fullPage: true,
      });
    }

    await page.getByRole('tab', { name: 'Sessions' }).click();
    await page.getByLabel('Link a learner goal (optional)').selectOption({ label: goalTitle });
    await page.getByLabel('Date and time').fill(futureDatetimeLocal(5));
    await page.getByLabel('Duration').selectOption('60');
    await page.getByLabel('Initial notes (optional)').fill('Agenda: E2E testing walkthrough.');
    await page.getByRole('button', { name: 'Create session' }).click();

    await expect(page.getByText('Session scheduled.')).toBeVisible();
    const sessionCard = page.locator('.sessionCard').first();
    await expect(sessionCard.getByText(`Linked learner goal: ${goalTitle}`)).toBeVisible();
    await expect(sessionCard.getByText('Latest progress: 65%')).toBeVisible();

    await sessionCard
      .getByLabel('Session notes and takeaways')
      .fill('Verified Playwright and Cypress coverage with mentor.');
    await sessionCard.getByRole('button', { name: 'Save notes' }).click();
    await expect(page.getByText('Session notes saved.')).toBeVisible();

    if (captureScreenshots) {
      await page.screenshot({
        path: path.join(screenshotsDir, 'session-notes.png'),
        fullPage: true,
      });
    }

    await page.getByRole('button', { name: 'Sign out' }).click();

    // 5. Mentor verifies the scheduled session, linked goal progress, notes, and marks it completed.
    await page.goto('/login');
    await page.getByLabel('Email').fill(mentorEmail);
    await page.getByLabel('Password').fill(password);
    await page.locator('form.authForm').getByRole('button', { name: 'Sign in' }).click();

    await page.getByRole('tab', { name: 'Sessions' }).click();
    const mentorSessionCard = page.locator('.sessionCard').first();
    await expect(mentorSessionCard.getByText(`Linked learner goal: ${goalTitle}`)).toBeVisible();
    await expect(mentorSessionCard.getByText('Latest progress: 65%')).toBeVisible();
    await expect(mentorSessionCard.getByLabel('Session notes and takeaways')).toHaveValue(
      'Verified Playwright and Cypress coverage with mentor.',
    );

    await mentorSessionCard.getByRole('button', { name: 'Mark completed' }).click();
    await expect(page.getByText('Session marked completed.')).toBeVisible();
    await expect(mentorSessionCard.getByText('COMPLETED')).toBeVisible();

    // 6. Verify public Resources catalogue renders seeded items and search filter.
    await page.getByRole('link', { name: 'Resources' }).click();
    await expect(page.getByText('Learning resources')).toBeVisible();
    await expect(page.getByText('Career portfolio guide').first()).toBeVisible();
    await page.getByLabel('Search resources').fill('portfolio');
    await expect(page.getByText('Career portfolio guide').first()).toBeVisible();
    await expect(page.getByText('Mentorship meeting template')).toHaveCount(0);
  });
});
