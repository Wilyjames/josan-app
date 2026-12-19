// applique un fichier SQL sur un ref (Management API), puis l'inscrit dans schema_migrations
import { readFileSync } from 'node:fs';
const [ref, file, version, name] = process.argv.slice(2);
const sql = readFileSync(file, 'utf8');
const q = async (query) => { const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {method:'POST', headers:{Authorization:`Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`,'Content-Type':'application/json'}, body: JSON.stringify({query})}); return [r.status, (await r.text()).slice(0,800)]; };
let [s, t] = await q(sql); console.log('apply', s, t);
if (s >= 300) process.exit(1);
[s, t] = await q(`insert into supabase_migrations.schema_migrations(version, name) values ('${version}', '${name}') on conflict do nothing`); console.log('record', s, t);
