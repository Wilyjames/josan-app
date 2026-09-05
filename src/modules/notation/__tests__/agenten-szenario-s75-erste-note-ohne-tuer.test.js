// ============================================================
//  S75 — « Das Barème, das sich ändert und die Vergangenheit nicht anfasst ».
//
//  CE QUI L'A FAIT NAÎTRE (mesure à l'écran du 05.09.2026, SCHIRM voie 5) :
//  un témoin P-KETTE-S75-ZEUGE réellement semé dans Stammdaten ne se
//  retrouvait dans AUCUN `.kf-item` de NOTEN-ÜBERSICHT, et la cellule
//  « Notation (passé) » n'a donc jamais pu être lue. Le mesureur a rendu la
//  cause « non tranchée ». Elle l'est ici :
//
//  · `notationFuerMa` rend `gesamt: null` tant qu'un homme ne porte AUCUN
//    événement (logic.js, `eigene.length ? … : null`) ;
//  · NOTEN-ÜBERSICHT écarte les lignes nulles (`filter` sur
//    `n.gesamt != null || n.objektiv != null`) — à raison, 66 lignes toutes à
//    100 ne se lisent pas ;
//  · MAIS les seuls boutons qui POSENT un événement objectif
//    (`objektivAktionen` → `objektivBuchen`) vivaient DANS ces lignes-là.
//
//  Donc : un Mitarbeiter fraîchement inscrit n'était atteignable par aucun
//  écran, et sa PREMIÈRE faute ne pouvait jamais être écrite. Porte existante,
//  inatteignable — le même tort que le n°204, sur l'autre bord.
//
//  LA PORTE POSÉE : `ohneBewertung(mitarbeiter, ereignisse)` + un sélecteur
//  dans NOTEN-ÜBERSICHT qui applique les MÊMES boutons au nom pioché
//  (décision 08.08.2026 : une liste, jamais un mur de pastilles).
//
//  Les autres cellules du tableau d'impact de S75 se mesurent ici aussi —
//  « le passé garde son delta », « la note ne bouge pas », « la Stufe est une
//  lecture, pas un fait daté », et le bord (1) « enregistrer deux fois ».
//  Le banc ne lit AUCUNE source : il joue sur le magasin en mémoire.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { notationRepository } from "../repository.js";
import {
  ohneBewertung, notationFuerMa, noteStufe100, noteSumme,
  notationRegelnMitStandard, NOTATION_REGELN_STANDARD,
} from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Jörg Petrak", rolle: "teamleiter" });
});

// La troupe du scénario, préfixée comme l'exige l'exploitation réelle.
const TRUPPE = [
  { id: "ma-marek", name: "P-KETTE-S75-MAREK" },
  { id: "ma-ayse", name: "P-KETTE-S75-AYSE" },
  { id: "ma-zeuge", name: "P-KETTE-S75-ZEUGE" },
];

/** Ce que l'écran NOTEN-ÜBERSICHT retient réellement (même filtre que la vue). */
const inDerUebersicht = (mitarbeiter, ereignisse) => mitarbeiter
  .map((m) => ({ m, n: notationFuerMa(ereignisse, m.id) }))
  .filter((x) => x.n.gesamt != null || x.n.objektiv != null);

describe("S75 · la première note n'avait aucune porte", () => {
  it("MESURE DU TORT : un homme sans événement n'est dans AUCUNE ligne de NOTEN-ÜBERSICHT", async () => {
    await notationRepository.bewertungHinzufuegen({
      mitarbeiterId: "ma-marek", quelle: "ln_verspaetung", delta: -3,
      notiz: "LN verspätet", erstelltVon: "Jörg",
    });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    const sichtbar = inDerUebersicht(TRUPPE, bewertungEreignisse);
    expect(sichtbar.map((x) => x.m.id), "seul le noté est listé").toEqual(["ma-marek"]);
    // C'est exactement ce que la sonde a lu à l'écran : aucun kf-item nommé
    // « P-KETTE-S75-ZEUGE » — et donc aucun bouton pour lui poser un point.
    expect(notationFuerMa(bewertungEreignisse, "ma-zeuge").gesamt).toBe(null);
  });

  it("LA PORTE : `ohneBewertung` nomme précisément ceux que la liste écarte", async () => {
    await notationRepository.bewertungHinzufuegen({
      mitarbeiterId: "ma-marek", quelle: "ln_verspaetung", delta: -3, erstelltVon: "Jörg",
    });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    const offen = ohneBewertung(TRUPPE, bewertungEreignisse);
    expect(offen.map((m) => m.id)).toEqual(["ma-ayse", "ma-zeuge"]);
    // Les deux listes se complètent exactement — personne n'est nulle part.
    const sichtbar = inDerUebersicht(TRUPPE, bewertungEreignisse).map((x) => x.m.id);
    expect([...sichtbar, ...offen.map((m) => m.id)].sort())
      .toEqual(TRUPPE.map((m) => m.id).sort());
  });

  it("LA PORTE MÈNE QUELQUE PART : le premier point rend le témoin visible et le retire de la liste", async () => {
    await notationRepository.bewertungHinzufuegen({
      mitarbeiterId: "ma-zeuge", quelle: "ln_verspaetung", delta: -3,
      notiz: "LN verspätet", erstelltVon: "Jörg",
    });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    const sichtbar = inDerUebersicht(TRUPPE, bewertungEreignisse);
    expect(sichtbar.map((x) => x.m.id)).toContain("ma-zeuge");
    expect(sichtbar.find((x) => x.m.id === "ma-zeuge").n.gesamt, "100 − 3").toBe(97);
    expect(ohneBewertung(TRUPPE, bewertungEreignisse).map((m) => m.id))
      .not.toContain("ma-zeuge");
  });

  it("garde-fou : sans troupe, sans événements, la porte ne fabrique personne", () => {
    expect(ohneBewertung(null, null)).toEqual([]);
    expect(ohneBewertung([{ id: "" }, null], [])).toEqual([]);
  });
});

