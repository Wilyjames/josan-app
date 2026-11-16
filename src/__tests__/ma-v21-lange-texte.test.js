// ma-v19-angleich 2d : MA v21 — wischen statt abschneiden.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_V21_CSS } from "../styles/maV21.js";
import { MA_LANGE_TEXTE_SEL, kante, markiere, stilEinsetzen } from "../lib/maLangeTexte.js";

const liste = (extra = {}) => { const s = new Set(); return { add: (c) => s.add(c), toggle: (c, on) => (on ? s.add(c) : s.delete(c)), contains: (c) => s.has(c), has: (c) => s.has(c), ...extra }; };
const el = (o) => { const cl = liste(); return { classList: cl, scrollLeft: 0, ...o }; };

describe("MA v21 · lange Texte", () => {
  it("le sélecteur nomme les 11 endroits de .maapp, et pas les onglets du bas", () => {
    expect(MA_LANGE_TEXTE_SEL.split(",")).toHaveLength(11);
    expect(MA_LANGE_TEXTE_SEL).not.toContain("tabbar");
    for (const s of MA_LANGE_TEXTE_SEL.split(",")) expect(s.startsWith(".maapp ")).toBe(true);
  });
  it("le CSS : défilement sans « … », dégradés, wrap du hero, champs sans débordement, césure", () => {
    expect(MA_V21_CSS).toContain(".maapp .xs{overflow-x:auto!important");
    expect(MA_V21_CSS).toContain("text-overflow:clip!important");
    expect(MA_V21_CSS).toContain("--xs-maske:linear-gradient(90deg,transparent,#000 var(--xs-l),#000 calc(100% - var(--xs-r)),transparent)");
    expect((MA_V21_CSS.match(/gradient/g) || []).length).toBe(1);   // plafond 180 de wortlaut-556 : un seul Verlauf
    expect(MA_V21_CSS).toContain(".maapp .sx-held-fuss,.maapp .sx-held-fakten{flex-wrap:wrap}");
    expect(MA_V21_CSS).toContain("min-width:0;max-width:100%;box-sizing:border-box");
    expect(MA_V21_CSS).toContain("hyphens:auto");
    expect(MA_V21_CSS).not.toMatch(/text-overflow:\s*ellipsis/);
  });
  it("la feuille est posée une fois, en dernier dans <head>, et <html lang=de> existe", () => {
    const kinder = [];
    const doc = { head: { appendChild: (n) => kinder.push(n) }, getElementById: (i) => kinder.find((n) => n.id === i) || null,
      createElement: () => ({ id: "", textContent: "" }) };
    expect(stilEinsetzen(doc)).toBe(true);
    expect(stilEinsetzen(doc)).toBe(false);
    expect(kinder).toHaveLength(1);
    expect(kinder[0].id).toBe("ma-v21-lange-texte");
    expect(kinder[0].textContent).toBe(MA_V21_CSS);
    expect(readFileSync(new URL("../../index.html", import.meta.url), "utf8")).toMatch(/<html[^>]*lang="de"/);
  });
  it("la cascade partagée n'est pas touchée (styles.js, styles/qualitaet.js)", () => {
    expect(readFileSync(new URL("../styles/qualitaet.js", import.meta.url), "utf8")).not.toContain("MA_V21_CSS");
    expect(readFileSync(new URL("../styles.js", import.meta.url), "utf8")).not.toContain("MA_V21_CSS");
  });
  it("chaque règle de la feuille v21 est bornée à .maapp (aucune règle globale)", () => {
    const regeln = MA_V21_CSS.replace(/\/\*[\s\S]*?\*\//g, "").split("}").map((r) => r.trim()).filter(Boolean);
    for (const r of regeln) expect(r.startsWith(".maapp"), r.slice(0, 60)).toBe(true);
  });
  it("hors de l'app MA, l'installation ne lit et ne pose rien", async () => {
    let sel = 0; const doc = { body: {}, __x: 1, querySelector: () => null, querySelectorAll: () => { sel++; return []; }, head: { appendChild: () => { sel += 100; } },
      getElementById: () => null, createElement: () => ({}), addEventListener: () => {} };
    const fns = []; const win = { MutationObserver: undefined, clearTimeout: () => {}, setTimeout: (f) => { fns.push(f); return 1; }, addEventListener: () => {} };
    const { installiereLangeTexte } = await import("../lib/maLangeTexte.js");
    expect(installiereLangeTexte(doc, win)).toBe(true);
    fns.forEach((f) => f());
    expect(sel).toBe(0);
  });
  it("kante : mid au milieu, end au bout, rien au début", () => {
    const e = el({ scrollWidth: 300, clientWidth: 100, scrollLeft: 0 });
    kante(e); expect(e.classList.has("mid") || e.classList.has("end")).toBe(false);
    e.scrollLeft = 60; kante(e); expect(e.classList.has("mid")).toBe(true);
    e.scrollLeft = 200; kante(e); expect(e.classList.has("end")).toBe(true); expect(e.classList.has("mid")).toBe(false);
  });
  it("markiere : xs partout, ovf seulement sur ce qui déborde de plus de 2 px", () => {
    const court = el({ scrollWidth: 101, clientWidth: 100 }), lang = el({ scrollWidth: 240, clientWidth: 100 });
    markiere({ querySelectorAll: () => [court, lang].map((x) => Object.assign(x, { })) && { length: 2, forEach: (f) => [court, lang].forEach(f) } });
    expect(court.classList.has("xs")).toBe(true); expect(court.classList.has("ovf")).toBe(false);
    expect(lang.classList.has("xs")).toBe(true); expect(lang.classList.has("ovf")).toBe(true);
  });
});
