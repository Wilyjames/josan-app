// banc MA : coût CPU de chaque changement d'onglet (téléphone 400×850), 3 passages, on garde le dernier
const { chromium } = require('playwright');
const TABS = ['Heute', 'Plan', 'Stunden', 'Team', 'Tank', 'Material'];
(async () => {
  const [,, url, karte, prof] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 850 } });
  const cdp = await p.context().newCDPSession(p); await cdp.send('Performance.enable');
  let req = 0; p.on('request', () => req++);
  const m = async () => { const r = await cdp.send('Performance.getMetrics'); const o = {}; for (const x of r.metrics) o[x.name] = x.value; return o; };
  const ruhe = async (max = 20000) => { const t0 = Date.now(); let last = (await m()).TaskDuration, still = 0; while (Date.now() - t0 < max) { await p.waitForTimeout(100); const c = (await m()).TaskDuration; if (c - last < 0.004) { if (++still >= 4) break; } else still = 0; last = c; } return Date.now() - t0 - 400; };
  await p.goto(url); await p.waitForTimeout(3000);
  if (karte && karte !== '-') { const k = JSON.parse(require('fs').readFileSync(karte, 'utf8')); const f = {}; for (const [x, v] of Object.entries(k)) if (v === 'an' || (v === 'ein' && !/^(schreib_zeile|lies_zeile|kvs)/.test(x))) f[x] = v; await p.evaluate(async (f) => { const mm = await import('/src/data/backendFlag.js'); mm._readFromFuerBank(f); }, f); }
  await ruhe(30000);
  const res = {};
  for (let pass = 0; pass < 3; pass++) {
    if (prof && pass === 2) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); }
    for (const t of TABS) {
      const a = await m(), r0 = req;
      const ok = await p.evaluate((t) => { const e = [...document.querySelectorAll('button')].find(x => x.offsetParent && !x.className && new RegExp('^' + t + '\\d*$').test(x.textContent.trim())); if (e) e.click(); return !!e; }, t);
      if (!ok) { console.log('RATÉ', t); continue; }
      const wall = await ruhe(); const z = await m();
      res[t] = { cpu: Math.round((z.TaskDuration - a.TaskDuration) * 1000), js: Math.round((z.ScriptDuration - a.ScriptDuration) * 1000), lay: Math.round((z.LayoutDuration - a.LayoutDuration + z.RecalcStyleDuration - a.RecalcStyleDuration) * 1000), wall, req: req - r0, dom: await p.evaluate(() => document.getElementsByTagName('*').length) };
    }
  }
  if (prof) { const { profile } = await cdp.send('Profiler.stop'); require('fs').writeFileSync(prof, JSON.stringify(profile)); }
  let tot = 0; for (const [k, w] of Object.entries(res)) { tot += w.cpu; console.log(k.padEnd(10), 'cpu', String(w.cpu).padStart(5), 'js', String(w.js).padStart(5), 'lay', String(w.lay).padStart(4), 'mur', String(w.wall).padStart(5), 'req', w.req, 'dom', w.dom); }
  console.log('TOTAL', tot);
  await b.close();
})();
