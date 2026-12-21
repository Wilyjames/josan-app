// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : la liste de choix d'un nom, ouverte vers le haut (champ en bas d'écran), flotte loin au-dessus du champ quand elle est courte (222 px mesurés au build) — à verdir par la correction dans src/modules/einsatzsteuerung/namenKern.js (listenLage, l.571 et l.578) et components/NamensWahl.jsx (l.224)
// ============================================================
//  PARCOURS 036 (11.11.2026) — Disposition (Einsatzleitung), Kasten du Wochenplan.
//  `listenLage` réserve 280 px vers le haut et pose la liste à `oben − maxHoehe`
//  quelle que soit sa vraie hauteur. Le banc pose la liste COMME L'ÉCRAN la pose
//  (NamensWahl.jsx l.222-227 : `position:fixed`, `top` = lage.oben ; avec la
//  correction, `bottom` = lage.abUnten quand la liste s'ouvre vers le haut) et
//  mesure l'écart entre le bas de la liste et le haut du champ.
//  Le même défaut, mesuré dans le build : src/__tests__/parcours-036-1111/schirm-036.rouge.mjs ②.
// ============================================================
import { describe, it, expect } from "vitest";
import { listenLage } from "../../modules/einsatzsteuerung/namenKern.js";

// La liste posée par l'écran : rend [haut, bas] en pixels de fenêtre pour une hauteur réelle `h`.
function gepostet(lage, fensterHoehe, h) {
  const hoehe = Math.min(h, lage.maxHoehe);
  if (lage.richtung === "oben" && lage.abUnten != null) { const unten = fensterHoehe - lage.abUnten; return [unten - hoehe, unten]; }
  return [lage.oben, lage.oben + hoehe];
}

describe("Parcours 036 · la liste de noms ouverte vers le haut touche son champ", () => {
  for (const [breite, name] of [[1366, "bureau"], [390, "téléphone"]]) {
    it(`${name} : une liste d'une ligne (54 px) au-dessus d'un champ en bas d'écran`, () => {
      const feld = { oben: 706, unten: 738, links: 539, breite: 268 };
      const lage = listenLage({ feld, fenster: { breite, hoehe: 768 }, hoehe: 280 });
      expect(lage.richtung).toBe("oben");
      const [, bas] = gepostet(lage, 768, 54);
      expect(feld.oben - bas).toBeGreaterThanOrEqual(0);
      expect(feld.oben - bas).toBeLessThanOrEqual(12);
    });
  }
  it("témoin : vers le bas, la liste part du bas du champ", () => {
    const feld = { oben: 120, unten: 152, links: 539, breite: 268 };
    const lage = listenLage({ feld, fenster: { breite: 1366, hoehe: 768 }, hoehe: 280 });
    expect(lage.richtung).toBe("unten");
    expect(gepostet(lage, 768, 54)[0]).toBe(152);
  });
});
