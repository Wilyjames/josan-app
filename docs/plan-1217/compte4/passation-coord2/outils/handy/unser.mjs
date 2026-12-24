// unser.mjs <kopie> <daten.json> <ziel> <breite> <höhe> : unsere Seite auf derselben Größe
import fs from 'node:fs'; import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT, ZIEL, BR = '1440', HO = '900'] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
fs.mkdirSync(ZIEL, { recursive: true }); const b = await chromium.launch(), c = await b.newContext({ viewport: { width: +BR, height: +HO }, deviceScaleFactor: +BR < 700 ? 2 : 1, isMobile: +BR < 700, hasTouch: +BR < 700 }), p0 = await c.newPage();
const p = await oeffne(p0, ''); await p.waitForTimeout(2500); await p0.screenshot({ path: `${ZIEL}/unser-${BR}-1.png` }); await p.waitForTimeout(7000); await p0.screenshot({ path: `${ZIEL}/unser-${BR}-2.png` }); await b.close(); process.exit(0)
