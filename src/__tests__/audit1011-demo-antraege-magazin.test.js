// AUDIT 10.11.2026 · URLAUB M1 — les Anträge semés par la démo ne pouvaient pas être décidés (« Antrag nicht mehr
// vorhanden ») et la première saisie les effaçait : la porte (abwesenheit/repository.js, frischeListe) relit
// `state:antraege` au magasin, que la démo ne posait que dans l'état React (setAntraegeS). Le semis passe
// maintenant par l'écrivain de l'hôte (setAntraege → spiegelSchreiben) : aucun écrivain exempté de plus pour
// cette clef (banc l15 n-extracteur ③). À l'écran (5441) : « Genehmigen » sur un Urlaub semé → « Antrag
// genehmigt », sans toast « nicht mehr vorhanden ». ROUGE sur 9e51b34016.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const A = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const debut = A.indexOf("// Charge la DÉMO en local");
const effet = A.slice(debut, A.indexOf("import(\"../lib/demo/hostMagazine.demodata.js\")", debut));

describe("Urlaub M1 · les Anträge semés vivent aussi dans le magasin", () => {
  it("① le chargement de la démo pose les Anträge par l'écrivain de l'hôte, pas par l'état seul", () => {
    expect(debut).toBeGreaterThan(0);
    expect(effet).toContain("setAntraege(S.antraege||[]);");
    expect(effet).not.toContain("setAntraegeS(S.antraege||[]);");
  });
  it("② cet écrivain écrit state:antraege au magasin", () => {
    expect(A).toMatch(/const setAntraege=\(v\)=>\{[^\n]*\n\s*const ok=spiegelSchreiben\("state:antraege",n\)/);
  });
  it("③ aucun écrivain de démo exempté ne touche state:antraege", () => {
    const H = readFileSync(new URL("../lib/demo/hostMagazine.demodata.js", import.meta.url), "utf8");
    expect(H).not.toContain("state:antraege");
  });
});
