// ============================================================
//  07.11.2026 · css-mobile, mineur m2 de C.rel-css.
//
//  Au téléphone (≤ 620 px), le geste « Abmelden » se replie dans le tiroir ☰
//  (mobilFein.js ①, ⑨) : la barre ne garde que l'équipe, la cloche et la loupe,
//  et le titre se lit en entier. La règle visait le bouton par sa PLACE
//  (`.mbt:last-child`) : un geste ajouté après lui, et c'est ce geste-là qui
//  disparaissait, pendant qu'« Abmelden » revenait prendre la place du titre.
//  Le bouton porte maintenant son ancre (`schale-abmelden`, comme sa voisine
//  `schale-suche-oeffnen`), et la feuille le vise par son nom.
// ============================================================
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lire = (f) => readFileSync(path.join(RACINE, f), "utf8");

describe("css-mobile m2 · « Abmelden » se replie par son nom, pas par sa place", () => {
  const app = lire("src/legacy/App.jsx");
  const css = lire("src/styles/mobilFein.js");

  it("① le bouton Abmelden de la barre porte l'ancre schale-abmelden, et elle est unique", () => {
    const knopf = app.match(/<button className="mbt"[^>]*title=\{tt\("Abmelden"\)\}[^>]*>/g) || [];
    expect(knopf.length, "un seul bouton Abmelden dans la barre").toBe(1);
    expect(knopf[0]).toMatch(/data-anker="schale-abmelden"/);
    expect((app.match(/data-anker="schale-abmelden"/g) || []).length).toBe(1);
  });

  it("② la feuille du téléphone le vise par l'ancre, plus par :last-child", () => {
    expect(css, "plus de sélecteur de place").not.toMatch(/\.mbt:last-child/);
    expect(css).toMatch(/\.mainbar-tools>\[data-anker="schale-abmelden"\][^{]*\{display:none\}/);
  });
});
