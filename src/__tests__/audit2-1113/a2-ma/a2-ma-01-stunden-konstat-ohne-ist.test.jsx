// AUDIT2-1113 · A2-ma-01 (MAJEUR) — Stunden du Mitarbeiter, Schicht passée « zählt erst nach Prüfung » SANS aucune Ist-Zeit.
// La paie la retient (lib/lohn.js konstatOffen : ni constat de Durchführung, ni pointage — « un pointage suffit »).
// Le seul geste du MA pour la débloquer est de saisir son Ist. Or la ligne prend la source « konstat » (Stunden.jsx zeile),
// et l'écran ne la traite plus comme « Ist fehlt » :
//   · la tuile « Ist-Zeit fehlt » ne la compte pas (Stunden.jsx : miss = rows.filter(r.src === "plan")) → « 0 · alles erfasst » ;
//   · la feuille du jour (TagBlatt) ne dit pas « Ist-Zeit fehlt » et offre « … um die Zeiten zu korrigieren » au lieu de « Zeiten erfassen ».
// ROUGE sur ee18deeb2c ; VERT quand la Schicht sans Ist reste « Ist fehlt » pour le MA (même si la paie la retient). Cas inventé.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { zeile, TagBlatt } from "../../../modules/maDesign2/stunden/Stunden.jsx";

const NACHT = { id: "n1", name: "P", von: "20:00", bis: "04:30", net: 480, konstatOffen: true, status: "Erfolgreich",
  wirk: { zaehlt: true, lohn: true, zuschl: true }, date: new Date(2026, 10, 10), monday: new Date(2026, 10, 9).toISOString(), tag: 1, wi: 0, block: 0,
  baustelle: "BS-001 · Test" };

describe("A2-ma-01 · Stunden : une Schicht retenue par la paie et SANS Ist reste « Ist fehlt » pour le MA", () => {
  const r = zeile({ ...NACHT, sp: { echt: 480, konstat: true, pruef: false, istZeit: false } }, "2026-11-12");
  const html = renderToStaticMarkup(createElement(TagBlatt, { r, zu: false, nurLesen: false, onClose: () => {}, onPlan: () => {} }));

  it("la feuille du jour dit que l'Ist manque", () => {
    expect(html).toContain("Ist-Zeit fehlt");
  });
  it("la feuille du jour offre « Zeiten erfassen » (pas « … korrigieren » : rien n'a été saisi)", () => {
    expect(html).toContain("Zeiten erfassen");
    expect(html).not.toContain("um die Zeiten zu korrigieren");
  });
  it("témoin : la même Schicht sans retenue de paie (source « plan ») dit bien « Ist-Zeit fehlt » et « Zeiten erfassen »", () => {
    const r0 = zeile({ ...NACHT, sp: { echt: 480 } }, "2026-11-12");
    const h0 = renderToStaticMarkup(createElement(TagBlatt, { r: r0, zu: false, nurLesen: false, onClose: () => {}, onPlan: () => {} }));
    expect(r0.src).toBe("plan");
    expect(h0).toContain("Ist-Zeit fehlt");
    expect(h0).toContain("Zeiten erfassen");
  });
});
