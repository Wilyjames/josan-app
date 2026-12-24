// v-woche.mjs <kopie> <daten.json> : offene Schichten der Woche, Fälle, Fristen nach Sorte ; Namen ersetzt
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p0 = await c.newPage(); const p = await oeffne(p0, ''); await p.waitForTimeout(800);
await p.evaluate(() => new Promise((r) => { const t = setInterval(() => { if (!R.laeuft && R.woche()) { clearInterval(t); r(); } }, 100); setTimeout(r, 20000); }));
const r = await p.evaluate(() => {
  const namen = new Set(); for (const m of MA) for (const w of String(m.n).split(/\s+/)) if (w.length > 3 && !/^(dem|von|kein|dieser|eine|einer|mit|nicht)$/i.test(w)) namen.add(w); const nl = [...namen].sort((a, b) => b.length - a.length).map((w) => new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g')); const M = (t) => { t = String(t); for (const x of nl) t = t.replace(x, 'P'); return t.replace(/(P )+P/g, 'P'); };
  const w = R.woche(), J = ZUSATZ.kern.jetzt, K = RE.m.kommt.k, out = [];
  out.push('jetzt ' + uhrM(J) + ' tag ' + KERN.tagVon(J));
  out.push('woche keys ' + Object.keys(w).join(',') + ' n ' + w.woche.length + ' keys ' + Object.keys(w.woche[0]).join(','));
  for (const s of w.woche.filter((s) => s.off > 0)) out.push(M(JSON.stringify([s.o, s.bn, uhrM(s.von), uhrM(s.bis), s.min, s.off, s.z, s.gr, (KOMMT.kfall ? KOMMT.kfall(s.o) : null), OBJ[s.o].k])));
  out.push('opt0 ' + (w.opt.length ? M(JSON.stringify(w.opt[0].wahl.map((x) => [x.o, x.min, uhrM(x.von), x.bes.length, x.fz && x.fz.art]))) : '-'));
  out.push('FALL'); for (const f of FALL) out.push(M(JSON.stringify([f.id, f.t || f.n, f.st, f.haus, f.o, Object.keys(f).join('.')])).slice(0, 330));
  out.push('F.f keys ' + Object.keys(FALL[0].f).join(',')); for (const f of FALL.slice(0, 8)) out.push(M(JSON.stringify([f.id, (f.f.fo || []).slice(0, 3), f.f.er, f.f.t, f.f.x])).slice(0, 600));
  out.push('rot keys '); for (const q of K.h[0].rot) out.push(M(JSON.stringify(q)));
  return out.join('\n'); });
console.log(r.slice(0, 20000)); await b.close(); process.exit(0)
