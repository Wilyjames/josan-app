// ============================================================
//  M2.audit-serveur · AUS-06 / AUS-07 / AUS-08 (11.11.2026) — banc d'origine
//  .rouge (07427d3521), repris et corrigé par M2.chef-serveur-2.
//  DONNÉES INVENTÉES.
//
//  AUS-06 : app_state_lesbar finit par `coalesce(…, true)` (20261103180000
//    l.450-452). Mesure : ce « true » ouvre 97 clés, les mêmes aux 15 profils
//    Dispo. state:statistik et state:dossiers N'Y passent PAS (lesematrix S1 :
//    FG/UK/KS/Mat les lisent PAR DROIT, écrans Dokumentation et Lage/Bilanz) ;
//    state:koordination y passe et a des lecteurs légitimes chez eux (Aufgaben,
//    Datencenter). L'attente « ces quatre profils ne lisent pas ces clés » du
//    banc rouge casserait des écrans : elle devient un TÉMOIN (lecture gardée).
//    Correction 20261111429500 sous read_from["app_state.lesbar_ohne_else"] :
//    EIN = une clé sans ligne est fermée à la Dispo ; les 97 clés gardent leur
//    audience ; koordination est jugée par ses droits de domaine.
//  AUS-07 : wochen_bestaetigungen unique (woche_tag, namens_schluessel).
//    PAS DE MIGRATION (la source state:conf est clée par le nom côté client) :
//    ce banc PROUVE le cas et reste l'état d'aujourd'hui (voir la fiche
//    docs/schalter/bestaetigung-homonyme-getrennt.md, proposition chiffrée).
//  AUS-08 : werksreset_tabellen jugé sur config.write (20260912370000 l.54).
//    Correction 20261111429520 sous read_from["werksreset.nur_sonderrecht"].
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, DROLES } from "../droits-fuites/_basis.js";
import { wKey } from "../../modules/bestaetigung/logic.js";

let db;
beforeAll(async () => { db = await basisAufbauen(); }, 240000);
afterAll(async () => { if (db) await db.close(); });

const schalter = async (k, an) => db.query(an
  ? "update public.app_config set value = value || jsonb_build_object($1::text, 'ein') where key = 'read_from'"
  : "update public.app_config set value = value - $1::text where key = 'read_from'", [k]);

const VIER = ["fahrgemeinschaft", "unterkunft", "kraftstoff", "material"];
const DREI = ["state:dossiers", "state:koordination", "state:statistik"];
const ERFUNDEN = ["state:aus06_erfunden", "demo:state:aus06_erfunden", "aus06:erfunden:x"];

async function lesbar(rolle, keys) {
  return als(db, rolle, async () => Object.fromEntries((await db.query(
    "select k, public.app_state_lesbar(k) l from unnest($1::text[]) k", [keys])).rows.map((r) => [r.k, r.l])));
}
async function universum() {
  return (await db.query(`select distinct replace(muster, '*', 'x') k from public.app_state_lese_rest
     union select replace(grundschluessel, '*', 'x') from public.app_state_lesematrix where grundschluessel not like '#%'
     union select replace(grundschluessel, '*', 'x') from public.app_state_schreibmatrix
     union select unnest(array['state:lohn', 'state:nachweis', 'state:personalakte', 'state:lohnsaetze', 'state:lohnkosten', 'state:finanzen', 'demo:state:weeks'])
     order by 1`)).rows.map((r) => r.k);
}

