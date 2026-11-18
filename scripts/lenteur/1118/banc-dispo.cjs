// banc : coût CPU (tâches du fil principal) de chaque changement d'onglet, 2e passage (chaud)
const { chromium } = require('playwright');
const GR = ['Unterkunft','Fahrgemeinschaften','Assistenz','Koordination','Controlling','Disposition','Leistungsnachweise','Material','Kraftstoff','Kommunikation','Fuhrpark','Personal','Lohn & Gehalt','Verwaltung & System','Projekte','Qualitätsmanagement','Protokoll & Archiv'];
(async () => {
  const [,, url, out, sub, karte] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const cdp = await p.context().newCDPSession(p); await cdp.send('Performance.enable');
  let req = 0; p.on('request', () => req++);
  const m = async () => { const r = await cdp.send('Performance.getMetrics'); const o = {}; for (const x of r.metrics) o[x.name] = x.value; return o; };
  const ruhe = async (max = 20000) => { const t0 = Date.now(); let last = (await m()).TaskDuration, still = 0; while (Date.now() - t0 < max) { await p.waitForTimeout(100); const c = (await m()).TaskDuration; if (c - last < 0.004) { if (++still >= 4) break; } else still = 0; last = c; } return Date.now() - t0 - 400; };
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(4000);
  if (karte && karte !== '-') { const k = JSON.parse(require('fs').readFileSync(karte, 'utf8')); const f = {}; for (const [x, v] of Object.entries(k)) if (v === 'an' || (v === 'ein' && !/^(schreib_zeile|lies_zeile|kvs)/.test(x))) f[x] = v; console.log('carte injectée', Object.keys(f).length, await p.evaluate(async (f) => { const m = await import('/src/data/backendFlag.js'); m._readFromFuerBank(f); return m.schalterAn('boot_auto_neu_laden'); }, f)); }
  await p.locator('.pw-tile', { hasText: 'Administrator' }).first().click(); await ruhe(30000);
  const res = {};
  const mess = async (name, loc) => {
    if (!(await loc.count())) return;
    const a = await m(), r0 = req, t0 = Date.now();
    try { await loc.first().evaluate((e) => e.click()); } catch (e) { console.log('RATÉ', name, String(e).slice(0,300)); return; }
    const wall = await ruhe(); const z = await m();
    const dom = await p.evaluate(() => document.getElementsByTagName('*').length);
    (res[name] = res[name] || []).push({ cpu: Math.round((z.TaskDuration - a.TaskDuration) * 1000), js: Math.round((z.ScriptDuration - a.ScriptDuration) * 1000), lay: Math.round((z.LayoutDuration - a.LayoutDuration + z.RecalcStyleDuration - a.RecalcStyleDuration) * 1000), wall, req: req - r0, dom });
  };
  const views = await p.evaluate(() => [...document.querySelectorAll('button[data-zentrale-kopf="ja"]')].map(e => [e.getAttribute('data-view'), e.getAttribute('title') || e.textContent.trim()]));
  for (let pass = 0; pass < 2; pass++) for (const [v, t] of views) {
    await mess(t, p.locator(`button[data-zentrale-kopf="ja"][data-view="${v}"]`));
    if (sub === '1') { const n = await p.locator('.zentrale-glied').count(); for (let i = 1; i < Math.min(n, 12); i++) await mess(t + ' › ' + ((await p.locator('.zentrale-glied').nth(i).textContent().catch(() => '')) || i).slice(0, 18), p.locator('.zentrale-glied').nth(i)); }
  }
  let tot = 0; const rows = [];
  for (const [k, v] of Object.entries(res)) { const w = v[v.length - 1]; tot += w.cpu; rows.push(`${k.padEnd(28)} froid cpu ${String(v[0].cpu).padStart(5)} | chaud cpu ${String(w.cpu).padStart(5)} js ${String(w.js).padStart(5)} lay ${String(w.lay).padStart(4)} mur ${String(w.wall).padStart(5)} req ${String(w.req).padStart(3)} dom ${w.dom}`); }
  console.log(rows.join('\n')); console.log('TOTAL chaud cpu ms', tot);
  require('fs').writeFileSync(out, JSON.stringify(res));
  await b.close();
})();
