// K7 · S4 — quelles fonctions PostgreSQL intègre aujourd'hui dans la requête (le « set » le leur interdirait).
import fs from "node:fs";
import { weltHolen } from "../planspiel-abnahme-1222/bank.mjs";
const db = await weltHolen(); const q = async (s, p) => (await db.query(s, p)).rows;
await db.exec(fs.readFileSync("supabase/rollback/20261224007000_search_path_fixe_1224_inverse.sql", "utf8"));
for (const f of await q(`select p.oid::regprocedure::text s, p.proname n, l.lanname l, p.proisstrict st, array(select format_type(t,null) from unnest(p.proargtypes) with ordinality u(t,o) order by o) t from pg_proc p join pg_namespace ns on ns.oid=p.pronamespace join pg_language l on l.oid=p.prolang where ns.nspname='public' and not exists (select 1 from pg_depend e where e.objid=p.oid and e.deptype='e') and not coalesce(array_to_string(p.proconfig,',') ~ 'search_path', false) order by 1`)) {
  let integre = false;
  if (f.l === "sql") {
    const cols = f.t.map((t, i) => `null::${t} a${i}`).join(", ") || "1 a0";
    const plan = (await q(`explain (verbose, costs off) select public.${f.n}(${f.t.map((_, i) => "t.a" + i).join(", ")}) from (select ${cols} offset 0) t`)).map((r) => r["QUERY PLAN"]);
    integre = !plan[1].includes(f.n + "(");
  }
  console.log("T " + (integre ? "integree" : "appelee") + " " + f.l + " " + f.s);
}
await db.close(); process.exit(0);
