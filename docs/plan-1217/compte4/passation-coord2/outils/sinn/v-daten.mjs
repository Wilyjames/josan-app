// v-daten.mjs <kopie> <daten.json> : was die Vorschau an Daten trägt ; Namen von Menschen ersetzt
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT, MODE = 'k'] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p0 = await c.newPage(); const p = await oeffne(p0, ''); await p.waitForTimeout(500);
const r = await p.evaluate((MODE) => {
  const namen = new Set(); for (const m of MA) for (const w of String(m.n).split(/\s+/)) if (w.length > 3 && !/^(dem|von|kein|dieser|eine|einer|mit)$/i.test(w)) namen.add(w); const nl = [...namen].sort((a, b) => b.length - a.length).map((w) => new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g')); const M = (t) => { t = String(t); for (const x of nl) t = t.replace(x, 'P'); return t.replace(/(P )+P/g, 'P'); };
  const K = RE.m.kommt.k;
  if (MODE === 'k') return M(JSON.stringify({ schluessel: Object.keys(K), x: K.x, seit: K.seit, ue: K.ue, h: K.h.map((h) => ({ k: h.k, t: h.t, n: h.n, von: h.von, bis: h.bis, sch: h.sch, be: h.be && h.be.slice(0, 2), jo: h.jo, gr: h.gr, ve: h.ve, li: h.li.length, rot: h.rot })), vo: K.vo, fr: K.fr.slice(0, 12), frn: K.fr.length, fu: K.fu.slice(0, 6), fun: K.fu.length, lw: K.lw }, null, 0));
  if (MODE === 'fr') { const g = {}; K.fr.forEach((q, i) => { const o = q[5] ? OBJ[q[5][2]] : null; const k = q[0] + ' | ' + (o ? o.a : '-') + ' | ' + q[1].replace(/\d+/g, '#').slice(0, 60); (g[k] = g[k] || []).push([i, M(q[1]).slice(0, 70), M(q[2]).slice(0, 90), q[3], q[4]]); }); return Object.entries(g).map(([k, l]) => M(k) + ' ×' + l.length + '\n    ' + l.slice(0, 3).map((x) => JSON.stringify(x)).join('\n    ')).join('\n'); }
  if (MODE === 'fu') return K.fu.map((q) => M(JSON.stringify([q[0], q[1].slice(0, 70), q[2].slice(0, 80), q[3], q[4]]))).join('\n');
  return ''; }, MODE);
console.log(r.slice(0, 24000)); await b.close(); process.exit(0)
