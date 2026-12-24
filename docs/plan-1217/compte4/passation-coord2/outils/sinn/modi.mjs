// modi.mjs <kopie> <daten.json> <ziel> <breite> <höhe> : alle vier Ansichten der Seite, wie sie nach dem Antippen dastehen
import fs from 'node:fs'; import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT, ZIEL, BR = '1440', HO = '900'] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
fs.mkdirSync(ZIEL, { recursive: true }); const b = await chromium.launch(), c = await b.newContext({ viewport: { width: +BR, height: +HO }, deviceScaleFactor: +BR < 700 ? 2 : 1, isMobile: +BR < 700, hasTouch: +BR < 700 }), p0 = await c.newPage();
const fehler = []; p0.on('pageerror', (e) => fehler.push(String(e.message).slice(0, 200)));
const p = await oeffne(p0, ''); await p.waitForTimeout(1500); const bild = (n, ganz) => p0.screenshot({ path: `${ZIEL}/${BR}-${n}.png`, fullPage: !!ganz });
await bild('0-auf'); await p.waitForTimeout(6000); await bild('0-nach-8s');
for (const [k, n] of [[2, 'simulation'], [1, 'verlauf'], [3, 'vorschau'], [0, 'jetzt']]) { await p.evaluate((k) => act('modus:' + k), k); await p.evaluate(() => (window.R && R.laeuft ? new Promise((r) => { const t = setInterval(() => { if (!R.laeuft) { clearInterval(t); r(); } }, 100); setTimeout(r, 25000); }) : 0)); await p.waitForTimeout(1500); await bild(k + '-' + n); }
console.log('Fehler', fehler.length, fehler.slice(0, 3)); await b.close(); process.exit(0)
