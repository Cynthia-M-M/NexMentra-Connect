import { expect, test } from '@playwright/test';

const LIVE_API_URL = process.env.E2E_API_URL || 'https://nexmentra-connect-api.onrender.com';

test.describe('Live Render deployment verification (Playwright)', () => {
  test.skip(
    process.env.RUN_LIVE_RENDER !== 'true',
    'Set RUN_LIVE_RENDER=true (or run npm run test:e2e:render) to execute against Render.',
  );

  test('verifies live Render health, seeded mentor discovery, search/filters, resources, and auth gating', async ({
    page,
    request,
  }) => {
    const health = await request.get(`${LIVE_API_URL}/health`, { timeout: 90_000 });
    expect(health.ok()).toBe(true);
    const healthJson = (await health.json()) as { status: string; service: string };
    expect(healthJson.status).toBe('ok');
    expect(healthJson.service).toBe('nexmentra-api');

    // Visit live Render landing page.
    await page.goto('/');
    await expect(
      page.getByText('Connect with people who can help you move forward.'),
    ).toBeVisible();

    // Navigate to mentor discovery and verify both seeded mentors load from live Neon DB.
    await page.getByRole('button', { name: 'Browse mentors' }).click();
    await expect(page).toHaveURL(/\/mentors$/);
    await expect(page.locator('.mentorCard', { hasText: 'Zuri Okafor' })).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.locator('.mentorCard', { hasText: 'David Kimani' })).toBeVisible();

    // Test live search and country filter UI.
    await page.getByLabel('Filter mentors by country').selectOption('Nigeria');
    await expect(page.locator('.mentorCard', { hasText: 'Zuri Okafor' })).toBeVisible();
    await expect(page.locator('.mentorCard', { hasText: 'David Kimani' })).toHaveCount(0);
    await page.getByLabel('Filter mentors by country').selectOption('');

    await page.getByLabel('Search mentors by name or skill').fill('TypeScript');
    await expect(page.locator('.mentorCard', { hasText: 'David Kimani' })).toBeVisible();
    await expect(page.locator('.mentorCard', { hasText: 'Zuri Okafor' })).toHaveCount(0);

    // Verify live seeded resources catalogue.
    await page.getByRole('link', { name: 'Resources' }).click();
    await expect(page).toHaveURL(/\/resources$/);
    await expect(page.getByText('Career portfolio guide')).toBeVisible();

    // Verify protected dashboard route redirects unauthenticated users to /login.
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByText('Welcome back')).toBeVisible();
  });
});