describe("AUS-06 — le « true » final d'app_state_lesbar", () => {
  it("AUS (aujourd'hui) : une clé que rien ne nomme est lisible par tout profil Dispo", async () => {
    await schalter("app_state.lesbar_ohne_else", false);
    for (const r of DROLES) expect(Object.values(await lesbar(r, ERFUNDEN))).toEqual([true, true, true]);
  }, 120000);

  it("TÉMOIN : FG/UK/KS/Mat lisent statistik/koordination/dossiers par leurs écrans — AUS comme EIN", async () => {
    for (const an of [false, true]) {
      await schalter("app_state.lesbar_ohne_else", an);
      for (const r of VIER) expect(await lesbar(r, DREI)).toEqual(Object.fromEntries(DREI.map((k) => [k, true])));
    }
    await schalter("app_state.lesbar_ohne_else", false);
  }, 120000);

  it("EIN : la clé inconnue est fermée aux 15 profils Dispo (et par la RLS de app_state)", async () => {
    await db.query("insert into public.app_state (key, value) values ('state:aus06_erfunden', '{\"x\":1}') on conflict (key) do nothing");
    const zeilen = () => als(db, "fahrgemeinschaft", async () => (await db.query("select count(*)::int n from public.app_state where key = 'state:aus06_erfunden'")).rows[0].n);
    expect(await zeilen()).toBe(1);
    await schalter("app_state.lesbar_ohne_else", true);
    for (const r of DROLES) expect(Object.values(await lesbar(r, ERFUNDEN))).toEqual([false, false, false]);
    expect(await zeilen()).toBe(0);
    await schalter("app_state.lesbar_ohne_else", false);   // ROLLBACK
    expect(await zeilen()).toBe(1);
    await db.query("delete from public.app_state where key = 'state:aus06_erfunden'");
  }, 120000);

  it("EIN : personne ne perd une clé connue (15 profils + MA, univers mesuré), AUS = EIN", async () => {
    const keys = await universum();
    expect(keys.length).toBeGreaterThan(120);
    for (const r of [...DROLES, "ma"]) {
      await schalter("app_state.lesbar_ohne_else", false);
      const aus = await lesbar(r, keys);
      await schalter("app_state.lesbar_ohne_else", true);
      const ein = await lesbar(r, keys);
      expect([r, ein]).toEqual([r, aus]);
    }
    await schalter("app_state.lesbar_ohne_else", false);
  }, 600000);

  it("EIN : state:koordination se juge par ses droits de domaine (profil privé de ces droits → refus)", async () => {
    await schalter("app_state.lesbar_ohne_else", true);
    await db.exec("begin");
    try {
      await db.query(`delete from public.role_permissions where rolle = 'fahrgemeinschaft' and permission = any (string_to_array(
        (select permission from public.app_state_lese_rest where muster = 'state:koordination'), '|'))`);
      expect((await lesbar("fahrgemeinschaft", ["state:koordination", "state:weeks"]))).toEqual({ "state:koordination": false, "state:weeks": true });
    } finally { await db.exec("rollback"); }
    expect((await lesbar("fahrgemeinschaft", ["state:koordination"]))["state:koordination"]).toBe(true);
    await schalter("app_state.lesbar_ohne_else", false);
  }, 120000);

  it("la greffe est posée une fois, marquée, et la migration est rejouable", async () => {
    const def = (await db.query("select pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure) d")).rows[0].d;
    expect(def.split("/* 20261111429500 AUS-06 */").length).toBe(2);
    const fs = await import("node:fs");
    await db.exec(__anwenden(() => fs.readFileSync("supabase/migrations/20261111429500_aus06_lesbar_ohne_else.sql", "utf8")));
    const def2 = (await db.query("select pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure) d")).rows[0].d;
    expect(def2).toBe(def);
    const r = await als(db, "fahrgemeinschaft", () => code(db.query("select public.app_state_lese_rest_urteil('x')")));
    expect(r).toBe("42501");
    expect((await db.query(`select has_table_privilege('anon', 'public.app_state_lese_rest', 'select') a,
      has_table_privilege('authenticated', 'public.app_state_lese_rest', 'select') b,
      (select klasse from public.tabellen_klassen where tabelle = 'app_state_lese_rest') k`)).rows[0]).toEqual({ a: false, b: false, k: "referenz" });
  }, 120000);
});

