// ============================================================
//  K4-FIX-MOBILE-SCHRIFT (30.10.2026) — Audit G37 / LUECKEN-STAND 36-1.
//
//  Die Telefon-Schriftstufe der Feuille (`@media(max-width:640px)`,
//  src/styles.js) wirkte nie: `schriftAnwenden` (lib/ui-schrift.js) setzt die
//  `--fs-*` INLINE auf die Wurzel, und Inline schlägt jede Regel der Feuille.
//  Gemessen bei 390 px: MA-Reiter 9 px, 49–65 % der Textknoten unter 12 px;
//  das Tablet las größer als das Telefon.
//
//  Die Bank liest die Telefon-Werte AUS DER FEUILLE (nicht aus dem Fix) und
//  prüft, was auf der Wurzel landet — schmal und breit, über alle Stufen,
//  mit der Wahl des Lesers und beim Wechsel der Breite.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { FS_SKALA } from "../../styles/tokens.js";

const STYLES = readFileSync(fileURLToPath(new URL("../../styles.js", import.meta.url)), "utf8");
// Die Telefonregel der Feuille : `@media(max-width:640px){ :root{ --fs-3xs:11px; … } }`
const TEL = (() => {
  const i = STYLES.indexOf("@media(max-width:640px){\n  :root{");
  const block = STYLES.slice(i, STYLES.indexOf("}", i));
  return Object.fromEntries([...block.matchAll(/(--fs-[a-z0-9]+):\s*([\d.]+)px/g)].map((m) => [m[1], Number(m[2])]));
})();

const mq = { schmal: false, hoerer: [] };
let S;
beforeAll(async () => {
  globalThis.matchMedia = (q) => ({
    media: q,
    get matches() { return q.includes("max-width:640px") && mq.schmal; },
    addEventListener: (t, f) => { if (t === "change") mq.hoerer.push(f); },
    removeEventListener: () => {},
  });
  S = await import("../ui-schrift.js");
});
const wurzel = () => { const props = {}; return { props, dataset: {}, style: { setProperty: (k, v) => { props[k] = v; } } }; };
const px = (v) => Number(String(v).replace("px", ""));
const breite = (schmal) => { mq.schmal = schmal; };

describe("K4-FIX-MOBILE-SCHRIFT · die Telefonstufe kommt auf der Wurzel an", () => {
  it("(Fixture) die Feuille trägt die Telefonregel mit fünf Stufen", () => {
    expect(Object.keys(TEL)).toEqual(["--fs-3xs", "--fs-xxs", "--fs-xs", "--fs-sm", "--fs-md"]);
  });

  it("① schmal (390 px), Standard 100 % : jede Telefonstufe ≥ Mindestgröße der Feuille — kein 9-px-Reiter", () => {
    breite(true);
    const r = wurzel(); S.schriftAnwenden(r, {});
    for (const [k, min] of Object.entries(TEL)) expect(px(r.props[k]), k).toBeGreaterThanOrEqual(min);
    expect(px(r.props["--fs-3xs"]), "MA-Reiter").toBeGreaterThanOrEqual(11);
    // die Titel bewegen sich nicht
    for (const k of ["--fs-lg", "--fs-xl", "--fs-2xl", "--fs-3xl", "--fs-4xl", "--fs-5xl"]) expect(px(r.props[k]), k).toBe(FS_SKALA[k]);
  });

  it("② breit (Tablet/Büro), Standard 100 % : die Skala bleibt wie sie war", () => {
    breite(false);
    const r = wurzel(); S.schriftAnwenden(r, {});
    for (const [k, v] of Object.entries(FS_SKALA)) expect(px(r.props[k]), k).toBe(v);
  });

  it("③ Reihenfolge über ALLE Stufen : Telefon ≥ breit, nie kleiner als das Tablet", () => {
    for (const p of S.SCHRIFT_STUFEN) {
      breite(true); const t = wurzel(); S.schriftAnwenden(t, { fsProzent: p });
      breite(false); const b = wurzel(); S.schriftAnwenden(b, { fsProzent: p });
      for (const k of Object.keys(FS_SKALA)) expect(px(t.props[k]), `${p} % ${k}`).toBeGreaterThanOrEqual(px(b.props[k]));
      for (const k of Object.keys(TEL)) if (p >= 100) expect(px(t.props[k]), `${p} % ${k}`).toBeGreaterThanOrEqual(TEL[k]);
    }
  });

  it("④ die Wahl des Lesers bleibt : 140 % und 80 % wirken auch auf dem Telefon", () => {
    breite(true);
    const gross = wurzel(); const g = S.schriftAnwenden(gross, { fsProzent: 140 });
    const normal = wurzel(); S.schriftAnwenden(normal, { fsProzent: 100 });
    const klein = wurzel(); S.schriftAnwenden(klein, { fsProzent: 80 });
    expect(g.fsProzent).toBe(140);
    expect(gross.dataset.fsProzent).toBe("140");
    for (const k of Object.keys(TEL)) {
      expect(px(gross.props[k]), k).toBeGreaterThan(px(normal.props[k]));
      expect(px(klein.props[k]), k).toBeLessThan(px(normal.props[k]));
    }
    expect(px(gross.props["--fs-md"])).toBe(Math.round(TEL["--fs-md"] * 1.4));
  });

  it("⑤ Wechsel der Breite (Drehen, Fenster) : die Wurzel wird mit DEMSELBEN Réglage neu gerechnet", () => {
    breite(false);
    const r = wurzel(); S.schriftAnwenden(r, { fsProzent: 125, schrift: "serif" });
    expect(px(r.props["--fs-3xs"])).toBe(Math.round(FS_SKALA["--fs-3xs"] * 1.25));
    expect(mq.hoerer.length, "genau eine Écoute für die Seite").toBe(1);
    breite(true); mq.hoerer.forEach((f) => f());
    expect(px(r.props["--fs-3xs"])).toBe(Math.round(TEL["--fs-3xs"] * 1.25));
    expect(r.dataset.fsProzent).toBe("125");
    expect(r.dataset.schrift).toBe("serif");
    breite(false); mq.hoerer.forEach((f) => f());
    expect(px(r.props["--fs-3xs"])).toBe(Math.round(FS_SKALA["--fs-3xs"] * 1.25));
  });
});
