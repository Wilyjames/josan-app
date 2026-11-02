// ============================================================
//  LAUF 4 · K9 · LES ANCRES QUE L'APP BÂTIT (15.10.2026).
//
//  Ce module n'existe que pour m'empêcher d'accuser : la table du code relève
//  des littéraux, et `data-anker={`plan-konflikt-${i}-nimm-meins`}` n'en est
//  pas un. Mon relevé routait 13 gestes vers ANC comme « noms inventés » alors
//  que l'app bâtit l'ancre. Ce banc garde les trois lois qui font qu'il sert :
//    ① un patron qui commence par la variable n'est PAS retenu — il excuserait
//       n'importe quoi, et un module qui excuse tout ne sert à rien ;
//    ② la variable vaut UN SEUL SEGMENT : sinon `plan-konflikt-${i}` avale
//       `plan-konflikt-0-nimm-meins` et répond à la place du bon patron ;
//    ③ il ne dit JAMAIS « l'ancre existe » : il rend le patron qui l'excuse,
//       avec son fichier et sa ligne, pour qu'un doute se cite.
//  AUCUN LITTÉRAL DE COMPTE : l'app gagne et perd des ancres bâties à chaque
//  train, et un nombre figé ici serait faux au suivant.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  dynamischeMuster, ankerVielleichtDynamisch, MIN_PRAEFIX, QUELL_DIR,
} from "../../../scripts/v10/lauf4/ecran/ankren-dynamisch.mjs";

describe("LAUF 4 · K9 · les ancres que l'app bâtit", () => {
  it("① un patron qui commence par la variable est écarté, et le relevé le COMPTE", () => {
    const t = dynamischeMuster();
    expect(t.da, QUELL_DIR).toBe(true);
    expect(t.muster.length).toBeGreaterThan(0);
    // les écartés existent et portent leur raison : la limite est dans le
    // verdict, pas dans un commentaire (discipline de D2, 15.10)
    expect(t.verworfen.length).toBeGreaterThan(0);
    for (const v of t.verworfen) expect(String(v.grund).trim(), v.patron).not.toBe("");
    // et aucun patron retenu n'a un préfixe littéral trop court
    for (const m of t.muster) expect(m.patron.split("${")[0].length, m.patron).toBeGreaterThanOrEqual(MIN_PRAEFIX);
    // chaque patron retenu se cite : fichier et ligne
    for (const m of t.muster) {
      expect(String(m.datei), m.patron).toMatch(/\.(jsx?|tsx?)$/);
      expect(m.zeile, m.patron).toBeGreaterThan(0);
    }
  });

  it("② la variable vaut un seul segment : le bon patron répond, pas le voisin", () => {
    // mesuré : `PlanKonflikte.jsx` porte `plan-konflikt-${i}` ET
    // `plan-konflikt-${i}-nimm-meins`. Avec une variable gourmande, le premier
    // avalait le nom du second — et excusait un nom qu'il ne bâtit pas.
    const court = ankerVielleichtDynamisch("plan-konflikt-0");
    const long = ankerVielleichtDynamisch("plan-konflikt-0-nimm-meins");
    expect(court, "l'app bâtit plan-konflikt-${i}").not.toBe(null);
    expect(long, "l'app bâtit plan-konflikt-${i}-nimm-meins").not.toBe(null);
    expect(long.patron).toMatch(/nimm/);
    expect(court.patron).not.toMatch(/nimm/);
  });

  it("③ il ne dit jamais « elle existe » : il rend un patron à citer, ou null", () => {
    const t = dynamischeMuster();
    // un nom qu'aucun patron ne bâtit n'est pas excusé — sans quoi le module
    // couvrirait les vrais trous (`mitarbeiter-urlaub`, mesuré le 15.10)
    expect(ankerVielleichtDynamisch("mitarbeiter-urlaub", t)).toBe(null);
    expect(ankerVielleichtDynamisch("", t)).toBe(null);
    expect(ankerVielleichtDynamisch(null, t)).toBe(null);
    // et tout ce qu'il rend est un patron du code, jamais un booléen nu
    for (const nom of ["plan-konflikt-1", "plan-konflikt-2-nimm-server"]) {
      const m = ankerVielleichtDynamisch(nom, t);
      if (m) expect(Object.keys(m).sort()).toEqual(["datei", "patron", "re", "zeile"]);
    }
  });
});
