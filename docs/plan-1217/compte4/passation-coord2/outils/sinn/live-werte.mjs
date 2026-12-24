import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), p0 = await c.newPage(); const p = await oeffne(p0, ''); await p.waitForTimeout(800);
await p.evaluate(() => act('live')); await p.waitForTimeout(1500); console.log(await p.evaluate(() => JSON.stringify({ i: S.live.i, von: S.live.von, w: document.getElementById('werte').innerText, h: document.getElementById('werte').innerHTML.slice(0, 260) })));
await b.close(); process.exit(0)
