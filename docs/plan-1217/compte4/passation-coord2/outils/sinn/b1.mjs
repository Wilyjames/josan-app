// b1.mjs <kopie> <daten> : warum findet test-08 keine zwei Fälle mit derselben Person (nur Zahlen)
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p0 = await c.newPage(); const p = await oeffne(p0, '');
await p.waitForFunction(() => window.FERTIG === 1); await p.evaluate(() => act('mgelernt:3')); await p.waitForFunction(() => R.laeuft === 0, null, { timeout: 120000 }); await p.waitForTimeout(1500);
console.log(await p.evaluate(() => JSON.stringify(GED.wirkung(true).map(q => ({ f: q.fall, rechnet: q.rechnet, mit: q.mit, neu: q.neu, pers: q.liste ? q.liste.map(a => (a.pers || []).join('+')) : null })), null, 0).replace(/\},/g, '},\n')));
await b.close(); process.exit(0)
