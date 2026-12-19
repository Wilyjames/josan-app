// ============================================================
//  C2-ROUGES-8 (I158e) · §12.3 (règles de notification) sur VRAIES données — « Meine Signale » V2 (anschluss/signaleTor.js
//  v2MeineSignale : le lecteur que l'app appelle), sur l'état déposé par le vrai relais appStandMelden.
//  Clé des vraies données : concept:v2_echte_daten_1217 = "an" (une chaîne), posée par ce banc ; + concept:v2_signale_1218.
//  État inventé (anschluss/__tests__/_echtWelt.js) ; profil chefin (filtre de droits réel).
//   ① echte_daten « an » : la semaine réelle sans manque → AUCUN signal ; le mercredi, tout le monde sauf une personne est
//      « nein » → UN signal, sur la vraie Schicht Ost du mercredi, au rôle qui doit réagir — aucun nom de personne ;
//   ② source manquante (rien déposé) : aucun signal inventé (liste vide). Constat : la liste vide ne dit pas « nicht gelesen »
//      (BESOIN C1, rapport) ;
//   ③ contre-épreuve : signaux forcés sur la Kopie (verdicts de la copie) → le juge ROUGIT (la vraie Schicht n'y est pas).
//  Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { _laufLeeren } from "../../modules/v2/anschluss/echt.js";
import { V2_SIGNALE } from "../../modules/v2/anschluss/schalter.js";
import { v2MeineSignale } from "../../modules/v2/anschluss/signaleTor.js";
import { ereignisseAusEchten } from "../../modules/v2/anschluss/signale.js";
import { kopieVerdikte } from "../../modules/v2/ansicht/lage/kopie.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { ECHTE_DATEN, echtPruefen } from "./_echt.js";

const DI_MITTAG = Math.floor(Date.parse("2026-12-15T11:00:00Z") / 60000);
const OST_MI = "Schicht ohne Besetzung · Ost · Mi 16.12., 6–14 Uhr";   // la vraie Schicht Ost du mercredi (KW51-2026|2|2)
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const bild = (l) => ({ text: JSON.stringify(l, (k, v) => (v === null ? undefined : v)), kopie: 0 });   // champs vides (null) retirés : le juge lit les valeurs portées
beforeEach(() => { _appStandLeeren(); _laufLeeren(); alsProfil("chefin"); schalterLeserSetzen(() => ({ [ECHTE_DATEN]: "an", [V2_SIGNALE]: "an" })); });
afterEach(() => { _appStandLeeren(); _laufLeeren(); rechteLeeren(); schalterLeserSetzen(null); });

describe("§12.3 — echte_daten « an » : les signaux viennent des verdicts réels", () => {
  it("semaine réelle sans manque : aucun signal (« zu bestätigen » ne sonne pas)", () => {
    expect(appStandMelden(echtStand())).toBe(true);
    expect(v2MeineSignale("chefin", { jetzt: () => DI_MITTAG })).toEqual([]);
  });
  it("mercredi « nein » pour tous sauf une personne : un signal, sur la vraie Schicht Ost, sans nom de personne", () => {
    expect(appStandMelden(MITTWOCH_NEIN())).toBe(true);
    const l = v2MeineSignale("chefin", { jetzt: () => DI_MITTAG });
    expect(l).toHaveLength(1);
    expect(echtPruefen(bild(l), { zeigt: [OST_MI], nie: ["MA-0", "Person MA", "€"] })).toEqual([]);
  });
});

describe("§12.3 — source manquante : rien d'inventé", () => {
  it("aucun état déposé : liste vide (aucun signal de la copie)", () => {
    expect(v2MeineSignale("chefin", { jetzt: () => DI_MITTAG })).toEqual([]);
  });
  it("echte_daten absente : le relais refuse l'état, aucun signal", () => {
    schalterLeserSetzen(() => ({ [V2_SIGNALE]: "an" }));
    expect(appStandMelden(MITTWOCH_NEIN())).toBe(false);
    expect(v2MeineSignale("chefin", { jetzt: () => DI_MITTAG })).toEqual([]);
  });
});

describe("contre-épreuve — signaux forcés sur la Kopie → le juge rougit", () => {
  it("les événements tirés des verdicts de la copie ne portent pas la vraie Schicht", () => {
    const kopie = ereignisseAusEchten(kopieVerdikte());
    expect(echtPruefen(bild(kopie), { zeigt: [OST_MI] })).toContain(`valeur réelle absente : « ${OST_MI} »`);
  });
});
