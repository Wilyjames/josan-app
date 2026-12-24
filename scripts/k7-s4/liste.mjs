import { weltHolen } from "../planspiel-abnahme-1222/bank.mjs";
const db = await weltHolen(); const q = async (s) => (await db.query(s)).rows;
const r = await q(`select p.proname n, pg_get_function_identity_arguments(p.oid) a, l.lanname l, p.provolatile v, p.prosecdef d, p.prokind k, p.proisstrict s, p.proretset rs,
  (select count(*) from pg_policies x where coalesce(x.qual,'')||coalesce(x.with_check,'') ~ ('\\y'||p.proname||'\\s*\\('))::int pol,
  (select count(*) from pg_trigger t where t.tgfoid=p.oid)::int trg,
  (select count(*) from pg_proc o join pg_namespace m on m.oid=o.pronamespace where m.nspname='public' and o.oid<>p.oid and o.prosrc ~ ('\\y'||p.proname||'\\s*\\('))::int rufer,
  (select count(*) from pg_index i where pg_get_indexdef(i.indexrelid) ~ ('\\y'||p.proname||'\\s*\\('))::int idx,
  (select count(*) from pg_views v where v.schemaname='public' and v.definition ~ ('\\y'||p.proname||'\\s*\\('))::int sichten,
  p.prosrc src
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace join pg_language l on l.oid=p.prolang
  where n.nspname='public' and not exists (select 1 from pg_depend e where e.objid=p.oid and e.deptype='e') and not coalesce(array_to_string(p.proconfig,',') ~ 'search_path', false) order by 1,2`);
console.log("ZAHL", r.length);
for (const x of r) console.log("F", x.n, "(" + x.a.slice(0, 60) + ")", x.l, x.v, x.d ? "DEFINER" : "", "pol", x.pol, "trg", x.trg, "rufer", x.rufer, "idx", x.idx, "vues", x.sichten, "|", x.src.replace(/\s+/g, " ").slice(0, 110));
console.log("SICHT", JSON.stringify(await q(`select c.relname, c.reloptions, pg_get_userbyid(c.relowner) o, has_table_privilege('authenticated', c.oid, 'select') s from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('v','m') and not coalesce(array_to_string(c.reloptions,',') ~ 'security_invoker=(true|on)', false) order by 1`)));
await db.close(); process.exit(0);
