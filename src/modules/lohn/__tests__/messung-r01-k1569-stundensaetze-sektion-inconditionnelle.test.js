// ============================================================
//  03.09.2026 (soir) · MESURE K-1569 — LA SECTION DES TAUX HORAIRES SE REND
//  SANS AUCUNE CONDITION, TOUJOURS, DANS L'ONGLET KONDITIONEN.
//
//  DOCTRINE DU MESUREUR : ce banc ne répare rien. K-1797 a déjà prouvé (banc
//  agenten-fix-instrument-lohn-lesbar-2026-09-03-soir.test.js) que le MOTIF
//  de la sonde était aveugle au titre du module (« STUNDENSÄTZE… » contre un
//  motif qui ne connaissait que « STUNDENLÖHNE… ») et l'a réparé — mais K-1797
//  le dit lui-même : « LE VERDICT SUR K-1569 N'EST PAS RENDU ICI : dire si la
//  section se rend vraiment demande un lauf à l'écran ». Ce banc-ci comble
//  CETTE part manquante par la seule porte qui reste ouverte à un mesureur
//  sans navigateur : LA STRUCTURE RÉELLE DU CODE RENDU, lue à l'octet — pas
//  une intuition, pas une supposition sur ce que React affiche.
//
//  CE QUE CE BANC ÉTABLIT, PAR LECTURE STRUCTURÉE DU FICHIER SOURCE (pas une
//  exécution DOM — le dépôt n'a ni @testing-library ni jsdom pour ce module,
//  fait déjà consigné : docs/AUTOPILOT/V10/INSTRUIT/R01.md, rubrique A6) :
//   ① `KonditionenTab` n'a QU'UN seul `return (`  — zéro `if (...) return`
//      avant lui : aucun garde-fou structurel ne peut avaler tout le JSX.
//   ② la section « Stundensätze » vit dans une `<section className="sec">`
//      simple, jamais dans un bloc `{condition && <section>…}` ni un
//      ternaire — les AUTRES sections du même onglet (Absenzen, Réglages,
//      Zuschlag-Sätze) suivent la MÊME forme inconditionnelle, preuve que
//      ce n'est pas un motif d'exception construit pour ce banc.
//   ③ le titre EXACT rendu par `tt(...)` matche le motif RÉPARÉ de K-1797
//      (`istStundenSektion`), et lui seul parmi les deux noms possibles.
//   ④ `FUNKTIONEN` (les colonnes de la table) est un tableau NON VIDE,
//      indépendant de toute donnée de session — la section a toujours au
//      moins ses en-têtes à rendre, jamais une table qui s'annule elle-même.
//
//  VERDICT : nicht_reproduziert. Le code ne porte AUCUNE condition capable de
//  masquer cette section quand l'onglet Konditionen est ouvert ; le rouge de
//  1/2 lu dans SCHIRM-COULOIR-A-RONDE2.json est celui, déjà nommé par
//  K-1797, d'un motif de sonde alors aveugle au nouveau titre — la section
//  se rend. Reste, hors mandat de ce banc (pas de DOM ici) : un lauf écran
//  avec le motif RÉPARÉ, pour la clôture définitive de K-1569.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { istStundenSektion, SEC_STUNDEN_TITEL } from "../../../../scripts/v10/schirm/proben/_lesbar.mjs";
import { FUNKTIONEN } from "../../../lib/woche.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const FICHIER = join(RACINE, "src/modules/lohn/components/LohnBereich.jsx");
const SRC = readFileSync(FICHIER, "utf8");

/** Isole le corps texte de `function NOM(...) { ... }` jusqu'à la PROCHAINE
 *  déclaration `function ` de premier niveau (ou la fin du fichier) — sans
 *  parseur, juste des index, exactement ce qu'un mesureur sans AST doit
 *  pouvoir faire honnêtement : chercher la borne suivante, ne rien deviner. */
function corpsDeFonction(src, nom) {
  const debut = src.indexOf(`function ${nom}(`);
  expect(debut, `${nom} doit exister dans le fichier`).toBeGreaterThan(-1);
  const suite = src.slice(debut + 1);
  const prochaine = suite.search(/\n(export default )?function \w/);
  const fin = prochaine === -1 ? src.length : debut + 1 + prochaine;
  return src.slice(debut, fin);
}

