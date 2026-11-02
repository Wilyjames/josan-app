// Tests de l'agrégation « consommation Kraftstoff par Baustellenkasten »
// (Wortlaut : « où est-ce que la consommation de carburant et les Tankbelege
// sont joints au Baustellenkasten ? » → visible DANS le Kasten, lecture seule).
// Couvre les TROIS canaux de rattachement (schichtId · nom/A-Nr · Tankbeleg),
// le filtre genehmigt, la déduplication et le repli litres.
import { describe, it, expect } from "vitest";
import { kraftstoffProBaustelle, kmDerAnfrage, betragDerAnfrage } from "../logic.js";

const WT = "2026-W30"; // week.tag fictif

// Anfragen : un par canal + deux exclues (eingereicht, autre Baustelle).
const A_NAME = { id: "a-name", status: "beleg_erhalten", zielAdresse: "Kaiserslautern Hbf",
  kmBerechnet: 88.4, betragFreigegeben: 27 };                                   // canal 2 (nom)
const A_SCHICHT = { id: "a-schicht", status: "angenommen", schichtId: `${WT}_0_1_0`,
  schichtInfo: { baustelle: "Woanders" }, kmBerechnet: 100, betragFreigegeben: 20 }; // canal 1 (schichtId)
const A_BELEG = { id: "a-beleg", status: "beleg_erhalten", zielAdresse: "Fachhandel Mannheim",
  kmBerechnet: 116.8, betragFreigegeben: 30 };                                  // canal 3 (Tankbeleg)
const A_OFFEN = { id: "a-offen", status: "eingereicht", zielAdresse: "Kaiserslautern Hbf",
  kmBerechnet: 50, betragVorschlag: 12 };                                       // exclue : pas genehmigt
const A_ANDERE = { id: "a-andere", status: "beleg_erhalten", zielAdresse: "Ludwigshafen Rbf",
  kmBerechnet: 10, betragFreigegeben: 5 };                                      // exclue : autre Baustelle

const FUELREQ = {
  anfragen: [A_NAME, A_SCHICHT, A_BELEG, A_OFFEN, A_ANDERE],
  transaktionen: [{ id: "tx-c", anfrageId: "a-beleg", betrag: 30 }],
  belege: [{ id: "b-c", transaktionId: "tx-c", belegBetrag: 32.5, betragGesendet: 30, dateiId: "f1" }],
};
const ZUORD = { "b-c": { baustelleKey: `${WT}|0`, baustelle: "Kaiserslautern Hbf", note: "Ersatzteilfahrt" } };

const rufe = (over = {}) => kraftstoffProBaustelle(FUELREQ, {
  namen: ["Kaiserslautern Hbf"], weekTag: WT, bi: 0, tankbelegZuordnung: ZUORD, verbrauch: 8, ...over,
});

describe("kraftstoffProBaustelle — rattachement d'une Anfrage au Kasten (3 canaux)", () => {
  it("réunit nom + schichtId + Tankbeleg, exclut eingereicht & autre Baustelle", () => {
    const kf = rufe();
    expect(kf.anfragen.map((a) => a.id).sort()).toEqual(["a-beleg", "a-name", "a-schicht"]);
  });

  it("somme km & € des Anfragen genehmigt rattachées", () => {
    const kf = rufe();
    expect(kf.km).toBe(305.2);          // 88.4 + 100 + 116.8
    expect(kf.betrag).toBe(77);         // 27 + 20 + 30
  });

  it("canal Tankbeleg : rattache même quand le nom NE matche PAS (a-beleg = Mannheim)", () => {
    const kf = kraftstoffProBaustelle(FUELREQ,
      { namen: ["Kaiserslautern Hbf"], weekTag: WT, bi: 0, tankbelegZuordnung: ZUORD });
    expect(kf.anfragen.some((a) => a.id === "a-beleg")).toBe(true);
  });

  it("une Anfrage rattachée par PLUSIEURS canaux ne compte qu'une fois (dédup par id)", () => {
    // a-name matche à la fois par nom ET par schichtId → une seule occurrence.
    const fuel = { ...FUELREQ, anfragen: [{ ...A_NAME, schichtId: `${WT}_0_0_0` }] };
    const kf = kraftstoffProBaustelle(fuel,
      { namen: ["Kaiserslautern Hbf"], weekTag: WT, bi: 0, tankbelegZuordnung: {}, verbrauch: 8 });
    expect(kf.anfragen).toHaveLength(1);
    expect(kf.km).toBe(88.4);
  });
});

