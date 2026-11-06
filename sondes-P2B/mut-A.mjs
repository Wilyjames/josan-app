import fs from "node:fs"; import {execSync} from "node:child_process";
const W=process.argv[2]; const M="supabase/migrations/20261106150351_rappels_push_aktivitaet.sql", RB="docs/AUTOPILOT/VT2609/LAUF-4/RAPPELS-PUSH/rollback-150350.sql";
const T="src/__tests__/rappels-push/push-abdeckung-pglite.test.js";
const L=[["S6 max→min",M,"select max(greatest(","select min(greatest("],
["S8 sans refreshed_at",M,"nullif(to_jsonb(s) ->> 'refreshed_at', '')::timestamptz,","null::timestamptz,"],
["S9 sans updated_at",M,"nullif(to_jsonb(s) ->> 'updated_at', '')::timestamptz))","null::timestamptz))"],
["S10 security invoker (1re fn)",M,"stable\nsecurity definer\nset search_path = public, pg_temp\nas $$","stable\nsecurity invoker\nset search_path = public, pg_temp\nas $$"],
["R5 rollback réécrit les retirées",RB,"where typ = 'push_fehlt' and zurueckgezogen_am is null;","where typ = 'push_fehlt';"]];
for (const [n,f,a,b] of L){const o=fs.readFileSync(`${W}/${f}`,"utf8"); if(!o.includes(a)){console.log(n,"NON APPLIQUÉ");continue;} fs.writeFileSync(`${W}/${f}`,o.replace(a,b));
 let r; try{execSync(`npx vitest run ${T}`,{cwd:W,stdio:"pipe",env:{...process.env,TZ:"Europe/Berlin"}}); r="SURVIT";}catch(e){r="TUÉ ("+(String(e.stdout).match(/Tests\s+(\d+ failed)/)||[])[1]+")";}
 fs.writeFileSync(`${W}/${f}`,o); console.log(n,"→",r);}
