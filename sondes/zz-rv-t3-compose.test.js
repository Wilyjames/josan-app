// SONDE T3 jetable — 120500 × 140200 (anrufen-glocke) : ordre prod, ordre des fichiers, 140300 simulée, rollback.
// DONNÉES INVENTÉES. 140300 n'existe sur aucune branche : ici une composition MINIMALE écrite par le relecteur.
import { it } from "vitest";
import fs from "node:fs";
import { basisAufbauen, als, KONTEN, DF } from "./_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const SP = "/tmp/claude-0/-home-user-josan-app/924d47fe-9cef-56dd-8315-ab7e5fe27af1/scratchpad";
const A140200 = fs.readFileSync(SP + "/140200.sql", "utf8");
const G230400 = fs.readFileSync(SP + "/glocke_meldungen_230400.sql", "utf8");
const R = {};

// la fonction glocke_meldungen de 140200, extraite telle quelle
const G140200 = A140200.slice(A140200.indexOf("create or replace function public.glocke_meldungen"), A140200.indexOf("$$;", A140200.indexOf("create or replace function public.glocke_meldungen")) + 3);
// 140300 simulée : les deux masques (m6 + pièce)
const G140300 = G140200.replace("and (p_typen is null or n.typ = any (p_typen))",
  "and (p_typen is null or n.typ = any (p_typen))\n       and not (public.glocke_ist_stueck(n.typ, n.quelle_id) and public.glocke_med_verdeckt(n.quelle_id, n.an))");
// le rollback de 120500, tel que l'en-tête le décrit (partie cloches + journal + drops)
const ROLLBACK_120500 = (gm) => `
  drop trigger if exists trg_13_notifv2_ohne_stueck on public.app_state;
  do $d$ declare r record; begin
    for r in select c.relname from pg_class c join pg_policies p on p.tablename = c.relname and p.policyname = 'event_log_select' where p.schemaname = 'public' loop
      execute format('drop policy event_log_select on public.%I', r.relname);
      execute format('create policy event_log_select on public.%I for select to authenticated using ((select public.authorize(''verlauf.select'')))', r.relname);
    end loop; end $d$;
  ${gm}
  drop function public.notifv2_ohne_stueck(), public.med_stueck_verdeckt(text, text, text, text, boolean), public.audit_med_verdeckt(jsonb),
    public.verlauf_med_verdeckt(text, text, jsonb, text), public.glocke_ist_stueck(text, text);`;

async function welt(db) {
  await db.query("insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({
    dokumentTypen: [{ id: "t-g25", name: "G25-Untersuchung", kategorie: "medizinisch" }],
    maDokumente: [{ id: "med-bert-g25", mitarbeiterId: "bert-b", typId: "t-g25", ablaufAm: "2026-10-01" }] })]);
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, absender_id, daten)
    values ($1, 'dispo', 'anruf_bitte', 'wichtig', 'Rückruf', 'bitte', 'anruf:1', $1, '{"anrufen":true,"anrufen_ma":"ma:kollege-k"}'::jsonb),
           ($1, 'ma:bert-b', 'dokument_unklar', 'wichtig', 'unklar', 'MEDX Diabetes', 'dok-pruefung:med-bert-g25', $1, null)`, [KONTEN.verwaltung.sub]);
  await db.exec("set session_replication_role = origin");
}
const lesen = async (db, wer) => als(db, wer, async () => {
  try { const r = (await db.query("select quelle_id, text, daten from public.glocke_meldungen(null)")).rows;
    return { anrufen_ma: r.some((x) => x.daten && x.daten.anrufen_ma), med: r.some((x) => /MEDX/.test(x.text)), n: r.length };
  } catch (e) { return "ERR " + e.code + " " + String(e.message).slice(0, 90); } });
const def = async (db) => { const d = (await db.query("select pg_get_functiondef('public.glocke_meldungen(text[])'::regprocedure) d")).rows[0].d;
  return { m6: d.includes("anrufen_ma"), med: d.includes("glocke_med_verdeckt") }; };

it("composition 120500 × 140200 et rollback", async () => {
  // ① ORDRE PROD : …, 140200 (anrufen, posée), puis le lot (120500 en dernier)
  let db = await basisAufbauen({ ohne: [DF.B2] });
  await db.exec(A140200);
  R.prod_apres140200 = await def(db);
  await spielen(db, DF.B2);
  await welt(db);
  R.prod_apres120500 = { def: await def(db), ma: await lesen(db, "ma"), lohn: await lesen(db, "lohn") };
  // 140300 simulée
  await db.exec(G140300);
  R.prod_apres140300 = { def: await def(db), ma: await lesen(db, "ma"), lohn: await lesen(db, "lohn") };
  // bon ordre : défaire 140300 (= remettre 140200), puis rollback 120500 (qui remet 140200)
  await db.exec(G140200);
  await db.exec(ROLLBACK_120500(G140200));
  R.rollback_bon_ordre = { def: await def(db), ma: await lesen(db, "ma"), lohn: await lesen(db, "lohn") };
  await db.close();

  // mauvais ordre : rollback 120500 avec 140300 en place (base séparée, sans transaction)
  db = await basisAufbauen({ ohne: [DF.B2] });
  await db.exec(A140200); await spielen(db, DF.B2); await welt(db); await db.exec(G140300);
  try { await db.exec(ROLLBACK_120500("")); R.mauvais_ddl = "ok : DROP accepté (plpgsql, aucune dépendance)"; } catch (e) { R.mauvais_ddl = "ERR " + e.message.slice(0, 150); }
  R.mauvais_lecture = { def: await def(db), ma: await lesen(db, "ma"), lohn: await lesen(db, "lohn"), verwaltung: await lesen(db, "verwaltung") };
  await db.close();
  // ② ORDRE DES FICHIERS (base neuve, db-test, banc du train) : 120500 puis 140200
  db = await basisAufbauen({});
  await db.exec(A140200);
  await welt(db);
  R.fichiers_120500_puis_140200 = { def: await def(db), ma: await lesen(db, "ma"), lohn: await lesen(db, "lohn") };
  await db.close();

  // ③ sans 140200 : le rollback remet 230400
  db = await basisAufbauen({});
  await welt(db);
  await db.exec(ROLLBACK_120500(G230400));
  R.sans140200_rollback = { def: await def(db), ma: await lesen(db, "ma") };
  await db.close();
  fs.writeFileSync(SP + "/compose-t3.json", JSON.stringify(R, null, 1));
}, 1800000);
