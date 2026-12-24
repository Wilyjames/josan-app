import { sql } from './st-oeffnen.mjs';
const TAG = process.argv[2] || '21.12-27.12.26';
const k = (await sql(`select u.id from profiles p join auth.users u on u.id=p.id where p.drole='chefin' and u.email like '%.invalid' order by u.email limit 1`))[0].id;
const r = await sql(`begin; select set_config('request.jwt.claims', '{"sub":"${k}","role":"authenticated"}', true); set local role authenticated; select public.plan_woche_lesen('${TAG}') r; commit;`).catch((e) => ({ fehler: String(e.message) }));
if (r.fehler) { console.log(r.fehler); process.exit(1); }
const w = (Array.isArray(r) ? r : []).map((x) => x.r).find(Boolean); if (!w) { console.log(JSON.stringify(r).slice(0, 500)); process.exit(1); }
console.log('Schlüssel', Object.keys(w).join(','), '| gelesen', JSON.stringify(w.gelesen || null).slice(0, 300)); const x = w.woche; console.log('Woche', Object.keys(x).join(','), 'Blöcke', (x.blocks || []).length);
for (const [i, b] of (x.blocks || []).entries()) { console.log('Block', i, Object.keys(b).join(','), 'Titel', JSON.stringify(b.titles || b.t || '').slice(0, 200)); console.log(JSON.stringify(b).slice(0, 1500)); }
console.log(JSON.stringify(x).slice(0, 600));
