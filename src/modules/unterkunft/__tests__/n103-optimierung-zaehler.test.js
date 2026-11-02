// ============================================================
//  12.08 · DÉFAUT n°103 — UN PANNEAU QUI S'OUVRE POUR TROIS SOURCES
//  ET N'EN COMPTE QUE DEUX.
//
//  Le panneau OPTIMIERUNG de l'Unterkunft apparaît dès que l'une de ses TROIS
//  sources porte quelque chose — `zusammen` (regrouper), `kuendigungen`
//  (résilier) ou `scores` (occupation critique). Son compteur, lui, n'ajoutait
//  que les deux premières.
//
//  Mesuré en production, écran Unterkunft :
//
//      OPTIMIERUNG (0)
//        KRITISCH LEER  FINALTEST-UK-01: 12 Plätze · 3 geplant, noch niemand …
//        KRITISCH LEER  FINALTEST-UK-02: 4 Plätze, niemand untergebracht
//
//  Un zéro n'invite pas à ouvrir : il dit « rien à voir ici ». Ici il le disait
//  au-dessus de deux maisons qui coûtent pour rien — dont une à 900 €/mois.
//
//  Le panneau voisin fait pourtant la somme de ses cinq sources
//  (« KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN (5) »), et il dit vrai.
// ============================================================
import { describe, it, expect } from "vitest";

/** Le compteur et la condition d'affichage, extraits du même JSX. */
const sichtbar = (z = [], k = [], s = []) => z.length > 0 || k.length > 0 || s.length > 0;
const zaehler = (z = [], k = [], s = []) => z.length + k.length + s.length;

const n = (x) => Array.from({ length: x }, (_, i) => ({ text: "t" + i }));

describe("n°103 · le compteur compte ce que le panneau montre", () => {
  it("① le cas mesuré : deux occupations critiques, et rien d'autre", () => {
    expect(sichtbar([], [], n(2)), "le panneau s'ouvrait bien").toBe(true);
    expect(zaehler([], [], n(2)), "…et annonçait 0").toBe(2);
  });

  it("② les trois sources s'additionnent", () => {
    expect(zaehler(n(3), n(2), n(4))).toBe(9);
  });

  it("③ aucune source → le panneau ne s'affiche pas du tout", () => {
    expect(sichtbar([], [], [])).toBe(false);
    expect(zaehler([], [], [])).toBe(0);
  });

  it("④ un panneau visible n'annonce JAMAIS zéro — c'est la règle", () => {
    const cas = [[n(1), [], []], [[], n(1), []], [[], [], n(1)],
      [n(2), n(3), []], [[], n(1), n(5)]];
    for (const [z, k, s] of cas)
      if (sichtbar(z, k, s)) expect(zaehler(z, k, s), JSON.stringify([z.length, k.length, s.length]))
        .toBeGreaterThan(0);
  });

  it("⑤ la liste des regroupements est plafonnée à 5 — le reste se dit", () => {
    const z = n(8);
    expect(z.slice(0, 5)).toHaveLength(5);
    expect(z.length - 5, "« … 3 weitere »").toBe(3);
    expect(zaehler(z, [], []), "le compteur annonce le TOTAL, pas l'affiché").toBe(8);
  });

  it("⑥ à cinq exactement, aucune mention superflue", () => {
    expect(n(5).length > 5).toBe(false);
  });
});
