// C2-ROLLEN16 · Wer kann am Server « Ja » und « Nein » zu einem Auftrag des Zwillings sagen ? 16 Profile, erfundene Welt, jeder Ruf geht zurück.
//   BANK_TMP=<Ordner> KARTE=<CLES-PROD.tsv> node scripts/c2-rollen16/auftrag-ja-bank.mjs
import { weltHolen, KONTEN, kartelesen } from "../planspiel-abnahme-1222/bank.mjs";
const db = await weltHolen(), q = async (s, p) => (await db.query(s, p)).rows;
const karte = { ...(await q("select value from public.app_config where key = 'read_from'"))[0].value, ...kartelesen(process.env.KARTE), "planspiel:rechte_1223": "an" };
await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(karte)]);
console.log("Spalten :", (await q("select column_name c, is_nullable n, column_default d from information_schema.columns where table_schema='public' and table_name='zwilling_auftraege' order by ordinal_position")).map((x) => x.c + (x.n === "NO" && !x.d ? "*" : "")).join(", "));
console.log("Trigger :", (await q("select tgname, pg_get_triggerdef(oid) d from pg_trigger where tgrelid='public.zwilling_auftraege'::regclass and not tgisinternal")).map((x) => x.d).join("\n") || "keiner");
console.log("Bedingungen :", (await q("select pg_get_constraintdef(oid) d from pg_constraint where conrelid='public.zwilling_auftraege'::regclass and contype='c'")).map((x) => x.d).join("\n"));
console.log("Richtlinien :", (await q("select polname, polcmd, pg_get_expr(polqual, polrelid) d from pg_policy where polrelid='public.zwilling_auftraege'::regclass")).map((x) => JSON.stringify(x)).join("\n"));
console.log("Vorhandene :", JSON.stringify(await q("select ablauf, status, count(*) n from public.zwilling_auftraege group by 1,2 limit 20")));
console.log("Rufbar :", JSON.stringify(await q("select p.oid::regprocedure::text n, has_function_privilege('authenticated', p.oid, 'execute') a from pg_proc p where proname like 'zwilling_auftrag_%' or proname like 'vernetzung_auftrag%'")));
if (process.argv[2]) for (const s of ["wartet_ja", "einspruch_frist"]) for (const k of KONTEN.filter((x) => !x.person)) { await db.exec("begin"); let aus;
  try { const [{ id }] = await q(process.argv[2].replaceAll("$S", s)); await q("select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)", [JSON.stringify({ sub: k.id, role: "authenticated" }), k.id]); await db.exec("set local role authenticated");
    const r = await q(s === "wartet_ja" ? "select public.zwilling_auftrag_ja($1) r" : "select public.zwilling_auftrag_nein($1, null) r", [id]); aus = "geht : " + r[0].r.status; } catch (e) { aus = `${e.code} ${e.message}`; } finally { await db.exec("rollback"); }
  console.log(s.padEnd(16), k.drole.padEnd(16), aus); }
process.exit(0);
