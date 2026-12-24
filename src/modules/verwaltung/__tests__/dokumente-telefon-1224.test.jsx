// 24.12.2026 — Dokumente et Stundenlöhne au téléphone : le tableau d'origine (une ligne par personne, qui glisse), les deux réglages ouverts, chaque champ nommé.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL("../../../" + p, import.meta.url), "utf8");
const VW = lies("modules/verwaltung/components/VerwaltungBereich.jsx"), PF = lies("modules/verwaltung/components/PlansperreJeFunktion.jsx");
const APP = lies("legacy/App.jsx"), CSS = lies("styles/refonte/lohn.js");

describe("Dokumente au téléphone", () => {
  it("le registre et la Plansperre restent ouverts, comme avant (ordre du Chef, 24.12.)", () => {
    expect(PF).not.toMatch(/useStammFalten|FALTEN/);
    expect(VW.match(/data-anker="verwaltung\.dokumenttypen"/g)).toHaveLength(1);
  });
  it("« + Typ » ouvre la section avant le formulaire", () => expect(VW).toMatch(/onClick=\{\(e\) => \{ hinMelden\(e\.currentTarget\); setForm\(\{ name: ""/));
  it("dit combien de documents sont là, et chaque document absent garde sa ligne", () => {
    expect(VW).toContain('data-testid="uebersicht-vorhanden"');
    expect(VW).not.toContain("abw-md");
  });
  it("l'Übersicht est de nouveau un tableau au téléphone : en cartes, dix-neuf libellés longs s'écrivaient les uns sur les autres", () => {
    const i = VW.indexOf('data-anker="verwaltung.uebersicht">'), teil = VW.slice(i, VW.indexOf("</table>", i));
    expect(i).toBeGreaterThan(0);
    expect(teil).toContain('<div className="table-scroll" style');
    expect(teil).not.toMatch(/ts-karten|tbl-karten|data-lbl/);
  });
});

describe("Stundenlöhne au téléphone", () => {
  it("chaque champ de prix porte son nom", () => {
    const zellen = APP.match(/<td[^>]*><(TarifFeld|StundenlohnFeld)\b[^>]*className="inp cell lohn"/g) || [];
    expect(zellen).toHaveLength(5);
    for (const z of zellen) expect(z).toContain("data-lbl=");
  });
  it("la grille ne vaut qu'à l'écran et jusqu'à 620 px", () => {
    const i = CSS.indexOf("24.12 · A6 : Stundenlöhne");
    expect(i).toBeGreaterThan(0);
    expect(CSS.slice(i)).toMatch(/^[^@]*@media screen and \(max-width:620px\)\{/);
    expect(CSS.slice(i)).not.toMatch(/!important/);
  });
});
