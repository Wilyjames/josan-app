// wt-blick.mjs <kopie> <daten> : Struktur von f.f.wt, f.f.lt, f.s (nur Formen und Anzahlen, keine Namen)
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p0 = await c.newPage();
const p = await oeffne(p0, ''); await p.waitForTimeout(800);
const r = await p.evaluate(() => FALL.map(f => { const t = v => v == null ? String(v) : Array.isArray(v) ? '[' + v.length + (v.length ? ':' + t(v[0]) : '') + ']' : typeof v === 'object' ? '{' + Object.keys(v).join(',') + '}' : typeof v === 'string' ? 's' + v.length : typeof v + ':' + v; return { id: f.id.replace(/-.*$/, ''), wt: t(f.f.wt), lt: t(f.f.lt), n: f.n, s: f.s.map(s => [s.art, s.z.replace(/[A-Z][a-z]+ [A-Z][a-z]+/g, 'NN'), s.d === undefined ? '-' : String(s.d).length].join('|')), fo: f.f.fo.length, ob: f.f.ob && f.f.ob.length }; }));
for (const q of r) console.log(q.id, '| wt', q.wt, '| lt', q.lt, '| n', q.n, '| fo', q.fo, '| ob', q.ob, '|', q.s.join(' ; ').slice(0, 260));
await b.close(); process.exit(0)