describe("AUS-07 — homonymes : constat PROUVÉ, sans migration (état d'aujourd'hui)", () => {
  it("le client clé la semaine confirmée par le NOM : deux homonymes ont la même clé state:conf", () => {
    expect(wKey("2026-11-09", "Max Erfunden")).toBe(wKey("2026-11-09", "max  erfunden "));
  });

  it("la table refuse la deuxième ligne (23505) et le miroir range les deux sous UN mitarbeiter_id", async () => {
    await db.query("delete from public.wochen_bestaetigungen where namens_schluessel = 'aus07 erfunden'");
    await db.query("insert into public.wochen_bestaetigungen (woche_tag, namens_schluessel, gedeckte_schluessel, quelle, source_key) values ('2026-11-09', 'aus07 erfunden', '{}', 'app', 'aus07-a')");
    const c = await code(db.query("insert into public.wochen_bestaetigungen (woche_tag, namens_schluessel, gedeckte_schluessel, quelle, source_key) values ('2026-11-09', 'aus07 erfunden', '{}', 'app', 'aus07-b')"));
    expect(c).toBe("23505");   // AUJOURD'HUI : la confirmation de l'un vaut pour l'autre
    await db.query("delete from public.wochen_bestaetigungen where namens_schluessel = 'aus07 erfunden'");

    const ids = (await db.query("insert into public.mitarbeiter (name, aktiv) values ('Aus07 Erfunden', true), ('Aus07 Erfunden', true) returning id")).rows.map((r) => r.id);
    await db.query("insert into public.app_state (key, value) values ('state:conf', jsonb_build_object('2026-11-09_Aus07 Erfunden', '2026-11-09T08:00:00Z')) on conflict (key) do update set value = public.app_state.value || excluded.value");
    await db.query("select public.uebernahme_bestaetigungen()");
    const rows = (await db.query("select mitarbeiter_id from public.wochen_bestaetigungen where woche_tag = '2026-11-09' and namens_schluessel = public.namens_schluessel('Aus07 Erfunden')")).rows;
    expect(rows.length).toBe(1);
    expect(ids).toContain(rows[0].mitarbeiter_id);   // l'un des deux, au hasard (limit 1) : l'autre n'a pas de ligne à lui
  }, 120000);
});

describe("AUS-08 — Werksreset : sonder.werksreset sous interrupteur", () => {
  const trocken = (r) => code(als(db, r, () => db.query("select public.werksreset_tabellen('aus08', 'banc erfunden', true)")));

  it("droits de prod : GF = config.write sans sonder.werksreset ; Administrator = les deux", async () => {
    expect(await als(db, "chefin", async () => (await db.query("select public.authorize('config.write') c, public.authorize('sonder.werksreset') w")).rows[0])).toEqual({ c: true, w: false });
    expect(await als(db, "master", async () => (await db.query("select public.authorize('config.write') c, public.authorize('sonder.werksreset') w")).rows[0])).toEqual({ c: true, w: true });
  }, 60000);

  it("AUS (aujourd'hui) : la GF déclenche le Werksreset (trocken ok) ; le Teamleiter non", async () => {
    await schalter("werksreset.nur_sonderrecht", false);
    expect(await trocken("chefin")).toBe("ok");
    expect(await trocken("master")).toBe("ok");
    expect(await trocken("teamleiter")).toBe("42501");
  }, 120000);

  it("EIN : la GF est refusée (42501), l'Administrator garde le geste ; ROLLBACK rend l'état d'avant", async () => {
    await schalter("werksreset.nur_sonderrecht", true);
    expect(await trocken("chefin")).toBe("42501");
    expect(await trocken("master")).toBe("ok");
    expect(await trocken("teamleiter")).toBe("42501");
    await schalter("werksreset.nur_sonderrecht", false);
    expect(await trocken("chefin")).toBe("ok");
  }, 120000);

  it("la greffe est posée une fois, marquée, rejouable", async () => {
    const q = "select pg_get_functiondef('public.werksreset_tabellen(text, text, boolean)'::regprocedure) d";
    const def = (await db.query(q)).rows[0].d;
    expect(def.split("/* 20261111429520 AUS-08 */").length).toBe(2);
    const fs = await import("node:fs");
    await db.exec(__anwenden(() => fs.readFileSync("supabase/migrations/20261111429520_aus08_werksreset_nur_sonderrecht.sql", "utf8")));
    expect((await db.query(q)).rows[0].d).toBe(def);
  }, 120000);
});
