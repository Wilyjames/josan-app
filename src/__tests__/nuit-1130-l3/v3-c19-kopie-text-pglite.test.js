// ============================================================
//  NUIT 30.11 · L3 v3 · C19-PRJG — RELECTURE M3 DES QUATRE YEUX.
//
//  Migration 20261130122000_projektierung_vier_augen_kopie_text.sql (sur
//  20261130120000), sous read_from["projektierung:vier_augen_server_1130"].
//  PGlite, TOUTES les migrations, droits du décor R3.2, écriture comme le
//  client (CAS sur la version).
//    (1) la copie démo et la restauration passent : l'enveloppe porte le sceau
//        du serveur (pruefSiegel), juste pour SA clé, SES planKonten, SON
//        dossier ; un sceau recopié ailleurs, un plan touché, une liste vidée :
//        jugés comme avant. La phase INSERT d'un upsert ne juge plus sans
//        l'ancienne ligne.
//    (2) le texte envoyé garde l'ordre de ses clés : `gleicherInhalt` de
//        repository.js `speichern` reste vrai à la relecture.
//    (+) trois trous fermés : rouvrir vers zur_pruefung, modifier le plan en
//        zur_pruefung ou dans le renvoi, contrôler en modifiant le plan.
//  Rouge sur la base (120000 seule) : (1), (2) et (+) échouent.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { schreiben, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const SCHALTER = "projektierung:vier_augen_server_1130";
const ID = "pj-l3-v3-01";
const KEY = "projektierung:dossier:" + ID;
const DEMO = "demo:" + KEY;
let db;

