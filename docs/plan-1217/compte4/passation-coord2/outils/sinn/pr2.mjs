import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 1000 } }), p0 = await c.newPage(); p0.on('pageerror', e => console.log('ERR', e.message)); const t0 = Date.now(), z = () => ((Date.now() - t0) / 1000).toFixed(1);
const p = await oeffne(p0, ''); console.log(z(), 'auf'); await p.waitForTimeout(1000);
for (const k of ['gf', 'pm', 'el']) { console.log(z(), 'vor', k); const r = await Promise.race([p.evaluate((k) => { const t = performance.now(); act('profil:' + k); return performance.now() - t; }, k), new Promise(r => setTimeout(() => r('HAENGT'), 20000))]); console.log(z(), k, r); if (r === 'HAENGT') break; }
await b.close(); process.exit(0)
