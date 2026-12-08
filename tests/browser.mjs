import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  if (process.env.TEST_OFFLINE === '1') await page.context().setOffline(true);
  const remoteRequests = [];
  page.on('request', request => { if (/^https?:/.test(request.url())) remoteRequests.push(request.url()); });
  await page.goto(process.env.TEST_URL || 'http://127.0.0.1:5173');
  await page.locator('#play:not([disabled])').waitFor();
  assert.equal(await page.locator('#scene canvas').count(), 1);
  const range = page.locator('#progress');
  await range.scrollIntoViewIfNeeded();
  const bounds = await range.boundingBox();
  await page.mouse.click(bounds.x + bounds.width * .6, bounds.y + bounds.height / 2);
  assert.equal(await page.locator('#stage-title').textContent(), 'طویل‌شدن', 'Real pointer scrub to 60% changes stage');
  assert.ok(Number(await range.inputValue()) > 550);
  await page.mouse.move(bounds.x + bounds.width * .6, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * .92, bounds.y + bounds.height / 2, { steps: 12 });
  await page.mouse.up();
  assert.equal(await page.locator('#stage-title').textContent(), 'پایان', 'Continuous drag crosses stage boundary');
  await range.focus();
  await page.keyboard.press('End');
  assert.equal(await page.locator('#stage-title').textContent(), 'پایان');
  await page.keyboard.press('Home');
  assert.equal(await range.inputValue(), '0');
  for (const [progress, title] of [['0.85', 'پایان'], ['0.2', 'طویل‌شدن'], ['0', 'آغاز']]) {
    await page.locator(`[data-progress="${progress}"]`).click();
    assert.equal(await page.locator('#stage-title').textContent(), title);
  }
  for (const view of ['active', 'sequence', 'overview']) {
    await page.locator(`[data-view="${view}"]`).click();
    assert.equal(await page.locator(`[data-view="${view}"]`).getAttribute('aria-pressed'), 'true');
  }
  await page.locator('#play').click();
  await page.waitForFunction(() => Number(document.querySelector('#progress').value) > 0);
  await page.locator('#play').click();
  const paused = await range.inputValue();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await range.inputValue(), paused);
  await page.locator('#help-open').click();
  assert.equal(await page.locator('#help').evaluate(el => el.open), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#help-open').evaluate(el => el === document.activeElement), true);
  await page.locator('#focus').click();
  assert.equal(await page.locator('.learning-panel').isVisible(), false);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.learning-panel').isVisible(), true);
  await page.locator('#projection').click();
  for (const width of [1440, 1024, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `No overflow at ${width}px`);
  }
  await page.locator('#projection').click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: '/tmp/opencode/matilda-ui-mobile.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.locator('[data-progress="0.2"]').click();
  await page.screenshot({ path: '/tmp/opencode/matilda-ui-desktop.png', fullPage: true });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#reset').click();
  assert.equal(await range.inputValue(), '0');
  assert.deepEqual(errors, []);
  if (process.env.TEST_OFFLINE === '1') assert.deepEqual(remoteRequests, [], 'Standalone makes no network requests');
  console.log('PASS: real pointer scrub, keyboard, chapters, cameras, playback, dialog focus, focus/projector layouts, reduced motion, WebGL and no page errors');
} finally { await browser.close(); }
