// liest NUR (select) die Speicher, die der Lohnvergleich braucht, in zwei Dateien ausserhalb des Depots ; druckt nur Anzahl und Grösse
import fs from 'node:fs';
const ref = 'uvtruhrykxkvjutbzkup', Z = process.argv[2];
const q = async (sql) => { const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, { method: 'POST', headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: sql, read_only: true }) }); const t = await r.text(); if (!r.ok) throw new Error(r.status + ' ' + t.slice(0, 160)); return JSON.parse(t); };
const EINZELN = ['plan:index', 'app:stammdaten', 'state:lohnsaetze', 'state:lohnkonfig', 'state:conf', 'state:conf2', 'state:ist', 'state:zeitbefunde', 'state:antraege', 'state:verwaltung', 'state:nachweis', 'state:azkkorrektur', 'state:azkeinstellungen', 'state:buero', 'state:buerokonfig', 'state:monatsabschluss'];
const keys = {};
for (const x of await q(`select key, value from public.app_state where key in (${EINZELN.map((k) => `'${k}'`).join(',')})`)) keys[x.key] = x.value;
const wochen = (await q(`select key from public.app_state where key like 'plan:week:%' order by 1`)).map((x) => x.key);
for (let i = 0; i < wochen.length; i += 5) for (const x of await q(`select key, value from public.app_state where key in (${wochen.slice(i, i + 5).map((k) => `'${k.replace(/'/g, "''")}'`).join(',')})`)) keys[x.key] = x.value;
const karte = (await q(`select value from public.app_config where key = 'read_from'`))[0].value;
const lies = (v) => { if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch { return v; } };
for (const k of Object.keys(keys)) keys[k] = lies(keys[k]);
fs.writeFileSync(Z + '/sicherung.json', JSON.stringify({ keys }), { mode: 0o600 }); fs.writeFileSync(Z + '/karte.json', JSON.stringify(lies(karte)), { mode: 0o600 });
const sd = keys['app:stammdaten'] || {}, l = (sd.mitarbeiter || []).filter(Boolean);
console.log(JSON.stringify({ speicher: Object.keys(keys).length, wochen: wochen.length, fehlen: EINZELN.filter((k) => !(k in keys)), typen: Object.fromEntries(['app:stammdaten', 'state:lohnsaetze', 'plan:index'].map((k) => [k, Array.isArray(keys[k]) ? 'liste ' + keys[k].length : typeof keys[k]])), leute: l.length, mitVerlauf: l.filter((m) => (m.vertragVerlauf || []).length).length, schalter: Object.keys(lies(karte)).length, lohnIstVertrag: lies(karte)['lohn:vertrag_ab_datum_1223'] }));
