// ROUGE VOULU : le Verlauf montre des noms de domaine techniques (« plan », « NOTIFICATIONS », « smart », « zeitbefund » …) dans la liste, le filtre « Bereich » et le CSV — à verdir par la correction dans src/modules/verlauf/components/VerlaufView.jsx (DOMAENE_LABEL / DOMAENE_IC, l. 59-71)
// ============================================================
//  PARCOURS 070 (Geschäftsführung · Verlauf), 11.11.2026.
//
//  JOUÉ AU NAVIGATEUR : GF → Protokoll & Archiv → Verlauf. Les lignes
//  portent l'en-tête « • NOTIFICATIONS Mitteilungen gesendet » ; le CSV
//  (« Verlauf_2026-11-11.csv ») écrit Bereich = « smart ». Le filtre
//  « Bereich » liste ces mêmes identifiants. Le libellé vient de
//  `DOMAENE_LABEL` (VerlaufView.jsx:59) : `dLabel(d)` rend l'id tel quel
//  quand il manque — « aucun domaine ne peut disparaître », mais il se lit
//  alors en code interne.
//
//  Les domaines exigés ici sont ceux que l'app ÉCRIT réellement au journal
//  (`logEreignis({ domaene: … })` dans src, hors bancs — compté au
//  11.11.2026 : plan ×30, stammdaten ×18, zeitbefund ×15, projekte ×14,
//  einsatzsteuerung ×10, audit, notifications, erfahrung, dispoteam,
//  datencenter, kette) plus « smart » (BILANZ_DOMAENE,
//  modules/smart/bilanzRepository.js:27, vu dans le CSV).
//
//  Le banc EXÉCUTE la table de l'écran (le littéral, évalué) et la fonction
//  `dLabel` telle qu'elle est écrite : pas d'opinion sur la forme du code.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { BILANZ_DOMAENE } from "../../modules/smart/bilanzRepository.js";

const SRC = readFileSync(new URL("../../modules/verlauf/components/VerlaufView.jsx", import.meta.url), "utf8");
function objekt(name) {
  const i = SRC.indexOf(`const ${name} = {`);
  if (i < 0) throw new Error(name + " introuvable");
  const debut = SRC.indexOf("{", i); let tiefe = 0, j = debut;
  for (; j < SRC.length; j++) { if (SRC[j] === "{") tiefe++; else if (SRC[j] === "}" && --tiefe === 0) break; }
  return new Function("return (" + SRC.slice(debut, j + 1) + ");")();
}
const LABEL = objekt("DOMAENE_LABEL");
const dLabel = (d) => LABEL[d] || d || "—";   // = VerlaufView.jsx (tt est l'identité : la maison ne parle qu'allemand)

const GESCHRIEBEN = ["plan", "stammdaten", "zeitbefund", "projekte", "einsatzsteuerung", "audit", "notifications",
  "erfahrung", "dispoteam", "datencenter", "kette", BILANZ_DOMAENE];

describe("P070-03 · chaque domaine écrit au journal a un nom allemand dans le Verlauf", () => {
  for (const d of GESCHRIEBEN) {
    it(`« ${d} » se lit en allemand, pas en identifiant`, () => {
      const l = dLabel(d);
      expect(l, `dLabel(${d})`).not.toBe(d);
      expect(l).toMatch(/^[A-ZÄÖÜ]/);
    });
  }
  it("les noms déjà là ne bougent pas", () => {
    expect(dLabel("planung")).toBe("Einsatzplanung");
    expect(dLabel("lohn")).toBe("Lohn");
  });
});
