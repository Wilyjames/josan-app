// MOD-MAB3 6 · die als Knopf ausgezeichneten Texte (role="button", tabIndex) antworteten nur auf den Klick : mit der Tastatur
// (Büro, Schalter-Steuerung) erreichte man sie, löste aber nichts aus. Enter und Leertaste lösen jetzt dasselbe aus.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { tasteKlick } from "../../modules/maB3/tasteKlick.js";
import TankBlattKonto from "../../modules/maB3/TankBlattKonto.jsx";

const alle = (el, out = []) => { if (Array.isArray(el)) el.forEach((x) => alle(x, out)); else if (el && typeof el === "object" && el.props) { out.push(el); alle(el.props.children, out); } return out; };
const taste = (key, extra = {}) => { const z = { n: 0 }; const ziel = {}; return { z, e: { key, target: ziel, currentTarget: ziel, preventDefault: () => { z.n++; }, ...extra } }; };

describe("role=button : Enter / Leertaste", () => {
  it("tasteKlick : Enter und Leertaste lösen aus (ohne die Seite zu rollen), andere Tasten nicht", () => {
    let n = 0; const h = tasteKlick(() => { n++; });
    const a = taste("Enter"); h(a.e); expect(n).toBe(1); expect(a.z.n).toBe(1);
    const b = taste(" "); h(b.e); expect(n).toBe(2); expect(b.z.n).toBe(1);
    const c = taste("Tab"); h(c.e); expect(n).toBe(2); expect(c.z.n).toBe(0);
  });
  it("tasteKlick : eine Taste auf einem Knopf IM Element (« Senden ») öffnet nicht zusätzlich die Zeile", () => {
    let n = 0; const h = tasteKlick(() => { n++; });
    h({ key: "Enter", target: {}, currentTarget: {}, preventDefault: () => {} });
    expect(n).toBe(0);
  });
  it("Konto-Feuille : der Text « Kraftstoff » führt mit Enter in den Chat, wie der Klick", () => {
    const ziele = [];
    const knopf = alle(TankBlattKonto({ saldo: -3, bewegungen: [], onTeam: (z) => ziele.push(z) })).find((x) => x.props.role === "button");
    expect(knopf).toBeTruthy();
    expect(typeof knopf.props.onKeyDown).toBe("function");
    knopf.props.onKeyDown(taste("Enter").e);
    expect(ziele).toEqual(["kraftstoff"]);
  });
  it("Tank : jedes role=\"button\" der Seite trägt die Taste", () => {
    const q = readFileSync(fileURLToPath(new URL("../../modules/maB3/TankMa.jsx", import.meta.url)), "utf8");
    const zeilen = q.split("\n").filter((z) => /role="button"/.test(z));
    expect(zeilen.length).toBe(2);
    for (const z of zeilen) expect(z).toMatch(/onKeyDown=\{tasteKlick\(/);
  });
});
