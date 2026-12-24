import { sql } from './st-oeffnen.mjs';
// Form einer besetzten Schicht der Staging-Wochen, Namen geschwärzt
const TAG = process.argv[2];
const k = (await sql(`select u.id from profiles p join auth.users u on u.id=p.id where p.drole='chefin' and u.email like '%.invalid' order by u.email limit 1`))[0].id;
const r = await sql(`begin; select set_config('request.jwt.claims', '{"sub":"${k}","role":"authenticated"}', true); set local role authenticated; select public.plan_woche_lesen('${TAG}') r; commit;`);
const w = r.map((x) => x.r).find(Boolean); const sd = await sql(`select value from app_state where key='app:stammdaten'`); let v = sd[0].value; if (typeof v === 'string') v = JSON.parse(v); const N = (v.mitarbeiter || []).map((m) => m.name);
let s = JSON.stringify(w.woche.blocks.map((b) => ({ a: b.a ? '(Adresse)' : '', t: b.t, d: b.d.slice(0, 2), p: b.p.slice(0, 2), m: b.m.slice(0, 1) }))); for (const n of N) s = s.split(n).join('NN'); console.log(s.slice(0, 5000));
