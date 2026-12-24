// struktur.mjs <kopie> <daten.json> <regex-id> : Aufbau eines Falls, Namen von Menschen ersetzt
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT, RE_ = 'niemand', MAX = '7000'] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p0 = await c.newPage(); const p = await oeffne(p0, ''); await p.waitForTimeout(500);
const r = await p.evaluate((re) => { const f = FALL.find((x) => new RegExp(re).test(x.id)); if (!f) return 'keiner'; let t = JSON.stringify(f, null, 1); const namen = new Set(); for (const m of MA) { for (const w of String(m.n).split(/\s+/)) if (w.length > 2) namen.add(w); } for (const w of [...namen].sort((a, b) => b.length - a.length)) t = t.replace(new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'), 'P'); return t; }, RE_);
console.log(String(r).slice(0, +MAX)); await b.close(); process.exit(0)
