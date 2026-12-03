// ============================================================
//  M9 (03.12) — MINI-LOT KRAFTSTOFF : les deux rouges pré-existants.
//   ① n286 ⑬ : lexofficeStatus.js écrivait ses montants à la main (« toFixed(2).replace + " €" ») — le montant passe
//      par euro() (lib/format.js) : même texte sous 1 000 €, et le séparateur des milliers au-delà.
//   ② agenten-responsive-planung (b) : les neuf `minWidth: 0` en ligne de la Kontrolle « Stellvertretend » passent à
//      belegDatei.css, bornés à la section (data-anker) — même effet, aucun autre écran.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as L from "../lexofficeStatus.js";

const lies = (f) => readFileSync(f, "utf8");

describe("① lexofficeStatus : le montant par euro()", () => {
  it("freigabeText : même texte qu'hier sous 1 000 €, milliers au-delà, cent arrondi", () => {
    expect(L.freigabeText({ betrag_aktuell: "7.5", beleg_datum: "2026-01-02", datei_ids: ["x"] })).toBe("7,50 € · Belegdatum 02.01.2026 · 1 Anhang");
    expect(L.freigabeText({ betrag_aktuell: 1234.5, beleg_datum: "2026-01-02", datei_ids: [] })).toBe("1.234,50 € · Belegdatum 02.01.2026 · 0 Anhänge");
    expect(L.freigabeText({ betrag_aktuell: null, datei_ids: [] })).toBe("— · Belegdatum — · 0 Anhänge");
  });
  it("aucune concaténation d'euro ne reste dans le fichier", () => {
    expect(lies("src/modules/kraftstoff/lexofficeStatus.js")).not.toMatch(/\+\s*" €"/);
  });
});

describe("② Kontrolle Stellvertretend : min-width:0 dans la feuille du module, plus dans le JSX", () => {
  const jsx = lies("src/modules/kraftstoff/components/BelegStellvertretend.jsx");
  const feuille = lies("src/modules/kraftstoff/components/belegDatei.css");
  it("plus un `minWidth: 0` dans un style={{…}} du composant", () => {
    expect([...jsx.matchAll(/style=\{\{[^}]*?\bminWidth\s*:\s*0/g)]).toHaveLength(0);
  });
  it("la feuille porte la règle, bornée à la section, pour les cinq cibles d'hier", () => {
    const S = '[data-anker="kraftstoff.beleg-stellvertretend-kontrolle"]';
    for (const ziel of [" .sec-b>div>label.lbl", " .kf-item[data-zeile]", " .kf-item-z", ' .hint[data-teil="datei"]', ' details[data-teil="pruefdetails"]'])
      expect(feuille).toContain(S + ziel);
    expect(feuille).toMatch(/details\[data-teil="pruefdetails"\]\{min-width:0\}/);
    expect(jsx).toContain('<section className="sec" data-anker="kraftstoff.beleg-stellvertretend-kontrolle">');
    expect(jsx).toContain('import "./belegDatei.css"');
  });
});
