// MA-3 23.12 — après le retrait d'un Antrag, un seul état se lit ; un refus d'envoi garde sa largeur au téléphone.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(p, "utf8");
describe("Antrag zurückgezogen : un seul état", () => {
  const css = lies("src/modules/ma-design/ma-shell.css");
  const zeile = css.split("\n").find((l) => l.startsWith('.antr-item:has([data-anker="ma-antrag-zurueckgezogen"])')) || "";
  it("les ancres masquées existent encore dans les écrans", () => {
    const quellen = ["src/legacy/App.jsx", "src/modules/abwesenheit/components/MaAntragAktionen.jsx", "src/modules/abwesenheit/components/MaAuNachreichen.jsx", "src/modules/abwesenheit/components/MaAntragZurueckziehen.jsx", "src/modules/maTeamB1/GesendetBlatt.jsx"].map(lies).join("\n");
    for (const a of ['data-anker="ma-antrag-status"', 'data-anker="ma-antrag-info"', 'data-testid="ma-au-nachreichen"', 'data-anker="ma-antrag-zurueckgezogen"']) { expect(zeile).toContain(`[${a}]`); expect(quellen).toContain(a); }
    expect(quellen).toContain("antr-item"); expect(quellen).toContain("mx-steps2"); expect(zeile).toContain(".mx-steps2{display:none}");
  });
  it("au téléphone, le refus passe au-dessus du bouton", () => {
    expect(lies("src/modules/ma-einreichen/ma-c2-host.css")).toMatch(/@media \(max-width:767px\)\{[^\n]*#wferr:not\(\[hidden\]\)\)\{flex-wrap:wrap\}/);
  });
});
