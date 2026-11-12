// ============================================================
//  LOT G 2 (11.11.2026) — L'ÉCRITURE SANS LECTURE PRÉALABLE (inventaire B1/B2).
//
//  Vrai src/supabase.js et vrai lib/storage.js ; seul createClient est feint
//  (doublure des bancs H2 « lecture » : table app_state en mémoire, versions).
//  Interrupteur `read_from["schreib_ohne_lesen"] = "refus"`, posé par la vraie
//  carte de data/backendFlag.js.
//   AUS (défaut) : le chemin d'aujourd'hui, à l'octet — témoin ROUGE du défaut :
//                  la valeur du collègue est écrasée sans refus.
//   EIN          : une clé jamais lue par la session, sans attente donnée, dont
//                  la ligne existe → collision qui porte l'état du serveur ;
//                  rien n'est écrit.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { DB, dbLeeren, uhrAm, weltAufbauen, laden, zeile } from "../h2/_lecture-welt.js";
vi.mock("@supabase/supabase-js", async () => (await import("../h2/_lecture-welt.js")).supabaseDoublure());

const K = "state:lotg_ohne_lesen";
const EIGEN = "state:ist";                       // clé « à part » (EIGEN_SCHLUESSEL)
const KOLLEGE = { eintraege: [{ id: "a" }, { id: "kollege" }] };
const ICH = JSON.stringify({ eintraege: [{ id: "ich" }] });
let sp, S, F;
const schalter = async (wert) => { F._readFromFuerBank(wert ? { schreib_ohne_lesen: wert } : {}); await Promise.resolve(); };
beforeEach(async () => {
  vi.resetModules(); dbLeeren(); weltAufbauen(vi);
  const l = await laden(); sp = l.SB.supabaseSpeicher; S = l.S;
  F = await import("../../data/backendFlag.js");
  await new Promise((r) => setTimeout(r, 0));    // l'import paresseux de backendFlag par supabase.js est arrivé
  DB.rows.set(K, { value: JSON.stringify(KOLLEGE), version: 5, updated_at: uhrAm() });
  DB.rows.set(EIGEN, { value: JSON.stringify(KOLLEGE), version: 5, updated_at: uhrAm() });
  DB.allers.length = 0;
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const versuch = async (f) => { try { return { r: await f(), e: null }; } catch (e) { return { r: null, e }; } };
const schreibt = () => DB.allers.filter((a) => a.op === "update" || a.op === "upsert" || a.op === "insert");

describe("LOT G 2 · interrupteur AUS (défaut) : le chemin d'aujourd'hui, à l'octet", () => {
  it("B1 témoin : clé jamais lue, écrite sans version — la valeur du collègue est écrasée, sans refus", async () => {
    await schalter(null);
    const { e, r } = await versuch(() => sp.set(K, ICH));
    expect(e).toBe(null);
    expect(r.version).toBe(6);
    expect(zeile(K).wert).toEqual({ eintraege: [{ id: "ich" }] });
    expect(schreibt().map((a) => a.op)).toEqual(["update"]);
  });
  it("B2 témoin : clé « à part » sans version — upsert nu, dernier-écrit-gagne", async () => {
    await schalter(null);
    const { e } = await versuch(() => sp.set(EIGEN, ICH));
    expect(e).toBe(null);
    expect(schreibt().map((a) => a.op)).toEqual(["upsert"]);
    expect(zeile(EIGEN).wert).toEqual({ eintraege: [{ id: "ich" }] });
  });
  it("toute autre valeur que « refus » vaut AUS", async () => {
    await schalter("ein");
    expect((await versuch(() => sp.set(K, ICH))).e).toBe(null);
  });
});

describe("LOT G 2 · interrupteur EIN : une clé jamais lue ne s'écrit plus par-dessus une ligne existante", () => {
  beforeEach(async () => { await schalter("refus"); });

  it("B1 : collision, rien n'est écrit, et l'erreur porte l'état du serveur", async () => {
    const { e } = await versuch(() => sp.set(K, ICH));
    expect(e && e.kollision).toBe(true);
    expect(e.ohneLesen).toBe(true);
    expect(JSON.parse(e.serverStand.value)).toEqual(KOLLEGE);
    expect(e.serverStand.version).toBe(5);
    expect(zeile(K).version).toBe(5);
    expect(zeile(K).wert).toEqual(KOLLEGE);
    expect(schreibt()).toEqual([]);
  });
  it("B2 : clé « à part » dont la ligne est visible, jamais lue — collision au lieu de l'upsert nu", async () => {
    const { e } = await versuch(() => sp.set(EIGEN, ICH));
    expect(e && e.kollision).toBe(true);
    expect(zeile(EIGEN).wert).toEqual(KOLLEGE);
    expect(schreibt()).toEqual([]);
  });
  it("B2 : clé « à part » dont la ligne est CACHÉE (Mitarbeiter) — l'upsert d'avant, dont le refus mène à la part", async () => {
    DB.verborgen.add(EIGEN);
    await versuch(() => sp.set(EIGEN, ICH));
    expect(schreibt().map((a) => a.op), "même chemin qu'avec l'interrupteur AUS").toEqual(["upsert"]);
  });
  it("la clé LUE par la session puis écrite sans version : passe, comme avant", async () => {
    await sp.get(K);
    const { e, r } = await versuch(() => sp.set(K, ICH));
    expect(e).toBe(null);
    expect(r.version).toBe(6);
  });
  it("le serveur porte déjà exactement la valeur : rien à écrire, pas de refus, la version ne bouge pas", async () => {
    const { e, r } = await versuch(() => sp.set(K, JSON.stringify(KOLLEGE)));
    expect(e).toBe(null);
    expect(r.version).toBe(5);
    expect(schreibt()).toEqual([]);
  });
  it("une clé ABSENTE : l'insert passe toujours", async () => {
    const { e, r } = await versuch(() => sp.set("state:lotg_neu", "\"x\""));
    expect(e).toBe(null);
    expect(r.version).toBe(1);
  });
  it("une attente DONNÉE reste jugée contre la ligne, comme avant", async () => {
    expect((await versuch(() => sp.set(K, ICH, { da: true, v: 3 }))).e.kollision).toBe(true);
    expect((await versuch(() => sp.set(K, ICH, { da: true, v: 5 }))).r.version).toBe(6);
  });
  it("une clé « une entité = une clé » (file:) se remplace comme avant", async () => {
    DB.rows.set("file:lotg-1", { value: "\"alt\"", version: 2, updated_at: uhrAm() });
    const { e, r } = await versuch(() => sp.set("file:lotg-1", "\"neu\""));
    expect(e).toBe(null);
    expect(r.version).toBe(3);
  });
  it("par lib/storage.js : sSet d'une clé jamais lue est refusé, rien n'est perdu au serveur ; après lecture, la saisie composée sur l'état frais passe", async () => {
    const { e } = await versuch(() => S.sSet(K, { eintraege: [{ id: "ich" }] }));
    expect(e && e.kollision, "l'appelant l'apprend : pas de « enregistré » pour un refus").toBe(true);
    expect(zeile(K).wert).toEqual(KOLLEGE);
    const frisch = await S.sGet(K, null);
    expect(frisch).toEqual(KOLLEGE);
    await S.sSet(K, { eintraege: [...frisch.eintraege, { id: "ich" }] });
    expect(zeile(K).wert.eintraege.map((x) => x.id)).toEqual(["a", "kollege", "ich"]);
  });
});
