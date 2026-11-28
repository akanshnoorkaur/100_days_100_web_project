
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ headless: false });

try {
  const context = await browser.newContext();

  // Simulate unavailable browser storage
  await context.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException(
          'Storage unavailable',
          'SecurityError'
        );
      }
    });
  });

  const page = await context.newPage();

  await page.goto(
    'http://localhost:3000/public/Time-Capsule/'
  );

  await page.locator('#message').fill('Testing unsupported storage');
  await page.locator('#secs').fill('10');

  await page.locator('button[type="submit"]').click();

  const error = page.locator('#err');

  await assert.doesNotReject(async () => {
    await error.waitFor({ state: 'visible' });
  });

  assert.equal(
    await error.innerText(),
    'Time Capsule storage is unavailable. Your message cannot be saved.'
  );

  assert.equal(
    await page.locator('#capsuleReveal').isVisible(),
    false
  );

  console.log('PASS: Unsupported storage fallback works');

  await context.close();

} catch (error) {
  console.error('TEST FAILED:', error);
  process.exitCode = 1;

} finally {
  await browser.close();
}
