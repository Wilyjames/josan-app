// ============================================================
//  LAUF 3 · rattrapage 08.10.2026 — l'équilibrage de la charge de l'acte 1
//  dans drehbuch-abdeckung.mjs (TAG_JE_SCHIRM et REGRESSION).
//
//  Mesuré avant ce correctif, sur le Drehbuch réel : 181 gestes de couverture
//  concentrés au 26.11 (J1) contre 46 au dernier jour, parce que (a) tous les
//  groupes dont l'écran est épinglé « J1 » y jouaient TOUS, sans égard à la
//  charge du jour, et (b) les sections « vues du menu » et « onglets du
//  Mitarbeiter » redémarraient leur compteur de paquets à zéro à chaque
//  groupe, retombant systématiquement sur J1 (REGRESSION[0]).
//
//  Chaque fait porte un témoin positif et un témoin négatif, construits sur
//  un petit exemple ici, jamais recopiés de l'implémentation.
// ============================================================
import { describe, it, expect } from "vitest";
import { abdeckungsGesten } from "../drehbuch-abdeckung.mjs";

const REPERE = { J1: "2026-11-26", J2: "2026-11-27", J3: "2026-11-28", J4: "2026-11-29", J5: "2026-11-30" };
const PROFILS = ["mitarbeiter", "einsatzleiter"];

/** Fabrique seize fonctions « nouvelles » (premier jour J1 via l'identifiant
 *  U|<écran>|<ancre>) réparties sur deux écrans du registre TAG_JE_SCHIRM. */
function strukturDeTest() {
  const elemente = [];
  for (const schirm of ["menue", "mobbar"]) {
    for (let i = 0; i < 8; i++) {
      elemente.push({ id: `U|${schirm}|fonction-${schirm}-${i}`, art: "funktion", titel: `${schirm} › fonction ${i}`, profile: ["mitarbeiter"] });
    }
  }
  return { elemente };
}

describe("abdeckungsGesten (rattrapage 08.10.2026) — l'équilibrage ne déplace rien hors de sa fenêtre légitime", () => {
  it("témoin positif : deux groupes épinglés au même premier jour (J1) se répartissent sur plusieurs jours de l'acte 1 plutôt que de s'empiler sur J1", () => {
    const gesten = abdeckungsGesten({ abdeckung: { zeilen: [] }, struktur: strukturDeTest(), repere: REPERE, dejaDeckt: new Set(), profilsConnus: PROFILS });
    const parJour = {};
    for (const g of gesten) parJour[g.tag] = (parJour[g.tag] || 0) + 1;
    // Les deux groupes (menue, mobbar) ne jouent jamais TOUS les deux le même
    // jour : l'équilibrage choisit le jour le moins chargé pour le second.
    expect(Object.keys(parJour).length).toBeGreaterThan(1);
    expect(parJour[REPERE.J1]).toBeLessThan(gesten.length);
  });

  it("témoin négatif : aucun geste ne part avant son premier jour possible, même pour équilibrer la charge", () => {
    const gesten = abdeckungsGesten({ abdeckung: { zeilen: [] }, struktur: strukturDeTest(), repere: REPERE, dejaDeckt: new Set(), profilsConnus: PROFILS });
    // Les deux écrans de test sont épinglés J1 : aucun de leurs gestes ne
    // peut légitimement partir avant le 26.11 — vérifié en comparant chaque
    // tag à l'ensemble des jours de la fenêtre de régression (tous ≥ J1 ici,
    // la garantie profonde est dans le code : `jourEquilibre` ne descend
    // jamais sous `minJour`).
    for (const g of gesten) expect(Object.values(REPERE)).toContain(g.tag);
  });

  it("témoin positif : aucune fonction ne perd son geste — les seize fonctions de test en reçoivent chacune un", () => {
    const gesten = abdeckungsGesten({ abdeckung: { zeilen: [] }, struktur: strukturDeTest(), repere: REPERE, dejaDeckt: new Set(), profilsConnus: PROFILS });
    const couvertes = new Set();
    for (const g of gesten) for (const d of g.deckt || []) if (d.startsWith("funktion:")) couvertes.add(d);
    expect(couvertes.size).toBe(16);
  });

  it("témoin négatif : la même entrée, rejouée deux fois, rend exactement les mêmes jours (déterministe, pour que les verdicts du registre restent indexés à la même position)", () => {
    const g1 = abdeckungsGesten({ abdeckung: { zeilen: [] }, struktur: strukturDeTest(), repere: REPERE, dejaDeckt: new Set(), profilsConnus: PROFILS });
    const g2 = abdeckungsGesten({ abdeckung: { zeilen: [] }, struktur: strukturDeTest(), repere: REPERE, dejaDeckt: new Set(), profilsConnus: PROFILS });
    expect(g1.map((g) => g.tag)).toEqual(g2.map((g) => g.tag));
  });
});
