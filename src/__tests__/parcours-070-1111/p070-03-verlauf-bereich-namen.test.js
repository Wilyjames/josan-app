// P070-03 (parcours 070, 11.11.2026) — repris par rev-verlauf, vert. Le banc d'origine
// (`.rouge`) lisait l'objet `DOMAENE_LABEL` dans le TEXTE de VerlaufView.jsx ; la table vit
// depuis rev-verlauf V1 dans `modules/verlauf/bereiche.js` : ce banc APPELLE la fonction que
// l'écran (dLabel), le filtre « Bereich » et le CSV appellent — aussi strict, sur le comportement.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { BILANZ_DOMAENE } from "../../modules/smart/bilanzRepository.js";
import { bereichName } from "../../modules/verlauf/bereiche.js";

const SRC = readFileSync(new URL("../../modules/verlauf/components/VerlaufView.jsx", import.meta.url), "utf8");
const dLabel = (d) => bereichName(d);   // = VerlaufView.jsx (tt est l'identité : la maison ne parle qu'allemand)

const GESCHRIEBEN = ["plan", "stammdaten", "zeitbefund", "projekte", "einsatzsteuerung", "audit", "notifications",
  "erfahrung", "dispoteam", "datencenter", "kette", BILANZ_DOMAENE];
const ERWARTET = { plan: "Einsatzplanung",   // P100-05 : plan et planung = un seul Bereich (le parcours 070 proposait « Wochenplan »)
   stammdaten: "Stammdaten", zeitbefund: "Zeiterfassung", projekte: "Projekte",
  einsatzsteuerung: "Einsatzsteuerung", audit: "Audit", notifications: "Mitteilungen", erfahrung: "Erfahrung",
  dispoteam: "Dispo-Team", datencenter: "Datencenter", kette: "Ketten", smart: "Aufgaben (Smart)" };

describe("P070-03 · chaque domaine écrit au journal a un nom allemand dans le Verlauf", () => {
  it("l'écran passe bien par cette table", () => {
    expect(SRC).toContain("const dLabel = (d) => bereichName(d, tt);");
  });
  for (const d of GESCHRIEBEN) {
    it(`« ${d} » se lit en allemand, pas en identifiant`, () => {
      const l = dLabel(d);
      expect(l, `dLabel(${d})`).not.toBe(d);
      expect(l).toMatch(/^[A-ZÄÖÜ]/);
      expect(l).toBe(ERWARTET[d]);
    });
  }
  it("les noms déjà là ne bougent pas", () => {
    expect(dLabel("planung")).toBe("Einsatzplanung");
    expect(dLabel("lohn")).toBe("Lohn");
  });
});
