import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
const S="/tmp/claude-0/s/419036702540/scratchpad"; const b=await bankStarten({karte:S+"/karte-heute.tsv",dist:process.env.DIST,bauen:false}); const q=(s)=>b.db.query(s).then(r=>r.rows,e=>"ERR "+e.message);
console.log(JSON.stringify(await q("select key,length(value::text) l from app_state where key like 'week%' or key like '%woche%' or key in ('state:conf','state:conf2','state:wa') limit 40")));
console.log(JSON.stringify(await q("select w.key, (select string_agg(s.key||'='||(s.value->>'st')||'/'||coalesce(s.value->'snap'->>'u','-'),' ') from jsonb_each(w.value->'schichten') s) x from app_state a,jsonb_each(a.value::jsonb) w where a.key='state:conf2' and (w.key like '21.12%' or w.key like '28.12%' or w.key like '16.11%') limit 40"),null,1));
console.log(JSON.stringify(await q("select value from app_state where key='state:wa'")).slice(0,600));
await b.zu(); process.exit(0);
