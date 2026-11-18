// CPU consommé au repos (10 s sans geste) + profil CPU
const { chromium } = require('playwright');
(async () => {
  const [,, url, karte, tile, prof] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const cdp = await p.context().newCDPSession(p); await cdp.send('Performance.enable');
  const m = async () => { const r = await cdp.send('Performance.getMetrics'); const o = {}; for (const x of r.metrics) o[x.name] = x.value; return o; };
  await p.goto(url); await p.waitForTimeout(4000);
  if (karte && karte !== '-') { const k = JSON.parse(require('fs').readFileSync(karte, 'utf8')); const f = {}; for (const [x, v] of Object.entries(k)) if (v === 'an' || (v === 'ein' && !/^(schreib_zeile|lies_zeile|kvs)/.test(x))) f[x] = v; await p.evaluate(async (f) => { const mm = await import('/src/data/backendFlag.js'); mm._readFromFuerBank(f); }, f); }
  if (tile && tile !== '-') await p.locator('.pw-tile', { hasText: tile }).first().click();
  await p.waitForTimeout(12000);
  if (prof) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); }
  const a = await m(); await p.waitForTimeout(10000); const z = await m();
  console.log(url, 'repos 10 s : cpu ms', Math.round((z.TaskDuration - a.TaskDuration) * 1000), 'js', Math.round((z.ScriptDuration - a.ScriptDuration) * 1000), 'lay', Math.round((z.LayoutDuration - a.LayoutDuration + z.RecalcStyleDuration - a.RecalcStyleDuration) * 1000));
  if (prof) { const { profile } = await cdp.send('Profiler.stop'); require('fs').writeFileSync(prof, JSON.stringify(profile)); }
  await b.close();
})();