// l'ordre des clés est celui de dossier.js (id, nummer, zustand…), PAS l'ordre jsonb (longueur d'abord)
const dossier = (zustand, version = 1, mehr = {}) => ({
  id: ID, nummer: "AB1-26-00199", zustand, version,
  angelegt: "2026-11-30T01:00:00.000Z", geaendert: "2026-11-30T01:00:00.000Z",
  modell: { kopf: { nummer: "AB1-26-00199", strecke: "6100" }, gleise: [] }, korrekturen: {}, optionen: {},
  planer: { id: "Planer Bank", name: "Planer Bank" }, pruefer: null, gepruefterPlan: null, spur: [], ...mehr,
});
const huelle = (rev, d) => ({ format: 1, revision: rev, gespeichert: "2026-11-30T01:00:00.000Z", dossier: d });
const GEPRUEFT = { pruefer: { id: "Prüfer Bank", name: "Prüfer Bank" }, gepruefterPlan: { a: 1 } };
const roh = async (key) => ((await db.query("select value from public.app_state where key = $1", [key])).rows[0] || {}).value;
const schalter = async (wert) => db.query(
  "update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [SCHALTER, wert]);
/** L'upsert du repli (src/supabase.js, sans version) : BEFORE INSERT puis, au conflit, BEFORE UPDATE. */
async function upsert(wer, key, value) {
  const claims = JSON.stringify({ sub: U[wer], user_role: "mitarbeiter", role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try {
    await db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(value)]);
    return { ok: true };
  } catch (e) { return { ok: false, code: e.code, message: String(e.message || e) }; }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** Le cycle jusqu'au contrôle : planifié par l'Einsatzleitung, contrôlé par la Chefin. */
async function bisGeprueft(key = KEY) {
  const d = (z, m = {}) => ({ ...dossier(z, 1, m), id: key.split(":").pop() });
  expect(await schreiben(db, "einsatzleiter", key, huelle(1, d("entwurf")))).toMatchObject({ ok: true });
  expect(await schreiben(db, "einsatzleiter", key, huelle(2, d("zur_pruefung")))).toMatchObject({ ok: true });
  expect(await schreiben(db, "chefin", key, huelle(3, d("geprueft", GEPRUEFT)))).toMatchObject({ ok: true });
}

beforeAll(async () => {
  db = await r32Base();
  // un second compte du MÊME profil (einsatzleiter) : la règle juge la personne, pas le profil
  U.el2 = "00000000-0000-4000-8000-0000000c4c98";
  await db.query("insert into auth.users (id, email) values ($1, 'el2v3@r32') on conflict do nothing", [U.el2]);
  await db.query("insert into public.profiles (id, email, role, drole) values ($1, 'el2v3@r32', 'disposition', 'einsatzleiter') on conflict (id) do nothing", [U.el2]);
  const rf = (await db.query("select count(*)::int n from public.app_config where key = 'read_from'")).rows[0].n;
  if (!rf) await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb)");
  await schalter("an");
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("C19 v3 · (2) le texte envoyé garde l'ordre de ses clés", () => {
  it("relu, le dossier est celui envoyé à l'octet (gleicherInhalt reste vrai) ; le serveur ajoute ses deux champs", async () => {
    const k = "projektierung:dossier:pj-l3-v3-02";
    const h = huelle(1, { ...dossier("entwurf"), id: "pj-l3-v3-02" });
    expect(await schreiben(db, "einsatzleiter", k, h)).toMatchObject({ ok: true });
    const r = JSON.parse(await roh(k));
    expect(JSON.stringify(r.dossier)).toBe(JSON.stringify(h.dossier));   // repository.js:329
    expect(Object.keys(r)).toEqual(["format", "revision", "gespeichert", "dossier", "planKonten", "pruefSiegel"]);
    expect(r.planKonten).toEqual([U.einsatzleiter]);
    expect(r.pruefSiegel).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("C19 v3 · (1) la copie démo et la restauration passent, sans contournement", () => {
  let S;   // la photo du dossier contrôlé, telle que sGet la rend (backup.js, demo/global.js `tief`)
  it("la copie démo (INSERT, aucune ligne demo:) d'un dossier contrôlé passe, à l'identique", async () => {
    await bisGeprueft();
    S = JSON.parse(await roh(KEY));
    expect(S.planKonten).toEqual([]);
    expect(await schreiben(db, "chefin", DEMO, S)).toMatchObject({ ok: true });
    expect(JSON.parse(await roh(DEMO))).toEqual(S);
  });
  it("la copie démo par-dessus une ligne demo: plus ancienne passe aussi", async () => {
    const alt = JSON.parse(await roh(DEMO));
    expect(await schreiben(db, "chefin", DEMO, null)).toMatchObject({ ok: true });
    expect(await schreiben(db, "chefin", DEMO, huelle(1, dossier("entwurf", 1)))).toMatchObject({ ok: true });
    expect(await schreiben(db, "chefin", DEMO, alt)).toMatchObject({ ok: true });
    expect(JSON.parse(await roh(DEMO)).dossier.zustand).toBe("geprueft");
  });
  it("la restauration passe : sur une ligne rouverte depuis la photo, et après un retrait", async () => {
    expect(await schreiben(db, "chefin", KEY, huelle(4, dossier("entwurf", 2)))).toMatchObject({ ok: true });
    expect(await schreiben(db, "chefin", KEY, S)).toMatchObject({ ok: true });
    expect(JSON.parse(await roh(KEY)).dossier).toEqual(S.dossier);
    expect(await schreiben(db, "chefin", KEY, null)).toMatchObject({ ok: true });
    expect(await schreiben(db, "chefin", KEY, S)).toMatchObject({ ok: true });
    expect(JSON.parse(await roh(KEY)).dossier.zustand).toBe("geprueft");
  });
  it("restaurer un dossier en contrôle garde SES Planer : le restaurateur n'en devient pas un", async () => {
    const k = "projektierung:dossier:pj-l3-v3-03";
    const d = (z, m = {}) => ({ ...dossier(z, 1, m), id: "pj-l3-v3-03" });
    expect(await schreiben(db, "einsatzleiter", k, huelle(1, d("entwurf")))).toMatchObject({ ok: true });
    expect(await schreiben(db, "einsatzleiter", k, huelle(2, d("zur_pruefung")))).toMatchObject({ ok: true });
    const Z = JSON.parse(await roh(k));
    expect(await schreiben(db, "chefin", k, null)).toMatchObject({ ok: true });
    expect(await schreiben(db, "chefin", k, Z)).toMatchObject({ ok: true });
    expect(JSON.parse(await roh(k)).planKonten).toEqual([U.einsatzleiter]);
    // le Planer de l'état restauré ne contrôle toujours pas ; la Chefin, oui
    expect(await schreiben(db, "einsatzleiter", k, huelle(3, d("geprueft", GEPRUEFT)))).toMatchObject({ ok: false, code: "42501" });
    expect(await schreiben(db, "chefin", k, huelle(3, d("geprueft", GEPRUEFT)))).toMatchObject({ ok: true });
  });
  it("le sceau ne se déplace pas : copié sur un autre dossier, plan touché, liste vidée — jugés, refusés", async () => {
    const fremd = "projektierung:dossier:pj-l3-v3-04";
    expect(await schreiben(db, "einsatzleiter", fremd, { ...S, dossier: { ...S.dossier, id: "pj-l3-v3-04" } })).toMatchObject({ ok: false, code: "42501" });
    expect(await schreiben(db, "einsatzleiter", fremd, S)).toMatchObject({ ok: false, code: "42501" });
    expect(await schreiben(db, "chefin", KEY, null)).toMatchObject({ ok: true });
    expect(await schreiben(db, "einsatzleiter", KEY, { ...S, dossier: { ...S.dossier, gepruefterPlan: { a: 2 } } })).toMatchObject({ ok: false, code: "42501" });
    expect(await schreiben(db, "einsatzleiter", KEY, { ...S, dossier: { ...S.dossier, modell: { kopf: {}, gleise: [1] } } })).toMatchObject({ ok: false, code: "42501" });
    // l'état en contrôle avec une liste vidée : le sceau est faux, la création est jugée, le Planer reste compté
    const k = "projektierung:dossier:pj-l3-v3-03";
    const Zalt = JSON.parse(await roh(k));
    expect(await schreiben(db, "chefin", k, null)).toMatchObject({ ok: true });
    const Zfalsch = { ...Zalt, planKonten: [], dossier: { ...Zalt.dossier, zustand: "zur_pruefung", pruefer: null, gepruefterPlan: null } };
    expect(await schreiben(db, "einsatzleiter", k, Zfalsch)).toMatchObject({ ok: true });
    expect(JSON.parse(await roh(k)).planKonten).toEqual([U.einsatzleiter]);
    expect(await schreiben(db, "einsatzleiter", k, huelle(9, { ...Zfalsch.dossier, zustand: "geprueft", ...GEPRUEFT }))).toMatchObject({ ok: false, code: "42501" });
  });
  it("la phase INSERT d'un upsert ne juge pas sans l'ancienne ligne : l'export du plan contrôlé passe, le figement tient", async () => {
    expect(await schreiben(db, "chefin", KEY, S)).toMatchObject({ ok: true });
    expect(await upsert("einsatzleiter", KEY, huelle(5, dossier("exportiert", 1, GEPRUEFT)))).toMatchObject({ ok: true });
    expect(JSON.parse(await roh(KEY)).dossier.zustand).toBe("exportiert");
    expect(await upsert("einsatzleiter", KEY, huelle(6, dossier("exportiert", 1, { ...GEPRUEFT, gepruefterPlan: { a: 9 } })))).toMatchObject({ ok: false, code: "42501" });
  });
});

describe("C19 v3 · (+) trois trous fermés : nul ne contrôle un plan qu'il a modifié", () => {
  const K = "projektierung:dossier:pj-l3-v3-05";
  const d = (z, v = 1, m = {}) => ({ ...dossier(z, v, m), id: "pj-l3-v3-05" });
  it("rouvrir un contrôlé directement vers zur_pruefung : le rouvreur planifie, il ne contrôle pas", async () => {
    await bisGeprueft(K);
    expect(await schreiben(db, "chefin", K, huelle(4, d("zur_pruefung", 2, { modell: { kopf: { nummer: "neu" }, gleise: [] } })))).toMatchObject({ ok: true });
    expect(JSON.parse(await roh(K)).planKonten).toEqual([U.chefin]);
    expect(await schreiben(db, "chefin", K, huelle(5, d("geprueft", 2, { modell: { kopf: { nummer: "neu" }, gleise: [] }, ...GEPRUEFT })))).toMatchObject({ ok: false, code: "42501" });
  });
  it("modifier le plan en zur_pruefung, ou dans le renvoi : c'est planifier", async () => {
    const m = (n) => ({ modell: { kopf: { nummer: n }, gleise: [] } });
    expect(await schreiben(db, "el2", K, huelle(5, d("zur_pruefung", 2, m("el2"))))).toMatchObject({ ok: true });
    expect(JSON.parse(await roh(K)).planKonten).toEqual([U.chefin, U.el2]);
    expect(await schreiben(db, "el2", K, huelle(6, d("geprueft", 2, { ...m("el2"), ...GEPRUEFT })))).toMatchObject({ ok: false, code: "42501" });
    // le renvoi à version égale SANS toucher le plan ne compte pas ; en le touchant, si
    expect(await schreiben(db, "einsatzleiter", K, huelle(6, d("entwurf", 2, m("el2"))))).toMatchObject({ ok: true });
    expect(JSON.parse(await roh(K)).planKonten).toEqual([U.chefin, U.el2]);
    expect(await schreiben(db, "chefin", K, huelle(7, d("zur_pruefung", 2, m("el2"))))).toMatchObject({ ok: true });
    expect(await schreiben(db, "einsatzleiter", K, huelle(8, d("entwurf", 2, m("el")))) ).toMatchObject({ ok: true });
    expect(JSON.parse(await roh(K)).planKonten).toEqual([U.chefin, U.el2, U.einsatzleiter]);
  });
  it("contrôler en modifiant le plan dans la même écriture : refusé", async () => {
    const k = "projektierung:dossier:pj-l3-v3-06";
    const e = (z, m = {}) => ({ ...dossier(z, 1, m), id: "pj-l3-v3-06" });
    expect(await schreiben(db, "einsatzleiter", k, huelle(1, e("entwurf")))).toMatchObject({ ok: true });
    expect(await schreiben(db, "einsatzleiter", k, huelle(2, e("zur_pruefung")))).toMatchObject({ ok: true });
    const r = await schreiben(db, "chefin", k, huelle(3, e("geprueft", { ...GEPRUEFT, korrekturen: { G1: { x: 1 } } })));
    expect(r).toMatchObject({ ok: false, code: "42501" });
    expect(r.message).toMatch(/eingereichte Plan/);
    expect(await schreiben(db, "chefin", k, huelle(3, e("geprueft", GEPRUEFT)))).toMatchObject({ ok: true });
  });
  it("la migration est rejouable ; le secret ne se lit pas côté client", async () => {
    const fs = await import("node:fs");
    const avant = (await db.query("select geheim from public.projektierung_siegel_geheim")).rows[0].geheim;
    await db.exec(__anwenden(() => fs.readFileSync("supabase/migrations/20261130122000_projektierung_vier_augen_kopie_text.sql", "utf8")));
    expect((await db.query("select geheim from public.projektierung_siegel_geheim")).rows[0].geheim).toBe(avant);
    for (const rolle of ["authenticated", "anon"]) {
      await db.exec(`set role ${rolle}`);
      let f1 = null; let f2 = null;
      try { await db.query("select geheim from public.projektierung_siegel_geheim"); } catch (e) { f1 = e; }
      try { await db.query("select public._projektierung_siegel('real', 'k', '[]'::jsonb, '{}'::jsonb)"); } catch (e) { f2 = e; }
      await db.exec("reset role");
      expect(f1, rolle).not.toBe(null); expect(f2, rolle).not.toBe(null);
    }
  });
});

describe("C19 v3 · R1 (relecture M3) : le monde est signé — un contrôle démo ne passe pas dans le réel", () => {
  const id = "pj-l3-v3-07";
  const reel = "projektierung:dossier:" + id;
  const demo = "demo:" + reel;
  const d = (z, m = {}) => ({ ...dossier(z, 1, m), id });
  it("« geprueft » posé sur la clé démo, recopié sur la clé réelle : refusé (42501) ; dans la démo, il se recopie", async () => {
    expect(await schreiben(db, "einsatzleiter", demo, huelle(1, d("entwurf")))).toMatchObject({ ok: true });
    expect(await schreiben(db, "einsatzleiter", demo, huelle(2, d("zur_pruefung")))).toMatchObject({ ok: true });
    expect(await schreiben(db, "chefin", demo, huelle(3, d("geprueft", GEPRUEFT)))).toMatchObject({ ok: true });
    const D = JSON.parse(await roh(demo));
    expect(D.pruefSiegel).toMatch(/^[0-9a-f]{64}$/);
    const r = await schreiben(db, "einsatzleiter", reel, D);
    expect(r).toMatchObject({ ok: false, code: "42501" });
    expect(await roh(reel)).toBeUndefined();
    // le sceau démo reste bon dans le monde démo (retrait puis remise)
    expect(await schreiben(db, "chefin", demo, null)).toMatchObject({ ok: true });
    expect(await schreiben(db, "chefin", demo, D)).toMatchObject({ ok: true });
    expect(JSON.parse(await roh(demo)).dossier.zustand).toBe("geprueft");
  });
  it("le sceau réel ne vaut pas sceau démo à l'envers : réel → démo passe (copie), démo → réel jamais", async () => {
    // le dossier réel contrôlé du début (KEY) se recopie vers demo: (déjà prouvé plus haut), et sa copie démo
    // RE-JUGÉE (sceau démo) ne revient pas dans le réel
    const k = "projektierung:dossier:pj-l3-v3-08";
    const dk = "demo:" + k;
    await bisGeprueft(k);
    const R = JSON.parse(await roh(k));
    expect(await schreiben(db, "chefin", dk, R)).toMatchObject({ ok: true });
    // un export dans la démo : l'état démo reçoit le sceau du monde démo
    expect(await schreiben(db, "einsatzleiter", dk, huelle(4, { ...R.dossier, zustand: "exportiert" }))).toMatchObject({ ok: true });
    const DX = JSON.parse(await roh(dk));
    expect(DX.pruefSiegel).not.toBe(R.pruefSiegel);
    expect(await schreiben(db, "chefin", k, null)).toMatchObject({ ok: true });
    expect(await schreiben(db, "einsatzleiter", k, DX)).toMatchObject({ ok: false, code: "42501" });
  });
});

describe("C19 v3 · AUS : le texte stocké est celui envoyé, à l'octet, sans planKonten ni pruefSiegel", () => {
  it("entwurf, zur_pruefung, geprueft : roh = JSON.stringify(enveloppe)", async () => {
    await schalter("aus");
    const id = "pj-l3-v3-09";
    const k = "projektierung:dossier:" + id;
    const d = (z, m = {}) => ({ ...dossier(z, 1, m), id });
    const schritte = [["einsatzleiter", huelle(1, d("entwurf"))], ["einsatzleiter", huelle(2, d("zur_pruefung"))], ["chefin", huelle(3, d("geprueft", GEPRUEFT))]];
    try {
      for (const [wer, h] of schritte) {
        expect(await schreiben(db, wer, k, h), h.dossier.zustand).toMatchObject({ ok: true });
        const t = await roh(k);
        expect(t, h.dossier.zustand).toBe(JSON.stringify(h));
        expect(t).not.toMatch(/planKonten|pruefSiegel/);
      }
    } finally { await schalter("an"); }
  });
});
