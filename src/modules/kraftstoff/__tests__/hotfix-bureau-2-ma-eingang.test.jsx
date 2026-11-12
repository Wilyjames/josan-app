// ============================================================
//  HOTFIX BUREAU ② (le propriétaire 11.11 13:45Z) — « Neu von Mitarbeitern » :
//  « ici on doit pouvoir scrollen » ; Tag / KW / Monat au lieu de groupes par
//  Baustelle avec la KW répétée. Données fictives.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { maEingangNachZeit } from "../zeitOrdnung.js";
import KraftstoffMaEingang, { MA_EINGANG_HOEHE } from "../components/KraftstoffMaEingang.jsx";

const E = [
  { id: "ma:1", baustelle: "Baustelle Nord", datum: "2026-11-12", titel: "Testa Eins", meta: ["12,00 €", "Anfrage"] },
  { id: "mb:2", baustelle: "Baustelle Süd", datum: "2026-11-11T09:00:00Z", titel: "Testb Zwei", meta: ["30,00 €", "Tankbeleg eingereicht"] },
  { id: "ma:3", baustelle: "baustelle nord", datum: "2026-11-03", titel: "Testc Drei", meta: [] },
];

describe("② Neu von Mitarbeitern", () => {
  it("par jour : le plus ancien d'abord, un en-tête par jour, la KW n'est plus répétée par Baustelle", () => {
    expect(maEingangNachZeit(E, "tag").map((g) => [g.label, g.anzahl])).toEqual([["Di 03.11.2026", 1], ["Mi 11.11.2026", 1], ["Do 12.11.2026", 1]]);
    expect(maEingangNachZeit(E, "kw").map((g) => [g.label, g.anzahl])).toEqual([["KW 45 · 02.11.–08.11.2026", 1], ["KW 46 · 09.11.–15.11.2026", 2]]);
  });
  it("le filtre Baustelle de la vue (sa clef) s'applique, la période non", () => {
    expect(maEingangNachZeit(E, "monat", { baustelle: "baustelle nord" }).map((g) => g.anzahl)).toEqual([2]);
  });
  it("la liste défile dans une hauteur bornée ; la Baustelle est sur chaque ligne", () => {
    const html = renderToStaticMarkup(createElement(KraftstoffMaEingang, { eintraege: E, titel: "Neu von Mitarbeitern", leer: "—" }));
    expect(html).toContain('data-anker="kraftstoff.ma-eingang-liste"');
    expect(html).toMatch(/max-height:min\(55vh, 560px\);overflow-y:auto/);
    expect(MA_EINGANG_HOEHE).toBe("min(55vh, 560px)");
    expect(html).toContain("Baustelle Süd");
    expect(html).toContain("kraftstoff.ma-eingang-ordnung");
  });
  it("le Leitstand monte ce panneau à la place du panneau commun non défilant", () => {
    const s = readFileSync(new URL("../components/KraftstoffLeitstand.jsx", import.meta.url), "utf8");
    expect(s).toMatch(/<KraftstoffMaEingang eintraege=\{ar\.maAnfragen\}/);
    expect(s).not.toMatch(/<MaAnfragen /);
  });
});
