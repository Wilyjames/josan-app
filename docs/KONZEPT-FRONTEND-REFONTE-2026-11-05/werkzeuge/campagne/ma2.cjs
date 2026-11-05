const { chromium } = require('playwright');
const S = '/tmp/claude-0/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/scratchpad/shots/';
const BASE = 'http://127.0.0.1:5173';
(async () => {
  const browser = await chromium.launch();
  for (const [name, vp, dsf] of [["ma", { width: 390, height: 844 }, 2], ["mad", { width: 1440, height: 900 }, 1]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: name === 'ma', hasTouch: name === 'ma', locale: 'de-DE', timezoneId: 'Europe/Berlin' });
    const page = await ctx.newPage();
    await page.goto(BASE + '/?dev=ma&mid=fabian-nack', { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(3000);
    // dismiss onboarding
    for (let i = 0; i < 3; i++) {
      const done = await page.evaluate(() => { const b = [...document.querySelectorAll('button, a')].find(x => /Später einrichten/.test(x.textContent)); if (b) { b.click(); return true; } return false; });
      await page.waitForTimeout(1200);
      if (!done) break;
    }
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /^(Später|×|✕)$/.test(x.textContent.trim())); b && b.click(); });
    await page.waitForTimeout(600);
    const tabs = await page.evaluate(() => [...document.querySelectorAll('.tabbar button')].map(b => b.textContent.trim()));
    console.log(name, 'tabs:', tabs.join('|'));
    for (const t of ["heute","plan","stunden","chat","material","antr","profil"]) {
      await page.evaluate((id) => { const el = document.querySelector('[data-anker="ma-tab-' + id + '"]') || [...document.querySelectorAll('.tabbar button')].find(b => b.textContent.trim().toLowerCase().startsWith(id)); el && el.click(); }, t);
      await page.waitForTimeout(1600);
      await page.screenshot({ path: S + name + '-' + t + '.png' });
      try { await page.screenshot({ path: S + name + 'f-' + t + '.png', fullPage: true }); } catch {}
      const h = await page.evaluate(() => document.documentElement.scrollHeight); console.log(name, t, h);
    }
    if (name === 'ma') {
      await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => (x.getAttribute('title')||'').includes('Hell')); b && b.click(); }); await page.waitForTimeout(600);
      for (const t of ["heute","plan","profil"]) { await page.evaluate((id) => document.querySelector('[data-anker="ma-tab-' + id + '"]')?.click(), t); await page.waitForTimeout(1500); await page.screenshot({ path: S + 'mak-' + t + '.png' }); }
      // open a Schicht card detail? capture the plan full page already done
    }
    await ctx.close();
  }
  await browser.close();
})().catch(e => { console.error('ERR', e); process.exit(1); });