describe("kraftstoffProBaustelle — litres (si dispo)", () => {
  it("repli litres = km × verbrauch/100 quand aucune Anfrage n'a de champ liter", () => {
    const kf = rufe();
    expect(kf.hatLiter).toBe(true);
    expect(kf.liter).toBeCloseTo(24.41, 2); // 7.07 + 8.00 + 9.34 (arrondi par Anfrage)
  });

  it("litres masqués (hatLiter=false) sans verbrauch ni champ liter", () => {
    const kf = rufe({ verbrauch: null });
    expect(kf.hatLiter).toBe(false);
    expect(kf.liter).toBe(0);
  });

  it("champ liter explicite d'une Anfrage prime sur le repli", () => {
    const fuel = { anfragen: [{ id: "x", status: "abgeschlossen", zielAdresse: "Kaiserslautern Hbf",
      kmBerechnet: 100, betragFreigegeben: 10, liter: 12.5 }] };
    const kf = kraftstoffProBaustelle(fuel,
      { namen: ["Kaiserslautern Hbf"], weekTag: WT, bi: 0, tankbelegZuordnung: {}, verbrauch: 8 });
    expect(kf.hatLiter).toBe(true);
    expect(kf.liter).toBe(12.5);
  });
});

describe("kraftstoffProBaustelle — canal A-Nr & état vide", () => {
  it("rattache par A-Nr quand l'Anfrage porte un champ anr", () => {
    const fuel = { anfragen: [{ id: "y", status: "angenommen", anr: "A-2291",
      kmBerechnet: 40, betragFreigegeben: 9 }] };
    const kf = kraftstoffProBaustelle(fuel,
      { namen: ["Kaiserslautern Hbf"], anrs: ["A-2291"], weekTag: WT, bi: 0, tankbelegZuordnung: {} });
    expect(kf.anfragen.map((a) => a.id)).toEqual(["y"]);
  });

  it("Baustelle sans conso ni Tankbeleg → agrégats à zéro (état vide propre)", () => {
    const kf = kraftstoffProBaustelle(FUELREQ,
      { namen: ["Nirgendwo"], weekTag: "2026-W99", bi: 5, tankbelegZuordnung: {}, verbrauch: 8 });
    expect(kf.anfragen).toHaveLength(0);
    expect(kf.km).toBe(0);
    expect(kf.betrag).toBe(0);
    expect(kf.hatLiter).toBe(false);
  });

  it("un Tankbeleg attribué à un AUTRE Kasten ne rattache pas ici", () => {
    const zuordAnders = { "b-c": { baustelleKey: `${WT}|3`, baustelle: "Anderswo" } };
    const kf = kraftstoffProBaustelle(FUELREQ,
      { namen: ["Kaiserslautern Hbf"], weekTag: WT, bi: 0, tankbelegZuordnung: zuordAnders, verbrauch: 8 });
    expect(kf.anfragen.some((a) => a.id === "a-beleg")).toBe(false); // plus rattaché par Tankbeleg
    expect(kf.anfragen.map((a) => a.id).sort()).toEqual(["a-name", "a-schicht"]);
  });
});

describe("kmDerAnfrage / betragDerAnfrage — helpers", () => {
  it("km : kmBerechnet serveur prioritaire", () => {
    expect(kmDerAnfrage({ kmBerechnet: 165.8, kmEinfach: 78.2, hinRueck: true })).toBe(165.8);
  });
  it("km : repli sur le recalcul client (km_einfach × 2 + Umwege)", () => {
    expect(kmDerAnfrage({ kmEinfach: 78.2, hinRueck: true, umwege: [{ km: 9.4 }] })).toBe(165.8);
  });
  it("km : null si rien de calculable", () => {
    expect(kmDerAnfrage({ kmEinfach: null })).toBe(null);
    expect(kmDerAnfrage(null)).toBe(null);
  });
  it("betrag : freigegeben prioritaire, sinon Vorschlag, sinon 0", () => {
    expect(betragDerAnfrage({ betragFreigegeben: 24, betragVorschlag: 25 })).toBe(24);
    expect(betragDerAnfrage({ betragVorschlag: 25 })).toBe(25);
    expect(betragDerAnfrage({})).toBe(0);
  });
});
