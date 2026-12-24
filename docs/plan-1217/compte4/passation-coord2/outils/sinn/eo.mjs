import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p0 = await c.newPage(); const p = await oeffne(p0, ''); await p.waitForTimeout(6000);
const r = await p.evaluate(() => { const K = ZUSATZ.kern, eo = Object.entries(K.eo), aus = []; aus.push('eo ' + eo.length + ' ' + JSON.stringify(eo.slice(0, 3))); const set = new Set(eo.map((q) => q[1]));
  for (const f of FALL) { const l = f.f.fo.filter((q) => q[5] >= 0); if (l.length) aus.push(f.id + ' q5 in eo ' + l.filter((q) => set.has(q[5])).length + '/' + l.length); }
  const e = K.welt.engagements.find((x) => K.eo[x.engagementId] != null); aus.push('eng ' + JSON.stringify(e).slice(0, 700)); aus.push('zut ' + JSON.stringify(K.welt.personal.zuteilungen[0]).slice(0, 300));
  const x = eo.map(([id, d]) => OBJ[d]).filter((o) => o.z === 'x'); aus.push('x ' + x.length + ' ' + JSON.stringify(x.map((o) => [o.n, o.f, o.q && o.q[0].slice(0, 16), o.g, o.k])));
  const w = R.basis({ art: 'woche' }).woche.filter((s) => s.off > 0); aus.push('kern off ' + w.length + ' davon x ' + w.filter((s) => OBJ[s.o].z === 'x').length); aus.push('q0 ' + JSON.stringify([...new Set(eo.map(([id, d]) => (OBJ[d].q || [''])[0].replace(/^\d\d:\d\d–\d\d:\d\d Uhr · /, '').replace(/^[^·]*· /, '')))].slice(0, 12)));
  aus.push('gesten ' + JSON.stringify(Object.keys(ZUSATZ.gesten || {})) + ' ziel ' + (typeof GESTEN !== 'undefined' ? [0, 1, 6].map((d) => GESTEN.ziel(d, 0) + '=' + JSON.stringify((ZUSATZ.gesten.z || [])[GESTEN.ziel(d, 0)])).join(' ') : '')); return aus.join('\n'); });
console.log(r); await b.close(); process.exit(0)
