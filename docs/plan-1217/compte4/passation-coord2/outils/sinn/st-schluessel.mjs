// STAGING: liest die drei Schalter der Probe ; mit „aus“ stellt es sie auf „aus“ (vor der Probe gab es sie nicht, die App liest beides gleich). Löscht nichts.
import { sql } from './st-oeffnen.mjs';
const K = ['planspiel:fassung_geste_1223', 'planspiel:fassung_einstellen_1223', 'planspiel:fassung_stopp_1223'];
const lies = async () => { const r = await sql("select pg_typeof(value)::text art, value from app_config where key = 'read_from'"); const v = typeof r[0].value === 'string' ? JSON.parse(r[0].value) : r[0].value; return { art: r[0].art, zahl: Object.keys(v).length, drei: K.map((k) => k.replace('planspiel:fassung_', '') + '=' + (k in v ? v[k] : 'fehlt')) }; };
console.log('vorher', JSON.stringify(await lies()));
if (process.argv[2] === 'aus') { const j = JSON.stringify(Object.fromEntries(K.map((k) => [k, 'aus']))); await sql(`update app_config set value = value || '${j}'::jsonb where key = 'read_from'`); console.log('nachher', JSON.stringify(await lies())); }
