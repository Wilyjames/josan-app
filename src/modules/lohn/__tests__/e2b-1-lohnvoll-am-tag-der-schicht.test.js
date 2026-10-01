// ============================================================
//  01.10.2026 · MISSION E2b, APPELANT 1 : `lib/lohn.js#lohnVoll` (et les deux
//  portes du taux, `rateFor` et `satzHerkunft`, qui reçoivent le jour).
//
//  CE QUI LISAIT LE TAUX DU JOUR DU CALCUL : `lohnVoll` appelait
//  `rateFor(st.sd, id, e.funktion)` sur le barème NU des Stammdaten. Une
//  version datée (`state:lohnkonditionen`) ne changeait aucun montant.
//  CE QUI LIT MAINTENANT LA DATE : `rateFor(sdZumTag(st.sd, date), …)`, où
//  `date` est la date de la Schicht ; la liste arrive par
//  `konditionen.js#konditionenAnwenden`, posée par le repository Lohn.
//
//  DEUX ÉTAGES :
//   · UNIT : sans liste, le barème rendu est LE MÊME OBJET ; avec une version
//     au 1er octobre, une Schicht du 30.09 paie l'ancien taux et une du 01.10
//     le nouveau, pour les quatre arts (Grundlohn, taux fixe, Zusatz
//     individuel, Zusatz global de la décision 46) ;
//   · KETTE : la version posée par la PORTE (`lohnRepository.konditionenSetzen`,
//     magasin MEM) paie dès la sortie de la porte, sans qu'aucun appelant ne
//     passe la liste.
//
//  DONNÉES INVENTÉES : « P-E2B1-Muster », Musterstadt.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { _resetDemo as meldungenZuruecksetzen } from "../../notifications/repository.js";
import {
  lohnVoll, rateFor, satzHerkunft, sdZumTag, grundlohnAm, lohnSdAmGesetzt, statusWirkung,
} from "../../../lib/lohn.js";
import { konditionenAnwenden, konditionenAngewandt } from "../konditionen.js";
import { lohnRepository } from "../repository.js";

const MA = { id: "e2b1-ma", name: "P-E2B1-Muster", vertrag: "vollzeit_168", steuerklasse: "1" };
const SD = Object.freeze({
  mitarbeiter: [MA],
  loehne: { "e2b1-ma": { std: 15, "150 SA": 20, zusaetze: { "250": 1.5 } } },
  funktionsZusaetze: { "100": 2, "250": 1 },
  zuschlaege: { feiertage: [], regeln: [] },
  vertragStunden: {},
});
const STATUS = "Erfolgreich";
const schicht = (date, funktion = "100 SI") => ({ id: "e2b1-" + date + funktion, name: MA.name, funktion,
  date, von: "08:00", bis: "16:30", net: 480, status: STATUS, wirk: statusWirkung(STATUS) });
const v = (art, wert, gueltigAb, schluessel = "", mitarbeiterId = MA.id) =>
  ({ id: `${art}-${schluessel}-${gueltigAb}`, mitarbeiterId: art === "zusatz_global" ? "" : mitarbeiterId,
    art, schluessel, wert, gueltigAb });

afterEach(() => { konditionenAnwenden(null); });

describe("E2b ① UNIT : sans version, pas un centime", () => {
  it("rien n'est posé : `sdZumTag` rend LE MÊME objet, et le moteur le dit", () => {
    konditionenAnwenden(null);
    expect(konditionenAngewandt(), "rien lu n'est pas une liste vide").toBe(null);
    expect(lohnSdAmGesetzt()).toBe(false);
    expect(sdZumTag(SD, "2026-10-01")).toBe(SD);
  });
  it("une liste lue et vide : `[]`, et toujours le même objet", () => {
    konditionenAnwenden([]);
    expect(konditionenAngewandt()).toEqual([]);
    expect(lohnSdAmGesetzt()).toBe(false);
    expect(sdZumTag(SD, "2026-10-01")).toBe(SD);
  });
  it("une version qui ne s'applique pas ce jour-là rend aussi le même objet", () => {
    konditionenAnwenden([v("grundlohn", 16.5, "2026-10-01")]);
    expect(lohnSdAmGesetzt()).toBe(true);
    expect(sdZumTag(SD, "2026-09-30")).toBe(SD);
  });
  it("un jour absent ne devine rien : le barème reçu, tel quel", () => {
    konditionenAnwenden([v("grundlohn", 16.5, "2000-01-01")]);
    expect(sdZumTag(SD, null)).toBe(SD);
    expect(sdZumTag(SD, "")).toBe(SD);
    expect(sdZumTag(SD, undefined)).toBe(SD);
    expect(rateFor(SD, MA.id, "100 SI"), "rateFor sans jour : le barème nu").toBe(17);
  });
  it("une version reprise ne paie plus personne", () => {
    konditionenAnwenden([{ ...v("grundlohn", 16.5, "2026-10-01"), zurueckgenommen: { am: "t", von: "x", grund: "Irrtum" } }]);
    expect(konditionenAngewandt()).toEqual([]);
    expect(lohnVoll(SD, schicht("2026-10-01"), "2026-10-01").rate).toBe(17);
  });
});

