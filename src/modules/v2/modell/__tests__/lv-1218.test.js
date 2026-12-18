// V2 · MODELL · Lot F3 (fenêtre V2, 18.12.2026) — projet, lot, position LV, unités, maillons 1 et 7, contrainte Projet.
// Concept 5.1, 6.1, 7.3 ; étude V2·1 E1-162, E1-200, E1-206, E1-259.
import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import {
  pruefeLvPosition, autorisierteMenge, umrechnen, beauftragtLesen, abrufeZuordnen, projektPruefen, positionsSchluessel, losSchluessel,
} from "../index.js";
import { projekteLesen } from "../../dossier/lesen/projekte.js";
import { schichtSegment, berlinMinuten } from "../../kern/zeit.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const NACHT = schichtSegment("2026-12-14", "22:00", "06:00");
const JAHR = { von: berlinMinuten("2026-01-01", "00:00"), bis: berlinMinuten("2027-01-01", "00:00") };
const POS = { projektId: "P1", losId: "L2", positionId: "01.020", einheit: "Std.", menge: 100, gueltig: JAHR, bedingungenBestaetigt: true,
  nachtraege: [{ id: "N1", menge: 20, einheit: "Std.", ab: berlinMinuten("2026-12-01", "00:00") }, { id: "N2", menge: 3, einheit: "Pauschale" }] };
const KEY = positionsSchluessel(POS);
const zuordnung = (liste) => projekteLesen(liste.map(([engagementId, ergebnis]) => ({ engagementId, segment: NACHT, ergebnis })));
const los = { art: "los", projekt: { id: "P1" }, los: { id: "L2" } };

describe("① position LV et quantité autorisée (5.1)", () => {
  it("contrôle, clés", () => {
    expect(pruefeLvPosition(POS).ok).toBe(true);
    expect(KEY).toBe("P1#L2#01.020");
    expect(losSchluessel(POS)).toBe("P1#L2");
    expect(losSchluessel({ projektId: "P1" })).toBe("P1");
    expect(pruefeLvPosition({ projektId: "P1", positionId: "x", einheit: "", menge: -1, nachtraege: [{ id: "N", menge: 1 }] }).fehler).toEqual([
      "LV-Position: einheit fehlt", "LV-Position: menge muss eine Zahl ≥ 0 sein", "LV-Position.nachtraege[0]: einheit fehlt",
    ]);
  });
  it("avenants en vigueur ajoutés dans la même unité ; une autre unité n'est jamais ajoutée", () => {
    expect(autorisierteMenge(POS, NACHT.von)).toEqual({ menge: 120, einheit: "Std.", nachtraege: ["N1"], nichtAddierbar: [{ id: "N2", einheit: "Pauschale" }] });
    expect(autorisierteMenge(POS, berlinMinuten("2026-11-30", "12:00")).menge).toBe(100);
    expect(autorisierteMenge({ projektId: "P1" })).toBe(null);
  });
});

describe("② unités : conversion documentée, datée et signalée (6.1)", () => {
  const regeln = [
    { id: "U1", von: "Schicht", nach: "Std.", faktor: 8, ab: "2026-01-01", bis: "2026-12-15", quelle: "Vertrag Anlage 3", begruendung: "8 Std. je Schicht" },
    { id: "U2", von: "Schicht", nach: "Std.", faktor: 7.5, ab: "2026-12-15", quelle: "Nachtrag 4", begruendung: "Pause abgezogen" },
    { id: "U3", von: "Pauschale", nach: "Std.", faktor: 10, ab: "2026-01-01", quelle: "", begruendung: "ohne Quelle" },
  ];
  it("la règle en vigueur le jour choisi, et le texte qui le dit", () => {
    expect(umrechnen(2, "Schicht", "Std.", "2026-12-14", regeln)).toEqual({ wert: 16, einheit: "Std.", regel: "U1", hinweis: "umgerechnet Schicht → Std. nach Regel U1 (gültig ab 01.01.2026, Quelle: Vertrag Anlage 3)" });
    expect(umrechnen(2, "Schicht", "Std.", "2026-12-15", regeln).wert).toBe(15);
  });
  it("sans règle documentée, sans date ou sans source → jamais de facteur implicite", () => {
    expect(umrechnen(1, "Pauschale", "Std.", "2026-12-14", regeln).wert).toBe(null);
    expect(umrechnen(1, "Stück", "Std.", "2026-12-14", regeln).hinweis).toBe("Stück → Std.: nicht umrechenbar (keine dokumentierte Regel)");
    expect(umrechnen(1, "Schicht", "Std.", null, regeln).hinweis).toBe("Datum fehlt: Umrechnung nicht datierbar");
    expect(umrechnen(5, "Std.", "Std.", null, regeln)).toEqual({ wert: 5, einheit: "Std.", regel: null, hinweis: "" });
  });
});

