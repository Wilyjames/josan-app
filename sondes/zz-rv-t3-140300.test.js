// SONDE T3 jetable — 140300 sur l'arbre fusionné, ordre réel 140200 → 120000…120500 → 140300. DONNÉES INVENTÉES.
import { it } from "vitest";
import fs from "node:fs";
import { basisAufbauen, als, KONTEN, DF_ALLE } from "./_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
const SP = "/tmp/claude-0/-home-user-josan-app/924d47fe-9cef-56dd-8315-ab7e5fe27af1/scratchpad";
const A = "20261106140200_anrufen_glocke_melder_vom_server.sql", Z = "20261106140300_glocke_meldungen_zwei_masken.sql";
const RB140300 = fs.readFileSync("docs/AUTOPILOT/VT2609/LAUF-4/POSE-GLOCKE-140300/rollback-140300.sql", "utf8");
const B2 = fs.readFileSync("supabase/migrations/" + DF_ALLE[5], "utf8");
const G120500 = B2.slice(B2.indexOf("create or replace function public.glocke_meldungen"), B2.indexOf("grant execute on function public.glocke_meldungen(text[]) to authenticated, service_role;") + 90);
const R = {};
async function welt(db) {
  await db.query("insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({
    dokumentTypen: [{ id: "t-g25", name: "G25", kategorie: "medizinisch" }], maDokumente: [{ id: "med-bert-g25", mitarbeiterId: "bert-b", typId: "t-g25" }] })]);
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, absender_id, daten)
    values ($1, 'dispo', 'anruf_bitte', 'wichtig', 'R', 'bitte', 'anruf:1', $1, '{"anrufen":true,"anrufen_ma":"ma:k"}'::jsonb),
           ($1, 'ma:bert-b', 'dokument_unklar', 'wichtig', 'u', 'MEDX', 'dok-pruefung:med-bert-g25', $1, null)`, [KONTEN.verwaltung.sub]);
  await db.exec("set session_replication_role = origin");
}
const lesen = (db, w) => als(db, w, async () => { try { const r = (await db.query("select text, daten from public.glocke_meldungen(null)")).rows;
  return { anrufen_ma: r.some((x) => x.daten && x.daten.anrufen_ma), med: r.some((x) => x.text === "MEDX") }; } catch (e) { return "ERR " + e.code; } });
const def = async (db) => { const d = (await db.query("select pg_get_functiondef('public.glocke_meldungen(text[])'::regprocedure) d, md5(pg_get_functiondef('public.glocke_meldungen(text[])'::regprocedure)) h, (select proacl::text from pg_proc where oid = 'public.glocke_meldungen(text[])'::regprocedure) acl")).rows[0];
  return { m6: d.d.includes("anrufen_ma"), med: d.d.includes("glocke_med_verdeckt"), sp: /search_path TO ''|search_path = ''|search_path TO '""'/.test(d.d), h: d.h.slice(0, 10), acl: d.acl }; };
it("140300", async () => {
  let db = await basisAufbauen({ ohne: [...DF_ALLE, A, Z] });
  await spielen(db, A); for (const f of DF_ALLE) await spielen(db, f); await welt(db);
  R.apres120500 = { def: await def(db), ma: await lesen(db, "ma"), lohn: await lesen(db, "lohn") };
  await spielen(db, Z);
  R.apres140300 = { def: await def(db), ma: await lesen(db, "ma"), lohn: await lesen(db, "lohn"), verwaltung: await lesen(db, "verwaltung") };
  const h1 = R.apres140300.def.h; const errs = [];
  for (let i = 0; i < 2; i++) { for (const f of [DF_ALLE[5], Z]) { try { await spielen(db, f); } catch (e) { errs.push(e.message.slice(0, 120)); } } }
  R.rejeu = { errs, memeDef: (await def(db)).h === h1, ma: await lesen(db, "ma"), lohn: await lesen(db, "lohn") };
  // retour de 140300 seule : rejouer ⑩ de 120500 (l. 897-930)
  await db.exec(G120500); R.retour140300seule = { def: await def(db), ma: await lesen(db, "ma"), lohn: await lesen(db, "lohn") };
  await spielen(db, Z);
  // retour de droits-fuites : défaire 140300 (⑩ rejoué), puis rollback-140300.sql (= glocke_meldungen de 140200), puis drops de 120500
  await db.exec(G120500); await db.exec(RB140300);
  await db.exec("drop trigger if exists trg_13_notifv2_ohne_stueck on public.app_state; do $d$ declare r record; begin for r in select tablename from pg_policies where schemaname='public' and policyname='event_log_select' loop execute format('drop policy event_log_select on public.%I', r.tablename); execute format('create policy event_log_select on public.%I for select to authenticated using ((select public.authorize(''verlauf.select'')))', r.tablename); end loop; end $d$; drop function public.notifv2_ohne_stueck(), public.med_stueck_verdeckt(text, text, text, text, boolean), public.audit_med_verdeckt(jsonb), public.verlauf_med_verdeckt(text, text, jsonb, text), public.glocke_ist_stueck(text, text);");
  R.retourDroitsFuites = { def: await def(db), ma: await lesen(db, "ma"), lohn: await lesen(db, "lohn") };
  // la garde : 140300 sans glocke_ist_stueck → échec, rien de changé
  const avant = (await def(db)).h;
  try { await spielen(db, Z); R.garde = "POSÉE (garde percée)"; } catch (e) { R.garde = "refus : " + e.message.slice(0, 140); }
  R.gardeRienChange = (await def(db)).h === avant;
  await db.close();
  // ordre des fichiers (base neuve) : 120500 → 140200 → 140300
  db = await basisAufbauen({}); await welt(db);
  R.ordreFichiers = { def: await def(db), ma: await lesen(db, "ma"), lohn: await lesen(db, "lohn") };
  await db.close();
  fs.writeFileSync(SP + "/glocke-140300.json", JSON.stringify(R, null, 1));
}, 1800000);