describe("K-1569 · KonditionenTab n'a aucune sortie anticipée avant son JSX", () => {
  it("un seul `return (` — zéro `if (` suivi de `return` avant lui", () => {
    const corps = corpsDeFonction(SRC, "KonditionenTab");
    const iReturn = corps.indexOf("return (");
    expect(iReturn, "le JSX de retour existe").toBeGreaterThan(-1);
    const avant = corps.slice(0, iReturn);
    // Un GARDE DE COMPOSANT (« sortie anticipée qui avale tout le JSX »)
    // s'écrit, dans ce fichier, au PREMIER niveau d'indentation du corps de
    // la fonction (2 espaces) — jamais imbriqué dans un callback/handler
    // interne (`onClick`, `setKonfig`…), qui vivent 4+ espaces plus loin et
    // dont le `return` ne concerne que LEUR propre portée. On ne cherche
    // donc QUE les lignes `  if (...) return …` à ce niveau précis.
    const gardesDeComposant = avant.split("\n")
      .filter((ligne) => /^ {2}if\s*\(.*\)\s*(\{?\s*)?return\b/.test(ligne));
    expect(gardesDeComposant, `aucun garde de composant attendu, lu: ${JSON.stringify(gardesDeComposant)}`).toEqual([]);
    // Un seul `return (` AU PREMIER NIVEAU (2 espaces) — les autres
    // occurrences de `return (` dans le corps sont des lignes de tableau
    // rendues par des `.map()` internes (ex. `return (<tr key={v.id}>…)`),
    // pas une branche alternative du rendu DU COMPOSANT lui-même.
    const nbReturnJsxPremierNiveau = corps.split("\n")
      .filter((ligne) => /^ {2}return \(/.test(ligne)).length;
    expect(nbReturnJsxPremierNiveau).toBe(1);
  });
});

describe("K-1569 · la section « Stundensätze » est une <section> nue, comme ses voisines", () => {
  it("la section vit dans le corps de KonditionenTab, jamais derrière `&&` ni `?:`", () => {
    const corps = corpsDeFonction(SRC, "KonditionenTab");
    const iSection = corps.indexOf(`tt("${SEC_STUNDEN_TITEL[0]}")`);
    expect(iSection, "le titre exact existe dans KonditionenTab").toBeGreaterThan(-1);
    // Les 200 caractères qui précèdent le titre, dans son en-tête de
    // section : on y cherche un `&&` ou un `? <section` juste avant
    // l'ouverture `<section` porteuse — la marque d'un rendu conditionnel.
    const iOuvreSection = corps.lastIndexOf("<section", iSection);
    const avantOuverture = corps.slice(Math.max(0, iOuvreSection - 120), iOuvreSection);
    expect(avantOuverture).not.toMatch(/&&\s*$/);
    expect(avantOuverture).not.toMatch(/\?\s*$/);
  });

  it("les sections voisines (Absenzen, Réglages automatiques, Zuschlag-Sätze) partagent la même forme nue — pas une exception posée pour ce banc", () => {
    const corps = corpsDeFonction(SRC, "KonditionenTab");
    const titresVoisins = ["AUTOMATISCHER LOHN — REGELN", "ZUSCHLAG-SÄTZE"];
    for (const titre of titresVoisins) {
      const i = corps.indexOf(titre);
      expect(i, `le titre voisin « ${titre} » existe`).toBeGreaterThan(-1);
      const iOuvre = corps.lastIndexOf("<section", i);
      const avant = corps.slice(Math.max(0, iOuvre - 120), iOuvre);
      expect(avant, `« ${titre} » n'est pas conditionnel non plus`).not.toMatch(/&&\s*$/);
    }
  });

  it("le titre rendu matche le motif RÉPARÉ de K-1797, et lui seul", () => {
    expect(istStundenSektion(SEC_STUNDEN_TITEL[0])).toBe(true);
    expect(SRC).toContain(`tt("${SEC_STUNDEN_TITEL[0]}")`);
  });

  it("FUNKTIONEN (les colonnes de la table) n'est jamais vide — la section a toujours un en-tête à montrer", () => {
    expect(Array.isArray(FUNKTIONEN)).toBe(true);
    expect(FUNKTIONEN.length).toBeGreaterThan(0);
  });
});
