// ROUGE VOULU (audit transverse 11.11 ; ancien constat AUDIT-BUSINESS-2026-10-30 « 37 #5 ») :
// src/components/FaulerBildschirm.jsx ~l.150 affiche, pour une erreur qui n'est pas un chunk,
// `String(fehler.message)` : le texte JS brut en anglais (« Cannot read properties of
// undefined… ») dans une app 100 % allemande. lib/fehlerKlartext.js donne la phrase allemande.
// À verdir : afficher fehlerKlartext(fehler) ; l'original part en console.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const lire = (f) => readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..", f), "utf8");

describe("T-11 · FaulerBildschirm n'affiche pas le message JS brut", () => {
  it("pas de String(fehler.message) à l'écran", () => {
    expect(lire("components/FaulerBildschirm.jsx")).not.toMatch(/String\(\(fehler && fehler\.message\) \|\| fehler\)/);
  });
});
