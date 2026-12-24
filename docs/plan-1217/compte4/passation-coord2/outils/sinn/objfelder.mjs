// objfelder.mjs <kopie> <daten> : in welchem Feld der Schicht steht die Person (nur Zählungen und Muster)
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p0 = await c.newPage(); const p = await oeffne(p0, '');
console.log(await p.evaluate(() => { const S0 = OBJ.filter(o => o.a === 'schicht'), ma = MA.map(m => m.n).filter(q => q && q.length > 5), aus = {}; const txt = v => (typeof v === 'string' ? v : JSON.stringify(v) || '');
  for (const f of Object.keys(S0[0])) aus[f] = S0.filter(o => { const t = txt(o[f]); return ma.some(q => t.includes(q)); }).length;
  const muster = t => txt(t).replace(/\d/g, '9').replace(/[A-ZÄÖÜa-zäöü][\p{L}-]+/gu, 'W').slice(0, 160); const o = S0.find(x => /–/.test(x.u) && /, [A-ZÄÖÜ]/.test(x.u)) || S0[0], o2 = S0.find(x => /^\d\d\.\d\d\.\d{4}, \d\d:\d\d–\d\d:\d\d$/.test(x.u)) || S0[1];
  const drei = {}; S0.forEach(x => { const m = /–\d\d:\d\d, (.+)$/.exec(x.u || ''); if (m) { const ist = ma.some(q => m[1].includes(q)); drei[ist ? 'Person' : 'kein Personenname'] = (drei[ist ? 'Person' : 'kein Personenname'] || 0) + 1; } });
  return JSON.stringify({ personImFeld: aus, drittesWort: drei, a: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, muster(v)])), b: Object.fromEntries(Object.entries(o2).map(([k, v]) => [k, muster(v)])) }, null, 1); }));
await b.close(); process.exit(0)