describe("③ maillon 1 « Beauftragt » : trois colonnes (6.1)", () => {
  it("ferme, estimation répartie, volume du plan : jamais additionnés ; unités séparées", () => {
    expect(beauftragtLesen([
      { art: "fest", menge: 80, einheit: "Std." }, { art: "verteilt", menge: 30.5, einheit: "Std." }, { art: "geplant", menge: 96, einheit: "Std." },
      { art: "fest", menge: 2, einheit: "Pauschale" }, { art: "irgendwas", menge: 1, einheit: "Std." }, { art: "fest", einheit: "Std." },
    ])).toEqual({ je: { "Std.": { fest: 80, verteilt: 30.5, geplant: 96 }, Pauschale: { fest: 2, verteilt: 0, geplant: 0 } }, unklar: [4, 5] });
  });
});

describe("④ maillon 7 « Bilanz » : appels rattachés aux positions (6.1, E1-206)", () => {
  const P2 = { projektId: "P1", losId: "L2", positionId: "01.030", einheit: "Stück", menge: 10 };
  const P3 = { projektId: "P1", losId: "L2", positionId: "01.040", einheit: "Std.", menge: 10 };
  it("par clé de position, par lot si une seule candidate, sinon à rapprocher ; unités jamais mélangées", () => {
    const r = abrufeZuordnen([
      { id: "A1", positionKey: KEY, menge: 8, einheit: "Std." },
      { id: "A2", losKey: "P1#L2", menge: 3, einheit: "Stück" },
      { id: "A3", losKey: "P1#L2", menge: 1, einheit: "Std." },
      { id: "A4", positionKey: KEY, menge: 1, einheit: "Stück" },
      { id: "A5", menge: 1, einheit: "Std." },
      { id: "A6", positionKey: KEY, einheit: "Std." },
    ], [POS, P2, P3]);
    expect(r.je[KEY]).toEqual({ menge: 8, einheit: "Std.", abrufe: ["A1"] });
    expect(r.je["P1#L2#01.030"]).toEqual({ menge: 3, einheit: "Stück", abrufe: ["A2"] });
    expect(r.zuKlaeren).toEqual([
      { id: "A3", warum: "mehrere LV-Positionen möglich", kandidaten: ["P1#L2#01.020", "P1#L2#01.040"] },
      { id: "A4", warum: "nicht addierbar: Stück statt Std.", kandidaten: [KEY] },
      { id: "A5", warum: "keine passende LV-Position", kandidaten: [] },
      { id: "A6", warum: "Menge oder Einheit fehlt", kandidaten: [] },
    ]);
  });
});

