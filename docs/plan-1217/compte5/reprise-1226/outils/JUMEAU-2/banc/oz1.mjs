import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
const S="/tmp/claude-0/s/419036702540/scratchpad"; const b=await bankStarten({karte:S+"/karte-heute.tsv",dist:process.env.DIST,bauen:false}); const q=(s)=>b.db.query(s).then(r=>r.rows,e=>"ERR "+e.message);
console.log(JSON.stringify(await q("select key from app_state where key like '%28.12%'")));
{ const r=(await q("select value::text v from app_state where key like 'plan:week:28.12%'"))[0].v; let i=-1; while((i=r.indexOf("Hanno",i+1))>=0) console.log(r.slice(Math.max(0,i-160),i+60)); }
await b.zu(); process.exit(0);
