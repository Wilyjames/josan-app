import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p0 = await c.newPage(); const p = await oeffne(p0, ''); await p.waitForTimeout(800);
await p.evaluate(() => new Promise((r) => { const t = setInterval(() => { if (!R.laeuft && R.woche()) { clearInterval(t); r(); } }, 100); setTimeout(r, 20000); }));
const r = await p.evaluate(() => {
  const namen = new Set(); for (const m of MA) for (const w of String(m.n).split(/\s+/)) if (w.length > 3 && !/^(dem|von|kein|dieser|eine|einer|mit|nicht)$/i.test(w)) namen.add(w); const nl = [...namen].sort((a, b) => b.length - a.length).map((w) => new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g')); const M = (t) => { t = String(t); for (const x of nl) t = t.replace(x, 'P'); return t.replace(/(P )+P/g, 'P'); };
  const w = R.woche(), J = ZUSATZ.kern.jetzt, K = RE.m.kommt.k, out = [], z = {};
  out.push('profil ' + S.profil + ' faelle ' + faelle().map((f) => f.id).join(' '));
  for (const s of w.woche) { const k = s.z + '|' + (s.gr || []).map((x) => x.replace(/\d+/g, '#').slice(0, 50)).join('+') + '|' + s.nur; (z[k] = z[k] || []).push(s.bn + ' ' + uhrM(s.von).slice(0, 15)); } out.push(...Object.entries(z).map(([k, l]) => M(k) + ' ×' + l.length + ' ' + l.slice(0, 4).join('; ')));
  out.push('lage ' + JSON.stringify(w.lage).slice(0, 300)); out.push('bed ' + M(JSON.stringify(w.bed)).slice(0, 900));
  const x = w.woche.find((s) => s.o === 94); out.push('o94 ' + M(JSON.stringify(x))); out.push('obj94 ' + M(JSON.stringify(OBJ[94])).slice(0, 900));
  const g = {}; for (const q of K.fr) { const o = q[5] ? OBJ[q[5][2]] : null, k = q[3].slice(0, 10) + ' ' + q[0] + '/' + (o ? o.a : '-'); (g[k] = g[k] || []).push(q); } out.push(...Object.entries(g).map(([k, l]) => k + ' ×' + l.length + ' ' + M(l[0][1]).slice(0, 60) + ' | ' + M(l[0][2]).slice(0, 110) + ' | ' + l[0][4]));
  out.push('h.li ' + K.h.map((h) => h.k + ':' + h.li.length + ':' + h.bis).join(' ')); return out.join('\n'); });
console.log(r.slice(0, 14000)); await b.close(); process.exit(0)
