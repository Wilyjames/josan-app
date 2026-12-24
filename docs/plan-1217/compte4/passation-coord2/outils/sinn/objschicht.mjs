// objschicht.mjs <kopie> <daten> : Form der Texte „u“ bei Schichten (nur Muster, keine Namen)
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p0 = await c.newPage(); const p = await oeffne(p0, '');
console.log(await p.evaluate(() => { const m = {}; OBJ.forEach(o => { const k = o.a + ' | ' + String(o.u || '').replace(/\d/g, '9').replace(/[A-ZÄÖÜ][\p{L}-]+/gu, 'W'); m[k] = (m[k] || 0) + 1; }); return Object.entries(m).filter(([k]) => /^schicht/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 12).map(q => q[1] + '  ' + q[0]).join('\n'); }));
await b.close(); process.exit(0)
