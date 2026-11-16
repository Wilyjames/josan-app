// ma-v19-angleich 2e : responsive de l'app MA (v22), la « vue mobile » de B.design.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_MOBIL_QUERY, MA_FLACH_QUERY, MA_V22_CSS } from "../styles/maV22.js";
import { stilEinsetzen, installiereResponsiv } from "../lib/maResponsiv.js";

const SRC = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

describe("MA v22 · responsive", () => {
  it("la vue mobile est celle de B.design, au mot près, et le CSS la reprend", () => {
    expect(MA_MOBIL_QUERY).toBe("(max-width:720px), (max-height:520px) and (max-width:1000px)");
    expect(MA_FLACH_QUERY).toBe("(max-height:520px) and (max-width:1000px)");
    expect(MA_V22_CSS).toContain(`@media ${MA_FLACH_QUERY}{`);
  });
  it("écran bas : la barre du bas est sticky, en bas, et en dernier de la colonne", () => {
    expect(MA_V22_CSS).toContain(".maapp .tabbar{position:sticky;bottom:0;order:99;left:auto;transform:none;margin:0 auto}");
    expect(MA_V22_CSS).toContain(".maapp{display:flex;flex-direction:column}");
  });
  it("aucune règle globale : tout est dans .maapp", () => {
    const regeln = MA_V22_CSS.replace(/@media[^{]*\{/g, "").split("}").map((r) => r.trim()).filter(Boolean);
    expect(regeln.length).toBeGreaterThan(0);
    for (const r of regeln) expect(r.startsWith(".maapp"), r).toBe(true);
  });
  it("les fichiers de 2e n'ouvrent aucun matchMedia à eux (la requête vit dans maV22.js, une seule fois)", () => {
    for (const f of ["../lib/maResponsiv.js", "../styles/maV22.js"]) expect(SRC(f)).not.toMatch(/matchMedia\(/);
  });
  it("la feuille est posée une fois, en dernier dans <head>", () => {
    const kinder = [];
    const doc = { head: { appendChild: (n) => kinder.push(n) }, getElementById: (i) => kinder.find((n) => n.id === i) || null, createElement: () => ({ id: "", textContent: "" }) };
    expect(stilEinsetzen(doc)).toBe(true);
    expect(stilEinsetzen(doc)).toBe(false);
    expect(kinder).toHaveLength(1);
    expect(kinder[0].textContent).toBe(MA_V22_CSS);
  });
  it("hors de l'app MA : rien n'est posé ; dès que .maapp apparaît : posée, et l'observateur cesse", () => {
    let da = false, offen = true, cb = null;
    const kinder = [];
    const doc = { body: {}, head: { appendChild: (n) => kinder.push(n) }, querySelector: () => (da ? {} : null),
      getElementById: () => null, createElement: () => ({ id: "", textContent: "" }) };
    const win = { MutationObserver: function (f) { cb = f; this.observe = () => {}; this.disconnect = () => { offen = false; }; } };
    expect(installiereResponsiv(doc, win)).toBe(true);
    expect(kinder).toHaveLength(0);
    cb(); expect(kinder).toHaveLength(0); expect(offen).toBe(true);
    da = true; cb();
    expect(kinder).toHaveLength(1); expect(offen).toBe(false);
  });
  it("la cascade partagée n'est pas touchée (styles.js, styles/qualitaet.js) ; main.jsx importe la feuille", () => {
    expect(SRC("../styles/qualitaet.js")).not.toContain("MA_V22_CSS");
    expect(SRC("../styles.js")).not.toContain("MA_V22_CSS");
    expect(SRC("../main.jsx")).toContain('import "./lib/maResponsiv.js";');
  });
});
