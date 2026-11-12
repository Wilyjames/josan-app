// P094-06 (parcours 094, lu au code, écran du Mitarbeiter) : « 2,5 » tapé dans la Menge de la feuille
// Baustellen-QR ou dans « Angenommen » (Übergabe « Nur teilweise ») devenait 25 — un <input type="number">
// avale la virgule. Attendu : le champ de la maison, ZahlFeld (virgule allemande).
// Banc de lecture de source écrit par M2.ouv-p076-100 (11.11.2026) : rouge sur 2a8b95bc09, vert sur la prod ce9a01c266.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lies = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8");

describe("P094-06 · Mitarbeiter, Material — la Menge garde sa virgule", () => {
  it("BaustellenQr : la Menge d'un article est un ZahlFeld, pas un input type=number", () => {
    const q = lies("modules/material/components/BaustellenQr.jsx");
    expect(q).toMatch(/import ZahlFeld from/);
    expect(q).toMatch(/<ZahlFeld className="inp" style=\{\{ width: "6\.5em" \}\} min="0" max=\{frei\}/);
    expect(q).not.toMatch(/type="number"/);
  });
  it("MaterialMaBereich : « Angenommen » (Übergabe teilweise) est un ZahlFeld", () => {
    const m = lies("modules/material/components/MaterialMaBereich.jsx");
    const z = m.split("\n").find((l) => l.includes('tt("Angenommen")')) || "";
    expect(z).toMatch(/<ZahlFeld className="inp cell r w-menge"/);
    expect(z).not.toMatch(/type="number"/);
  });
});
