import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p0 = await c.newPage(); const p = await oeffne(p0, ''); await p.waitForTimeout(600);
const r = await p.evaluate(() => { const Z = ZUSATZ.gesten; return { n: Object.entries(Z.n).map(([k, i]) => k + ' → ' + Z.z[i][1] + ' ' + (Z.z[i][2] ? '*' : '')), schluessel: Object.keys(Z), screens: [...new Set(Z.z.map(q => q[1]))] }; });
console.log(r.schluessel.join(','), '\n', r.n.join('\n '), '\n', r.screens.join(' | ')); await b.close(); process.exit(0)
