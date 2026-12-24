import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p0 = await c.newPage(); const p = await oeffne(p0, ''); await p.waitForTimeout(6000);
const r = await p.evaluate(() => {
  const namen = new Set(); for (const m of MA) for (const w of String(m.n).split(/\s+/)) if (w.length > 3 && !/^(dem|von|kein|dieser|eine|einer|mit)$/i.test(w)) namen.add(w); const nl = [...namen].sort((a, b) => b.length - a.length).map((w) => new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g')); const M = (t) => { t = String(t); for (const x of nl) t = t.replace(x, 'P'); return t.replace(/(P )+P/g, 'P'); };
  const J = (x, n = 900) => M(JSON.stringify(x)).slice(0, n), out = [];
  const K = RE.m.kommt.k; out.push('K.wo ' + J(K.wo)); out.push('hUhr ' + J(K.hUhr)); out.push('n3 ' + J(KOMMT && ZUSATZ.kom.n3, 1800)); out.push('schein ' + J(ZUSATZ.kern.schein, 600)); out.push('kern.p[0] ' + J(ZUSATZ.kern.p && ZUSATZ.kern.p[0], 700)); out.push('p n=' + (ZUSATZ.kern.p || []).length);
  const w = R.woche(); out.push('woche keys ' + Object.keys(w).join(',')); const l = w.woche.filter((s) => s.off > 0); out.push('offen ' + l.length); l.forEach((s) => out.push('  ' + J({ bn: s.bn, von: uhrM(s.von), bis: uhrM(s.bis), min: s.min, off: s.off, z: s.z, gr: s.gr, nur: s.nur, fall: (KOMMT.kfall(s.o) || ''), obj: OBJ[s.o].n, k: OBJ[s.o].k, u: OBJ[s.o].u, g: OBJ[s.o].g, w: OBJ[s.o].w }, 700)));
  out.push('woche nach z ' + J(w.woche.reduce((a, s) => { a[s.z] = (a[s.z] || 0) + 1; return a; }, {})));
  out.push('gares ' + J(KOMMT.jeHeute() && KOMMT.jeHeute().gares.map((g) => ({ nr: g.nr, h: (g.horizonte || []).map((h) => [h.titel, h.wert, h.spanne, h.geprueft]) })), 1500));
  out.push('MA[0] ' + J(Object.keys(MA[0]))); out.push('MA funk ' + J(MA.slice(0, 3).map((m) => m.f || m.fn || m.k), 300)); out.push('fall ids ' + FALL.map((f) => f.id).join(' ')); out.push('kern.faelle ' + Object.keys(ZUSATZ.kern.faelle).join(' ')); out.push('lager ' + J(K.fr.slice(0, 2).map((q) => OBJ[q[5][2]]), 900));
  return out.join('\n'); });
console.log(r); await b.close(); process.exit(0)
