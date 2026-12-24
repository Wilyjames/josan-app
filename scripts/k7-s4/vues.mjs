// K7 · S4 — les 3 vues qui lisent avec les droits du propriétaire : par profil, ce qu'elles rendent aujourd'hui et ce qu'elles
// rendraient en security_invoker. Données inventées, tout est annulé.
import { weltHolen } from "../planspiel-abnahme-1222/bank.mjs";
const db = await weltHolen(); const q = async (s, p) => (await db.query(s, p)).rows;
await db.exec("set session_replication_role = replica");
for (const t of ["ma_dokumente", "dokument_typen", "agg_kosten_baustelle", "baustellen", "mitarbeiter"]) for (const k of await q("select conname n from pg_constraint where conrelid=('public.'||$1)::regclass and contype='c'", [t])) await db.exec(`alter table public.${t} drop constraint "${k.n}"`);
const mid = (await q("select id from public.mitarbeiter limit 1"))[0]?.id || (await q("insert into public.mitarbeiter (id, name) values (gen_random_uuid(), 'Bank Vue') returning id"))[0].id;
const normal = (await q("select e.enumlabel l from pg_enum e join pg_type t on t.oid=e.enumtypid where t.typname='dokument_kategorie' and e.enumlabel<>'medizinisch' limit 1"))[0].l;
for (const [kat, name] of [[normal, "k7 normal"], ["medizinisch", "k7 med"]]) {
  const t = (await q("insert into public.dokument_typen (id, name, kategorie) values (gen_random_uuid(), $1, $2) returning id", [name, kat]))[0].id;
  await db.query("insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, status) values (gen_random_uuid(), $1, $2, 'gueltig')", [mid, t]).catch((e) => console.log("pose", e.message.slice(0, 90)));
}
const bid = (await q("select id from public.baustellen limit 1"))[0]?.id;
if (bid) await db.query("insert into public.agg_kosten_baustelle (baustelle_id, tag, lohn, kraftstoff, material, sonstige, erloes) values ($1, current_date, 1, 1, 1, 1, 9)", [bid]).catch((e) => console.log("pose agg", e.message.slice(0, 90)));
await db.exec("set session_replication_role = origin");
const pro = await q("select id, email, coalesce(drole, role::text) r from public.profiles order by 3, 2");
const lire = async (p, v, invoker) => { await db.exec("begin"); try {
    if (invoker) await db.exec(`alter view public.${v} set (security_invoker = true)`);
    await db.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub: p.id, email: p.email, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = await q(`select to_jsonb(x)::text t from public.${v} x order by 1`); return { n: r.length, t: r.map((x) => x.t).join("\n") };
  } catch (e) { return { n: e.code, t: e.code }; } finally { await db.exec("rollback"); } };
for (const v of ["ma_dokumente_meta", "mitarbeiter_bewertung", "stats_rentabilitaet_baustelle"]) {
  const voit = [], change = [];
  for (const p of pro) { const a = await lire(p, v, false), b = await lire(p, v, true); if (a.n > 0) voit.push(`${p.r}:${a.n}`); if (a.t !== b.t) change.push(`${p.r}:${a.n}→${b.n}`); }
  console.log("@@", v, "| comptes", pro.length, "| lisent aujourd'hui :", voit.join(" ") || "personne", "| différent en security_invoker :", change.join(" ") || "personne");
  console.log("@@   écriture accordée à authenticated :", JSON.stringify((await q(`select has_table_privilege('authenticated','public.${v}','select') s, has_table_privilege('authenticated','public.${v}','insert') i, has_table_privilege('authenticated','public.${v}','update') u, has_table_privilege('authenticated','public.${v}','delete') d, has_table_privilege('anon','public.${v}','select') anon`))[0]));
}
await db.close(); process.exit(0);
