// ============================================================
//  30.10.2026 · K4 — REST K1-QUARTAL (Audit 27, Koordinator 6523957382 §3).
//
//  ① Periodenwahl im Zahlen-Cockpit (« Fehlende Schirme » 2) : Monat /
//    Quartal / Jahr mit ‹ ›, dieselbe Periodenlogik wie die Statistik
//    (`statistik/logic.js` : periodenKey, periodenTitel, periodeSchritt).
//  ② 27-10 + 27-6 : `quartalLabel` (dates.js) nennt den Zeitraum des Modus
//    « Gesamt — alle geladenen Wochen » (Monat & Statistik) — kein toter Code
//    mehr, und « Gesamt » sagt von–bis.
//  ③ 27-5 : das Cockpit ruft beim Öffnen das Archiv ab (`archivAbrufen`),
//    statt bis zu 20 s ein zu kleines Jahr zu rechnen.
//  ④ 27-9 : eine Woche ohne Momentaufnahme wird in der Josan-Bilanz benannt
//    (« Keine Momentaufnahme: KW nn »), statt den Zeitraum still zu dehnen.
//  ⑤ Wochen-Übersicht : ein Sprung « Quartalsbilanz » (Statistik, Periode
//    Quartal) für wer `rentab` hat — kein neues Recht, App.jsx zeilenneutral.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { periodeSchritt, periodenKey } from "../../modules/statistik/logic.js";
import { ZahlenCockpit } from "../../modules/koordination/components/GfCockpit.jsx";
import { gfKennzahlen, abteilungsKacheln } from "../../modules/koordination/logic.js";
import { bilanzZeitraeume } from "../../lib/smart/bilanzWoche.js";
import BilanzWoche from "../../modules/smart/components/BilanzWoche.jsx";
import { archivPlanen, archivAbrufen, _archivVergessen } from "../../lib/archivAbruf.js";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const APP = lies("../../legacy/App.jsx");
const GF = lies("../../modules/koordination/components/GfCockpit.jsx");

const cockpit = (extra = {}) => renderToStaticMarkup(createElement(ZahlenCockpit, {
  zahlen: {
    kennzahlen: gfKennzahlen({ erloese: 1000, lohn: 400, kraftstoff: 0, kfzKosten: 0, verwaltungKosten: 100 }),
    kacheln: abteilungsKacheln({ einsatz: { schichten: 5, unbestaetigt: 0 } }),
    stundenJeName: new Map(), fuelModus: {},
    digest: { unbestaetigt: 0, belegeFehlen: 0, dokAb: 0, maNichtPlanbar: 0,
      baustellenMinus: 0, baustellenOhneErloes: 0, lnOffen: 0, matUeberfaellig: 0 },
  },
  mitarbeiter: [], noten: {}, ko: {}, akteur: "chefin", oeffne: () => {}, welt: null, ...extra,
}));

describe("① Periodenwahl im Zahlen-Cockpit", () => {
  it("periodeSchritt: erster des Monats vor dem Sprung, Quartal = drei Monate, Jahr ohne 29.02-Falle", () => {
    const k = (d, p) => periodenKey(d, p);
    expect(k(periodeSchritt(new Date(2026, 0, 31, 12), "monat", 1), "monat")).toBe("2026-02");
    expect(k(periodeSchritt(new Date(2026, 2, 31, 12), "monat", -1), "monat")).toBe("2026-02");
    expect(k(periodeSchritt(new Date(2026, 10, 30, 12), "quartal", 1), "quartal")).toBe("2027-Q1");
    expect(k(periodeSchritt(new Date(2026, 1, 10, 12), "quartal", -1), "quartal")).toBe("2025-Q4");
    expect(k(periodeSchritt(new Date(2028, 1, 29, 12), "jahr", 1), "jahr")).toBe("2029");
    expect(k(periodeSchritt(new Date(2028, 1, 29, 12), "jahr", 1), "monat")).toBe("2029-02");
  });

  it("das Cockpit zeigt Monat / Quartal / Jahr und den Titel der gewählten Periode", () => {
    const html = cockpit({ periode: { periode: "quartal", anker: new Date(2026, 9, 15, 12) }, onPeriode: () => {} });
    expect(html).toContain('data-anker="koordination.gf.periode"');
    for (const w of [">Monat<", ">Quartal<", ">Jahr<"]) expect(html).toContain(w);
    expect(html).toMatch(/aria-pressed="true"[^>]*>Quartal</);
    expect(html).toContain("Q4/2026");
    expect(html, "der Hinweis behauptet noch « laufendes Jahr »").not.toContain("laufendes Jahr");
  });

  it("ohne Periodenwahl bleibt das Cockpit wie bisher (laufendes Jahr)", () => {
    const html = cockpit();
    expect(html).not.toContain('data-anker="koordination.gf.periode"');
    expect(html).toContain("laufendes Jahr");
  });

  it("die gewählte Periode erreicht die Rechnung (firmenErgebnis) und das Cockpit", () => {
    expect(GF).toMatch(/function useGfZahlen\(\{[^)]*periode = "jahr", anker = null/);
    expect(GF).toMatch(/firmenErgebnis\(\{[^}]*periode, anker: anker \|\| new Date\(\) \}\)/);
    expect(GF).toMatch(/useGfZahlen\(\{[^}]*periode: gfPeriode\.periode, anker: gfPeriode\.anker \}\)/);
    expect(GF).toMatch(/<ZahlenCockpit [^\n]*periode=\{gfPeriode\} onPeriode=\{setGfPeriode\}/);
  });
});

