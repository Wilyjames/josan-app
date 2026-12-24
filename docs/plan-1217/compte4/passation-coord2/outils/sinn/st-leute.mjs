import { sql } from './st-oeffnen.mjs';
const r = await sql(`select value from app_state where key='app:stammdaten'`); let v = r[0].value; if (typeof v === 'string') v = JSON.parse(v);
const M = v.mitarbeiter || []; const T = /test|probe|essai|demo|v10|m3|lauf|muster|dummy|fiktiv|beispiel/i;
console.log('Stammdaten Mitarbeiter', M.length, 'Felder', Object.keys(M[0] || {}).join(','));
const t = M.filter((m) => T.test(m.name || '')); console.log('Testnamen', t.length); for (const m of t.slice(0, 40)) console.log(' -', m.name, '|', JSON.stringify(m.funktion || m.funktionen || m.fkt || '').slice(0, 80), '| status', m.status || m.aktiv || '', '| start', m.start ? 'ja' : 'nein', '| id', String(m.id).slice(0, 8));
const p = await sql(`select count(*) n, count(*) filter (where u.email like '%.invalid') t, count(p.mitarbeiter_id) mit_ma from profiles p join auth.users u on u.id=p.id`); console.log(JSON.stringify(p));
const q = await sql(`select p.drole, count(*) n, count(p.mitarbeiter_id) mit_ma from profiles p join auth.users u on u.id=p.id where u.email like '%.invalid' group by 1 order by 1`); console.log(JSON.stringify(q));
const z = await sql(`select m.id, m.name from mitarbeiter m join profiles p on p.mitarbeiter_id = m.id join auth.users u on u.id = p.id where u.email like '%.invalid'`).catch((e) => [{ fehler: String(e.message).slice(0, 200) }]); console.log('Testkonten mit Mitarbeiter', z.length, z.map((x) => T.test(x.name || '') ? x.name : '(kein Testname)').join(', '));
