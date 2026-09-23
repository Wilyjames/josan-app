// ============================================================
//  n°206 — LE BARÈME CHANGEAIT SANS LAISSER DE TRACE.
//
//  RÉFÉRENCE — spec TEST 32 (`TEST-ULTIME-COMPLET.md:633`), verbatim :
//    « Modifie le barème (seuils gut, mittel, coût des manquements).
//      Vérifie : le changement vaut pour l'avenir ; il ne réécrit pas le
//      passé — les notes déjà calculées ne bougent pas ; LA TRACE DU
//      CHANGEMENT DE BARÈME. »
//  Les deux premières tenaient ; la troisième n'existait pas.
//
//  MESURÉ EN PRODUCTION le 17.08.2026 : après avoir porté « Stellungnahme »
//  de -5 à -10 et le seuil « gut » de 80 à 90, `state:notation` ne portait
//  toujours que trois clés — `bewertungEreignisse`, `stellungnahmen`,
//  `regeln` — et `regeln` est un INSTANTANÉ : ni auteur, ni date, ni valeur
//  précédente. Zéro notification, zéro ligne de journal.
//
//  POURQUOI C'EST GRAVE, ET PAS COSMÉTIQUE. La règle « un barème ne réécrit
//  pas le passé » est juste, et elle a un prix : deux Mitarbeiter portent
//  alors -5 et -10 POUR LA MÊME FAUTE, chacun légitimement. Sans trace,
//  personne ne peut plus dire pourquoi — et le module promet, dans son
//  propre en-tête, « une somme pondérée TRANSPARENTE (Art. 22 DSGVO) ».
//  Mesuré à l'écran le même jour : T4-MA-STORNO porte un `stellungnahme:-10`
//  à côté de quatre `manuell:-5`.
//
//  FAMILLE (iii) — LE DÉCLENCHEUR MANQUANT. La maison a son journal central
//  (`lib/verlauf.js`, avec `vorher`/`nachher`), appelé par antraege,
//  bestaetigung, durchfuehrung et ln. La notation ne l'appelait pas.
//
//  DEUX DÉCISIONS ÉCRITES :
//  · on consigne le DIFF, pas le blob — une trace où l'on ne voit pas quel
//    chiffre a bougé ne permet toujours pas d'expliquer une note ;
//  · enregistrer un barème IDENTIQUE n'écrit rien : une trace de
//    non-événement rend le journal illisible, donc inutile.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: { async sende(m) { return m; }, async zurueckziehen(id) { return { id }; } },
}));

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { notationRepository, regelnDiff } = await import("../repository.js");
const { verlaufListe, setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { NOTATION_REGELN_STANDARD, zuverlaessigkeitWert } = await import("../logic.js");

const journal = () => verlaufListe("notation");
const barème = (p) => notationRepository.regelnSpeichern({ ...NOTATION_REGELN_STANDARD, ...p });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Chefin", rolle: "leitung" });
});

