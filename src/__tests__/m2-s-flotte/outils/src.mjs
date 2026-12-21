import fs from "node:fs";
import { basisAufbauen } from "../../droits-fuites/_basis.js";
const db = await basisAufbauen();
const r = await db.query("select p.proname, pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.prokind='f'");
for (const x of r.rows) fs.writeFileSync(process.argv[2] + "/" + x.proname + ".sql", x.d);
const t = await db.query("select c.relname, string_agg(a.attname || ' ' || format_type(a.atttypid,a.atttypmod) || case when a.attnotnull then ' NN' else '' end, E'\n  ' order by a.attnum) cols from pg_class c join pg_namespace n on n.oid=c.relnamespace join pg_attribute a on a.attrelid=c.oid and a.attnum>0 and not a.attisdropped where n.nspname='public' and c.relkind in ('r','v') group by 1");
for (const x of t.rows) fs.writeFileSync(process.argv[2] + "/T_" + x.relname + ".txt", "  " + x.cols + "\n");
console.log(r.rows.length, t.rows.length);
