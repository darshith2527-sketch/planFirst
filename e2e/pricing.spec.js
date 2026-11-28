import { test, expect } from '@playwright/test';

const isFlagsmith = (url) => new URL(url).hostname.endsWith('flagsmith.com');

// Normal path: real Flagsmith (Development) assigns the plan; event posts are answered locally
// so the test counts them without adding conversions to the Development experiment.
test('highlights the assigned plan and sends one event per visitor', async ({ page }) => {
  const events = [];
  await page.route(isFlagsmith, (route) => {
    const req = route.request();
    if (req.method() === 'POST' && /event/i.test(new URL(req.url()).pathname)) {
      events.push(req.url());
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
    }
    return route.continue();
  });

  await page.goto('/demo.html');
  const host = page.locator('#pricing');
  await expect(host).toHaveAttribute('data-plan', /^(starter|pro)$/);
  const plan = await host.getAttribute('data-plan');
  await expect(page.locator('#pricing .highlight')).toHaveCount(1);
  await expect(page.locator('#pricing .highlight')).toContainText(plan === 'pro' ? 'Pro' : 'Starter');

  await page.locator('#pricing button.upgrade').first().click();
  await expect(page.locator('#pricing')).toContainText('Upgraded to');
  await expect.poll(() => events.length).toBe(1);

  // Reload: same visitor, already converted, so another click sends nothing.
  await page.reload();
  await expect(host).toHaveAttribute('data-plan', plan);
  await page.locator('#pricing button.upgrade').first().click();
  await page.waitForTimeout(1000);
  expect(events.length).toBe(1);
});

// Fallback path: Flagsmith unreachable, so Starter is highlighted and nothing is recorded.
test('falls back to Starter and records nothing when Flagsmith is unreachable', async ({ page }) => {
  const attempts = [];
  await page.route(isFlagsmith, (route) => { attempts.push(route.request().url()); return route.abort(); });

  await page.goto('/demo.html');
  const host = page.locator('#pricing');
  await expect(host).toHaveAttribute('data-plan', 'starter', { timeout: 10_000 });
  await expect(page.locator('#pricing .highlight')).toContainText('Starter');
  await expect(page.locator('#who')).toContainText('fallback');

  const before = attempts.filter((u) => /event/i.test(u)).length;
  await page.locator('#pricing button.upgrade').first().click();
  await page.waitForTimeout(1000);
  expect(attempts.filter((u) => /event/i.test(u)).length).toBe(before);
});
