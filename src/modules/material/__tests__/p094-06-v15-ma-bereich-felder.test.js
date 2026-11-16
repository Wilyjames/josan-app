// ============================================================
//  11.11.2026 · P094-06 et V-15 — écran du Mitarbeiter (MaterialMaBereich).
//  P094-06 (bus …r17b…zey6) : « ◐ Nur teilweise » › « Angenommen » était un
//    `type="number"` : en de-DE la virgule disparaît, « 2,5 » devient 25.
//    Attendu : le champ de la maison (ZahlFeld), qui lit « 2,5 » = 2.5.
//  V-15 (bus …r17b…zmju) : le formulaire de retour montrait le champ fichier
//    natif du navigateur, en anglais (« Choose File / No file chosen »).
//    Attendu : un bouton allemand de la maison + le nom du fichier choisi.
//  Le dépôt n'a ni jsdom ni testing-library : preuve sur la SOURCE (comme
//  n°288, n°291), plus la lecture de ZahlFeld.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zahlAusDe } from "../../../lib/format.js";

const src = readFileSync(new URL("../components/MaterialMaBereich.jsx", import.meta.url), "utf8");
const zeile = (muster) => src.split("\n").find((l) => muster.test(l)) || "";

describe("P094-06 · « Angenommen » lit la virgule allemande", () => {
  it("le champ « Angenommen » est un ZahlFeld, pas un type=number", () => {
    const l = zeile(/tt\("Angenommen"\)/);
    expect(l).toMatch(/<ZahlFeld\b/);
    expect(l).not.toMatch(/type="number"/);
  });
  it("aucun type=number ne reste sur l'écran du Mitarbeiter", () => {
    expect(src).not.toMatch(/type="number"/);
  });
  it("« 2,5 » se lit 2.5 (la règle que ZahlFeld applique)", () => {
    expect(zahlAusDe("2,5")).toBe(2.5);
  });
});

describe("V-15 · le champ fichier du retour parle allemand", () => {
  it("l'input fichier du retour est caché, un bouton de la maison et le nom du fichier le remplacent", () => {
    const i = src.indexOf('tt("Foto des zurückgegebenen Materials")');
    expect(i).toBeGreaterThan(0);
    const bloc = src.slice(i, i + 1200);
    const input = (bloc.match(/<input[^>]*type="file"[^>]*>/) || [""])[0];
    expect(input).toMatch(/\bhidden\b/);
    expect(bloc).toMatch(/Foto aufnehmen oder wählen/);
    expect(bloc).toMatch(/foto\.name/);
    expect(bloc).toMatch(/Kein Foto gewählt/);
  });
});
