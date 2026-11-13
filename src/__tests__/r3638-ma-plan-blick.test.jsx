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
import { quelle } from "./_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = quelle();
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
  it("Reihenfolge : Schichtkarte < LN-Zeile < Tage — « Deine Woche » entfällt (Inhaber 01.11. : die Wochenübersicht sind die Karten zum Bestätigen)", () => {
    const i = (s) => MAPLAN.indexOf(s);
    expect(i("<MaWochenBlickAusPlan ")).toBe(-1); // 01.11 Inhaber : Wochenleiste wieder entfernt
    expect(i('className={"next-card')).toBeLessThan(i("{lnZeile}"));
    expect(i("{lnZeile}")).toBeLessThan(i('className="mdays"'));
  });
  it("das Ziel aus Glocke/LN klappt die Tageskarte auf", () => {
    expect(MAPLAN).toContain('setMcAuf(p=>({...p,[schichtZiel.block+"-"+schichtZiel.tag]:true}))');
  });
  // 08.11.2026 · lot r3638-maplan (A odl8) : 2bbbc4ad4b « MA v22 Plan P3 » (jeton 7oz9) ouvre par
  // défaut, en plus d'aujourd'hui, les cartes « offen » et « geändert » (celles qui attendent une
  // réponse). Décision voulue (banc ma-v22-plan-p2 P3) : ce banc suit, avec la même exigence exacte.
  it("jede Tageskarte trägt mc-zu oder mc-auf (heute, offen, geändert offen) und einen Knopf « Details »/« Weniger » mit aria-expanded", () => {
    const AUF = '(isToday||bst.st==="offen"||bst.st==="geaendert")';
    expect(MAPLAN).toContain('+((mcAuf[e.block+"-"+e.tag]??' + AUF + ')?" mc-auf":" mc-zu")}>');
    expect(MAPLAN).toContain('<button type="button" className="mc-auf-knopf no-print" data-anker="ma-plan-karte-details" aria-expanded={!!(mcAuf[e.block+"-"+e.tag]??' + AUF + ')}');
    expect(MAPLAN).not.toContain("??isToday)"); // un seul défaut : la classe, aria-expanded, le libellé et la bascule ne divergent pas
    expect(MAPLAN).toContain('tt("Weniger"):tt("Details")');
  });
  it("eingeklappt bleiben Kopf, Funktion, offene Antwort, Warnung und Richtigstellung sichtbar ; PSA, LN, Ist, Problem … nur aufgeklappt — im DOM bleibt alles", () => {
    expect(css).toContain("/* r363.8 PREMIUM */ .maapp .macontent .mcard.mc-zu>:not(.mc-t,.mc-r,.bst,.ma-warn,.richtig-marke){display:none}");
    expect(css).toContain("/* r363.8 PREMIUM */ .maapp .macontent .mcard.mc-zu>.bst:has(.bst-pill.gruen):not(:has(.bst-band)){display:none}");
    for (const s of ['className="btn-problem"', 'className="btn-problem ma-kann-nicht"', 'tt("🦺 PSA & Kleidung")' /* 03.11. DESIGN PLAN : Wortlaut gleich, das führende Emoji wird zum Strich-Icon (ohneEmoji) */, 'data-testid="mc-ln-nachweis"', 'data-testid="mc-ln-ist"', "<SchichtBestaetigung "]) expect(MAPLAN, s).toContain(s);
  });
  it("die Liste ist dicht und nur aus Jetons", () => {
    const z = (css.match(/\/\* r363\.8 PREMIUM \*\/ \.maapp \.(ma-blick|mc-auf-knopf|macontent \.mcard\.mc-zu)[^\n]*/g) || []);
    expect(z.length).toBeGreaterThan(15);
    for (const x of z) expect(x).not.toMatch(/rgba?\(|#[0-9a-fA-F]{3,6}\b|!important|gradient/);
  });
});

