// B3 · M20 : le lien « Kraftstoff » (b[role=button] dans le texte de Tank) a une zone de clic ::after d'au moins --mx-ziel (44 px),
// sans marge négative. Contre-épreuve : la même vérification sur un CSS sans la règle (mutant) doit être ROUGE.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const B3_CSS = readFileSync(fileURLToPath(new URL("../ma-b3.css", import.meta.url)), "utf8");

const REGEL = /\.maapp \.mx-lead b\[role=button\]::after\{content:"";position:absolute;left:50%;top:50%;width:max\(100%,var\(--mx-ziel\)\);height:max\(100%,var\(--mx-ziel\)\);transform:translate\(-50%,-50%\)\}/;
const ok = (css) => REGEL.test(css) && /\.maapp \.mx-lead b\[role=button\]\{position:relative/.test(css) && !/mx-lead b\[role=button\]\{[^}]*margin:-/.test(css);

describe("M20 · Kraftstoff-Link : Ziel ≥ 44 px", () => {
  it("la règle ::after porte max(100%, var(--mx-ziel)), pas de marge négative", () => {
    expect(ok(B3_CSS)).toBe(true);
  });
  it("mutant : sans le jeton --mx-ziel, ROUGE", () => {
    expect(ok(B3_CSS.replace(/(mx-lead b\[role=button\]::after\{[^}]*)var\(--mx-ziel\)/g, "$144px"))).toBe(false);
  });
  it("mutant : la marge négative de l'ancienne version, ROUGE", () => {
    expect(ok(B3_CSS.replace(".mx-lead b[role=button]{position:relative;", ".mx-lead b[role=button]{position:relative;margin:-14px 0;"))).toBe(false);
  });
});
