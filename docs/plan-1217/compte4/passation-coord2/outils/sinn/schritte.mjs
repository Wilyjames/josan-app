// schritte.mjs <kopie> <daten> <regex> : Schritte eines Falls (Namen ersetzt)
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT, RX = '.'] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p0 = await c.newPage(); const p = await oeffne(p0, ''); await p.waitForTimeout(600);
const r = await p.evaluate((rx) => { const namen = new Set(); for (const m of MA) for (const w of String(m.n).split(/\s+/)) if (w.length > 2) namen.add(w); const nl = [...namen].sort((a, b) => b.length - a.length).map((w) => new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi')); const M = (t) => { t = String(t); for (const x of nl) t = t.replace(x, 'P'); return t; };
  return FALL.filter(f => new RegExp(rx).test(f.id)).map(f => M(f.id.slice(0, 20) + ' wt=' + f.f.wt + '\n' + f.s.map(s => '  ' + s.art + ' z=' + s.z + ' d=' + s.d + ' | l=' + s.l + ' | t=' + s.t + ' | x=' + s.x + ' | r=' + (s.r || []).slice(0, 4).map(q => q.n + ':' + q.t + ':' + q.e).join(' ;; ')).join('\n'))); }, RX);
console.log(r.join('\n')); await b.close(); process.exit(0)
