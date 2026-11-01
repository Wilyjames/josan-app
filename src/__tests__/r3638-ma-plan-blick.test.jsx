// ============================================================
//  r363.8 · PLAN AUF EINEN BLICK (Inhaber 01.11., über Deploy : « il doit
//  pouvoir voir tout son plan d'un coup d'œil. Il ne doit pas trop scroller »).
//  Unter der Schichtkarte « Deine Woche » : je Tag Datum · Baustelle · Zeit ·
//  Status-Punkt ; die Tageskarten darunter eingeklappt (Kopf + offene
//  Antwort), « Details » klappt je Karte auf, heute offen. Nichts entfernt.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { css } from "../styles.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = fs.readFileSync(path.join(SRC, "legacy/App.jsx"), "utf8");
const ab = (a, b) => APP.slice(APP.indexOf(a), APP.indexOf(b, APP.indexOf(a) + 1));
const MAPLAN = ab("function MaPlan(", "function MaStunden(");

describe("① wochenBlickTage : sieben Tage, Schichten mit Status-Punkt, frei/abwesend", () => {
  it("liest nur, was der Plan hat ; Punkte aus dem Bestätigungsstatus", async () => {
    const { wochenBlickTage, blickPunkt } = await import("../modules/ma/maPlanLogik.js");
    expect([blickPunkt("bestaetigt"), blickPunkt("offen"), blickPunkt("geaendert"), blickPunkt("abgelehnt"), blickPunkt(undefined), blickPunkt("bestaetigt", true)])
      .toEqual(["ok", "offen", "geaendert", "abgelehnt", "offen", "storno"]);
    const mo = new Date(2026, 9, 26);
    const tage = wochenBlickTage({
      tage: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"], datumVon: (d) => new Date(2026, 9, 26 + d),
      eins: [{ id: "a", block: 0, tag: 0, baustelle: "TEST A", uhrzeit: "07:00-15:00", wirk: { zaehlt: true } },
        { id: "b", block: 1, tag: 0, baustelle: "TEST B", uhrzeit: "16:00-22:00", wirk: { zaehlt: false }, unbestaetigt: true },
        { id: "c", block: 0, tag: 4, baustelle: "TEST C", uhrzeit: "08:00-16:00", wirk: { zaehlt: false } }],
      statusVon: (e) => ({ st: e.id === "a" ? "bestaetigt" : "offen" }), abwesend: (dd) => (dd && dd.getDate() === 28 ? "Urlaub" : null), heute: new Date(2026, 9, 30, 12),
    });
    expect(tage.length).toBe(7);
    expect(tage[0]).toMatchObject({ datum: "26", kurz: "Mo", heute: false });
    expect(tage[0].schichten.map((s) => [s.baustelle, s.zeit, s.punkt])).toEqual([["TEST A", "07:00-15:00", "ok"], ["TEST B", "16:00-22:00", "offen"]]);
    expect(tage[2]).toMatchObject({ abw: "Urlaub", schichten: [] });
    expect(tage[4]).toMatchObject({ heute: true });
    expect(tage[4].schichten[0].punkt).toBe("storno");
    expect(mo.getDay()).toBe(1);
  });
});

