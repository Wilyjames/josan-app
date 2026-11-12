// VERT depuis le wagon m2/zero-pr-lohn-f-01-1111 (LohnBereich.jsx:140 euro(rund2(x))) ; ROUGE sur la prod 32b/32c (213,52 €). Banc profil m2/p-lohn-f-1111, assertions inchangées.
// Banc mesuré : 10:57 h × 19,50 €/h = 213,525 € → la ligne du Mitarbeiter dit 213,53 € (rund2, demi vers le haut,
// règle BLANC-O4-PAIE-04), la ligne de détail dit 213,52 € ; son « Gesamt » dit 226,81 € alors que 213,52 + 13,28 = 226,80.
// Cause : src/modules/lohn/components/LohnBereich.jsx:140 `const eur = (x) => euro(Math.round((+x || 0) * 100) / 100);`
// (arrondi binaire) au lieu de `rund2` (lib/format.js:42), l'unique arrondi d'argent (lib/lohn.js#geldLinie).
// Le banc EXÉCUTE la ligne livrée (extraite de la source) et la compare à l'arrondi de la maison.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { euro, rund2 } from "../../lib/format.js";
import { geldLinie, einsatzAnzeigeTotal } from "../../lib/lohn.js";

const QUELLE = fs.readFileSync(path.join(process.cwd(), "src/modules/lohn/components/LohnBereich.jsx"), "utf8");
const zeile = QUELLE.split("\n").find((z) => /^const eur = \(x\) =>/.test(z));
const eurLivre = new Function("euro", "rund2", zeile.replace(/^const eur = /, "return ").replace(/;\s*$/, ""))(euro, rund2);

describe("PR-lohn-f-01 — la ligne de détail arrondit comme la paie", () => {
  it("témoin vert : un montant rond s'écrit pareil", () => {
    expect(eurLivre(150)).toBe(euro(150));
  });
  it("213,525 € (10:57 h × 19,50 €/h) s'affiche 213,53 €, comme la ligne du Mitarbeiter", () => {
    const grund = (657 / 60) * 19.5;
    expect(euro(geldLinie(grund))).toBe("213,53 €");
    expect(eurLivre(grund)).toBe("213,53 €");   // ROUGE : 213,52 €
  });
  it("le Gesamt d'une ligne est la somme de ce que la ligne affiche (n°230)", () => {
    const L = { grund: (657 / 60) * 19.5, zuschlaege: { list: [{ name: "Überstundenzuschlag", eur: 2.95 * 18 * 0.25 }] } };
    const angezeigt = rund2(Number(eurLivre(L.grund).replace(/[^\d,]/g, "").replace(",", ".")) + 13.28);
    expect(angezeigt).toBe(einsatzAnzeigeTotal(L));   // ROUGE : 226,80 contre 226,81
  });
  it("même faute sur le 77,165 € de la règle écrite (14,03 €/h × 330 min)", () => {
    expect(eurLivre(14.03 * 5.5)).toBe("77,17 €");   // ROUGE : 77,16 €
  });
});
