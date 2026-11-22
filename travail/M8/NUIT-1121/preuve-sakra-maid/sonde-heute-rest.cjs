// Complément : sur Heute, ce qui reste au NOM sous AN (hors de cet interrupteur). Même cadre que sonde.cjs (fremd compté).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); let fremd = 0; const out = [];
  for (const [id, q] of [['homo-B', 'fall=homo&sess=B'], ['umben-R', 'fall=umben&sess=R']]) for (const an of [0, 1]) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
    await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname === 'localhost') return r.continue(); fremd++; return r.abort(); });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
    await p.clock.install({ time: new Date('2026-11-23T14:00:00+01:00') });
    await p.goto(`http://localhost:5194/zz-sakra/index.html?${q}&an=${an}`, { waitUntil: 'load' }); await p.waitForTimeout(5000);
    await p.evaluate(() => document.querySelector('[data-anker="ma-tab-heute"]').click()); await p.waitForTimeout(1800);
    out.push({ id, an: an ? 'AN' : 'AUS', ...(await p.evaluate(() => { const t = document.body.innerText; return {
      heute_duBistSakra: /du bist Sakra/.test(t), praesenzTeamMelden: (t.match(/Präsenz deines Teams melden/g) || []).length,
      psa150SA: /Punkte · 150 SA/.test(t), wocheSchichten: (t.match(/KW 48 · (\d+) Schichten?/) || [])[1] || null, navProfilSakra: /Profil · Sakra/.test(t) }; })), errs });
    await ctx.close(); }
  console.log(JSON.stringify({ fremd })); out.forEach((o) => console.log(JSON.stringify(o))); await b.close(); })();