describe("② MaWochenBlick : eine dichte Liste, antippbar, Texte mit title", () => {
  it("rendert sieben Tage, Schichten als Knöpfe, freie Tage leise", async () => {
    const { MaWochenBlick } = await import("../modules/ma/maPlanSchirm.jsx");
    const tage = [{ key: 0, kurz: "Mo", datum: "26", heute: true, abw: null, schichten: [{ id: "a", block: 0, tag: 0, baustelle: "TEST A", zeit: "07:00-15:00", punkt: "ok" }] },
      { key: 1, kurz: "Di", datum: "27", heute: false, abw: null, schichten: [] },
      { key: 2, kurz: "Mi", datum: "28", heute: false, abw: "Urlaub", schichten: [] }];
    const html = renderToStaticMarkup(createElement(MaWochenBlick, { tage, onSchicht: () => {} }));
    expect(html).toMatch(/^<section class="ma-blick" data-anker="ma-plan-wochenblick"/);
    expect((html.match(/<li /g) || []).length).toBe(3);
    expect(html).toContain('class="ma-blick-tag heute"');
    expect(html).toMatch(/<button type="button" class="ma-blick-schicht" data-anker="ma-plan-wochenblick-schicht" title="TEST A · 07:00-15:00 · bestätigt"/);
    expect(html).toContain('class="ma-blick-punkt ok"');
    expect(html).toContain(">frei<");
    expect(html).toContain(">Urlaub<");
    expect(renderToStaticMarkup(createElement(MaWochenBlick, { tage: [] }))).toBe("");
  });
});

describe("③ MaPlan : die Woche direkt unter der Schichtkarte, Tageskarten eingeklappt, nichts entfernt", () => {
  it("Reihenfolge : Schichtkarte < Deine Woche < LN-Zeile < Tage", () => {
    const i = (s) => MAPLAN.indexOf(s);
    expect(i("<MaWochenBlick ")).toBeGreaterThan(i('className={"next-card'));
    expect(i("<MaWochenBlick ")).toBeLessThan(i("{lnZeile}"));
    expect(i("{lnZeile}")).toBeLessThan(i('className="mdays"'));
  });
  it("Antippen öffnet die Tageskarte und springt hin ; das Ziel aus Glocke/LN klappt auch auf", () => {
    expect(MAPLAN).toContain('onSchicht={(s)=>{const k=s.block+"-"+s.tag;setMcAuf(p=>({...p,[k]:true}));');
    expect(MAPLAN).toContain('setMcAuf(p=>({...p,[schichtZiel.block+"-"+schichtZiel.tag]:true}))');
  });
  it("jede Tageskarte trägt mc-zu oder mc-auf (heute offen) und einen Knopf « Details »/« Weniger » mit aria-expanded", () => {
    expect(MAPLAN).toContain('+((mcAuf[e.block+"-"+e.tag]??isToday)?" mc-auf":" mc-zu")}>');
    expect(MAPLAN).toMatch(/<button type="button" className="mc-auf-knopf no-print" data-anker="ma-plan-karte-details" aria-expanded=\{!!\(mcAuf\[e\.block\+"-"\+e\.tag\]\?\?isToday\)\}/);
    expect(MAPLAN).toContain('tt("Weniger"):tt("Details")');
  });
  it("eingeklappt bleiben Kopf, Funktion, offene Antwort, Warnung und Richtigstellung sichtbar ; PSA, LN, Ist, Problem … nur aufgeklappt — im DOM bleibt alles", () => {
    expect(css).toContain("/* r363.8 PREMIUM */ .maapp .macontent .mcard.mc-zu>:not(.mc-t,.mc-r,.bst,.ma-warn,.richtig-marke){display:none}");
    expect(css).toContain("/* r363.8 PREMIUM */ .maapp .macontent .mcard.mc-zu>.bst:has(.bst-pill.gruen):not(:has(.bst-band)){display:none}");
    for (const s of ['className="btn-problem"', 'className="btn-problem ma-kann-nicht"', '{tt("🦺 PSA & Kleidung")}', 'data-testid="mc-ln-nachweis"', 'data-testid="mc-ln-ist"', "<SchichtBestaetigung "]) expect(MAPLAN, s).toContain(s);
  });
  it("die Liste ist dicht und nur aus Jetons", () => {
    const z = (css.match(/\/\* r363\.8 PREMIUM \*\/ \.maapp \.(ma-blick|mc-auf-knopf|macontent \.mcard\.mc-zu)[^\n]*/g) || []);
    expect(z.length).toBeGreaterThan(15);
    for (const x of z) expect(x).not.toMatch(/rgba?\(|#[0-9a-fA-F]{3,6}\b|!important|gradient/);
  });
});
