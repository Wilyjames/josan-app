// F-PLAN-01 + UK-11 côté Verwaltung (reprise 19.11 des livraisons du train 41,
// jamais posées) — chacune derrière sa clé NEUVE, ÉTEINTE. Cas inventés.
//  · verwaltung:plansperre_zelle_auf_stand_1119 : sous AN, le magasin pose la
//    case nommée sur SON type écrit (un retrait fait par un autre poste n'est
//    pas ressuscité par un écran périmé). Sous AUS : comportement d'aujourd'hui.
//  · verwaltung:uk11_betten_gesperrt_1119 : sous AN, le compte rendu du départ
//    porte `bettenGesperrt` (y compris à zéro). Sous AUS : pas de champ.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { STUFE, stufeVon, typMitStufe, ZELLE_AUF_STAND_SCHALTER, zelleAufStandAn } from "../plansperreFunktion.js";
import { BETTEN_GESPERRT_SCHALTER, bettenGesperrtZaehlenAn } from "../uk11BettenGesperrt.js";
import { verwaltungRepository } from "../repository.js";

let karte = {};
const mitKarte = (k) => { karte = k; schalterLeserSetzen(() => karte); };

describe("F-PLAN-01 · clé verwaltung:plansperre_zelle_auf_stand_1119", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setSchreibRechteAktuell(null);
    setVerlaufAkteur({ name: "Verwaltung (fiktiv)", rolle: "Verwaltung", drole: "verwaltung" });
  });
  afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); schalterLeserSetzen(null); });

  const zweiPosten = async () => {
    const t0 = await verwaltungRepository.dokumentTypSpeichern({ name: "Unterweisung (fiktiv)", kategorie: "schein",
      pflicht: false, voraussetzungFuerFunktionen: ["100"], warnungTage: "30, 7" });
    const setzen = (t, code, stufe) => verwaltungRepository.dokumentTypSpeichern({ ...typMitStufe(t, code, stufe),
      akteur: "Verwaltung (fiktiv)", plansperreZelle: { funktion: code, stufe, ...(zelleAufStandAn() ? { nurZelle: true } : {}) } });
    await setzen(t0, "100", STUFE.AUS);      // poste A
    await setzen(t0, "200", STUFE.STRENG);   // poste B, écran pas rafraîchi
    return (await verwaltungRepository.uebersicht()).dokumentTypen.find((x) => x.id === t0.id);
  };

  it("la clé : absente, autre valeur ou carte illisible = AUS ; seul « an » allume", () => {
    mitKarte({}); expect(zelleAufStandAn()).toBe(false);
    mitKarte({ [ZELLE_AUF_STAND_SCHALTER]: "ein" }); expect(zelleAufStandAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("illisible"); }); expect(zelleAufStandAn()).toBe(false);
    mitKarte({ [ZELLE_AUF_STAND_SCHALTER]: "an" }); expect(zelleAufStandAn()).toBe(true);
  });

  it("AUS : comportement d'aujourd'hui — l'écran périmé du poste B ressuscite la case 100", async () => {
    mitKarte({});
    const gelesen = await zweiPosten();
    expect(stufeVon(gelesen, "100")).toBe(STUFE.SPERRT);
    expect(stufeVon(gelesen, "200")).toBe(STUFE.STRENG);
  });

  it("AN : poste A retire 100, poste B (écran d'avant) règle 200 : 100 reste retiré", async () => {
    mitKarte({ [ZELLE_AUF_STAND_SCHALTER]: "an" });
    const gelesen = await zweiPosten();
    expect(stufeVon(gelesen, "100")).toBe(STUFE.AUS);
    expect(stufeVon(gelesen, "200")).toBe(STUFE.STRENG);
    expect(gelesen).not.toHaveProperty("plansperreZelle");
  });
});

describe("UK-11 Verwaltung · clé verwaltung:uk11_betten_gesperrt_1119", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  afterEach(() => { setDemo(false); schalterLeserSetzen(null); });

  it("la clé : seul « an » allume", () => {
    mitKarte({}); expect(bettenGesperrtZaehlenAn()).toBe(false);
    mitKarte({ [BETTEN_GESPERRT_SCHALTER]: "ein" }); expect(bettenGesperrtZaehlenAn()).toBe(false);
    mitKarte({ [BETTEN_GESPERRT_SCHALTER]: "an" }); expect(bettenGesperrtZaehlenAn()).toBe(true);
  });

  it("AUS : le compte rendu « rien à faire » est celui d'aujourd'hui (pas de bettenGesperrt)", async () => {
    mitKarte({});
    const r = await verwaltungRepository.mitarbeiterEntfernt(null, "Verwaltung (fiktiv)");
    expect(r).toEqual({ archiviert: 0, nachweise: 0, freigaben: 0, antraege: 0, sonstige: 0, fahrzeuge: 0,
      fahrgemeinschaften: 0, betten: 0, material: 0, glocken: 0 });
  });

  it("AN : le compte rendu dit bettenGesperrt, y compris à zéro", async () => {
    mitKarte({ [BETTEN_GESPERRT_SCHALTER]: "an" });
    const r = await verwaltungRepository.mitarbeiterEntfernt(null, "Verwaltung (fiktiv)");
    expect(r).toEqual({ archiviert: 0, nachweise: 0, freigaben: 0, antraege: 0, sonstige: 0, fahrzeuge: 0,
      fahrgemeinschaften: 0, betten: 0, bettenGesperrt: 0, material: 0, glocken: 0 });
  });
});