// ---------------------------------------------------------------
//  ÉTAGE 1 — UNIT : le diff dit ce qui a bougé, et rien d'autre.
// ---------------------------------------------------------------
describe("n206 · UNIT — le diff nomme le réglage qui a bougé", () => {
  it("un seul réglage changé → une seule entrée, avant et après", () => {
    const d = regelnDiff(null, { ...NOTATION_REGELN_STANDARD, stufen: { gut: 90, mittel: 60 } });
    expect(d.anzahl).toBe(1);
    expect(d.vorher["stufe.gut"]).toBe(80);
    expect(d.nachher["stufe.gut"]).toBe(90);
  });

  it("il atteint les coûts, qui sont le cœur du barème", () => {
    const d = regelnDiff(null, { ...NOTATION_REGELN_STANDARD,
      deltas: { ...NOTATION_REGELN_STANDARD.deltas, stellungnahme: -10 } });
    expect(d.nachher["delta.stellungnahme"]).toBe(-10);
    expect(d.vorher["delta.stellungnahme"]).toBe(-5);
  });

  it("désactiver une source est un changement de barème comme un autre", () => {
    const d = regelnDiff(null, { ...NOTATION_REGELN_STANDARD,
      aktiv: { ...NOTATION_REGELN_STANDARD.aktiv, stellungnahme: false } });
    expect(d.nachher["aktiv.stellungnahme"]).toBe(false);
  });

  // Le diff doit rester LISIBLE : c'est sa seule utilité.
  it("rien n'a bougé → rien à consigner", () => {
    expect(regelnDiff(null, null).anzahl).toBe(0);
    expect(regelnDiff(NOTATION_REGELN_STANDARD, NOTATION_REGELN_STANDARD).anzahl).toBe(0);
  });

  it("plusieurs réglages → autant d'entrées, pas le blob entier", () => {
    const d = regelnDiff(null, { ...NOTATION_REGELN_STANDARD, startwert: 90,
      stufen: { gut: 85, mittel: 60 } });
    expect(d.anzahl).toBe(2);
    expect(Object.keys(d.nachher).sort()).toEqual(["startwert", "stufe.gut"]);
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le vrai voisin est le JOURNAL CENTRAL.
//    appelant -> module : enregistrer un barème écrit une ligne
//    module -> lecteur  : `regelnVerlauf` la rend, et elle explique la note
//  Seul le magasin est simulé (MEM) — la logique du journal est la vraie.
// ---------------------------------------------------------------
describe("n206 · KETTE — la trace atteint le journal, et le journal la rend", () => {
  it("changer le barème écrit UNE ligne, signée et datée", async () => {
    await barème({ stufen: { gut: 90, mittel: 60 } });
    const log = await journal();
    expect(log).toHaveLength(1);
    expect(log[0].aktion).toBe("bewertungsregeln_geaendert");
    expect(log[0].akteur).toBe("Chefin");
    expect(log[0].rolle).toBe("leitung");
    expect(log[0].ts, "sans date, une trace ne sert à rien").toBeTruthy();
    expect(log[0].vorher["stufe.gut"]).toBe(80);
    expect(log[0].nachher["stufe.gut"]).toBe(90);
  });

  it("ré-enregistrer le MÊME barème n'écrit rien", async () => {
    await barème({ stufen: { gut: 90, mittel: 60 } });
    await barème({ stufen: { gut: 90, mittel: 60 } });
    expect(await journal()).toHaveLength(1);
  });

  it("revenir au standard se trace aussi — ça change le prochain coût", async () => {
    await barème({ deltas: { ...NOTATION_REGELN_STANDARD.deltas, stellungnahme: -10 } });
    await notationRepository.regelnZuruecksetzen("Zurueck zum Hausstandard");
    // le journal rend le PLUS RÉCENT d'abord (convention `verlaufListe`)
    const log = await journal();
    expect(log).toHaveLength(2);
    expect(log[0].aktion).toBe("bewertungsregeln_zurueckgesetzt");
    expect(log[0].vorher["delta.stellungnahme"]).toBe(-10);
    expect(log[0].nachher["delta.stellungnahme"]).toBe(-5);
  });

  it("l'écran lit la trace, du plus récent au plus ancien", async () => {
    await barème({ startwert: 90 });
    await barème({ startwert: 80 });
    const v = await notationRepository.regelnVerlauf();
    expect(v).toHaveLength(2);
    expect(v[0].nachher.startwert, "le plus récent d'abord").toBe(80);
  });

  // LE POINT DE TOUTE L'AFFAIRE : la trace doit expliquer pourquoi deux
  // événements de même nature ne coûtent pas la même chose.
  it("elle explique deux deltas différents pour la même faute", async () => {
    const s = await notationRepository.stellungnahmeSpeichern({
      baustelle: "Nord", betreff: "Vorfall", verursacher: ["m1", "m2"], erstelltVon: "gf" });
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "verschuldet", begruendung: "erste Sache", entschiedenVon: "gf" });

    await barème({ deltas: { ...NOTATION_REGELN_STANDARD.deltas, stellungnahme: -10 } });

    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m2",
      entscheidung: "verschuldet", begruendung: "zweite Sache", entschiedenVon: "gf" });

    const { bewertungEreignisse } = await notationRepository.uebersicht();
    const de = (ma) => bewertungEreignisse.find((e) => e.quelle === "stellungnahme" && e.mitarbeiterId === ma).delta;
    expect(de("m1"), "le passé garde sa valeur").toBe(-5);
    expect(de("m2"), "le nouveau porte le nouveau barème").toBe(-10);
    expect(zuverlaessigkeitWert(bewertungEreignisse.filter((e) => e.mitarbeiterId === "m1"))).toBe(95);
    expect(zuverlaessigkeitWert(bewertungEreignisse.filter((e) => e.mitarbeiterId === "m2"))).toBe(90);

    // et le journal dit POURQUOI l'écart existe
    const v = await notationRepository.regelnVerlauf();
    expect(v[0].vorher["delta.stellungnahme"]).toBe(-5);
    expect(v[0].nachher["delta.stellungnahme"]).toBe(-10);
  });

  it("un barème refusé ne laisse pas de trace — il n'a rien changé", async () => {
    await expect(notationRepository.regelnSpeichern({ ...NOTATION_REGELN_STANDARD,
      deltas: { ...NOTATION_REGELN_STANDARD.deltas, stellungnahme: 5 } })).rejects.toThrow();
    expect(await journal()).toHaveLength(0);
  });
});