describe("E2b ① UNIT : la Schicht paie le barème de SA date, pour les quatre arts", () => {
  const paire = (liste, funktion) => {
    konditionenAnwenden(liste);
    const vor = lohnVoll(SD, schicht("2026-09-30", funktion), "2026-09-30");
    const nach = lohnVoll(SD, schicht("2026-10-01", funktion), "2026-10-01");
    return [vor.rate, nach.rate, vor.total, nach.total];
  };
  it("Grundlohn 15 → 16,50 : 17 € puis 18,50 € (Zusatz global 100 = 2)", () => {
    expect(paire([v("grundlohn", 16.5, "2026-10-01")], "100 SI")).toEqual([17, 18.5, 136, 148]);
  });
  it("taux fixe 150 SA 20 → 22", () => {
    expect(paire([v("fest", 22, "2026-10-01", "150 SA")], "150 SA")).toEqual([20, 22, 160, 176]);
  });
  it("Zusatz individuel 250 : 1,50 → 3", () => {
    expect(paire([v("zusatz", 3, "2026-10-01", "250")], "250 BE")).toEqual([16.5, 18, 132, 144]);
  });
  it("Zusatz global 100 : 2 → 4 (décision 46)", () => {
    expect(paire([v("zusatz_global", 4, "2026-10-01", "100")], "100 SI")).toEqual([17, 19, 136, 152]);
  });
  it("une Date comme une chaîne : le même jour, le même taux", () => {
    konditionenAnwenden([v("grundlohn", 16.5, "2026-10-01")]);
    expect(lohnVoll(SD, schicht("2026-10-01"), new Date(2026, 9, 1)).rate).toBe(18.5);
    expect(lohnVoll(SD, schicht("2026-09-30"), new Date(2026, 8, 30)).rate).toBe(17);
  });
  it("`rateFor`, `satzHerkunft` et `grundlohnAm` lisent le même jour que `lohnVoll`", () => {
    konditionenAnwenden([v("grundlohn", 16.5, "2026-10-01")]);
    expect(rateFor(SD, MA.id, "100 SI", "2026-09-30")).toBe(17);
    expect(rateFor(SD, MA.id, "100 SI", "2026-10-01")).toBe(18.5);
    expect(satzHerkunft(SD, MA.id, "100 SI", "2026-10-01")).toMatchObject({ satz: 18.5, grund: 16.5, zusatz: 2 });
    expect(grundlohnAm(SD, MA.id, "2026-10-01")).toBe(16.5);
    expect(grundlohnAm(SD, MA.id, "2026-09-30")).toBe(15);
  });
  it("un homme PARTI garde ses versions datées par-dessus la ligne du registre", () => {
    const sdParti = { ...SD, mitarbeiter: [], loehne: {},
      austritte: { [MA.id]: { name: MA.name, datum: "2026-10-15", satz: { std: 15 }, vertrag: MA.vertrag } } };
    konditionenAnwenden([v("grundlohn", 16.5, "2026-10-01")]);
    const vor = lohnVoll(sdParti, schicht("2026-09-30"), "2026-09-30");
    const nach = lohnVoll(sdParti, schicht("2026-10-01"), "2026-10-01");
    expect(nach.rate - vor.rate, "la version s'applique aussi après le départ").toBe(1.5);
  });
});

describe("E2b ① KETTE : la version posée par la porte paie dès la sortie de la porte", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setGlobalDemo(false);
    setVerlaufAkteur({ name: "Lohn Beispiel", drole: "lohn" }); setSchreibRechteAktuell(null);
    meldungenZuruecksetzen();
    konditionenAnwenden(null);
  });
  afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

  it("konditionenSetzen → lohnVoll, sans qu'aucun appelant passe la liste", async () => {
    expect(lohnVoll(SD, schicht("2026-10-02"), "2026-10-02").rate).toBe(17);
    await lohnRepository.konditionenSetzen({ drole: "lohn",
      kondition: { mitarbeiterId: MA.id, art: "grundlohn", wert: 16.5, gueltigAb: "2026-10-01" } });
    expect(lohnVoll(SD, schicht("2026-10-02"), "2026-10-02").rate).toBe(18.5);
    expect(lohnVoll(SD, schicht("2026-09-30"), "2026-09-30").rate, "septembre ne bouge pas").toBe(17);
  });

  it("une lecture du magasin pose la liste ; la reprise la retire", async () => {
    const rec = await lohnRepository.konditionenSetzen({ drole: "lohn",
      kondition: { mitarbeiterId: MA.id, art: "grundlohn", wert: 16.5, gueltigAb: "2026-10-01" } });
    konditionenAnwenden(null);
    expect(lohnVoll(SD, schicht("2026-10-02"), "2026-10-02").rate, "rien posé : le barème nu").toBe(17);
    await lohnRepository.konditionen();
    expect(lohnVoll(SD, schicht("2026-10-02"), "2026-10-02").rate, "relu : la version paie").toBe(18.5);
    await lohnRepository.konditionenZuruecknehmen({ id: rec.id, grund: "Falscher Betrag", drole: "lohn" });
    expect(lohnVoll(SD, schicht("2026-10-02"), "2026-10-02").rate, "reprise : elle ne paie plus").toBe(17);
  });
});
