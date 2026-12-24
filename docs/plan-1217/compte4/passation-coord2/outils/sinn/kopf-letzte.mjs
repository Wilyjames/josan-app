// kopf-letzte.mjs <bau> <muster> <ziel> : Kopfzeile bei aufgehobener Lesung, drei Größen
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { createRequire } from 'node:module';
const [, , BAU, DAT, Z] = process.argv; const { start } = await import(path.join(BAU, 'direkt-pruefstand.mjs')); const { chromium } = createRequire(import.meta.url)('playwright');
const pack = o => zlib.deflateRawSync(Buffer.from(JSON.stringify(o))).toString('base64'), D = Object.fromEntries(['d1', 'd2', 'd3'].map(k => [k, JSON.parse(fs.readFileSync(path.join(DAT, k + '.json'), 'utf8'))]));
const S = await start(path.join(BAU, 'oeff')), b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844], [360, 780]]) for (const ng of [[], ['Autopilot', 'Rechnungen', 'Lohn', 'Fuhrpark', 'Unterkunft']]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 700, hasTouch: w < 700 }), p = await c.newPage(); await p.goto(S.url); await p.waitForFunction(() => POST.some(m => m.art === 'bereit'));
  const g0 = '2026-12-20T13:03:07Z'; await p.evaluate(m => schick(m), { art: 'stand', quelle: 'letzte', laeuft: true, gelesen: g0, nichtGelesen: ng, d1: pack(D.d1), d2: pack(D.d2), d3: pack(D.d3) });
  await p.waitForFunction(g => POST.some(m => m.art === 'gezeigt' && m.gelesen === g), g0, { timeout: 40000 }); await p.waitForTimeout(700);
  let f; for (const q of p.frames().slice(2)) try { if (await q.evaluate(() => window.FERTIG === 1)) f = q; } catch (e) { /* alt */ }
  const r = await f.evaluate(() => { const z = document.getElementById('zband'), k = z.querySelector('.zchip') || z, q = [...k.querySelectorAll('b,span')].filter(e => e.offsetWidth && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible').length, a = k.getBoundingClientRect(), n = [...document.querySelectorAll('#kopf button, .kopf button')].filter(e => { const b = e.getBoundingClientRect(); return b.width && !z.contains(e) && b.left < a.right && b.right > a.left && b.top < a.bottom && b.bottom > a.top; }).length; return { t: z.innerText.replace(/\s+/g, ' '), breit: Math.round(a.width), rechts: Math.round(a.right), abgeschnitten: q, ueberdeckt: n, seite: document.documentElement.scrollWidth <= innerWidth }; });
  console.log(w, ng.length, JSON.stringify(r)); await p.screenshot({ path: path.join(Z, `kopf-${w}-${ng.length}.png`), clip: { x: 0, y: 0, width: w, height: w < 700 ? 190 : 120 } }); await c.close();
}
await b.close(); S.zu ? S.zu() : S.close && S.close(); process.exit(0);
