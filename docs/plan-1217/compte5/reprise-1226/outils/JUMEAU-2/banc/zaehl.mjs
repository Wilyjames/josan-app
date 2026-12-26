import fs from "node:fs"; import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
const S="/tmp/claude-0/s/419036702540/scratchpad"; const b=await bankStarten({karte:S+"/karte-prod.tsv",dist:process.env.DIST,bauen:false}); const q=(s)=>b.db.query(s).then(r=>r.rows,e=>"ERR "+e.message);
console.log("ev", JSON.stringify(await q("select table_name,string_agg(column_name||':'||data_type,',') c from information_schema.columns where table_schema='public' and table_name in ('event_log','eventlog','app_events') group by 1")));
console.log("ks", JSON.stringify(await q("select key, jsonb_typeof(value::jsonb) t from app_state where key ~ 'eventlog'")));
if (process.argv[2]) for (const s of fs.readFileSync(process.argv[2],"utf8").split(/;\s*\n/).filter(x=>x.trim())) console.log(">>", JSON.stringify(await q(s)));
await b.zu(); process.exit(0);
