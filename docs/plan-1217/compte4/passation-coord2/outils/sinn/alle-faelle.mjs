// alle-faelle.mjs <kopie> <daten.json> <ziel> <breite> <höhe> : jeder Fall der ersten Ansicht als Bild (Tafel ganz) ; Liste der Fälle ohne Namen
import fs from 'node:fs'; import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT, ZIEL, BR = '1440', HO = '900'] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
fs.mkdirSync(ZIEL, { recursive: true }); const b = await chromium.launch(), c = await b.newContext({ viewport: { width: +BR, height: +HO }, deviceScaleFactor: 1, isMobile: +BR < 700, hasTouch: +BR < 700 }), p0 = await c.newPage();
const p = await oeffne(p0, ''); await p.waitForTimeout(1200);
const n = await p.evaluate(() => ({ profil: S.profil, n: faelle().length, alle: FALL.length, arten: FALL.reduce((a, f) => { const k = f.id.replace(/-.*/, '').slice(0, 24); (a[k] = a[k] || { n: 0, p: f.p, z: f.z, std: 0 }).n++; return a; }, {}), mein: faelle().map(f => f.id.replace(/-.*/, '') + '/' + f.z) }));
fs.writeFileSync(ZIEL + '/liste.json', JSON.stringify(n, null, 1)); console.log(n.profil, 'Fälle', n.n, 'von', n.alle, '|', n.mein.join(' ')); console.log(Object.entries(n.arten).map(([k, v]) => k + ' ×' + v.n + ' [' + v.p + '] ' + v.z).join('\n'));
await p.evaluate(() => { S.spielt = 0; });
for (let i = 0; i < Math.min(n.n, 9); i++) { await p.waitForTimeout(500); await p0.screenshot({ path: `${ZIEL}/fall-${BR}-${i + 1}.png` }); await p.evaluate(() => act('fall:1')); await p.evaluate(() => { S.spielt = 0; }); }
await b.close(); process.exit(0)
