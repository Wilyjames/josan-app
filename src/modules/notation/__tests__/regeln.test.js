// ============================================================
//  LE BARÈME SE CONFIGURE — décision le propriétaire 08.08.2026 :
//  « il doit avoir un systeme de notation qu on doit pouvoir configurer ».
//
//  Ce qu'un manquement coûte est une décision d'entreprise, pas une
//  constante de programme. Mais la règle du jour ne vaut que pour la
//  SUITE : chaque événement déjà écrit porte son propre delta. Sans
//  cela, changer un chiffre réécrirait le passé de chaque Mitarbeiter —
//  et personne ne saurait plus expliquer une note.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { notationRepository } from "../repository.js";
import {
  NOTATION_REGELN_STANDARD, notationRegelnMitStandard, regelnFehler, deltaFuer,
  puenktlichkeitDelta, noteStufe100, objektivAktionen, notationFuerMa,
} from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("le barème, réglé par l'entreprise", () => {
  it("sans réglage, le standard s'applique", async () => {
    const u = await notationRepository.uebersicht();
    expect(u.regelnEigen).toBe(false);
    expect(u.regeln.deltas.stellungnahme).toBe(-5);
    expect(u.regeln.startwert).toBe(100);
  });

  it("un réglage partiel ne fait pas disparaître le reste", () => {
    const r = notationRegelnMitStandard({ deltas: { stellungnahme: -12 } });
    expect(r.deltas.stellungnahme).toBe(-12);
    expect(r.deltas.tankbeleg_fehlt, "les autres gardent leur valeur")
      .toBe(NOTATION_REGELN_STANDARD.deltas.tankbeleg_fehlt);
    expect(r.stufen.gut).toBe(80);
  });

  it("une faute vaut ce que l'entreprise a réglé", async () => {
    await notationRepository.regelnSpeichern({ deltas: { stellungnahme: -20 } });
    const s = await notationRepository.stellungnahmeSpeichern({
      baustelle: "B", betreff: "X", verursacher: ["m1"] });
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "verschuldet", begruendung: "Verstoss eingeraeumt", entschiedenVon: "gf" });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(bewertungEreignisse.find((e) => e.quelle === "stellungnahme").delta).toBe(-20);
  });

  it("CHANGER LE BARÈME NE RÉÉCRIT PAS LE PASSÉ", async () => {
    const s = await notationRepository.stellungnahmeSpeichern({
      baustelle: "B", betreff: "X", verursacher: ["m1"] });
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "verschuldet", begruendung: "Verstoss eingeraeumt", entschiedenVon: "gf" });
    await notationRepository.regelnSpeichern({ deltas: { stellungnahme: -40 } });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(bewertungEreignisse.find((e) => e.quelle === "stellungnahme").delta,
      "l'événement garde le poids qu'il avait le jour où il a été écrit").toBe(-5);
    expect(notationFuerMa(bewertungEreignisse, "m1").gesamt).toBe(95);
  });

  it("le Startwert réglé décale toutes les notes", async () => {
    await notationRepository.bewertungHinzufuegen({ mitarbeiterId: "m1", quelle: "manuell", delta: -10 });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(notationFuerMa(bewertungEreignisse, "m1", 100).gesamt).toBe(90);
    expect(notationFuerMa(bewertungEreignisse, "m1", 80).gesamt).toBe(70);
  });

  it("une source désactivée ne coûte plus rien et disparaît des boutons", () => {
    const r = notationRegelnMitStandard({ aktiv: { tankbeleg_fehlt: false } });
    expect(deltaFuer("tankbeleg_fehlt", r)).toBe(0);
    expect(objektivAktionen(r).map((a) => a.quelle)).not.toContain("tankbeleg_fehlt");
    expect(objektivAktionen(r).map((a) => a.quelle)).toContain("ln_verspaetung");
  });

  it("les boutons rapides portent le barème réglé, pas le standard", () => {
    const r = notationRegelnMitStandard({ deltas: { ln_verspaetung: -7 } });
    expect(objektivAktionen(r).find((a) => a.quelle === "ln_verspaetung").delta).toBe(-7);
  });

  it("la ponctualité suit ses propres seuils réglés", () => {
    const r = notationRegelnMitStandard({ puenktlichkeit: {
      bonus: 3, toleranzMinuten: 10, leichtMinuten: 30, leichtDelta: -1, starkDelta: -9 } });
    expect(puenktlichkeitDelta(0, r)).toBe(3);
    expect(puenktlichkeitDelta(8, r), "dans la tolérance").toBe(0);
    expect(puenktlichkeitDelta(20, r)).toBe(-1);
    expect(puenktlichkeitDelta(45, r)).toBe(-9);
    expect(puenktlichkeitDelta(45, notationRegelnMitStandard({ aktiv: { puenktlichkeit: false } })),
      "désactivée : plus aucun effet").toBe(0);
  });

  it("le check-in enregistré utilise le barème réglé", async () => {
    await notationRepository.regelnSpeichern({ puenktlichkeit: { starkDelta: -9 } });
    // 05.09.2026, décision n°20 de le propriétaire (S65) : le check-in PROPOSE, il ne
    // book plus. Le barème réglé est lu AU CONSTAT — c'est ce que cette clause
    // garde — et le même chiffre arrive dans la note quand un homme l'accepte.
    const v = await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: "m1", minutenVerspaetung: 40 });
    expect(v.delta, "le barème du jour est figé dans la proposition").toBe(-9);
    await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "angenommen",
      begruendung: "40 Min.", wer: "gf" });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(bewertungEreignisse[0].delta).toBe(-9);
  });

  it("les paliers de couleur se règlent", () => {
    expect(noteStufe100(75)).toBe("mittel");
    expect(noteStufe100(75, { stufen: { gut: 70, mittel: 50 } })).toBe("gut");
  });

  it("revenir au standard efface le réglage", async () => {
    await notationRepository.regelnSpeichern({ deltas: { stellungnahme: -30 } });
    expect((await notationRepository.uebersicht()).regelnEigen).toBe(true);
    await notationRepository.regelnZuruecksetzen("Zurueck zum Hausstandard");
    const u = await notationRepository.uebersicht();
    expect(u.regelnEigen).toBe(false);
    expect(u.regeln.deltas.stellungnahme).toBe(-5);
  });
});

