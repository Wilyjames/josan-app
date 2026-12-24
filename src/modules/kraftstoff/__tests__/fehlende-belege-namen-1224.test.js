// A4 24.12 (Chef : « tu me les remets ») : la bande rouge nomme les personnes sans Tankbeleg, quelle que soit la clé ressourcen:info_1223.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
it("die rote Zeile « Tankbelege FEHLEN » nennt die Personen, ohne Schalter", () => {
  const s = readFileSync(new URL("../components/KraftstoffLeitstand.jsx", import.meta.url), "utf8");
  expect(s).toContain('{personen.slice(0, 4).join(", ")}'); expect(s).not.toContain("infoAn(");
});
