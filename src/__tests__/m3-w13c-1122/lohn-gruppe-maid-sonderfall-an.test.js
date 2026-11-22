// ============================================================
//  22.11.2026 · M3.w13c, LOT PAIE — lohn:gruppe_maid_1122 : le Sonderfall AVANT l'allumage.
//   D1 l'écran legacy (App.jsx, Lohn-Monat > Verlauf) lit et pose la puce du jour par `sonderfallZelle` :
//      AUS / nom seul : la clé du nom, comme aujourd'hui ; AN et nom partagé : la clé de la fiche de la LIGNE
//      (`e.maId`) ; une ancienne entrée « nom|jour » est montrée comme ANCIENNE (`alt`) et se lève par le nom.
//   D2 AN : Stammdaten illisibles → refus en toutes lettres, rien d'écrit.
//   D3 AN et nom partagé sans maId de fiche → refus, jamais la première fiche devinée.
//   AUS : l'écriture d'aujourd'hui (clé du nom, Stammdaten non lues).
//  DONNÉES INVENTÉES (noms « Erfunden … »).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)
const stamm = { lesen: null };
vi.mock("../../lib/lohnsaetze.js", async (orig) => ({ ...(await orig()), stammdatenLesen: async () => stamm.lesen() }));
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});

import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { normSd } from "../../lib/lohn.js";
import { lohnSonderfallKey, setLohnSonderfaelle } from "../../modules/lohn/logic.js";
const SF = await import("../../modules/lohn/sonderfall.js");
const { sonderfallRepository } = SF; const GM = await import("../../modules/lohn/lohnGruppeMaId.js");
const Z = await import("../../modules/lohn/lohnGruppeSonderfall.js").catch(() => ({}));

const KEY = "lohn:gruppe_maid_1122";
const H1 = { id: "erf-gl-1", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const H2 = { id: "erf-gl-2", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const SOLO = { id: "erf-solo", name: "Erfunden Solo", vertrag: "vollzeit_168" };
const SD = normSd({ mitarbeiter: [H1, H2, SOLO] });
const TAG = "2026-11-16";
const G = { grund: "Erfunden", akteur: "Erfunden" };
const an = (x) => { schalter.an = x ? { [KEY]: true } : {}; };

beforeEach(() => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur({ person: "Erfunden Lohn", drole: "lohn" }); setLohnSonderfaelle(null);
  stamm.lesen = async () => SD;
});
afterEach(() => { schalter.an = {}; setVerlaufAkteur(null); });

describe("D1 — la puce du jour (sonderfallZelle)", () => {
  const karte = {
    [lohnSonderfallKey(H1.name, TAG)]: { grund: "alt" },
    [lohnSonderfallKey("#" + H2.id, TAG)]: { grund: "h2" },
    [lohnSonderfallKey(SOLO.name, TAG)]: { grund: "solo" },
  };
  it("AUS : la clé du nom, comme aujourd'hui", () => {
    an(false);
    expect(Z.sonderfallZelle(karte, SD, H1.name, H2.id, TAG)).toEqual({ eintrag: { grund: "alt" }, alt: false });
  });
  it("AN, nom partagé : la fiche de la ligne ; l'ancienne entrée par le nom est ANCIENNE", () => {
    an(true);
    expect(Z.sonderfallZelle(karte, SD, H2.name, H2.id, TAG)).toEqual({ eintrag: { grund: "h2" }, alt: false });
    expect(Z.sonderfallZelle(karte, SD, H1.name, H1.id, TAG)).toEqual({ eintrag: { grund: "alt" }, alt: true });
    expect(Z.sonderfallZelle(karte, SD, H1.name, "", TAG)).toEqual({ eintrag: { grund: "alt" }, alt: true });
  });
  it("AN, nom seul : AUS = AN", () => {
    an(true); const a = Z.sonderfallZelle(karte, SD, SOLO.name, SOLO.id, TAG); an(false);
    expect(a).toEqual(Z.sonderfallZelle(karte, SD, SOLO.name, SOLO.id, TAG));
  });
  it("le maId posé : AUS = celui d'aujourd'hui (maByName) ; AN et nom partagé = celui de la ligne, ou rien", () => {
    an(false); expect(Z.sonderfallMaId(SD, H1.name, H2.id)).toBe(H1.id);
    an(true); expect(Z.sonderfallMaId(SD, H1.name, H2.id)).toBe(H2.id); expect(Z.sonderfallMaId(SD, H1.name, "")).toBe(null);
    expect(Z.sonderfallMaId(SD, SOLO.name, "")).toBe(SOLO.id);
  });
});

describe("écriture (sonderfall.js)", () => {
  it("AUS : clé du nom, Stammdaten non lues", async () => {
    an(false); let lu = 0; stamm.lesen = async () => { lu += 1; return SD; };
    const r = await sonderfallRepository.setzen({ name: H1.name, maId: H2.id, datum: TAG, ...G });
    expect(r.key).toBe(lohnSonderfallKey(H1.name, TAG)); expect(lu).toBe(0);
  });
  it("AN : clé de la fiche du maId", async () => {
    an(true);
    const r = await sonderfallRepository.setzen({ name: H1.name, maId: H2.id, datum: TAG, ...G });
    expect(r.key).toBe(lohnSonderfallKey("#" + H2.id, TAG));
  });
  it("D2 — AN, Stammdaten illisibles : refus, rien d'écrit", async () => {
    an(true); stamm.lesen = async () => { throw new Error("offline"); };
    await expect(sonderfallRepository.setzen({ name: SOLO.name, maId: SOLO.id, datum: TAG, ...G })).rejects.toThrow(GM.SONDERFALL_STAMM_FEHLT);
    expect(await sonderfallRepository.alle()).toEqual({});
  });
  it("D3 — AN, nom partagé sans maId : refus, jamais la première fiche", async () => {
    an(true);
    await expect(sonderfallRepository.setzen({ name: H1.name, datum: TAG, ...G })).rejects.toThrow(GM.SONDERFALL_FICHE_FEHLT);
    await expect(sonderfallRepository.setzen({ name: H1.name, maId: "erf-fremd", datum: TAG, ...G })).rejects.toThrow(GM.SONDERFALL_FICHE_FEHLT);
    expect(await sonderfallRepository.alle()).toEqual({});
  });
  it("D1 — AN : l'ancienne entrée « nom|jour » se lève (alt), la clé de fiche reste", async () => {
    an(false); await sonderfallRepository.setzen({ name: H1.name, datum: TAG, ...G });
    an(true); await sonderfallRepository.setzen({ name: H1.name, maId: H2.id, datum: TAG, ...G });
    const r = await sonderfallRepository.aufheben({ name: H1.name, datum: TAG, alt: true, ...G });
    expect(r.key).toBe(lohnSonderfallKey(H1.name, TAG));
    expect(Object.keys(await sonderfallRepository.alle())).toEqual([lohnSonderfallKey("#" + H2.id, TAG)]);
  });
  it("AN, nom seul : AUS = AN (clé du nom)", async () => {
    an(true);
    const r = await sonderfallRepository.setzen({ name: SOLO.name, maId: SOLO.id, datum: TAG, ...G });
    expect(r.key).toBe(lohnSonderfallKey(SOLO.name, TAG));
  });
});
