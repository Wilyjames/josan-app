// ============================================================
//  12.08 · DÉFAUT n°92 — LA PROGNOSE LISAIT TROIS CHAMPS QUI N'EXISTENT
//  SUR AUCUN PROJET.
//
//  La colonne Prognose affichait « — » sur les sept lignes. J'ai d'abord
//  attribué ça à la règle « pas de prévision sans base réelle » — règle qui
//  existe et qui est juste. **Ce n'était pas elle qui parlait.**
//
//  Le câblage lisait `p.baustelle`, `p.von`, `p.bis`. Un projet stocké porte
//  `zeitraum: { von, bis }` et **aucun champ `baustelle`** : il rassemble ses
//  chantiers par Projekt-Nr et A-Nummern, c'est écrit sur son propre écran.
//  Les trois lectures tombaient donc systématiquement à vide — **aucune
//  donnée, quelle qu'elle soit, n'aurait pu allumer cette colonne.**
//
//  Troisième forme de défaut de ce projet : la règle est juste, elle est lue,
//  mais rien ne l'appelle quand le fait arrive.
//
//  La leçon de méthode, elle, est à moi : « la colonne est vide PARCE QUE la
//  règle l'exige » était une explication plausible que je n'avais pas
//  vérifiée. C'est exactement ce que cette campagne s'interdit.
// ============================================================
import { describe, it, expect } from "vitest";
import { projektZeitraeume, prognoseRechnen, pilotUebersicht } from "../wirtschaft.js";

const HEUTE = new Date(2026, 7, 12);          // 12.08.2026
const zeile = (baustelle, anr = "") => ({ baustelle, anr, erloes: 1000, kosten: 800,
  gewinn: 200, marge: 20, anzahl: 2, tage: 2 });

const projekt = (o = {}) => ({ id: "p1", titel: "FINALTEST-PROJEKT-001", pnr: "P-001",
  anrs: [], zeitraum: { von: "2026-08-01", bis: "2026-08-31" }, ...o });

describe("n°92 · la Prognose a enfin un déclencheur", () => {
  it("① le défaut, reproduit : l'ANCIENNE lecture ne trouvait jamais rien", () => {
    const p = projekt();
    expect(p.baustelle, "le champ que le code lisait").toBeUndefined();
    expect(p.von, "et celui-ci aussi").toBeUndefined();
    expect(p.bis).toBeUndefined();
    expect(p.zeitraum.von, "la période vit ICI").toBe("2026-08-01");
  });

  it("② un projet daté rattache ses Baustellen par A-Nummer", () => {
    const by = projektZeitraeume({ projekte: [projekt({ anrs: ["A-4711"] })],
      zeilen: [zeile("BAU-001", "A-4711"), zeile("BAU-002", "A-9999")], heute: HEUTE });
    expect(by["bau-001"], "celle qui porte l'A-Nummer du projet").toBeTruthy();
    expect(by["bau-002"], "celle d'un autre projet, non").toBeUndefined();
  });

  it("②bis …et par l'assignation À LA MAIN, la voie la plus explicite", () => {
    // L'écran du projet porte « Baustelle von Hand zuordnen (Name) » → il
    // écrit dans `projekt.baustellen`. Ne pas la lire aurait refait le n°92
    // sous une autre forme : une saisie que personne ne consomme.
    const by = projektZeitraeume({ projekte: [projekt({ baustellen: ["FINALTEST-BAU-002"] })],
      zeilen: [zeile("FINALTEST-BAU-002"), zeile("FINALTEST-BAU-003")], heute: HEUTE });
    expect(by["finaltest-bau-002"], "assignée à la main").toBeTruthy();
    expect(by["finaltest-bau-003"], "pas celle-là").toBeUndefined();
  });

  it("③ …ou par son titre, quand la Baustelle porte le nom du projet", () => {
    const by = projektZeitraeume({ projekte: [projekt({ titel: "BAU-007" })],
      zeilen: [zeile("BAU-007")], heute: HEUTE });
    expect(by["bau-007"]).toBeTruthy();
  });

  it("④ le couru et le restant se comptent depuis AUJOURD'HUI", () => {
    const by = projektZeitraeume({ projekte: [projekt({ anrs: ["A-1"] })],
      zeilen: [zeile("BAU-001", "A-1")], heute: HEUTE });
    expect(by["bau-001"].tageGelaufen, "du 01.08 au 12.08").toBe(11);
    expect(by["bau-001"].tageRest, "du 12.08 au 31.08 inclus").toBe(20);
  });

  it("⑤ un projet SANS période ne dit rien — la règle honnête est préservée", () => {
    const by = projektZeitraeume({ projekte: [projekt({ zeitraum: { von: "", bis: "" }, anrs: ["A-1"] })],
      zeilen: [zeile("BAU-001", "A-1")], heute: HEUTE });
    expect(Object.keys(by)).toEqual([]);
  });

  it("⑥ un projet TERMINÉ n'a plus de reste : pas de prévision inventée", () => {
    const by = projektZeitraeume({ projekte: [projekt({ zeitraum: { von: "2026-01-01", bis: "2026-06-30" }, anrs: ["A-1"] })],
      zeilen: [zeile("BAU-001", "A-1")], heute: HEUTE });
    expect(Object.keys(by)).toEqual([]);
  });

  it("⑦ bout en bout : la colonne Prognose S'ALLUME, ce qu'elle ne pouvait pas", () => {
    const zeilen = [zeile("BAU-001", "A-1")];
    const zeitraumBy = projektZeitraeume({ projekte: [projekt({ anrs: ["A-1"] })], zeilen, heute: HEUTE });
    const p = pilotUebersicht({ zeilen, zeitraumBy });
    expect(p.rows[0].prognose, "elle valait null sur TOUTES les lignes").toBeTruthy();
    expect(p.rows[0].prognose.art).toBe("geschaetzt");
  });

  it("⑧ et sans projet daté elle reste éteinte — le silence garde son sens", () => {
    const p = pilotUebersicht({ zeilen: [zeile("BAU-001", "A-1")], zeitraumBy: {} });
    expect(p.rows[0].prognose).toBe(null);
  });

  it("⑨ le chiffre projeté suit le rythme des coûts déjà courus", () => {
    // 800 € en 11 jours, 20 restants → 800 + 800/11×20 ≈ 2254,55
    const pr = prognoseRechnen({ erloesIst: 1000, kostenIst: 800, tageGelaufen: 11, tageRest: 20 });
    expect(pr.kostenEnde).toBe(2254.55);
    // 27.10.2026 R3.3 Inhaber-Entscheid (Etappe 2, 2): Prognose symmetrisch — der Erlös läuft im selben Tagesrhythmus weiter wie die Kosten.
    // vorher −1254,55 (Kosten hochgerechnet, Erlös nicht) ; jetzt Erlös 1000 + 1000/11×20 = 2818,18 → +563,63.
    expect(pr.erloesEnde).toBe(2818.18);
    expect(pr.ergebnis, "même rythme des deux côtés : la marge d'aujourd'hui se prolonge").toBe(563.63);
  });
});