describe("S75 · le barème change, le passé ne bouge pas", () => {
  it("Notation (passé) + (note) : les deltas écrits gardent leur valeur après durcissement", async () => {
    // Les trois faits du dossier, au barème en vigueur.
    await notationRepository.bewertungHinzufuegen({ mitarbeiterId: "ma-marek", quelle: "puenktlichkeit", delta: -2, erstelltVon: "Jörg" });
    await notationRepository.bewertungHinzufuegen({ mitarbeiterId: "ma-ayse", quelle: "stellungnahme", delta: -15, erstelltVon: "Jörg" });
    await notationRepository.bewertungHinzufuegen({ mitarbeiterId: "ma-marek", quelle: "ln_verspaetung", delta: -3, erstelltVon: "Jörg" });

    const avant = await notationRepository.uebersicht();
    expect(notationFuerMa(avant.bewertungEreignisse, "ma-marek").gesamt).toBe(95);
    expect(notationFuerMa(avant.bewertungEreignisse, "ma-ayse").gesamt).toBe(85);

    // 10 h 00 — Jörg durcit : l'absence non annoncée passe de −15 à −25.
    await notationRepository.regelnSpeichern({
      ...NOTATION_REGELN_STANDARD,
      deltas: { ...NOTATION_REGELN_STANDARD.deltas, stellungnahme: -25 },
      stufen: { gut: 93, mittel: 60 },
    });

    const apres = await notationRepository.uebersicht();
    const deltas = apres.bewertungEreignisse.map((e) => e.delta);
    expect(deltas, "les trois deltas d'origine — et c'est la preuve").toEqual([-2, -15, -3]);
    expect(notationFuerMa(apres.bewertungEreignisse, "ma-marek").gesamt).toBe(95);
    expect(notationFuerMa(apres.bewertungEreignisse, "ma-ayse").gesamt).toBe(85);
    expect(noteSumme(apres.bewertungEreignisse.filter((e) => e.mitarbeiterId === "ma-ayse"))).toBe(85);
  });

  it("Notation (stufe) : le seuil est une LECTURE, pas un fait daté — 91 passe gut → mittel", async () => {
    expect(noteStufe100(91, NOTATION_REGELN_STANDARD), "seuil standard gut = 80").toBe("gut");
    await notationRepository.regelnSpeichern({
      ...NOTATION_REGELN_STANDARD, stufen: { gut: 93, mittel: 60 },
    });
    const { regeln } = await notationRepository.uebersicht();
    expect(notationRegelnMitStandard(regeln).stufen.gut).toBe(93);
    expect(noteStufe100(91, regeln), "même note, autre lecture").toBe("mittel");
    // Marek à 95 reste gut, Ayşe à 85 reste mittel : leur Stufe n'a pas bougé.
    expect(noteStufe100(95, regeln)).toBe("gut");
    expect(noteStufe100(85, regeln)).toBe("mittel");
  });

  it("bord (1) : enregistrer deux fois le même barème n'écrit qu'UNE ligne de Verlauf", async () => {
    const neu = { ...NOTATION_REGELN_STANDARD, stufen: { gut: 93, mittel: 60 } };
    await notationRepository.regelnSpeichern(neu);
    await notationRepository.regelnSpeichern(neu);
    const lignes = (await verlaufListe("notation"))
      .filter((e) => e.aktion === "bewertungsregeln_geaendert");
    expect(lignes.length, "un non-événement ne se trace pas").toBe(1);
    expect(lignes[0].vorher["stufe.gut"]).toBe(80);
    expect(lignes[0].nachher["stufe.gut"]).toBe(93);
  });
});
