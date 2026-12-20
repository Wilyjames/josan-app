// ============================================================
//  NUIT 30.11 · LOT L3 · C19-PRJG — LES QUATRE YEUX DE LA PROJEKTIERUNG AU SERVEUR.
//
//  Migration 20261130120000_projektierung_vier_augen_server.sql, sous
//  read_from["projektierung:vier_augen_server_1130"] (AUS par défaut).
//  Le banc joue TOUTES les migrations dans PGlite (aucune base touchée), avec
//  les droits de production du décor R3.2, et écrit comme le client
//  (CAS sur la version, src/supabase.js `set`).
//    ① AUS : la base d'hier — celui qui a planifié pose lui-même « geprueft » ;
//    ② AN : le serveur tient les comptes qui planifient (`planKonten`, des uid,
//       jamais un nom), le client ne peut ni l'écrire ni l'effacer ;
//    ③ AN : « geprueft » refusé à qui a planifié, accordé à un autre compte
//       (même profil compris) ; le renvoi du Prüfer ne fait pas de lui un Planer ;
//    ④ AN : le figement — plan contrôlé immuable, réouverture seulement en
//       version suivante ; pas de dossier né contrôlé, pas d'export sans contrôle ;
//    ⑤ AN : le service n'est pas jugé ; le retrait passe.
//  Rouge sur la base : sans la migration, ③ et ④ échouent (l'écriture passe).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { schreiben, setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const SCHALTER = "projektierung:vier_augen_server_1130";
const KEY = "projektierung:dossier:pj-l3-0001";
const KEY2 = "projektierung:dossier:pj-l3-0002";
let db;

const huelle = (rev, dossier) => ({ format: 1, revision: rev, gespeichert: "2026-11-30T01:00:00.000Z", dossier });
const dossier = (zustand, version = 1, mehr = {}) => ({
  id: "pj-l3-0001", nummer: "AB1-26-00099", zustand, version,
  modell: { kopf: { nummer: "AB1-26-00099" }, gleise: [] }, korrekturen: {}, optionen: {},
  planer: { id: "Planer Bank", name: "Planer Bank" }, pruefer: null, gepruefterPlan: null, ...mehr,
});
const schalter = async (wert) => db.query(
  wert == null
    ? "update public.app_config set value = value - $1 where key = 'read_from'"
    : "update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'",
  wert == null ? [SCHALTER] : [SCHALTER, wert]);
const konten = async (key = KEY) => ((await lesen(db, key)) || { value: {} }).value.planKonten;

