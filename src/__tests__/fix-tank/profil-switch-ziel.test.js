// FIX-TANK 08.11 · recette « cibles <44 » sur MA Profil : SPAN.mx-switch 44×26.
// Le span est le DESSIN de l'interrupteur, posé dans le bouton .mx-tgl qui reçoit le clic (toute la ligne, ≥ 44 px).
// Le rôle « switch » et aria-checked vont au bouton ; le span devient décoratif (aria-hidden) et garde aria-checked
// pour sa peau (ma-app.js : .mx-switch[aria-checked="true"]). Plus de contrôle interactif imbriqué dans un bouton.
// Mutant : le role="switch" remis sur le span → ROUGE.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const SRC = readFileSync(fileURLToPath(new URL("../../modules/ma-profil/ProfilMaquette.jsx", import.meta.url)), "utf8");

function pruefe(src) {
  const knoepfe = src.match(/<button className="mx-tgl"[^>]*>/g) || [];
  const spans = src.match(/<span className="mx-switch"[^>]*\/>/g) || [];
  return knoepfe.length >= 2 && spans.length === knoepfe.length
    && knoepfe.every((k) => /role="switch"/.test(k) && /aria-checked=\{/.test(k))
    && spans.every((s) => /aria-hidden="true"/.test(s) && !/role=/.test(s));
}

describe("Profil · interrupteurs : le bouton est le switch, le dessin est décoratif", () => {
  it("chaque .mx-tgl porte role=switch + aria-checked ; chaque .mx-switch est aria-hidden, sans rôle", () => {
    expect(pruefe(SRC)).toBe(true);
  });
  it("mutant : role=switch remis sur le span, ROUGE", () => {
    expect(pruefe(SRC.replace('<span className="mx-switch" aria-hidden="true"', '<span className="mx-switch" role="switch"'))).toBe(false);
  });
  it("mutant : le bouton sans aria-checked, ROUGE", () => {
    expect(pruefe(SRC.replace(/(<button className="mx-tgl" role="switch") aria-checked=\{[^}]*\}/, "$1"))).toBe(false);
  });
});
