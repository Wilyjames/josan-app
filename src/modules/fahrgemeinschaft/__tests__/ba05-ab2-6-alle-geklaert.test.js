// BA-05 · VT2609 AB2-6 : un cas FG clarifié au-delà des 8 derniers restait
// sans chemin de retour (liste coupée à 8). Un écran se prouve par sa source.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
const SRC = readFileSync(new URL("../components/FgProbleme.jsx", import.meta.url), "utf8");
it("au-delà de 8 cas clarifiés, l'écran offre « alle » et la liste entière garde ↺", () => {
  expect(SRC).toMatch(/geklaert\.length > 8 && <button[^>]*data-anker="fg-problem-alle-geklaert"/);
  expect(SRC).toMatch(/\(alleGeklaert \? geklaert : geklaert\.slice\(-8\)\)\.slice\(\)\.reverse\(\)\.map/);
  expect(SRC).not.toMatch(/\{geklaert\.slice\(-8\)\.reverse\(\)\.map/);
});
