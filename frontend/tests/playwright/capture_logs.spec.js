const { test } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

test('capture console and network logs', async ({ page }) => {
  const logs = [];
  const failedRequests = [];

  page.on('console', msg => {
    logs.push({ type: 'console', level: msg.type(), text: msg.text() });
  });

  page.on('pageerror', error => {
    logs.push({ type: 'pageerror', message: error.message });
  });

  page.on('requestfailed', req => {
    failedRequests.push({ url: req.url(), failure: req.failure() && req.failure().errorText });
    logs.push({ type: 'requestfailed', url: req.url(), failure: req.failure() && req.failure().errorText });
  });

  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  const outDir = path.join(process.cwd(), '..', '..', 'playwright-logs');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, `console-${Date.now()}.json`);
  fs.writeFileSync(outFile, JSON.stringify({ logs, failedRequests }, null, 2), 'utf8');

  console.log('Wrote logs to', outFile);
});