beforeAll(async () => {
  db = await r32Base();
  // un second compte du MÊME profil (einsatzleiter) : la règle juge la personne, pas le profil
  U.el2 = "00000000-0000-4000-8000-0000000c4c99";
  await db.query("insert into auth.users (id, email) values ($1, 'el2@r32') on conflict do nothing", [U.el2]);
  await db.query("insert into public.profiles (id, email, role, drole) values ($1, 'el2@r32', 'disposition', 'einsatzleiter') on conflict (id) do nothing", [U.el2]);
  const rf = (await db.query("select count(*)::int n from public.app_config where key = 'read_from'")).rows[0].n;
  if (!rf) await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb)");
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("C19 · ① AUS : la base d'hier", () => {
  it("celui qui a planifié pose lui-même « geprueft » ; aucune liste n'est tenue", async () => {
    await schalter(null);
    expect(await schreiben(db, "einsatzleiter", KEY2, huelle(1, { ...dossier("entwurf"), id: "pj-l3-0002" }))).toMatchObject({ ok: true });
    expect(await schreiben(db, "einsatzleiter", KEY2, huelle(2, { ...dossier("zur_pruefung"), id: "pj-l3-0002" }))).toMatchObject({ ok: true });
    expect(await schreiben(db, "einsatzleiter", KEY2, huelle(3, { ...dossier("geprueft", 1, { pruefer: { id: "x", name: "x" }, gepruefterPlan: { a: 1 } }), id: "pj-l3-0002" }))).toMatchObject({ ok: true });
    expect(await konten(KEY2)).toBeUndefined();
  });
});

describe("C19 · AN : le serveur tient les quatre yeux", () => {
  it("② la création et chaque saisie en entwurf inscrivent le compte ; le client ne peut pas effacer la liste", async () => {
    await schalter("an");
    expect(await schreiben(db, "einsatzleiter", KEY, huelle(1, dossier("entwurf")))).toMatchObject({ ok: true });
    expect(await konten()).toEqual([U.einsatzleiter]);
    // le client envoie une enveloppe avec une liste vide : le serveur garde la sienne
    expect(await schreiben(db, "einsatzleiter", KEY, { ...huelle(2, dossier("entwurf", 1, { korrekturen: { G1: { x: 1 } } })), planKonten: [] })).toMatchObject({ ok: true });
    expect(await konten()).toEqual([U.einsatzleiter]);
    // un deuxième Planer (autre compte) saisit aussi
    expect(await schreiben(db, "el2", KEY, huelle(3, dossier("entwurf", 1, { korrekturen: { G1: { x: 2 } } })))).toMatchObject({ ok: true });
    expect(await konten()).toEqual([U.einsatzleiter, U.el2]);
  });

  it("③ remise au contrôle, puis « geprueft » refusé à chaque compte qui a planifié", async () => {
    expect(await schreiben(db, "einsatzleiter", KEY, huelle(4, dossier("zur_pruefung", 1, { korrekturen: { G1: { x: 2 } } })))).toMatchObject({ ok: true });
    for (const wer of ["einsatzleiter", "el2"]) {
      const r = await schreiben(db, wer, KEY, huelle(5, dossier("geprueft", 1, { korrekturen: { G1: { x: 2 } }, pruefer: { id: wer, name: wer }, gepruefterPlan: { a: 1 } })));
      expect(r, wer).toMatchObject({ ok: false, code: "42501" });
      expect(r.message).toMatch(/wer plant, prüft nicht/);
    }
    expect((await lesen(db, KEY)).value.dossier.zustand).toBe("zur_pruefung");
  });

  it("③ le renvoi du Prüfer (zur_pruefung → entwurf, même version) ne fait pas de lui un Planer", async () => {
    expect(await schreiben(db, "chefin", KEY, huelle(5, dossier("entwurf", 1, { korrekturen: { G1: { x: 2 } } })))).toMatchObject({ ok: true });
    expect(await konten()).toEqual([U.einsatzleiter, U.el2]);
    expect(await schreiben(db, "einsatzleiter", KEY, huelle(6, dossier("zur_pruefung", 1, { korrekturen: { G1: { x: 2 } } })))).toMatchObject({ ok: true });
  });

  it("③ un autre compte contrôle : accordé, et le cycle se ferme (liste vide)", async () => {
    expect(await schreiben(db, "chefin", KEY, huelle(7, dossier("geprueft", 1, { korrekturen: { G1: { x: 2 } }, pruefer: { id: "Prüfer Bank", name: "Prüfer Bank" }, gepruefterPlan: { a: 1 } })))).toMatchObject({ ok: true });
    expect(await konten()).toEqual([]);
  });

  it("④ le plan contrôlé est fixe ; l'export du même plan passe", async () => {
    const r = await schreiben(db, "chefin", KEY, huelle(8, dossier("geprueft", 1, { korrekturen: { G1: { x: 2 } }, pruefer: { id: "Prüfer Bank", name: "Prüfer Bank" }, gepruefterPlan: { a: 2 } })));
    expect(r).toMatchObject({ ok: false, code: "42501" });
    const r2 = await schreiben(db, "einsatzleiter", KEY, huelle(8, dossier("exportiert", 1, { korrekturen: { G1: { x: 9 } }, pruefer: { id: "Prüfer Bank", name: "Prüfer Bank" }, gepruefterPlan: { a: 1 } })));
    expect(r2).toMatchObject({ ok: false, code: "42501" });
    expect(await schreiben(db, "einsatzleiter", KEY, huelle(8, dossier("exportiert", 1, { korrekturen: { G1: { x: 2 } }, pruefer: { id: "Prüfer Bank", name: "Prüfer Bank" }, gepruefterPlan: { a: 1 } })))).toMatchObject({ ok: true });
  });

  it("④ rouvrir sans version suivante : refusé ; en version suivante : accordé, et le rouvreur planifie", async () => {
    expect(await schreiben(db, "chefin", KEY, huelle(9, dossier("entwurf", 1)))).toMatchObject({ ok: false, code: "42501" });
    expect(await schreiben(db, "chefin", KEY, huelle(9, dossier("entwurf", 2)))).toMatchObject({ ok: true });
    expect(await konten()).toEqual([U.chefin]);
  });

  it("④ un dossier ne naît pas contrôlé, et ne s'exporte pas sans contrôle", async () => {
    expect(await schreiben(db, "chefin", "projektierung:dossier:pj-l3-0003", huelle(1, { ...dossier("geprueft"), id: "pj-l3-0003" }))).toMatchObject({ ok: false, code: "42501" });
    expect(await schreiben(db, "chefin", KEY, huelle(10, dossier("exportiert", 2)))).toMatchObject({ ok: false, code: "42501" });
  });

  it("⑤ le service n'est pas jugé ; le retrait (null) passe", async () => {
    await setzen(db, "projektierung:dossier:pj-l3-0004", huelle(1, { ...dossier("geprueft"), id: "pj-l3-0004" }));
    expect((await lesen(db, "projektierung:dossier:pj-l3-0004")).value.planKonten).toBeUndefined();
    expect(await schreiben(db, "chefin", KEY, null)).toMatchObject({ ok: true });
  });

  it("une valeur autre que « an » vaut AUS", async () => {
    await schalter("ein");
    const k = "projektierung:dossier:pj-l3-0005";
    expect(await schreiben(db, "einsatzleiter", k, huelle(1, { ...dossier("geprueft"), id: "pj-l3-0005" }))).toMatchObject({ ok: true });
    await schalter(null);
  });

  it("la migration est rejouable", async () => {
    const fs = await import("node:fs");
    const sql = fs.readFileSync("supabase/migrations/20261130120000_projektierung_vier_augen_server.sql", "utf8");
    await db.exec(sql);
    expect((await db.query("select count(*)::int n from pg_trigger where tgname = 'trg_18p_projektierung_vier_augen'")).rows[0].n).toBe(1);
  });
});
