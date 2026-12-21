// ============================================================
//  LENTEUR 06.11 · POINT 1 (bundle) — 15 ÉCRANS SORTIS DU CHEMIN CRITIQUE.
//  Mesure (graphe rolldown de 0da52d588) : ce que ces imports d'App étaient
//  SEULS à tirer ≈ 0,7 Mo de code transformé (DurchfuehrungBoard 152k,
//  Zeiterfassung 115k, FahrzeugProtokollSheet 106k dont 77k node_modules…).
//  Ils deviennent `faul(() => import(...))` (Suspense + barrière d'erreur +
//  rechargement d'un chunk périmé). La Lage (accueil de chaque profil Dispo)
//  reste statique. Jetons App.jsx (coordinateur, 06.11) : 160, 203, 214, 225,
//  252, 294, 367, 438, 519, 520, 527, 531, 597. 348 (SchichtDetail) et 570
//  (MonatsAbschluss) restent statiques : les bancs b4-…-phase-b et s79 figent
//  leur `import … from` (fichiers d'autres lots, non modifiés).
//  Banc de graphe : scripts/lenteur/bundle-faul.mjs (build réel).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const APP = fs.readFileSync(path.join(ROOT, "src/legacy/App.jsx"), "utf8");
export const FAUL = Object.freeze([
  ["AssistentPanel", "../modules/einsatzsteuerung/components/AssistentPanel.jsx", 160],
  ["DurchfuehrungBoard", "../modules/durchfuehrung/components/DurchfuehrungBoard.jsx", 203],
  ["Zeiterfassung", "../modules/zeitbefund/components/Zeiterfassung.jsx", 214],
  ["LageMitarbeiter", "../modules/smart/components/LageMitarbeiter.jsx", 225],
  ["KatalogSchirm", "../modules/smart/components/KatalogSchirm.jsx", 225],
  ["DossierSchirm", "../modules/smart/components/DossierSchirm.jsx", 252],
  ["BueroPersonal", "../modules/lohn/components/BueroPersonal.jsx", 294],
  ["ImportVorschau", "../modules/einsatzsteuerung/components/ImportVorschau.jsx", 367],
  ["FahrzeugProtokollSheet", "../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx", 438],
  ["SaatPanel", "../modules/einsatzsteuerung/components/SaatPanel.jsx", 519],
  ["GeoLauf", "../modules/einsatzsteuerung/components/GeoLauf.jsx", 520],
  ["AdressenErfassen", "../modules/einsatzsteuerung/components/AdressenErfassen.jsx", 527],
  ["VertragsWochenstunden", "../modules/lohn/components/VertragsWochenstunden.jsx", 531],
  ["LagerAbgleich", "../modules/material/components/LagerAbgleich.jsx", 597],
]);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const zeilen = APP.split("\n");

describe("lenteur · point 1 · écrans à la demande", () => {
  it("App.jsx garde 22520 lignes (remplacements purs)", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  for (const [name, pfad, zeile] of FAUL) {
    it(`${name} : plus d'import statique, faul() à la ligne ${zeile}`, () => {
      expect(APP).not.toMatch(new RegExp(`import ${name} from "${esc(pfad)}"`));
      expect(zeilen[zeile - 1]).toMatch(new RegExp(`const ${name}=faul\\(\\(\\)=>import\\("${esc(pfad)}"\\)\\);`));
      expect(APP.match(new RegExp(`\\b${name}\\b`, "g")).length).toBeGreaterThan(1);   // toujours rendu quelque part
    });
  }
  it("la Lage (accueil Dispo) reste statique", () => {
    expect(APP).toMatch(/import LageSchirm from "\.\.\/modules\/smart\/components\/Lage\.jsx";/);
  });
  it("faul est importé dans App.jsx", () => {
    expect(APP).toMatch(/import \{ faul \} from "\.\.\/components\/FaulerBildschirm\.jsx";/);
  });
  it("chaque cible a un export par défaut (faul rend le défaut)", () => {
    for (const [, pfad] of FAUL) {
      const src = fs.readFileSync(path.join(ROOT, "src/legacy", pfad), "utf8");
      expect(src, pfad).toMatch(/export default /);
    }
  });
});
