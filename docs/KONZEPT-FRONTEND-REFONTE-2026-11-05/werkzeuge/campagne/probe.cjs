const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0,200)));
  await page.goto('http://127.0.0.1:5173/?dev=dispo', { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/scratchpad/shots/probe-1.png' });
  const info = await page.evaluate(() => ({
    url: location.href, title: document.title,
    text: document.body.innerText.slice(0, 1500),
    views: [...document.querySelectorAll('[data-view]')].map(e => e.getAttribute('data-view')).slice(0, 120),
    ankers: [...document.querySelectorAll('[data-anker]')].map(e => e.getAttribute('data-anker')).slice(0, 80),
    theme: document.documentElement.getAttribute('data-theme'),
  }));
  console.log(JSON.stringify(info, null, 1));
  await browser.close();
})().catch(e => { console.error('ERR', e); process.exit(1); });
