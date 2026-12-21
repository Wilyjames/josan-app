// A3-app-T10-01 (audit métier, 13.11) — LE BOUTON « AUSSENDIENST » DU NACHWEIS ÉCRIT DANS UN MOIS CLOS.
// Lohn › Nachweis : sur chaque ligne 999 / Büro à partir du 01.12.2026, le bouton « Außendienst »
// (nachweis/AussendienstKnopf.jsx) bascule sd.aussendienst[maId] par setStammdaten, sans regarder si le
// mois du jour est clos. Le VMA du jour change (8 € Außendienst au lieu du VMA chantier, ou l'inverse) :
// Nachweis, Lohn-Monat, DATEV d'un mois déjà payé se recalculent. Les trois autres portes AZK du même
// écran refusent un mois clos (cf. L23) ; celle-ci non. Rouge sur ee18 ; vert quand le geste porte une
// garde de mois clos (Monatsabschluss lu, refus nommé).
// DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import AussendienstKnopf from "../../../modules/lohn/components/nachweis/AussendienstKnopf.jsx";

const QUELLE = new URL("../../../modules/lohn/components/nachweis/AussendienstKnopf.jsx", import.meta.url);
const code = () => readFileSync(QUELLE, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");

describe("A3-app-T10-01 · Außendienst-Knopf et mois clos", () => {
  it("(précondition) le bouton est offert sur un jour 999 de décembre 2026", () => {
    const html = renderToStaticMarkup(
      <AussendienstKnopf sd={{}} ma={{ id: "ma-x", name: "Testperson" }} setStammdaten={() => {}}
        z={{ art: "einsatz", datum: "2026-12-03", code: "999", buero: true }} />);
    expect(html).toContain('data-testid="lohn-nw-aussendienst-2026-12-03"');
    expect(html).not.toMatch(/disabled=""/);
  });
  it("le geste consulte le Monatsabschluss avant d'écrire sd.aussendienst", () => {
    const k = code();
    expect(k).toContain("setStammdaten(neu)");
    expect(/istGeschlossen|geschlossen|monatsabschluss|abschluss|monatZu|MonatZu|Verriegelt|zuText/i.test(k),
      "un jour d'un mois clos ne doit pas changer de VMA sans refus").toBe(true);
  });
});
