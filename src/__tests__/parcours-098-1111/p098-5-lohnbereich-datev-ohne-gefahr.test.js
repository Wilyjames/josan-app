// P098-5 (part lot K) : les deux questions « Datei jetzt erstellen » du DATEV-Export dans
// LohnBereich.jsx ne sont pas des suppressions — FrageHost.jsx:67 met le danger par défaut,
// donc chaque appel doit porter `gefahr: false`. La Freigabe (gefahr: true exprès) reste intacte.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const quelle = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
const zeilen = quelle.split("\n");

describe("P098-5 · DATEV-Export sans corbeille ni bouton rouge", () => {
  const treffer = zeilen.map((z, i) => [z, i]).filter(([z]) => z.includes('okLabel: tt("Datei jetzt erstellen")'));

  it("deux boîtes « Datei jetzt erstellen »", () => {
    expect(treffer.length).toBe(2);
  });

  it("chacune porte gefahr: false sur la même ligne que son okLabel", () => {
    for (const [z] of treffer) expect(z).toMatch(/okLabel: tt\("Datei jetzt erstellen"\), gefahr: false\b/);
  });

  it("aucune question de LohnBereich ne passe gefahr: false ailleurs que ces deux-là, la Freigabe garde gefahr: true", () => {
    expect((quelle.match(/gefahr: false/g) || []).length).toBe(2);
    expect(quelle).toMatch(/gefahr: true/);
  });
});
