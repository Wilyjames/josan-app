// ============================================================
//  11.08.2026 — UNE CLÉ EN DOUBLE EST UNE TRADUCTION MORTE.
//
//  `src/i18n.auto.js` portait **100 clés dupliquées**, dont **56 avec des
//  valeurs DIFFÉRENTES**. En JavaScript, dans un littéral d'objet, c'est la
//  DERNIÈRE qui gagne — or les corrections de vocabulaire étaient insérées
//  EN TÊTE de bloc par les scripts d'ajout. Chacune était donc morte à
//  l'arrivée, écrasée par la traduction automatique d'origine restée plus
//  bas dans le fichier.
//
//  Ce que ça donnait à l'écran, en français, en production :
//
//      "Bemerkung zum Abschluss? (… kommt in den Verlauf)"
//        écrit  : « Remarque de clôture ? (facultatif — entre au journal) »
//        affiché: « Un commentaire à la fin ? (… vient dans le cours) »
//
//  « Verlauf » rendu par « le cours ». Le mot juste existait trente lignes
//  plus haut et n'était jamais lu.
//
//  Ce test est STRUCTUREL : il ne juge pas une traduction, il interdit à
//  deux clés identiques de coexister — parce que c'est la coexistence, et
//  non le choix des mots, qui a produit le défaut.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import auto from "../i18n.auto.js";

const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/i18n.auto.js"), "utf8");
const RE_LANG = /^\s{2}"([a-z]{2})":\s*\{\s*$/;
const RE_KEY = /^\s{4}("(?:[^"\\]|\\.)*")\s*:\s*("(?:[^"\\]|\\.)*")\s*,?\s*$/;

/** Les clés telles qu'elles sont ÉCRITES (l'objet chargé, lui, a déjà perdu
 *  les doublons — c'est tout le problème : ils ne se voient pas à l'exécution). */
function clesEcrites() {
  const par = {};
  let lang = null;
  for (const l of SRC.split("\n")) {
    const m = l.match(RE_LANG);
    if (m) { lang = m[1]; par[lang] = []; continue; }
    if (!lang) continue;
    const k = l.match(RE_KEY);
    if (k) par[lang].push({ cle: JSON.parse(k[1]), val: JSON.parse(k[2]) });
  }
  return par;
}

describe("i18n.auto — aucune clé ne peut être écrite deux fois", () => {
  const par = clesEcrites();
  const langues = Object.keys(par);

  it("le fichier se relit bien (sinon tout le reste ne prouve rien)", () => {
    expect(langues.length, "cinq langues attendues").toBe(5);
    for (const lg of langues)
      expect(par[lg].length, lg).toBeGreaterThan(1000);
  });

  it("aucun doublon dans aucune langue", () => {
    const fautes = [];
    for (const lg of langues) {
      const vu = new Map();
      for (const { cle, val } of par[lg]) {
        if (vu.has(cle)) {
          const avant = vu.get(cle);
          fautes.push(`[${lg}] "${cle}"`
            + (avant === val ? " (même valeur, mais ambiguë)"
              : `\n      vivante : ${JSON.stringify(val)}\n      MORTE   : ${JSON.stringify(avant)}`));
        } else vu.set(cle, val);
      }
    }
    expect(fautes,
      "la dernière écrase la première : la traduction du haut ne s'affiche JAMAIS")
      .toEqual([]);
  });

  it("ce qui est écrit est ce qui est chargé — clé pour clé", () => {
    // Si un doublon revenait, ces deux comptes divergeraient : c'est la
    // signature du défaut, mesurable sans lire une seule traduction.
    for (const lg of langues)
      expect(Object.keys(auto[lg]).length, `${lg} : écrites ≠ chargées`)
        .toBe(par[lg].length);
  });

  it("les cinq langues portent le MÊME jeu de clés", () => {
    const ref = new Set(Object.keys(auto.fr));
    for (const lg of langues) {
      const manquantes = [...ref].filter((k) => !(k in auto[lg]));
      const enTrop = Object.keys(auto[lg]).filter((k) => !ref.has(k));
      expect({ lg, manquantes: manquantes.slice(0, 5), enTrop: enTrop.slice(0, 5) })
        .toEqual({ lg, manquantes: [], enTrop: [] });
    }
  });

  it("le témoin du défaut : « Verlauf » n'est pas « le cours »", () => {
    const k = "Bemerkung zum Abschluss? (optional — kommt in den Verlauf)";
    expect(auto.fr[k]).toContain("journal");
    expect(auto.fr[k], "la traduction automatique écrasait la bonne").not.toContain("le cours");
  });
});
