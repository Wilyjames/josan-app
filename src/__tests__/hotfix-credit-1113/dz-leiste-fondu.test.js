// ============================================================
//  HOTFIX 13.11 · LIGNE DE FILTRES DU DATENCENTER À 390 (remarque nav37b, M4 …2fb5) — « Mein Bereich ·
//  Ganzes Haus · Nur uner… » coupée au bord sans indice. Les deux rangées .dz-leiste (portée, catégories)
//  portent le ref ueberlauf (gemeinsam/ueberlauf.js), la feuille met le fondu du côté qui continue. La rangée
//  de recherche (dz-suche) n'est pas une bande d'onglets : elle n'en reçoit pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../../modules/datencenter/components/DatencenterView.jsx", import.meta.url), "utf8");
const CSS = readFileSync(new URL("../../modules/gemeinsam/zentraleBand.css", import.meta.url), "utf8");

describe("hotfix 13.11 — la ligne de filtres du Datencenter dit qu'elle continue", () => {
  it("les deux rangées d'onglets portent ueberlauf, la recherche non", () => {
    expect(SRC.match(/<div className="kf-lt-akt dz-leiste no-print" ref=\{ueberlauf\}>/g) || []).toHaveLength(2);
    expect(SRC).not.toMatch(/dz-suche[^"]*"[^>]*ref=\{ueberlauf\}/);
    expect(SRC).toContain('import { ueberlauf } from "../../gemeinsam/ueberlauf.js"');
  });
  it("le fondu des trois côtés, dans une feuille déjà construite (pas d'asset de plus), sans !important", () => {
    for (const z of ["start", "mitte", "ende"]) expect(CSS).toContain(`.shell .content .dz-leiste[data-ueberlauf=${z}]{-webkit-mask-image`);
    expect(CSS).not.toContain("!important");
  });
});
