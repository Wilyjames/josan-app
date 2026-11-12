// ============================================================
//  26.10.2026 · ORDRE DE LE PROPRIÉTAIRE — « le circuit carburant … doit être
//  optimisé ». LU DANS LE CODE : au Leitstand, « Annehmen » et « Ablehnen »
//  ne prenaient leur verrou (`setBusy(true)`) qu'APRÈS la boîte de
//  confirmation. Un double clic rapide ouvrait donc deux boîtes sur la même
//  demande — deux « Ja, freigeben » possibles, le second finissant en toast
//  rouge. Le motif est celui que LeitstandRueckzahlungen.jsx a déjà fermé
//  (« le verrou se prend AVANT la boîte ») : un verrou d'entrée, tenu dans un
//  `ref` (il ne dépend pas d'un rendu), rendu à la sortie quoi qu'il arrive.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../components/LeitstandAnfragen.jsx", import.meta.url), "utf8");
const geste = (name) => SRC.slice(SRC.indexOf(`  const ${name} = async () => {`),
  SRC.indexOf("\n  };", SRC.indexOf(`  const ${name} = async () => {`)) + 5);

describe("Freigabe : un double clic, une seule question", () => {
  it("le verrou d'entrée vit dans un ref", () => {
    expect(SRC).toMatch(/const laeuftRef = useRef\(false\);/);
  });
  for (const name of ["tuAnnehmen", "tuAblehnen"]) {
    it(`${name} prend le verrou avant la boîte et le rend en finally`, () => {
      const g = geste(name);
      expect(g).toMatch(new RegExp(`const ${name} = async \\(\\) => \\{ if \\(laeuftRef\\.current\\) return; laeuftRef\\.current = true; try \\{`));
      expect(g.indexOf("laeuftRef.current = true")).toBeLessThan(g.indexOf("await frage("));
      expect(g).toMatch(/setBusy\(false\); \} finally \{ laeuftRef\.current = false; \}\n {2}\};$/);
    });
  }
});
