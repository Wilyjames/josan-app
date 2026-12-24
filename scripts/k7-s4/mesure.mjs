// K7 · S4 — ce que coûte `set search_path` sur les fonctions que la migration touche, et ce qu'elle ne change pas.
//   BANK_TMP=<d> node scripts/k7-s4/mesure.mjs <migration.sql> [inverse.sql]
import fs from "node:fs";
import { weltHolen } from "../planspiel-abnahme-1222/bank.mjs";
const [mig, inv] = process.argv.slice(2);
const db = await weltHolen(); const q = async (s, p) => (await db.query(s, p)).rows;
const bild = async () => (await q(`select md5(string_agg(p.oid::regprocedure::text||'|'||md5(p.prosrc)||'|'||p.provolatile::text||p.prosecdef::text||p.proisstrict::text||p.proparallel::text||'|'||coalesce(p.proacl::text,'')||'|'||pg_get_userbyid(p.proowner), ';' order by p.oid)) m,
  count(*) filter (where not coalesce(array_to_string(p.proconfig,',') ~ 'search_path', false))::int ohne from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and not exists (select 1 from pg_depend e where e.objid=p.oid and e.deptype='e')`))[0];
await db.exec("set session_replication_role = replica");
await db.exec(`insert into public.event_log (am, typ, domaene, aktion, ref_text, payload, demo) select now() - (g||' seconds')::interval, 'app.x', 'app', case when g%20=0 then 'dokument_ablauf' when g%31=0 then 'mitarbeiter_geaendert' else 'plan_geaendert' end, 'r'||g, '{"details":{"feld":"name"}}', false from generate_series(1,20000) g`);
await db.exec("set session_replication_role = origin");
const tl = (await q("select id, email from public.profiles where drole='teamleiter'"))[0];
const keys = (await q("select key from public.app_state order by key")).map((r) => r.key);
const ma = (await q("select id, email from public.profiles where drole is null and mitarbeiter_id is not null order by email"))[0];
const alsMa = async (fn) => { await db.exec("begin"); await db.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub: ma.id, email: ma.email, role: "authenticated" })]); await db.exec("set local role authenticated"); try { return await fn(); } finally { await db.exec("rollback"); } };
const als = async (fn) => { await db.exec("begin"); await db.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub: tl.id, email: tl.email, role: "authenticated" })]); await db.exec("set local role authenticated"); try { return await fn(); } finally { await db.exec("rollback"); } };
const FAELLE = {
  "100 000 × app_state_grundschluessel": () => q("select count(public.app_state_grundschluessel('demo:state:lohn:'||g)) n from generate_series(1,100000) g"),
  "20 000 × app_state_ist_lohn": () => q("select count(*) filter (where public.app_state_ist_lohn('state:x'||g)) n from generate_series(1,20000) g"),
  "20 000 × app_state_fn_gross": () => q("select count(public.app_state_fn_gross(' 100  si '||g)) n from generate_series(1,20000) g"),
  "toutes les clés × app_state_lesbar (×3)": () => als(async () => { let n = 0; for (let i = 0; i < 3; i++) n = (await q("select count(*) filter (where public.app_state_lesbar(k)) n from unnest($1::text[]) k", [keys]))[0].n; return [{ n }]; }),
  "Mitarbeiter : sa part des magasins (×5)": () => alsMa(async () => { let r; for (let i = 0; i < 5; i++) r = await q("select md5(string_agg(coalesce(public.app_state_eigen_lesen(k) ->> 'value', '-'), '|' order by k)) n from unnest($1::text[]) k", [keys.filter((k) => !/^file:|^foto:/.test(k))]); return r; }),
  "historique : 20 000 lignes sous la politique": () => als(() => q("select count(*)::int n from public.event_log")),
};
async function messen() { const aus = {}; for (const [was, f] of Object.entries(FAELLE)) { const t = []; let r; for (let i = 0; i < 5; i++) { const a = performance.now(); r = await f(); t.push(performance.now() - a); } t.sort((a, b) => a - b); aus[was] = { ms: Math.round(t[2]), n: JSON.stringify(r[0]) }; } return aus; }
if (inv) await db.exec(fs.readFileSync(inv, "utf8"));   // le monde du banc joue toutes les migrations : on repart d'avant
const vorher = await bild(), a = await messen();
await db.exec(fs.readFileSync(mig, "utf8"));
const nachher = await bild(), b = await messen();
for (const was of Object.keys(FAELLE)) console.log("@@", was, "| avant", a[was].ms, "ms | après", b[was].ms, "ms | réponse", a[was].n === b[was].n ? "identique" : `DIFFÈRE ${a[was].n} ${b[was].n}`);
console.log("@@ sans search_path", vorher.ohne, "→", nachher.ohne, "| corps, droits, volatilité, propriétaire :", vorher.m === nachher.m ? "identiques" : "CHANGÉS");
await db.exec(fs.readFileSync(mig, "utf8")); console.log("@@ rejouée : ok");
if (inv) { await db.exec(fs.readFileSync(inv, "utf8")); const c = await bild(); console.log("@@ après l'inverse : sans search_path", c.ohne, c.m === vorher.m ? "identique à avant" : "DIFFÉRENT"); }
await db.close(); process.exit(0);