describe("⑤ contrainte Projet dans la faisabilité (7.3, E1-259)", () => {
  const bedarf = (id, menge = 8, extra = {}) => ({ engagementId: id, segment: NACHT, lv: { positionKey: KEY, menge, einheit: "Std." }, ...extra });
  const abgerufen = { [KEY]: { menge: 100, einheit: "Std.", abrufe: [] } };       // 120 autorisées, 100 appelées → 20 libres
  it("bon lot, quantité suffisante, conditions confirmées → bereit", () => {
    const [r] = projektPruefen({ bedarfe: [bedarf("A")], zuordnung: zuordnung([["A", los]]), positionen: [POS], abgerufen });
    expect(r).toEqual({ engagementId: "A", zustand: "bereit", gruende: [{ code: "NACHTRAG_ANDERE_EINHEIT", text: "Nachtrag in anderer Einheit nicht addiert: N2 (Pauschale)" }],
      position: KEY, frei: 20, umrechnung: { wert: 8, einheit: "Std.", regel: null, hinweis: "" } });
  });
  it("la quantité se consomme dans l'ordre de la priorité contractuelle (F1) : le second passe au-dessus du reste", () => {
    const auftraege = [{ engagementId: "B", prioritaet: 1 }, { engagementId: "A", prioritaet: 2 }];
    const r = projektPruefen({ bedarfe: [bedarf("A", 8), bedarf("B", 16)], zuordnung: zuordnung([["A", los], ["B", los]]), positionen: [POS], abgerufen, auftraege });
    expect(r.map((x) => [x.engagementId, x.zustand, x.frei])).toEqual([["B", "bereit", 20], ["A", "nicht_moeglich", 4]]);
    expect(r[1].gruende.map((g) => g.text)).toContain("benötigt 8 Std., frei 4 Std.");
  });
  it("lot ambigu → à rapprocher, jamais deviné ; aucun lot ; mauvais lot", () => {
    const r = projektPruefen({ bedarfe: [bedarf("A"), bedarf("B"), bedarf("C")], positionen: [POS], abgerufen,
      zuordnung: zuordnung([["A", { art: "mehrdeutig", kandidaten: ["L2", "L2b"] }], ["B", { art: "kein_projekt" }], ["C", { art: "los", projekt: { id: "P1" }, los: { id: "L9" } }]]) });
    expect(r.map((x) => [x.engagementId, x.zustand, x.gruende[0].code])).toEqual([
      ["A", "zu_bestaetigen", "LOS_MEHRDEUTIG"], ["B", "zu_bestaetigen", "KEIN_LOS"], ["C", "nicht_moeglich", "FALSCHES_LOS"],
    ]);
  });
  it("validité, conditions, appels non lus, quantité absente, unité non convertible", () => {
    const abgelaufen = { ...POS, gueltig: { von: JAHR.von, bis: NACHT.von + 60 } };
    expect(projektPruefen({ bedarfe: [bedarf("A")], zuordnung: zuordnung([["A", los]]), positionen: [abgelaufen], abgerufen })[0].gruende.map((g) => g.text))
      .toContain("Schicht reicht über die Gültigkeit der LV-Position hinaus");
    const offen = { ...POS, bedingungenBestaetigt: undefined };
    const r = projektPruefen({ bedarfe: [bedarf("A", null)], zuordnung: zuordnung([["A", los]]), positionen: [offen] })[0];
    expect(r.zustand).toBe("zu_bestaetigen");
    expect(r.gruende.map((g) => g.code)).toEqual(["BEDINGUNGEN_OFFEN", "NACHTRAG_ANDERE_EINHEIT", "MENGE_FEHLT", "ABRUFE_NICHT_GELESEN"]);
    const schicht = projektPruefen({ bedarfe: [{ engagementId: "A", segment: NACHT, lv: { positionKey: KEY, menge: 1, einheit: "Schicht" } }], zuordnung: zuordnung([["A", los]]), positionen: [POS], abgerufen, tag: "2026-12-14" })[0];
    expect(schicht.gruende.find((g) => g.code === "NICHT_UMRECHENBAR").text).toBe("Schicht → Std.: nicht umrechenbar (keine dokumentierte Regel)");
    expect(projektPruefen({ bedarfe: [bedarf("A")], positionen: [POS], abgerufen })[0].gruende[0].code).toBe("ZUORDNUNG_NICHT_GELESEN");
  });
  it("pur", () => {
    expect(reinheit(resolve(__dirname, "../lv.js"), { erlaubtUnter: resolve(__dirname, "../..") }).verboten).toEqual([]);
  });
});