describe("④ gerendert (R67 A3) : « Deine Woche » aus echten Plan-Daten, so wie MaPlan sie durchreicht", () => {
  // Montag 26.10.2026 als ISO-Zeichenkette wie im Plan (woche.js : monday:…toISOString()) ; zwei Einsätze am Montag, einer Freitag, Mittwoch Urlaub.
  const WEEK = { monday: new Date(2026, 9, 26).toISOString() };
  const EINS = [
    { id: "a", block: 0, tag: 0, baustelle: "TEST A", uhrzeit: "07:00-15:00", wirk: { zaehlt: true } },
    { id: "b", block: 1, tag: 0, baustelle: "TEST B", uhrzeit: "16:00-22:00", wirk: { zaehlt: true } },
    { id: "c", block: 0, tag: 4, baustelle: "TEST C", uhrzeit: "08:00-16:00", wirk: { zaehlt: true } },
  ];
  const ST = { a: "bestaetigt", b: "abgelehnt", c: "offen" };
  const props = async () => {
    const { isoDay } = await import("../lib/dates.js");
    const { clean } = await import("../lib/format.js");
    const abs = new Map([[clean("Test Person") + "|" + isoDay(new Date(2026, 9, 28)), "Urlaub"]]); // Schlüssel wie woche.js absKey
    return { week: WEEK, eins: EINS, statusVon: (e) => ({ st: ST[e.id] }), abs, name: "Test Person", heute: new Date(2026, 9, 30, 12), onSchicht: () => {} };
  };
  it("MaPlan zeigt « Deine Woche » nicht mehr (Inhaber 01.11.) ; der Baustein bleibt importierbar", () => {
    expect(MAPLAN).not.toContain("<MaWochenBlickAusPlan "); // 01.11 Inhaber : « enlève ça »
  });
  it("rendert « Deine Woche » : sieben Tage mit Datum, Schichten als Knöpfe mit Status-Punkt, Urlaub, frei, heute markiert", async () => {
    const { MaWochenBlickAusPlan } = await import("../modules/ma/maPlanSchirm.jsx");
    const html = renderToStaticMarkup(createElement(MaWochenBlickAusPlan, await props()));
    expect(html).toMatch(/^<section class="ma-blick" data-anker="ma-plan-wochenblick" aria-label="Deine Woche">/);
    expect((html.match(/<li /g) || []).length).toBe(7);
    expect([...html.matchAll(/<b>(\d\d)<\/b>/g)].map((m) => m[1])).toEqual(["26", "27", "28", "29", "30", "31", "01"]);
    expect((html.match(/data-anker="ma-plan-wochenblick-schicht"/g) || []).length).toBe(3);
    expect(html).toContain('title="TEST A · 07:00-15:00 · bestätigt"');
    expect(html).toContain('title="TEST B · 16:00-22:00 · abgelehnt"');
    expect(html).toContain('title="TEST C · 08:00-16:00 · offen"');
    expect([...html.matchAll(/class="ma-blick-punkt (\w+)"/g)].map((m) => m[1])).toEqual(["ok", "abgelehnt", "offen"]);
    expect(html).toContain(">Urlaub<");
    expect((html.match(/>frei</g) || []).length).toBe(4); // Di, Do, Sa, So
    expect((html.match(/class="ma-blick-tag heute"/g) || []).length).toBe(1);
    expect(html).toMatch(/class="ma-blick-tag heute"><span class="ma-blick-datum"><b>30<\/b>/);
  });
  it("ohne Woche nichts ; ohne Einsätze trotzdem sieben freie Tage", async () => {
    const { MaWochenBlickAusPlan } = await import("../modules/ma/maPlanSchirm.jsx");
    const p = await props();
    expect(renderToStaticMarkup(createElement(MaWochenBlickAusPlan, { ...p, week: null }))).toBe("");
    const leer = renderToStaticMarkup(createElement(MaWochenBlickAusPlan, { ...p, eins: [], abs: new Map() }));
    expect((leer.match(/>frei</g) || []).length).toBe(7);
  });
  it("Tippflächen (R67 A4) : jede Schicht-Zeile mindestens --tap (44 px)", () => {
    expect(css).toMatch(/\.maapp \.ma-blick-schicht\{[^}]*min-height:var\(--tap\)/);
    expect(css).toMatch(/\.maapp \.next-card:is\(\.today,\.d1,\.d3\) \.tp-link\{min-height:var\(--tap\)/);
    expect(css).not.toMatch(/\.maapp \.next-card:is\(\.today,\.d1,\.d3\) \.tp-link\{min-height:36px/);
  });
});

describe("⑤ nichts verdecken (DELTA zu R67) : der ruhende J-Knopf liegt nie auf Ort oder Zeit der Woche", () => {
  it("jede Schicht-Zeile hält rechts mindestens die Knopfhöhe frei ; die Zeit steht unter dem Ort, die Zeile bleibt eine Tippfläche", () => {
    const k = css.match(/\.maapp \.jd-knopf\{width:(\d+)px;height:(\d+)px/);
    expect(k).toBeTruthy();
    const knopf = Math.max(Number(k[1]), Number(k[2]));
    const regel = (css.match(/\/\* r363\.8 J-FREI \*\/ \.maapp \.ma-blick-schicht\{[^}]*\}/) || [""])[0];
    const frei = regel.match(/padding-right:(\d+)px/);
    expect(frei, "padding-right in px fehlt").toBeTruthy();
    expect(Number(frei[1])).toBeGreaterThanOrEqual(knopf);
    expect(regel).toContain("display:grid");
    expect(css).toContain("/* r363.8 J-FREI */ .maapp .ma-blick-schicht .ma-blick-zeit{grid-column:2;");
    // die J-FREI-Regel steht NACH der Grundregel (gleiche Spezifität, spätere gewinnt)
    expect(css.indexOf("/* r363.8 J-FREI */ .maapp .ma-blick-schicht{")).toBeGreaterThan(css.indexOf("/* r363.8 PREMIUM */ .maapp .ma-blick-schicht{"));
    expect(css).toMatch(/\.maapp \.ma-blick-schicht\{[^}]*min-height:var\(--tap\)/);
  });
});
