import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT, N = '3'] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p0 = await c.newPage(); const p = await oeffne(p0, ''); await p.waitForTimeout(400);
const r = await p.evaluate((N) => {
  const namen = new Set(); for (const m of MA) for (const w of String(m.n).split(/\s+/)) if (w.length > 3 && !/^(dem|von|kein|dieser|eine|einer|mit)$/i.test(w)) namen.add(w); const nl = [...namen].sort((a, b) => b.length - a.length).map((w) => new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g')); const M = (t) => { t = String(t); for (const x of nl) t = t.replace(x, 'P'); return t.replace(/(P )+P/g, 'P'); };
  const out = []; out.push('Tage: ' + TAGL.map((q) => q.t + ' ' + q.n).join(' · ') + ' | N ' + FAKT.length); out.push('Felder: ' + Object.keys(FAKT[0]).join(','));
  for (const t of TAGL.slice(-N)) { const l = FAKT.filter((f) => f.tag === t.t), g = {}; l.forEach((f) => { const k = f.a; (g[k] = g[k] || []).push(f); }); out.push('=== ' + t.t + ' (' + l.length + ')'); Object.entries(g).sort((a, b) => b[1].length - a[1].length).forEach(([k, q]) => { out.push('  ' + k + ' ×' + q.length + ' c:' + q[0].c + ' | ' + q.slice(0, 3).map((f) => f.z + ' «' + M(f.l).slice(0, 110) + '» wer=' + (f.wer ? 'P' : '-') + ' b=' + f.b + ' d=' + f.d + ' m=' + f.m).join(' || ')); }); }
  return out.join('\n'); }, +N);
console.log(r.slice(0, 16000)); await b.close(); process.exit(0)
