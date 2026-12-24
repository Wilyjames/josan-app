import { weltHolen } from "../planspiel-abnahme-1222/bank.mjs";
const db = await weltHolen();
for (const r of (await db.query(`select p.oid::regprocedure::text s from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and not exists (select 1 from pg_depend e where e.objid=p.oid and e.deptype='e') and not coalesce(array_to_string(p.proconfig,',') ~ 'search_path', false) order by 1`)).rows) console.log("S " + r.s);
await db.close(); process.exit(0);
