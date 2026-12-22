import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as D from "../index.js";
import * as B from "../Bauteile.jsx";
import { JETONS_CSS, BAUTEILE_CSS } from "../bauteile.css.js";

const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe("Plan 1222 · design", () => {
  const dokNeu = () => { const kinder = [{ id: "alt" }]; const weg = (k) => { const i = kinder.indexOf(k); if (i >= 0) kinder.splice(i, 1); };
    return { kinder, head: { appendChild: (k) => { weg(k); kinder.push(k); } }, getElementById: (id) => kinder.find((k) => k.id === id) || null, createElement: () => { const k = {}; k.remove = () => weg(k); return k; } }; };

  it("AUS : rien n'est posé ; AN : une seule feuille, en dernier ; de nouveau AUS : retirée", () => {
    const dok = dokNeu();
    expect(D.designSetzen({ an: () => false, dok })).toBe(false);
    expect(D.designSetzen({ an: () => { throw new Error("x"); }, dok })).toBe(false);
    expect(dok.kinder).toEqual([{ id: "alt" }]);
    expect(D.designSetzen({ an: () => true, dok })).toBe(true); dok.kinder.push({ id: "spaeter" }); D.designSetzen({ an: () => true, dok });
    expect(dok.kinder.map((k) => k.id)).toEqual(["alt", "spaeter", D.STIL_ID]);
    D.designSetzen({ an: () => false, dok });
    expect(dok.kinder.map((k) => k.id)).toEqual(["alt", "spaeter"]);
    expect(D.designSetzen({ an: () => true, dok: null })).toBe(false);
  });

  it("chaque texte se lit : ≥ 4,5 : 1 sur chaque surface, nuit et jour", () => {
    for (const t of [D.NACHT, D.TAG]) {
      for (const f of ["grund", "flaeche", "hoch"]) for (const s of ["tinte", "text", "leise", "wahl", ...D.ZUSTAENDE]) expect(kontrast(t[s], t[f]), `${t.schema} ${s} auf ${f}`).toBeGreaterThanOrEqual(4.5);
      for (const z of D.ZUSTAENDE) expect(kontrast(t[z], t[`${z}fl`]), `${t.schema} ${z} auf Fläche`).toBeGreaterThanOrEqual(4.5);
      expect(kontrast(t.haupttx, t.haupt)).toBeGreaterThanOrEqual(7);
      expect(kontrast(t.rand, t.flaeche), `${t.schema} rand`).toBeGreaterThanOrEqual(1.9);
    }
  });

  it("la feuille : pas de px sauf 1px, aucune taille sous 12, chaque jeton utilisé existe", () => {
    const css = (JETONS_CSS + BAUTEILE_CSS).replace(/url\("[^"]*"\)/g, "");
    expect((css.match(/(?<![\d.])[\d.]+px/g) || []).filter((p) => p !== "1px")).toEqual([]);
    expect(css).not.toMatch(/--fs-(xs|xxs|3xs)/);
    expect(css).not.toMatch(/text-transform:\s*uppercase/);
    const da = new Set([...css.matchAll(/(--psd-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
    expect([...new Set([...css.matchAll(/var\((--psd-[a-z0-9-]+)/g)].map((m) => m[1]))].filter((v) => !da.has(v))).toEqual([]);
    expect(css).toMatch(/prefers-reduced-motion:reduce/);
  });

  it("un état a un sens unique ; un mot inconnu n'est jamais vert", () => {
    expect(["ok", "offen", "blockiert", "ohne", null, undefined, "xyz", "constructor"].map(D.zustandVon)).toEqual(["ok", "spaet", "blockiert", "neutral", "ungelesen", "ungelesen", "ungelesen", "ungelesen"]);
    expect(D.zustand("offen")).toContain("offen"); expect(D.zustand("spaet")).toContain("in Verzug");
    expect(D.zahl({ name: "Geplant", wert: null })).toContain("nicht gelesen");
    expect(D.zahl({ name: "Geplant", wert: 0, einheit: "Std." })).toContain(">0 <small>Std.");
    expect(D.balken({ name: "Woche", ist: null, soll: 40 })).toContain("nicht gelesen");
    expect(D.balken({ ist: 50, soll: 40 })).toContain("--ist:1;--soll:0.8");
  });

  it("tout texte reçu est échappé, et seuls data-* / aria-* passent en attribut", () => {
    const x = D.blatt({ titel: "<img onerror=1>", unter: "a&b", innen: D.liste([{ name: "<b>", neben: "\"", attr: { "data-id": "\"><i>", onclick: "x" } }]), zuAttr: { "data-zu": true } });
    expect(x).not.toMatch(/<img|<b>|<i>|onclick/);
    expect(x).toContain('data-zu="true"');
  });

  it("React et HTML rendent les mêmes composants", () => {
    const gleich = (a, b) => { expect(renderToStaticMarkup(a)).toBe(b); };
    gleich(h(B.Zustand, { zustand: "blockiert" }), D.zustand("blockiert"));
    gleich(h(B.Etikett, { zustand: "ok" }, "x"), D.etikett("x", "ok"));
    gleich(h(B.Zahl, { name: "Ist", wert: "12", einheit: "Std.", quelle: "Wochenplan" }), D.zahl({ name: "Ist", wert: "12", einheit: "Std.", quelle: "Wochenplan" }));
    gleich(h(B.Werte, { paare: [["Frist", null], ["Ort", "Halle"]] }), D.werte([["Frist", null], ["Ort", "Halle"]]));
    gleich(h(B.Laden), D.laden());
  });
});
