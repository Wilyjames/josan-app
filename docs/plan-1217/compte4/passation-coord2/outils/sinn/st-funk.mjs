import { sql } from './st-oeffnen.mjs';
const r = await sql(`select value from app_state where key='app:stammdaten'`); let v = r[0].value; if (typeof v === 'string') v = JSON.parse(v);
const M = v.mitarbeiter || [], c = {}; for (const m of M) for (const f of [].concat(m.funktionen || [])) c[f] = (c[f] || 0) + 1; console.log('Funktionen in den Stammdaten', JSON.stringify(c)); console.log('ohne Funktion', M.filter((m) => !(m.funktionen || []).length).length);
console.log('Schlüssel der Stammdaten', Object.keys(v).join(','));
const k = await sql(`select key, length(value::text) n, version from app_state where key like 'state:%' or key like 'app:%' order by key`); console.log(k.map((x) => `${x.key}(${x.n})`).join(' '));
const s = await sql(`select funktion, count(*) n from schicht_zeilen where coalesce(funktion,'')<>'' group by 1 order by 2 desc limit 20`); console.log(JSON.stringify(s));
