// Tests de la logique pure Notation (P5 §2.6) : somme pondérée bornée
// (note globale & objective), palier/couleur, ponctualité → delta, validation
// & filtres Stellungnahmen, Verursacher-Ereignis, récap par MA.
import { describe, it, expect } from "vitest";
import {
  NOTE_START, AUTO_QUELLEN, DELTA_STANDARD,
  noteSumme, zuverlaessigkeitWert, objektiveNote, objektiveNoteAusQuoten,
  noteStufe100, NOTE_FARBE, noteSichtbar, puenktlichkeitDelta,
  stellungnahmeFehler, offeneStellungnahmen, stellungnahmenFuerBaustelle,
  hatOffeneStellungnahme, verursacherFuerBaustelle, verursacherEreignis, notationFuerMa,
} from "../logic.js";

describe("note = somme pondérée bornée [0,100]", () => {
  it("Startwert 100 sans événement", () => {
    expect(zuverlaessigkeitWert([])).toBe(100);
  });
  it("somme des deltas", () => {
    expect(zuverlaessigkeitWert([{ delta: -10 }, { delta: 5 }])).toBe(95);
  });
  it("bornée à 0", () => {
    expect(zuverlaessigkeitWert([{ delta: -200 }])).toBe(0);
  });
  it("bornée à 100", () => {
    expect(zuverlaessigkeitWert([{ delta: 50 }])).toBe(100);
  });
  it("noteSumme filtre par quellen", () => {
    const ev = [{ quelle: "manuell", delta: -20 }, { quelle: "puenktlichkeit", delta: -4 }];
    expect(noteSumme(ev, { quellen: ["puenktlichkeit"] })).toBe(96);
  });
});

describe("note objective (composantes auto seulement)", () => {
  const ev = [
    { quelle: "bestaetigungs_quote", delta: -2 },
    { quelle: "puenktlichkeit", delta: -3 },
    { quelle: "manuell", delta: -30 },     // ignoré par la note objective
    { quelle: "stellungnahme", delta: -5 },// ignoré par la note objective
  ];
  it("n'agrège que bestaetigungs_quote + puenktlichkeit", () => {
    expect(objektiveNote(ev)).toBe(95);
    expect(zuverlaessigkeitWert(ev)).toBe(60);
  });
  it("AUTO_QUELLEN documentées (note de fiabilité enrichie)", () => {
    // Composantes objectives : quotes historiques + termintreue LN / Tankbelege / documents.
    expect(AUTO_QUELLEN).toEqual([
      "bestaetigungs_quote", "puenktlichkeit",
      "ln_verspaetung", "tankbeleg_fehlt", "dokument_verspaetung",
    ]);
  });
});

describe("objektiveNoteAusQuoten", () => {
  it("moyenne des composantes + détail", () => {
    const o = objektiveNoteAusQuoten({ bestaetigtQuote: 90, puenktlichkeitQuote: 70 });
    expect(o.wert).toBe(80);
    expect(o.komponenten).toHaveLength(2);
  });
  it("une seule composante", () => {
    expect(objektiveNoteAusQuoten({ bestaetigtQuote: 88 }).wert).toBe(88);
  });
  it("aucune → null", () => {
    expect(objektiveNoteAusQuoten({}).wert).toBeNull();
  });
});

describe("palier & couleur", () => {
  it("seuils gut/mittel/schwach", () => {
    expect(noteStufe100(85)).toBe("gut");
    expect(noteStufe100(70)).toBe("mittel");
    expect(noteStufe100(40)).toBe("schwach");
    expect(noteStufe100(null)).toBeNull();
  });
  it("couleurs mappées", () => {
    expect(NOTE_FARBE.gut).toBe("gruen");
    expect(NOTE_FARBE.schwach).toBe("rot");
  });
  it("note visible en Dispo, jamais MA (pas de drole)", () => {
    expect(noteSichtbar("einsatzleiter")).toBe(true);
    expect(noteSichtbar(null)).toBe(false);
  });
});

describe("ponctualité → delta (check-in)", () => {
  it("à l'heure ou en avance → +1", () => {
    expect(puenktlichkeitDelta(0)).toBe(1);
    expect(puenktlichkeitDelta(-3)).toBe(1);
  });
  it("tolérance 5 min → 0", () => {
    expect(puenktlichkeitDelta(5)).toBe(0);
  });
  it("retard progressif", () => {
    expect(puenktlichkeitDelta(12)).toBe(-2);
    expect(puenktlichkeitDelta(40)).toBe(-5);
  });
});

describe("Stellungnahmen — validation & filtres", () => {
  it("baustelle et betreff obligatoires", () => {
    expect(stellungnahmeFehler({ betreff: "X" })).toBe("Baustelle ist Pflicht");
    expect(stellungnahmeFehler({ baustelle: "BÜP" })).toBe("Betreff ist Pflicht");
    expect(stellungnahmeFehler({ baustelle: "BÜP", betreff: "X" })).toBeNull();
  });
  const stn = [
    { id: "a", baustelle: "325 BÜP KL", betreff: "V1", status: "offen", verursacher: ["m1"], createdAt: "2026-07-10" },
    { id: "b", baustelle: "325 BÜP KL", betreff: "V2", status: "offen", verursacher: ["m2"], createdAt: "2026-07-12" },
    { id: "c", baustelle: "100 SiPO", betreff: "V3", status: "erledigt", verursacher: ["m1"], createdAt: "2026-07-01" },
  ];
  it("offeneStellungnahmen exclut erledigt, plus récentes d'abord", () => {
    expect(offeneStellungnahmen(stn).map((s) => s.id)).toEqual(["b", "a"]);
  });
  it("stellungnahmenFuerBaustelle : match par nom, seulement offen", () => {
    expect(stellungnahmenFuerBaustelle(stn, "325 büp kl").map((s) => s.id)).toEqual(["b", "a"]);
    expect(hatOffeneStellungnahme(stn, "100 SiPO")).toBe(false); // erledigt
  });
  it("verursacherFuerBaustelle cumule les ids", () => {
    expect(verursacherFuerBaustelle(stn, "325 BÜP KL").sort()).toEqual(["m1", "m2"]);
  });
});

describe("verursacherEreignis & récap MA", () => {
  it("génère un événement stellungnahme négatif", () => {
    const ev = verursacherEreignis("m1", "st1");
    expect(ev).toMatchObject({ mitarbeiterId: "m1", quelle: "stellungnahme", delta: DELTA_STANDARD.stellungnahme, refTabelle: "stellungnahmen", refId: "st1" });
  });
  it("notationFuerMa agrège gesamt + objektiv + nb stellungnahmen", () => {
    const ev = [
      { mitarbeiterId: "m1", quelle: "puenktlichkeit", delta: -4 },
      { mitarbeiterId: "m1", quelle: "stellungnahme", delta: -5 },
      { mitarbeiterId: "m2", quelle: "manuell", delta: -10 },
    ];
    const n = notationFuerMa(ev, "m1");
    expect(n.gesamt).toBe(NOTE_START - 9);
    expect(n.objektiv).toBe(NOTE_START - 4);
    expect(n.stellungnahmen).toBe(1);
  });
  it("MA sans événement → null", () => {
    expect(notationFuerMa([], "x").gesamt).toBeNull();
  });
});
