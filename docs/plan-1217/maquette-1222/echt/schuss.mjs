// node schuss.mjs <breite> <hoehe> <skala> name="js" ...   (js laeuft in der Seite)
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [b, h, sk, ...l] = process.argv.slice(2), D = '/tmp/claude-0/s/431028195639/scratchpad/final/';
const br = await chromium.launch(), p = await br.newPage({ viewport: { width: +b, height: +h }, deviceScaleFactor: +sk, isMobile: +b < 700, hasTouch: +b < 700 });
const f = [], netz = [];
p.on('pageerror', e => f.push(String(e.stack || e).slice(0, 500)));
p.on('console', m => m.type() === 'error' && f.push('K ' + m.text().slice(0, 300)));
p.on('request', r => { const u = r.url(); if (!/^(file|data|blob):/.test(u)) netz.push(u); });
const t0 = Date.now(); await p.goto('file://' + D + 'JOSAN-Planspiel-echt.html');
try { await p.waitForFunction('window.FERTIG', null, { timeout: 15000 }); } catch (e) { f.push('nicht fertig'); }
const t1 = Date.now() - t0; await p.waitForTimeout(700);
for (const x of l) {
  const i = x.indexOf('='), n = x.slice(0, i), js = x.slice(i + 1);
  try { if (js) await p.evaluate(js); } catch (e) { f.push(n + ': ' + String(e).slice(0, 300)); }
  await p.waitForTimeout(950);
  await p.screenshot({ path: D + 'shots/' + n + '.png' });
}
console.log(JSON.stringify({ start: t1, fehler: f, netz }, null, 1));
await br.close();
