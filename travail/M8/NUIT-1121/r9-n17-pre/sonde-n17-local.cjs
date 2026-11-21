const { chromium } = require('playwright');
(async () => {
  const [W, an, out] = [+process.argv[2], process.argv[3] === 'an', process.argv[4]];
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 844 }, locale: 'de-DE', deviceScaleFactor: 1 });
  if (an) await ctx.addInitScript(() => { try { localStorage.setItem('v2:read_from', JSON.stringify({ 'statistik:monat_ist_1121': 'an' })); } catch {} });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 120)));
  await p.goto('http://localhost:5192/monat?dev=dispo', { waitUntil: 'domcontentloaded' });
  const prof = p.getByRole('button').filter({ hasText: 'Administrator' }).first();
  await prof.waitFor({ state: 'visible', timeout: 120000 }).catch(() => {});
  if (await prof.isVisible().catch(() => false)) { await prof.click(); await p.waitForTimeout(3000); }
  if (an) { await p.evaluate(async () => { const m = await import('/src/data/backendFlag.js'); m._readFromFuerBank({ 'statistik:monat_ist_1121': 'an' }); });
    const lage = p.locator('[data-anker="menue-eintrag-lage"]').first(); if (await lage.count()) { await lage.evaluate(e => e.click()); await p.waitForTimeout(2500); } }
  const me = p.locator('[data-anker="menue-eintrag-monat"]').first();
  if (await me.count()) { await me.evaluate(e => e.click()); await p.waitForTimeout(5000); }
  const m = await p.evaluate(() => {
    const ths = [...document.querySelectorAll('th')].filter(t => /Netto h/.test(t.textContent));
    return ths.map(th => { const t = th.closest('table'), ts = t.closest('.table-scroll');
      return { heads: [...t.querySelectorAll('thead th')].map(x => x.textContent.trim()), cls: t.className, ist: t.querySelectorAll('[data-anker="monat.ist-h"]').length,
        istVals: [...t.querySelectorAll('[data-anker="monat.ist-h"]')].slice(0, 3).map(x => x.textContent.trim()),
        ts: ts ? [ts.scrollWidth, ts.clientWidth] : null }; });
  });
  console.log(JSON.stringify({ W, an, url: p.url(), body: [document = null] && await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]), m, errs }));
  const t = p.locator('th', { hasText: 'Netto h' }).first();
  if (await t.count()) await t.locator('xpath=ancestor::table[1]').screenshot({ path: out }).catch(() => {});
  await b.close();
})();
