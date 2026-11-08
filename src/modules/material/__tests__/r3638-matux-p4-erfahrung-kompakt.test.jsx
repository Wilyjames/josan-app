// ============================================================
//  r3638 · K1-BAU-MATUX · Punkt 4 — der Block « Erfahrung » in der Karte des
//  Radars war ein großer leerer Kasten « Für diese Vorbereitung gibt es keine
//  Lehre. » plus « LEHRE FESTHALTEN ».
//  ① leer, kompakt : EINE dezente Zeile, eingeklappt (« + Lehre festhalten ») ;
//    aufgeklappt dasselbe Formular, dieselbe Tür (onSchreiben).
//  ② mit Inhalt, kompakt : aufklappbar, Zahl der Lehren in der Zeile.
//  ③ ohne `kompakt` (LN, Unterkunft) : die Karte von heute.
//  ④ der Radar montiert die Karte kompakt.
//  ⑤ Feuille : nur Jetons (kein Hex, kein rgba, kein !important, kein neuer
//    Verlauf), Tippflächen ≥ 44 px (var(--tap)), Kontrast ≥ 4,5 : 1.
//  Rot vor dem Bau : kein `kompakt`, keine Feuille material-ux.js.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ErfahrungKarte } from "../../erfahrung/components/ErfahrungAbschnitt.jsx";
import { C } from "../../../styles/tokens.js";

const ici = dirname(fileURLToPath(import.meta.url));
const SRC = join(ici, "..", "..", "..");
const VOR = readFileSync(join(SRC, "modules/material/components/MaterialVorschlaege.jsx"), "utf8");
const leer = { gelesen: true, bereich: "material", kontext: { material: "Funkgerät" }, lehren: { treffen: [], unklar: [], geschlossen: [] }, verlauf: [], quellenKandidaten: [] };
const lehre = { id: "l1", text: "Zweites GSM-R mitnehmen", autor: "Test Person", am: "2026-10-01", geltung: { material: "Funkgerät" }, aktion: null, quelle: { verlaufIds: [], dokumente: [] } };
const voll = { ...leer, lehren: { treffen: [{ lehre }], unklar: [], geschlossen: [] } };
const malen = (p) => renderToStaticMarkup(createElement(ErfahrungKarte, p));

describe("① leer und kompakt : eine Zeile, eingeklappt", () => {
  it("« + Lehre festhalten » in einer geschlossenen Zeile, kein großer Kasten", () => {
    const html = malen({ erfahrung: leer, kompakt: true, darfSchreiben: true, onSchreiben: async () => ({}) });
    expect(html).toMatch(/<section class="kp erf-kompakt"/);
    expect(html).toMatch(/<details class="erf-k-auf"[^>]*>\s*<summary class="erf-k-zeile"/);
    expect(html).not.toMatch(/<details[^>]* open/);
    expect(html).toContain("+ Lehre festhalten");
    expect(html).not.toContain('<p class="sm-leer" data-anker="erfahrung.leer">');
    expect(html).not.toMatch(/<h3 class="kp-h">/);
  });
  it("aufgeklappt : dasselbe Formular, dieselbe Tür, kein zweites Aufklappen", () => {
    const html = malen({ erfahrung: leer, kompakt: true, darfSchreiben: true, onSchreiben: async () => ({}) });
    expect(html).toContain('data-anker="erfahrung.festhalten-text"');
    expect(html).toContain('data-anker="erfahrung.festhalten-speichern"');
    expect((html.match(/<details/g) || []).length).toBe(1);
  });
  it("ohne Schreibrecht : eine leise Zeile, kein Geste", () => {
    const html = malen({ erfahrung: leer, kompakt: true, darfSchreiben: false });
    expect(html).toContain("erf-k-zeile");
    expect(html).not.toContain("+ Lehre festhalten");
    expect(html).not.toContain("<details");
  });
});

describe("② mit Inhalt, kompakt : aufklappbar", () => {
  it("die Zeile nennt die Zahl, die Lehre steht darin", () => {
    const html = malen({ erfahrung: voll, kompakt: true, darfSchreiben: true, onSchreiben: async () => ({}) });
    expect(html).toMatch(/<details class="erf-k-auf"/);
    expect(html).toMatch(/<span class="sm-chip">1<\/span>/);
    expect(html).toContain("Zweites GSM-R mitnehmen");
    expect(html).toContain('data-anker="erfahrung.lehre"');
  });
});

describe("③ ohne kompakt : die Karte von heute", () => {
  it("LN und Unterkunft sehen dasselbe wie vorher", () => {
    const html = malen({ erfahrung: leer, darfSchreiben: true, onSchreiben: async () => ({}) });
    expect(html).toMatch(/<h3 class="kp-h">/);
    expect(html).toContain("Für diese Vorbereitung gibt es keine Lehre.");
    expect(html).toMatch(/<details class="kp-vertagt-box" data-anker="erfahrung.festhalten"><summary>Lehre festhalten<\/summary>/);
    expect(html).not.toContain("erf-kompakt");
  });
});

describe("④ der Radar montiert die Karte kompakt, in einer feineren Karte", () => {
  it("ErfahrungAbschnitt kompakt in MaterialVorschlaege", () => {
    expect(VOR).toMatch(/<ErfahrungAbschnitt bereich="material" kompakt/);
    expect(VOR).toMatch(/className=\{"kf-item mat-vorschlag-card mv-ruhig "/);
  });
});

describe("⑤ Feuille : Jetons, 44 px, Kontrast", () => {
  it("material-ux.js hängt an QUALITAET_CSS und malt nur mit Jetons", async () => {
    const { MATERIAL_UX_CSS } = await import("../../../styles/material-ux.js");
    const { QUALITAET_CSS } = await import("../../../styles/qualitaet.js");
    expect(QUALITAET_CSS).toContain(MATERIAL_UX_CSS);
    expect(MATERIAL_UX_CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(MATERIAL_UX_CSS).not.toMatch(/rgba?\(/);
    expect(MATERIAL_UX_CSS).not.toMatch(/!important/);
    expect(MATERIAL_UX_CSS).not.toMatch(/linear-gradient|radial-gradient/);
    expect(MATERIAL_UX_CSS).not.toMatch(/font-weight:900/);
    for (const sel of [".erf-kompakt .erf-k-zeile{", ".mv-ruhig .mat-vorschlag-actions button{"]) {
      const i = MATERIAL_UX_CSS.indexOf(sel);
      expect(i, sel).toBeGreaterThan(-1);
      expect(MATERIAL_UX_CSS.slice(i, MATERIAL_UX_CSS.indexOf("}", i)), sel).toMatch(/min-height:var\(--tap\)/);
    }
  });
  it("jede Textfarbe ist ein Jeton mit Kontrast ≥ 4,5 auf Fläche und Goldgrund", async () => {
    const { MATERIAL_UX_CSS } = await import("../../../styles/material-ux.js");
    const TOKEN = { "--tinte": C.ink, "--akzent-tx": "#6F5926", "--tx-muted": C.muted, "--tx-body": C.body };
    const farben = [...MATERIAL_UX_CSS.matchAll(/(?:^|[;{])color:var\((--[a-z-]+)\)/g)].map((m) => m[1]);
    expect(farben.length).toBeGreaterThan(3);
    const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    for (const f of new Set(farben)) {
      expect(TOKEN[f], `Textfarbe ${f} ist kein geprüfter Jeton`).toBeTruthy();
      for (const grund of [C.card, C.primPale, C.paper]) expect(kontrast(TOKEN[f], grund), `${f} auf ${grund}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
