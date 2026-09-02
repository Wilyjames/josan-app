// ============================================================
//  R02 · NACHWEIS ET STUNDENZETTEL — A5 (les bords : une saisie vide),
//  A9 (l'écran : le damier du gabarit) et le contrôle n° 1 du décodage
//  (docs/VORLAGE-NACHWEIS.md : « somme des lignes = somme du damier »).
//
//  CE QUI L'A FAIT NAÎTRE. Le damier du template compte PAR CODE :
//    nachweis.js:261  if (z.art === "einsatz" && z.code) zaehler.funktionen[z.code] += z.std
//  tandis que le tableau journalier, le Grundlohn et l'AZK-Ist comptent
//  TOUTES les lignes d'Einsatz, code ou pas :
//    nachweis.js:271  einsatzStd = R2(zeilen.filter(z => z.art === "einsatz")…)
//    nachweis.js:376  summeZeilen = R2(zeilen.reduce((s, z) => s + z.std, 0))
//
//  `funktionsCode` rend `null` dès que la cellule du plan ne porte pas de
//  code connu (funktionen.js:137-148 : chaîne vide, code hors catalogue,
//  libellé inconnu). Une Schicht planifiée sans fonction — un cas ordinaire
//  du plan hebdomadaire, pas un cas limite inventé — produit donc une ligne
//  dont les heures existent partout SAUF au damier.
//
//  CE QUI EST MESURÉ ICI. Une journée 06:45–15:20, 485 min nettes, sans
//  fonction, août 2026 :
//    · tableau journalier : « … 8,08 » — la ligne est là ;
//    · Grundlohn : 8,08 h × 18,00 € = 145,44 € — l'argent est là ;
//    · damier : toutes les colonnes à zéro — les heures ont disparu du
//      compteur que le gabarit officiel imprime en tête ;
//    · kontrollen.zeilenGleichZaehler = false, et l'écran (NachweisTab.jsx:427)
//      affiche « Selbstkontrolle fehlgeschlagen — bitte melden
//      (Zeilen/Zähler oder AZK-Kette) » — un message qui ne nomme ni le
//      jour, ni la cause, sur un document qu'on est en train d'imprimer.
//
//  INVARIANT : la structure du gabarit (contrôle n° 1), et un message
//  d'erreur qui ne dit pas ce qu'il faut réparer.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { funktionsCode } from "../../../lib/funktionen.js";
import { nachweisMonat } from "../nachweis.js";

const VUE = readFileSync(new URL("../components/NachweisTab.jsx", import.meta.url), "utf8");
const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
const SD = normSd({
  mitarbeiter: [{ id: "m1", name: "P-R02-OHNE", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 18 } },
});
const OHNE_FUNKTION = {
  name: "P-R02-OHNE", monday: MONTAG, tag: 0, funktion: "",
  von: "06:45", bis: "15:20", net: 485, baustelle: "Speyer Bf",
  wirk: statusWirkung(""), uhrzeit: "06:45-15:20",
  date: new Date("2026-08-10T00:00:00.000Z"),
};

describe("R02 · une Schicht sans fonction perd ses heures au damier du gabarit", () => {
  const n = nachweisMonat({ monat: "2026-08", name: "P-R02-OHNE", sd: SD,
    einsaetze: [OHNE_FUNKTION], kategorien: [] });
  const damier = Object.values(n.zaehler.funktionen).reduce((a, b) => a + b, 0)
    + Object.values(n.zaehler.kategorien).reduce((a, b) => a + b, 0);

  it("MESURE — la ligne, l'argent et l'AZK comptent les heures ; le damier, non", () => {
    expect(funktionsCode(""), "aucun code : la cellule du plan est vide").toBe(null);
    expect(n.zeilen).toHaveLength(1);
    expect(n.zeilen[0].std, "le tableau journalier les imprime").toBe(8.08);
    expect(n.zeilen[0].code).toBe(null);
    expect(n.lohnkosten.grundlohn.stunden, "le Grundlohn les paie").toBe(8.08);
    expect(n.azk.ist, "l'AZK-Ist les compte").toBe(8.08);
    expect(damier, "le damier du gabarit : rien").toBe(0);
  });

  it.fails("DÉFAUT — le damier du gabarit officiel ne totalise pas la journée", () => {
    expect(damier).toBe(n.zeilen[0].std);
  });

  it.fails("DÉFAUT — le contrôle n° 1 du décodage tombe sur une saisie ordinaire", () => {
    expect(n.kontrollen.zeilenGleichZaehler).toBe(true);
  });

  it.fails("DÉFAUT — l'écran alerte sans distinguer la cause ni nommer le jour", () => {
    // A13 : une alerte doit dire QUOI réparer. Ici un seul message couvre
    // DEUX causes sans rapport (« Zeilen/Zähler oder AZK-Kette ») et ne cite
    // aucune date — sur un document qu'on est en train d'imprimer.
    expect(VUE).toContain("Selbstkontrolle fehlgeschlagen");
    const i = VUE.indexOf("!(n.kontrollen.zeilenGleichZaehler && n.kontrollen.azkKette)");
    expect(i, "la condition unique des deux causes").toBeGreaterThan(0);
    const bloc = VUE.slice(i, i + 320);
    expect(bloc, "le message doit nommer la cause et la ligne fautive")
      .toMatch(/n\.kontrollen\.zeilenGleichZaehler \?|\{z\.datum|betroffen/);
  });
});

describe("R02 · SAIN — le damier quand le code est là", () => {
  it("avec sa fonction, la même journée totalise partout pareil", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "P-R02-OHNE", sd: SD,
      einsaetze: [{ ...OHNE_FUNKTION, funktion: "100 SI" }], kategorien: [] });
    expect(n.zaehler.funktionen["100"]).toBe(8.08);
    expect(n.kontrollen.zeilenGleichZaehler).toBe(true);
  });

  it("les catégories, elles, ont toujours leur case au damier", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "P-R02-OHNE", sd: SD,
      einsaetze: [], kategorien: [{ datum: "2026-08-11", kuerzel: "Urlaub", stunden: 8 }] });
    expect(n.zaehler.kategorien.urlaub).toBe(8);
    expect(n.kontrollen.zeilenGleichZaehler).toBe(true);
  });
});
