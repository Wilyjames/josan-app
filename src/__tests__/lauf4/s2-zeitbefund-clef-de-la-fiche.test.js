// ============================================================
//  LAUF 4 · lot S2 — LA FICHE NOMME LE ZEITBEFUND PAR LA CLEF DE L'APP
//  (scripts/v10/lauf4/kontrollen.mjs)
// ============================================================
import { describe, it, expect } from "vitest";

describe("la fiche nomme le Zeitbefund par la clef que l'app calcule", () => {
  // Mesuré le 05.11 (sonde du 04.12) : les fiches de abrechnungZuruecknehmen,
  // korrekturAlsGelesen et abrechnungNachtragen écrivaient
  // « t:2026-11-26|p:jonas-weber » ; l'app range le Befund sous
  // `zeitbefundId` = « t:2026-11-26|p:jonas weber » (namensSchluessel :
  // le nom en minuscules, ESPACE gardé, zeitbefund/logic.js:95). Le résolveur
  // rendait MONDE (« aucun Zeitbefund … (5 en tout) ») : c'était la fiche.
  it("chaque « t:JOUR|p:NOM » des fiches est une clef que zeitbefundId produit pour un homme du monde", async () => {
    const { readFileSync } = await import("node:fs");
    const { zeitbefundId } = await import("../../modules/zeitbefund/logic.js");
    const { DATENSATZ } = await import("../vt2609/welt/welt.js");
    const src = readFileSync("scripts/v10/lauf4/kontrollen.mjs", "utf8");
    const clefs = [...new Set([...src.matchAll(/"t:(\d{4}-\d{2}-\d{2})\|p:([^"]+)"/g)].map((m) => m[0].slice(1, -1)))];
    expect(clefs.length).toBeGreaterThan(0);
    const gueltig = new Set();
    for (const c of clefs) for (const ma of DATENSATZ.mitarbeiter) gueltig.add(zeitbefundId({ tag: c.slice(2, 12), person: { name: ma.name } }));
    expect(clefs.filter((c) => !gueltig.has(c))).toEqual([]);
  });
});

