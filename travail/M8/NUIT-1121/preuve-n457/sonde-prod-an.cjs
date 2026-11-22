// Témoin : la prod :5194 sous AN (lecture seule), mêmes mesures que sonde-n457 (Heute + nav, 1280 et 390).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); let fremd = 0; const out = [];
  for (const [id, q] of [['homo-B', 'fall=homo&sess=B'], ['homo-A', 'fall=homo&sess=A'], ['umben-R', 'fall=umben&sess=R']]) for (const W of [390, 1280]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, locale: 'de-DE', timezoneId: 'Europe/Berlin', deviceScaleFactor: W === 390 ? 2 : 1 });
    await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname === 'localhost' || u.protocol === 'data:') return r.continue(); fremd++; return r.abort(); });
    const p = await ctx.newPage(); await p.clock.install({ time: new Date('2026-11-23T14:00:00+01:00') });
    await p.goto(`http://localhost:5194/zz-sakra/index.html?${q}&an=1`, { waitUntil: 'load' }); await p.waitForTimeout(5000);
    await p.evaluate(() => { const el = document.querySelector('[data-anker="ma-tab-heute"]'); if (el) el.click(); }); await p.waitForTimeout(1800);
    out.push({ id, W, ...(await p.evaluate(() => { const t = document.body.innerText; return { duBistSakra: /du bist Sakra/.test(t), praesenz: (t.match(/Präsenz deines Teams melden/g) || []).length, navProfilSakra: /Profil · Sakra/.test(t) }; })) });
    await ctx.close(); }
  await b.close(); console.log(JSON.stringify({ fremd })); out.forEach((o) => console.log(JSON.stringify(o))); })();
