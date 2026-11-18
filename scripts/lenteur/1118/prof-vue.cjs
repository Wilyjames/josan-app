// profil CPU d'un changement de vue Dispo (chaud) : node prof-vue.cjs <url> <data-view> <sortie> [carte] [ms]
const { chromium } = require('playwright');
(async () => {
  const [,, url, view, out, karte, ms] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const cdp = await p.context().newCDPSession(p);
  await p.goto(url); await p.waitForTimeout(4000);
  if (karte && karte !== '-') { const k = JSON.parse(require('fs').readFileSync(karte, 'utf8')); const f = {}; for (const [x, v] of Object.entries(k)) if (v === 'an' || (v === 'ein' && !/^(schreib_zeile|lies_zeile|kvs)/.test(x))) f[x] = v; await p.evaluate(async (f) => { const mm = await import('/src/data/backendFlag.js'); mm._readFromFuerBank(f); }, f); }
  await p.locator('.pw-tile', { hasText: 'Administrator' }).first().click(); await p.waitForTimeout(8000);
  const kl = (v) => p.evaluate((v) => { const e = document.querySelector(`button[data-zentrale-kopf="ja"][data-view="${v}"]`); e && e.click(); return !!e; }, v);
  await kl(view); await p.waitForTimeout(5000); console.log('retour', await kl('konto')); await p.waitForTimeout(3000);
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
  await kl(view); await p.waitForTimeout(+ms || 3000);
  const { profile } = await cdp.send('Profiler.stop'); require('fs').writeFileSync(out, JSON.stringify(profile));
  await b.close();
})();
