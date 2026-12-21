// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU DROIT SERVEUR DES CLÉS KV
//
//  Migration 20261116100000_projektierung_kv_rechte.sql. Le banc joue TOUTES
//  les migrations dans PGlite (en procès : aucune base n'est touchée), une fois
//  AVEC ce fichier et une fois SANS, puis mesure, pour les quinze profils
//  Dispo et un Mitarbeiter, sur les trois noms du module :
//    state:projektierung_index, state:projektierung_regelwerk,
//    projektierung:dossier:<id>
//  ① les lignes posées, et rien d'allumé (la clé `projektierung:modul` reste
//     absente de la carte read_from) ;
//  ② la LECTURE : les profils qui écrivent le Wochenplan lisent, personne
//     d'autre — par le juge (app_state_lesbar) et par la porte REST (SELECT) ;
//  ③ l'ÉCRITURE : les mêmes écrivent (ligne existante et dossier neuf), les
//     autres sont refusés et la valeur ne bouge pas ;
//  ④ la contre-épreuve : SANS la migration, tout profil Dispo lisait, et
//     aucun n'écrivait — même le master (d'où la migration) ;
//  ⑤ la surcharge des Stammdaten (`schreibrechte.plan`) est suivie par le
//     serveur, en lecture comme en écriture ;
//  ⑥ le monde de démonstration (préfixe demo:) est jugé par les mêmes lignes ;
//  ⑦ sous l'interrupteur AUS-06 « ein », rien ne change (AUS = EIN) ;
//  ⑧ la migration est rejouable.
//  Les écrivains attendus ne sont PAS recopiés ici : ils se lisent dans
//  roles.js (DISPO_PLAN_SCHREIBT), la source que le client juge.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { schreiben, setzen, U, STAMMDATEN } from "../../../__tests__/w4/_ma-schreiben.js";
import { r32Base, PROFILE, ok, abgewiesen } from "../../../__tests__/w4/_r32.js";
import { spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { DISPO_PLAN_SCHREIBT } from "../../../lib/roles.js";
import { PROJEKTIERUNG_INDEX_KEY, PROJEKTIERUNG_REGELWERK_KEY, dossierKey } from "../repository.js";

const MIGRATION = "20261116100000_projektierung_kv_rechte.sql";
const A = "pj-aaaaaaaa-0001";
const KEYS = [PROJEKTIERUNG_INDEX_KEY, PROJEKTIERUNG_REGELWERK_KEY, dossierKey(A)];
const SCHREIBER = [...DISPO_PLAN_SCHREIBT];
const ANDERE = PROFILE.filter((p) => !SCHREIBER.includes(p));
const MA = "anna";   // le Mitarbeiter du décor W4
const WERT = {
  [PROJEKTIERUNG_INDEX_KEY]: (n) => [{ id: A, nummer: "AB1-26-00001", von: n }],
  [PROJEKTIERUNG_REGELWERK_KEY]: (n) => ({ format: 1, werte: { abstandWarngeberM: 27 }, version: 1, von: n }),
  [dossierKey(A)]: (n) => ({ format: 1, revision: 1, dossier: { id: A, nummer: "AB1-26-00001", von: n } }),
};

let mit, ohne;
const q = async (db, sql, p) => (await db.query(sql, p)).rows;
async function als(db, wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
/** Le juge de lecture, pour une liste de clés : { clé: true|false }. */
const lesbar = (db, wer, keys) => als(db, wer, async () => Object.fromEntries(
  (await q(db, "select k, public.app_state_lesbar(k) l from unnest($1::text[]) k", [keys])).map((r) => [r.k, r.l])));
/** La porte REST : les lignes que ce compte voit vraiment. */
const sichtbar = (db, wer, keys) => als(db, wer, async () =>
  (await q(db, "select key from public.app_state where key = any($1::text[]) order by key", [keys])).map((r) => r.key));
const alle = (keys, wert) => Object.fromEntries(keys.map((k) => [k, wert]));
const semer = async (db) => { for (const k of KEYS) await setzen(db, k, WERT[k]("semis")); };

beforeAll(async () => {
  ohne = await r32Base({ ohne: [MIGRATION] });
  const ohneU = { ...U };
  mit = await r32Base();
  expect(U).toEqual(ohneU);   // les mêmes comptes dans les deux bases
  await semer(mit); await semer(ohne);
}, 900000);
afterAll(async () => { if (mit) await mit.close(); if (ohne) await ohne.close(); });

describe("Projektierung · le droit serveur des clés KV (20261116100000)", () => {
  it("les écrivains du Wochenplan sont ceux de roles.js, et ils sont des profils du décor", () => {
    expect(SCHREIBER).toEqual(["master", "chefin", "einsatzleiter"]);
    for (const p of SCHREIBER) expect(PROFILE, p).toContain(p);
    expect(ANDERE.length).toBe(12);
  });

  it("① les lignes sont posées — et rien n'est allumé", async () => {
    expect(await q(mit, "select grundschluessel g, bereich b from public.app_state_schreibmatrix where grundschluessel like 'state:projektierung%' order by 1"))
      .toEqual([{ g: PROJEKTIERUNG_INDEX_KEY, b: "plan" }, { g: PROJEKTIERUNG_REGELWERK_KEY, b: "plan" }]);
    expect(await q(mit, "select muster m, recht r from public.app_state_schreibmatrix_ergaenzung where muster like 'projektierung%'"))
      .toEqual([{ m: "projektierung:dossier:*", r: "schreiben.plan" }]);
    expect(await q(mit, "select grundschluessel g, permission p, scharf s from public.app_state_lesematrix where grundschluessel like '%projektierung%' order by 1"))
      .toEqual([{ g: "projektierung:dossier:*", p: "schreiben.plan", s: true },
        { g: PROJEKTIERUNG_INDEX_KEY, p: "schreiben.plan", s: true },
        { g: PROJEKTIERUNG_REGELWERK_KEY, p: "schreiben.plan", s: true }]);
    // le Mitarbeiter : aucune ligne de liste blanche, aucune part, aucune règle d'écriture
    for (const t of ["app_state_ma_leseliste", "app_state_ma_schreibregel"])
      expect((await q(mit, `select count(*)::int n from public.${t} where muster like '%projektierung%'`))[0].n, t).toBe(0);
    // l'interrupteur du module reste ABSENT, avec et sans la migration
    for (const db of [mit, ohne])
      expect((await q(db, "select coalesce(bool_or(value ? 'projektierung:modul'), false) an from public.app_config where key = 'read_from'"))[0].an).toBe(false);
    // et la migration n'a ni table ni droit nouveau : le catalogue et les lignes de droits sont les mêmes
    const zahl = async (db, t) => (await q(db, `select count(*)::int n from public.${t}`))[0].n;
    for (const t of ["rechte_katalog", "role_permissions", "tabellen_klassen", "app_state_lese_rest", "app_state_bereich_standard"])
      expect(await zahl(mit, t), t).toBe(await zahl(ohne, t));
  }, 120000);

  it("② la LECTURE : les écrivains du Wochenplan lisent, les douze autres profils et le Mitarbeiter non", async () => {
    for (const wer of SCHREIBER) {
      expect(await lesbar(mit, wer, KEYS), wer).toEqual(alle(KEYS, true));
      expect(await sichtbar(mit, wer, KEYS), wer).toEqual([...KEYS].sort());
    }
    for (const wer of [...ANDERE, MA]) {
      expect(await lesbar(mit, wer, KEYS), wer).toEqual(alle(KEYS, false));
      expect(await sichtbar(mit, wer, KEYS), wer).toEqual([]);
    }
  }, 300000);

  it("③ l'ÉCRITURE : les mêmes écrivent — une ligne existante et un dossier NEUF ; les autres sont refusés, rien ne bouge", async () => {
    for (const wer of SCHREIBER) {
      for (const k of KEYS) ok(await schreiben(mit, wer, k, WERT[k](wer)), `${wer} ${k}`);
      const neu = dossierKey("pj-neu-" + wer);
      ok(await schreiben(mit, wer, neu, WERT[dossierKey(A)](wer)), `${wer} ${neu}`);
    }
    await semer(mit);
    for (const wer of [...ANDERE, MA]) {
      for (const k of KEYS) abgewiesen(await schreiben(mit, wer, k, WERT[k](wer)), `${wer} ${k}`);
      abgewiesen(await schreiben(mit, wer, dossierKey("pj-neu-" + wer), WERT[dossierKey(A)](wer)), `${wer} dossier neuf`);
    }
    for (const k of KEYS)
      expect(JSON.parse((await q(mit, "select value from public.app_state where key = $1", [k]))[0].value), k).toEqual(WERT[k]("semis"));
    expect((await q(mit, "select count(*)::int n from public.app_state where key like 'projektierung:dossier:pj-neu-%'"))[0].n,
      "trois dossiers neufs, ceux des trois écrivains").toBe(SCHREIBER.length);
  }, 600000);

  it("④ contre-épreuve : SANS la migration, les quinze profils Dispo lisaient, et aucun n'écrivait — même le master", async () => {
    for (const wer of PROFILE) expect(await lesbar(ohne, wer, KEYS), wer).toEqual(alle(KEYS, true));
    expect(await lesbar(ohne, MA, KEYS), MA).toEqual(alle(KEYS, false));
    for (const wer of [...PROFILE, MA])
      for (const k of KEYS) abgewiesen(await schreiben(ohne, wer, k, WERT[k](wer)), `${wer} ${k}`);
  }, 600000);

  it("⑤ la surcharge des Stammdaten est suivie : `schreibrechte.plan` élargi au Teamleiter lui ouvre la lecture et l'écriture, puis les lui retire", async () => {
    expect(await lesbar(mit, "teamleiter", KEYS)).toEqual(alle(KEYS, false));
    await setzen(mit, "app:stammdaten", { ...STAMMDATEN, schreibrechte: { plan: [...SCHREIBER, "teamleiter"] } });
    try {
      expect(await lesbar(mit, "teamleiter", KEYS)).toEqual(alle(KEYS, true));
      for (const k of KEYS) ok(await schreiben(mit, "teamleiter", k, WERT[k]("teamleiter")), k);
      expect(await lesbar(mit, "material", KEYS), "un profil hors de la surcharge reste dehors").toEqual(alle(KEYS, false));
    } finally {
      await setzen(mit, "app:stammdaten", STAMMDATEN);   // la surcharge retirée : le standard de roles.js revient
      await semer(mit);
    }
    expect(await lesbar(mit, "teamleiter", KEYS)).toEqual(alle(KEYS, false));
    for (const k of KEYS) abgewiesen(await schreiben(mit, "teamleiter", k, WERT[k]("teamleiter")), k);
  }, 300000);

  it("⑥ le monde de démonstration est jugé par les mêmes lignes (préfixe demo:)", async () => {
    const DEMO = KEYS.map((k) => "demo:" + k);
    for (const k of DEMO) await setzen(mit, k, { demo: true });
    for (const wer of SCHREIBER) {
      expect(await lesbar(mit, wer, DEMO), wer).toEqual(alle(DEMO, true));
      for (const k of DEMO) ok(await schreiben(mit, wer, k, { demo: wer }), `${wer} ${k}`);
    }
    for (const wer of [...ANDERE, MA]) {
      expect(await lesbar(mit, wer, DEMO), wer).toEqual(alle(DEMO, false));
      for (const k of DEMO) abgewiesen(await schreiben(mit, wer, k, { demo: wer }), `${wer} ${k}`);
    }
  }, 600000);

  it("⑦ AUS-06 « ein » : la lecture est la même pour les seize comptes (une ligne armée de la lesematrix répond avant le reste)", async () => {
    const schalter = (an) => mit.query(an
      ? "update public.app_config set value = value || jsonb_build_object('app_state.lesbar_ohne_else', 'ein') where key = 'read_from'"
      : "update public.app_config set value = value - 'app_state.lesbar_ohne_else' where key = 'read_from'");
    const aus = {};
    for (const wer of [...PROFILE, MA]) aus[wer] = await lesbar(mit, wer, KEYS);
    try {
      await schalter(true);
      for (const wer of [...PROFILE, MA]) expect(await lesbar(mit, wer, KEYS), wer).toEqual(aus[wer]);
    } finally { await schalter(false); }
  }, 300000);

  it("⑧ la migration est rejouable : un second passage ne lève pas et ne double rien", async () => {
    const zeilen = async () => [
      await q(mit, "select grundschluessel, bereich from public.app_state_schreibmatrix order by 1, 2"),
      await q(mit, "select muster, recht, notiz from public.app_state_schreibmatrix_ergaenzung order by 1"),
      await q(mit, "select grundschluessel, permission, scharf, notiz from public.app_state_lesematrix order by 1"),
    ];
    const vorher = await zeilen();
    await spielen(mit, MIGRATION);
    expect(await zeilen()).toEqual(vorher);
  }, 120000);
});
