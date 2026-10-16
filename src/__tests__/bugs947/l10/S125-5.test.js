// ============================================================
//  BUGS-947 / L10 · S125-5 — LE PANNEAU MARQUAIT ✓ UNE LIGNE QUE L'HOTE
//  AVAIT REFUSEE.
//
//  Le fait : `uebernehmen`, `zuruecknehmen` et `ersetzen` appelaient la porte
//  de l'hote puis marquaient la ligne, sans jamais lire le verdict. L'hote
//  refuse pour de vraies raisons — mois clos (`monatSperrt`), refus de la
//  cellule (`zellenEntscheidung`) : le panneau annoncait alors un plan qui
//  n'avait pas ete ecrit, et la ligne d'Ersatz quittait l'ecran avec son
//  conflit, le poste reste vide.
//
//  La convention existait deja dans le meme fichier (`kastenAnlegen` lit
//  `if (r0 === false) return;`) ; les trois gestes la suivent, et ils
//  ATTENDENT le verdict — une porte d'hote peut etre asynchrone, et un
//  `Promise` n'est jamais `=== false`.
//
//  CE QUI RESTE A ROUTER : `setP`, la porte de l'hote (src/legacy/App.jsx),
//  rend `undefined` sur refus comme sur succes. Hors perimetre du lot L10.
//  Tant qu'elle ne rend rien, `undefined` vaut OUI et l'ecran se comporte
//  exactement comme hier.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(
  new URL("../../../modules/einsatzsteuerung/components/PlanungsPanel.jsx", import.meta.url), "utf8");

// Le harnais : la forme EXACTE des trois gestes, avec un `setStand` temoin.
function geste({ verdikt, attendre }) {
  const marques = [];
  const onUebernehmen = () => (attendre ? Promise.resolve(verdikt) : verdikt);
  const uebernehmen = async (z, name) => {
    if (!onUebernehmen || !name) return false;
    if (await onUebernehmen(z, name) === false) return false;
    marques.push(name);
    return true;
  };
  return { uebernehmen, marques };
}

describe("S125-5 · la ligne ne se marque que si le plan a pris", () => {
  it("un refus de l'hote ne marque rien", async () => {
    const g = geste({ verdikt: false, attendre: false });
    expect(await g.uebernehmen({ d: 1 }, "Muster Person A")).toBe(false);
    expect(g.marques).toEqual([]);
  });

  it("un refus ASYNCHRONE ne marque rien non plus", async () => {
    const g = geste({ verdikt: false, attendre: true });
    expect(await g.uebernehmen({ d: 1 }, "Muster Person A")).toBe(false);
    expect(g.marques).toEqual([]);
  });

  it("l'ancien code marquait quand meme : un Promise n'est jamais === false", () => {
    const p = Promise.resolve(false);
    expect(p === false).toBe(false);
    p.catch(() => {});
  });

  it("un succes marque, et `undefined` reste un oui", async () => {
    const ok = geste({ verdikt: true, attendre: true });
    expect(await ok.uebernehmen({ d: 1 }, "Muster Person A")).toBe(true);
    expect(ok.marques).toEqual(["Muster Person A"]);
    const alt = geste({ verdikt: undefined, attendre: false });
    expect(await alt.uebernehmen({ d: 1 }, "Beispiel Person B")).toBe(true);
    expect(alt.marques).toEqual(["Beispiel Person B"]);
  });

  it("les trois gestes du panneau lisent le verdict, et l'attendent", () => {
    expect(SRC).toContain("if (await onUebernehmen(z, name) === false) return false;");
    expect(SRC).toContain("if (await onZuruecknehmen(z) === false) return false;");
    expect(SRC).toContain("if (await onUebernehmen(p, name) === false) return false;");
    // Plus aucun appel nu qui jette son resultat.
    expect(SRC).not.toMatch(/^\s*onUebernehmen\(z, name\);$/m);
    expect(SRC).not.toMatch(/^\s*onZuruecknehmen\(z\);$/m);
    expect(SRC).not.toMatch(/^\s*onUebernehmen\(p, name\);$/m);
  });

  it("« alle uebernehmen » attend chaque ligne", () => {
    expect(SRC).toContain(
      "const alleUebernehmen = async () => { for (const z of offeneZeilen) await uebernehmen(z, z.vorschlag); };");
  });

  it("et la convention qui existait deja dans ce fichier n'a pas bouge", () => {
    expect(SRC).toContain("if (r0 === false) return;");
  });
});
