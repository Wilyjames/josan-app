// griffe.mjs <kopie> <daten> : je Fall die Handgriffe seiner Dinge (Text → Bildschirm), ohne Namen
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p0 = await c.newPage(); const p = await oeffne(p0, ''); await p.waitForTimeout(600);
const r = await p.evaluate(() => faelle().map(f => { const Z = ZUSATZ.gesten, m = {}; const s = KLAR.offen(f)[0]; [...(s && s.d >= 0 ? [s.d] : []), ...f.f.ob].forEach((d, k) => { const o = OBJ[d]; if (!o) return; (o.h || []).forEach((t, i) => { const z = GESTEN.ziel(d, i); const w = z != null ? Z.z[z][1] + (Z.z[z][2] ? '*' : '') : '–'; const key = t + ' → ' + w + ' [' + o.a + ']'; m[key] = (m[key] || 0) + 1; }); }); return KLAR.sorte(f) + ' (ob ' + f.f.ob.length + '): ' + Object.entries(m).slice(0, 9).map(([k, n]) => k + ' ×' + n).join(' | '); }));
console.log(r.join('\n')); await b.close(); process.exit(0)