describe("un barème incohérent est refusé — sinon la note devient inexplicable", () => {
  const refuse = (r, motif) => { expect(regelnFehler(r), JSON.stringify(r)).toMatch(motif); };

  it("un manquement ne peut pas faire MONTER la note", () => {
    refuse({ deltas: { stellungnahme: 5 } }, /0 oder negativ/);
  });
  it("pas plus de 100 points pour une seule faute", () => {
    refuse({ deltas: { stellungnahme: -150 } }, /100 Punkte/);
  });
  it("un Startwert hors de 1–100 n'existe pas", () => {
    refuse({ startwert: 0 }, /zwischen 1 und 100/);
    refuse({ startwert: 140 }, /zwischen 1 und 100/);
  });
  it("« gut » doit être au-dessus de « mittel »", () => {
    refuse({ stufen: { gut: 50, mittel: 70 } }, /über/);
  });
  it("un gros retard ne peut pas coûter moins qu'un petit", () => {
    refuse({ puenktlichkeit: { leichtDelta: -5, starkDelta: -1 } }, /nicht milder/);
  });
  it("la limite du retard fort doit dépasser la tolérance", () => {
    refuse({ puenktlichkeit: { toleranzMinuten: 20, leichtMinuten: 10 } }, /über der Toleranz/);
  });
  it("un retard ne récompense pas", () => {
    refuse({ puenktlichkeit: { leichtDelta: 2 } }, /nicht anheben/);
  });
  it("un barème valide passe", () => {
    expect(regelnFehler({ deltas: { stellungnahme: -8 }, stufen: { gut: 85, mittel: 55 } })).toBe(null);
    expect(regelnFehler(null)).toBe(null);
  });
  it("le repository refuse d'enregistrer l'incohérent", async () => {
    await expect(notationRepository.regelnSpeichern({ stufen: { gut: 10, mittel: 90 } }))
      .rejects.toThrow(/über/);
    expect((await notationRepository.uebersicht()).regelnEigen,
      "rien n'a été écrit").toBe(false);
  });
});
