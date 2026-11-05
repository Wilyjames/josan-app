const { chromium } = require('playwright');
const S='/tmp/claude-0/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/scratchpad/shots/';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0,160)));
  await page.goto('http://127.0.0.1:5173/?dev=dispo', { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(1500);
  const tile = page.locator('button.pw-tile', { hasText: 'Administrator' }).first();
  console.log('tile count', await page.locator('button.pw-tile').count());
  await tile.click();
  await page.waitForTimeout(3500);
  let info = await page.evaluate(() => ({ url: location.href, shell: !!document.querySelector('.shell'), title: document.querySelector('.mainbar-t')?.innerText, views: [...document.querySelectorAll('.side [data-view]')].map(e=>e.getAttribute('data-view')) }));
  console.log('after click:', JSON.stringify(info).slice(0,900));
  await page.screenshot({ path: S+'probe-2-after-admin.png' });
  // navigate by URL
  await page.goto('http://127.0.0.1:5173/plan?dev=dispo', { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(2500);
  info = await page.evaluate(() => ({ url: location.href, shell: !!document.querySelector('.shell'), pw: !!document.querySelector('.pw-root'), title: document.querySelector('.mainbar-t')?.innerText, h: document.documentElement.scrollHeight }));
  console.log('after goto /plan:', JSON.stringify(info));
  await page.screenshot({ path: S+'probe-3-plan.png' });
  // sidebar structure: group names & entries
  const nav = await page.evaluate(() => [...document.querySelectorAll('.side-nav button, .side-nav a')].map(e => (e.getAttribute('data-view')||e.getAttribute('data-anker')||'') + ' | ' + e.innerText.replace(/\n/g,' ').slice(0,40)));
  console.log('NAV:', JSON.stringify(nav).slice(0,2500));
  await browser.close();
})().catch(e => { console.error('ERR', e); process.exit(1); });
