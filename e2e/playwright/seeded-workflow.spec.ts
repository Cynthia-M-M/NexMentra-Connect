import path from 'node:path';
import { expect, test } from '@playwright/test';

const LEARNER_EMAIL = 'learner.demo@nexmentra.local';
const MENTOR_EMAIL = 'mentor.demo@nexmentra.local';

function resolveDemoCredentials() {
  const baseUrl = process.env.E2E_BASE_URL || 'http://localhost:5173';
  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(baseUrl);
  const learnerPassword =
    process.env.DEMO_LEARNER_PASSWORD || (isLocal ? 'LocalDemoLearnerPass123!' : '');
  const mentorPassword =
    process.env.DEMO_MENTOR_PASSWORD || (isLocal ? 'LocalDemoMentorPass123!' : '');
  return { isLocal, learnerPassword, mentorPassword };
}

test.describe('Seeded learner-to-mentor mentorship workflow (Playwright)', () => {
  test('seeded learner submits a mentorship request and seeded mentor sees and accepts it', async ({
    page,
  }) => {
    const { learnerPassword, mentorPassword } = resolveDemoCredentials();
    test.skip(
      !learnerPassword || !mentorPassword,
      'Set DEMO_LEARNER_PASSWORD and DEMO_MENTOR_PASSWORD to run against a remote deployment.',
    );

    const captureScreenshots = process.env.CAPTURE_SCREENSHOTS === 'true';
    const screenshotsDir = path.resolve(process.cwd(), 'docs', 'screenshots');

    // 1. Sign in as the seeded learner.
    await page.goto('/login');
    await page.getByText('Welcome back').waitFor();
    await page.getByLabel('Email').fill(LEARNER_EMAIL);
    await page.getByLabel('Password').fill(learnerPassword);
    await page.locator('form.authForm').getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByText(/Welcome, Amina Yusuf/i)).toBeVisible();

    // 2. Discover seeded mentors, search, and submit a mentorship request to Zuri Okafor.
    await page.getByRole('link', { name: 'Find mentors' }).click();
    await expect(page).toHaveURL(/\/mentors$/);
    await expect(page.getByText('Find the right mentor')).toBeVisible();

    const zuriCard = page.locator('.mentorCard', { hasText: 'Zuri Okafor' });
    await expect(zuriCard).toBeVisible();

    await page.getByLabel('Search mentors by name or skill').fill('Product');
    await expect(zuriCard).toBeVisible();
    await expect(page.locator('.mentorCard', { hasText: 'David Kimani' })).toHaveCount(0);

    await zuriCard.getByRole('button', { name: 'Request mentorship' }).click();
    await expect(page.getByText('Mentorship request sent.')).toBeVisible();

    // Reset search so both seeded mentors show in the visual evidence screenshot.
    if (captureScreenshots) {
      await page.getByLabel('Search mentors by name or skill').fill('');
      await expect(page.locator('.mentorCard', { hasText: 'David Kimani' })).toBeVisible();
      await page.screenshot({
        path: path.join(screenshotsDir, 'mentor-discovery.png'),
        fullPage: true,
      });
    }

    // 3. Verify the request appears in the learner dashboard Requests tab.
    await page.goto('/dashboard');
    await page.getByRole('tab', { name: 'Requests' }).click();
    const pendingLearnerCard = page
      .locator('.contentCard', { hasText: 'Zuri Okafor' })
      .filter({ hasText: 'PENDING' })
      .first();
    await expect(pendingLearnerCard).toBeVisible();

    if (captureScreenshots) {
      await page.screenshot({
        path: path.join(screenshotsDir, 'learner-dashboard-requests.png'),
        fullPage: true,
      });
    }

    // 4. Sign out and sign in as the seeded mentor (Zuri Okafor).
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/login$/);

    await page.getByLabel('Email').fill(MENTOR_EMAIL);
    await page.getByLabel('Password').fill(mentorPassword);
    await page.locator('form.authForm').getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByText('Mentorship workspace')).toBeVisible();

    // 5. Verify the seeded learner's pending request appears in the mentor's view.
    const incomingRequestCard = page
      .locator('.contentCard', { hasText: 'Amina Yusuf' })
      .filter({ hasText: 'PENDING' })
      .first();
    await expect(incomingRequestCard).toBeVisible();
    await expect(
      incomingRequestCard.getByText('I would like to discuss my learning and career goals.'),
    ).toBeVisible();

    // Accept the incoming request and verify status updates.
    await incomingRequestCard
      .getByLabel('Response (optional)')
      .fill('Happy to support your career milestones.');
    await incomingRequestCard.getByRole('button', { name: 'Accept' }).click();

    await expect(page.getByText('Request accepted.')).toBeVisible();
    await expect(
      page
        .locator('.contentCard', { hasText: 'Amina Yusuf' })
        .filter({ hasText: 'ACCEPTED' })
        .first(),
    ).toBeVisible();

    if (captureScreenshots) {
      await page.screenshot({
        path: path.join(screenshotsDir, 'mentor-dashboard-requests.png'),
        fullPage: true,
      });
    }
  });
});
