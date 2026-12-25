// Audit métier 10.11.2026 · tank-fuhrpark m8 — « Aktueller Fahrer (sofort) » changeait le conducteur dès la sélection,
// sans confirmation. Le geste demande maintenant « Fahrer sofort wechseln? » (frage, pas de fenêtre système) et le
// toast nomme le véhicule et le nouveau conducteur.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path"; import { fileURLToPath } from "node:url";

const src = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../components/FuhrparkBereich.jsx"), "utf8");
const i = src.indexOf("const tuZuordnen = async");
const block = src.slice(i, src.indexOf("const periodeSpeichern", i));

describe("audit 10.11 tank m8 — changer le conducteur se confirme", () => {
  it("frage() AVANT l'écriture, abandon = rien n'est écrit", () => {
    const f = block.indexOf('if (!await frage({ folgen: fo, titel: tt("Fahrer sofort wechseln?")');
    expect(f).toBeGreaterThan(0);
    expect(f).toBeLessThan(block.indexOf("setBusy(true)"));
    expect(f).toBeLessThan(block.indexOf("await ruf(null)"));
    expect(block).not.toMatch(/window\.confirm|confirm\(/);
  });
  it("le toast nomme le véhicule et le conducteur", () => {
    expect(block).toMatch(/tt\("Zuordnung gespeichert"\) \+ ` · \$\{f\.kennzeichen\} → \$\{neuName\}`/);
  });
});
