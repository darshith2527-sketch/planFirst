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

// Blocked storage (e.g. strict privacy settings): reading localStorage throws, so Starter is shown untracked.
test('falls back to Starter when storage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } });
  });
  const attempts = [];
  await page.route(isFlagsmith, (route) => { attempts.push(route.request().url()); return route.abort(); });

  await page.goto('/demo.html');
  const host = page.locator('#pricing');
  await expect(host).toHaveAttribute('data-plan', 'starter');
  await expect(page.locator('#pricing .highlight')).toContainText('Starter');
  await expect(page.locator('#who')).toContainText('fallback');
  await page.locator('#pricing button.upgrade').first().click();
  expect(attempts).toHaveLength(0); // never reached Flagsmith: no exposure, no event
});

// The CSP meta tags must not block the pages' own scripts or styles.
for (const path of ['/index.html', '/demo.html', '/install.html', '/results.html']) {
  test(`no CSP violations on ${path}`, async ({ page }) => {
    const violations = [];
    page.on('console', (m) => { if (/Content Security Policy/i.test(m.text())) violations.push(m.text()); });
    await page.route(isFlagsmith, (route) => route.abort());
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    expect(violations).toEqual([]);
  });
}

// Snippet on an owner's page: data-flagsmith-key decides the key. Served from a routed test page.
const snippetPage = (key) => `<!doctype html><div id="pricing"></div><small id="who"></small>
<script type="module" src="/planfirst.js" data-flagsmith-key="${key}"></script>`;

test('snippet sends the key from data-flagsmith-key', async ({ page }) => {
  await page.route('**/snippet-test.html', (r) => r.fulfill({ contentType: 'text/html', body: snippetPage('test_key_xyz') }));
  const keys = [];
  await page.route(isFlagsmith, (route) => {
    const req = route.request();
    keys.push(req.headers()['x-environment-key'] ?? (req.url().includes('test_key_xyz') ? 'test_key_xyz' : null));
    return route.abort();
  });
  await page.goto('/snippet-test.html');
  await expect(page.locator('#pricing')).toHaveAttribute('data-plan', 'starter', { timeout: 10_000 });
  expect(keys.length).toBeGreaterThan(0);
  expect(keys.every((k) => k === 'test_key_xyz')).toBe(true);
});

test('snippet with the THEIR_KEY placeholder shows Starter and never calls Flagsmith', async ({ page }) => {
  await page.route('**/snippet-test.html', (r) => r.fulfill({ contentType: 'text/html', body: snippetPage('THEIR_KEY') }));
  const attempts = [];
  await page.route(isFlagsmith, (route) => { attempts.push(route.request().url()); return route.abort(); });
  await page.goto('/snippet-test.html');
  await expect(page.locator('#pricing')).toHaveAttribute('data-plan', 'starter');
  await expect(page.locator('#pricing .highlight')).toContainText('Starter');
  await page.locator('#pricing button.upgrade').first().click();
  await page.waitForTimeout(500);
  expect(attempts).toHaveLength(0);
});

test('snippet on another origin without a key never calls Flagsmith', async ({ page }) => {
  await page.route('http://127.0.0.1:8082/xorigin.html', (r) => r.fulfill({ contentType: 'text/html',
    body: '<!doctype html><div id="pricing"></div><script type="module" src="http://localhost:8082/planfirst.js"></script>' }));
  await page.route('http://localhost:8082/planfirst.js', async (r) => {
    const res = await r.fetch();
    await r.fulfill({ response: res, headers: { ...res.headers(), 'access-control-allow-origin': '*' } });
  });
  const attempts = [];
  await page.route(isFlagsmith, (route) => { attempts.push(route.request().url()); return route.abort(); });
  await page.goto('http://127.0.0.1:8082/xorigin.html');
  await expect(page.locator('#pricing')).toHaveAttribute('data-plan', 'starter');
  await page.waitForTimeout(500);
  expect(attempts).toHaveLength(0);
});