describe("② 27-10 + 27-6 — quartalLabel nennt den Zeitraum von « Gesamt »", () => {
  it("App.jsx importiert quartalLabel und schreibt ihn neben « Gesamt — alle geladenen Wochen »", () => {
    expect(APP).toMatch(/import \{[^}]*\bquartalLabel\b[^}]*\} from "\.\.\/lib\/dates\.js";/);
    expect(APP).toContain('<div className="mp"><span className="mp-l">{tt("Gesamt — alle geladenen Wochen")}</span></div>{quartalLabel(data)&&<span className="fns" data-anker="monat.gesamt-zeitraum">{quartalLabel(data)}</span>}');
  });
});

describe("③ 27-5 — das Cockpit ruft das Archiv beim Öffnen ab", () => {
  it("archivAbrufen startet das eingeplante Nachladen sofort", () => {
    _archivVergessen();
    let n = 0;
    archivPlanen(() => { n += 1; }, { an: () => true, frist: 60_000 });
    expect(n).toBe(0);
    archivAbrufen();
    expect(n).toBe(1);
    _archivVergessen();
  });
  it("GfCockpit ruft archivAbrufen in einem Effekt beim Öffnen", () => {
    expect(GF).toMatch(/import \{ archivAbrufen \} from "\.\.\/\.\.\/\.\.\/lib\/archivAbruf\.js";/);
    expect(GF).toMatch(/useEffect\(\(\) => \{ archivAbrufen\(\); \}, \[\]\);/);
  });
});

describe("④ 27-9 — eine Woche ohne Momentaufnahme wird benannt", () => {
  const bild = (woche, kw, montag) => ({ woche, kw, montag, zeit: `${montag}T08:00:00.000Z`, file: [] });
  const W40 = bild("2026-W40", 40, "2026-09-28"), W42 = bild("2026-W42", 42, "2026-10-12");

  it("bilanzZeitraeume trägt die fehlenden Wochen des Zeitraums", () => {
    const z = bilanzZeitraeume([W42, W40], { jetzt: "2026-10-14T10:00:00.000Z" });
    expect(z.map((x) => x.woche)).toEqual(["2026-W42", "2026-W40"]);
    expect(z[0].luecken).toEqual([]);
    expect(z[1].luecken).toEqual([{ woche: "2026-W41", kw: 41 }]);
  });

  it("bis heute: Wochen zwischen der letzten Momentaufnahme und der laufenden Woche fehlen benannt", () => {
    const z = bilanzZeitraeume([W40], { jetzt: "2026-10-21T10:00:00.000Z" });   // KW 43
    expect(z[0].luecken).toEqual([{ woche: "2026-W41", kw: 41 }, { woche: "2026-W42", kw: 42 }]);
  });

  it("der Schirm sagt « Keine Momentaufnahme: KW 41 »", () => {
    const html = renderToStaticMarkup(createElement(BilanzWoche,
      { wochen: [W42, W40], fileJetzt: [], verlauf: [], aufschuebe: [], akten: [], jetzt: "2026-10-14T10:00:00.000Z" }));
    expect(html).not.toContain('data-anker="bilanz.luecke"');   // gewählt ist KW 42, ohne Lücke
    const z = bilanzZeitraeume([W40], { jetzt: "2026-10-21T10:00:00.000Z" });
    expect(z[0].luecken.length).toBe(2);
    const html2 = renderToStaticMarkup(createElement(BilanzWoche,
      { wochen: [W40], fileJetzt: [], verlauf: [], aufschuebe: [], akten: [], jetzt: "2026-10-21T10:00:00.000Z" }));
    expect(html2).toContain('data-anker="bilanz.luecke"');
    expect(html2).toContain("Keine Momentaufnahme: KW 41, KW 42");
  });
});

describe("⑤ Wochen-Übersicht — Sprung zur Quartalsbilanz (nur mit rentab)", () => {
  it("App.jsx reicht den Sprung nur bei rentab und setzt die Periode Quartal", () => {
    expect(APP).toMatch(/import \{ periodeSchreiben \} from "\.\.\/modules\/statistik\/logic\.js";/);
    expect(APP).toMatch(/<QuartalView data=\{data\} zurQuartalsbilanz=\{allow\.includes\("rentab"\)\?\(\)=>\{periodeSchreiben\(\(\(\)=>\{try\{return sessionStorage;\}catch\{return null;\}\}\)\(\),"quartal"\);go\("rentab"\);\}:null\}/);
    expect(APP).toMatch(/function QuartalView\(\{data,openWeek,anlegen,zurQuartalsbilanz=null\}\)/);
    expect(APP).toMatch(/\{zurQuartalsbilanz&&<button [^>]*data-anker="quartal\.zur-quartalsbilanz" onClick=\{zurQuartalsbilanz\}>/);
  });
});
