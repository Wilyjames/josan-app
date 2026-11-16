// Audit métier 10.11.2026 · ecrans-roles m7 — Datencenter à 412 px : le bouton « Hausb… », à droite de la recherche,
// était coupé : la barre de recherche était traitée comme une bande d'onglets qui défile. Elle passe à la ligne.
// (Mesuré au navigateur 412×915 : bouton 29→193 px dans une barre 25→387, scrollWidth = clientWidth.)
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path"; import { fileURLToPath } from "node:url";
const __dirname = dirname(fileURLToPath(import.meta.url));   // 11.11 rev : module ES — `__dirname` se déclare (eslint no-undef), le chemin lu reste le même
import { REFONTE_SZENE_CSS } from "../../../styles/refonte/szene.js";

const dc = readFileSync(resolve(__dirname, "../components/DatencenterView.jsx"), "utf8");

describe("audit 10.11 écrans m7 — la recherche du Datencenter tient au téléphone", () => {
  it("la barre de recherche porte sa propre classe", () => {
    expect(dc).toMatch(/<div className="kf-lt-akt dz-leiste dz-suche no-print">\s*\{\/\* 04\.09\.2026, audit des champs/);
  });
  it("au téléphone elle passe à la ligne au lieu de défiler, le champ prend la ligne", () => {
    expect(REFONTE_SZENE_CSS).toMatch(/@media \(max-width:640px\),\(pointer:coarse\)\{\.shell \.content \.kf-lt-akt\.dz-leiste\.dz-suche\.no-print\{flex-wrap:wrap;overflow-x:visible/);
    expect(REFONTE_SZENE_CSS).toMatch(/\.dz-suche\.no-print>\.fsearch-bar\{flex:1 1 100%;max-width:100%\}/);
  });
});
