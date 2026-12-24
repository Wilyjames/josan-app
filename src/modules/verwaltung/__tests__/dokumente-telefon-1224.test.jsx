// 24.12.2026 — Dokumente et Stundenlöhne au téléphone : une carte par personne, les deux réglages repliés, chaque champ nommé.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL("../../../" + p, import.meta.url), "utf8");
const VW = lies("modules/verwaltung/components/VerwaltungBereich.jsx"), PF = lies("modules/verwaltung/components/PlansperreJeFunktion.jsx");
const APP = lies("legacy/App.jsx"), CSS = lies("styles/refonte/lohn.js");

describe("Dokumente au téléphone", () => {
  it("replie le registre et la Plansperre, et rien d'autre", () => {
    expect(PF).toContain(`{ in: ".kf-lt", was: '[data-anker="verwaltung.dokumenttypen"],[data-anker="verwaltung.plansperre-je-funktion"]' }`);
    expect(PF).toContain("useStammFalten(marke, 0, FALTEN)");
    expect(VW.match(/data-anker="verwaltung\.dokumenttypen"/g)).toHaveLength(1);
  });
  it("« + Typ » ouvre la section avant le formulaire", () => expect(VW).toMatch(/onClick=\{\(e\) => \{ hinMelden\(e\.currentTarget\); setForm\(\{ name: ""/));
  it("dit combien de documents sont là : un document absent n'a pas de ligne au téléphone", () => {
    expect(VW).toContain('data-testid="uebersicht-vorhanden"');
    expect(VW).toContain('className={jeTyp.has(t.id) ? undefined : "abw-md"}');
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
