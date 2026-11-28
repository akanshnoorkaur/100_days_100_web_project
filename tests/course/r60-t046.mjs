
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ headless: false });

try {
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto(
        'http://localhost:3000/public/Time-Capsule/',
        { waitUntil: 'domcontentloaded' }
    );

    // Check whether the main form is visible
    await page.locator('#capsuleForm').waitFor({
        state: 'visible'
    });

    assert.equal(
        await page.locator('#capsuleForm').isVisible(),
        true
    );

    // Enter a test message
    await page.locator('#message').fill('Hello Future Me');

    // Set timer to 5 seconds
    await page.locator('#hrs').fill('0');
    await page.locator('#mins').fill('0');
    await page.locator('#secs').fill('5');

    // Submit the capsule
    await page.locator('button[type="submit"]').click();

    // Verify capsule is sealed
    await page.locator('#capsuleReveal').waitFor({
        state: 'visible'
    });

    assert.equal(
        await page.locator('#capsuleReveal').isVisible(),
        true
    );

    // Verify data was saved
    const capsules = await page.evaluate(() => {
        return JSON.parse(localStorage.getItem('capsules'));
    });

    assert.equal(capsules.length, 1);
    assert.equal(capsules[0].message, 'Hello Future Me');

    console.log('PASS: Time Capsule supported path works');

    // Wait for the message to reveal
    await page.locator('#messageReveal').waitFor({
        state: 'visible',
        timeout: 10000
    });

    assert.equal(
        await page.locator('#revealedMessage').innerText()
            .then(text => text.includes('Hello Future Me')),
        true
    );

    console.log('PASS: Message revealed successfully');

    await context.close();

} catch (error) {
    console.error('TEST FAILED:', error);
    process.exitCode = 1;

} finally {
    await browser.close();
}
