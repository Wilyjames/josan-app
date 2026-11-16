// ============================================================
//  HOTFIX 11.11.2026 · LOHN-PA — Prüfassistent, Kachelreihe (Foto Inhaber, 412 px).
//  ① « gegenüber Vormonat » : laufender Monat ≠ voller Vormonat → keine Zahl,
//    « Monat läuft — Vergleich am Monatsende » ; abgeschlossener Monat wie bisher ;
//    Farbe neutral (kein grün/rot auf einer Veränderung).
//  ② Stunden-Kachel : Zahl, « Stunden », dann die Nebenzeile in normaler Schreibung.
//  ③ Telefon : zwei regelmäßige Spalten, keine Kachel sprengt die Reihe.
//  Nur Anzeige — kein Betrag, keine Berechnung geändert. Fiktive Daten.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PruefassistentPanel from "../../modules/lohn/components/PruefassistentPanel.jsx";
import { vormonatVergleich } from "../../modules/lohn/vormonatVergleich.js";
import { heuteIso } from "../../lib/dates.js";
import { REFONTE_CSS } from "../../styles/refonte/index.js";
import { css } from "../../styles.js";

const RES = { rows: [{ name: "P-FIKTIV-1", netMin: 9960, brutto: 3566.38, katStunden: 48, ohneSatz: 1, rows: [] }],
  summe: { brutto: 3566.38 } };
const laufend = heuteIso().slice(0, 7);
const pa = (monat) => renderToStaticMarkup(createElement(PruefassistentPanel, { res: RES, monat,
  sd: { mitarbeiter: [] }, vormonatBrutto: 14005.70, konstatOffen: 82 }));
const kachel = (html, anker) => {
  const i = html.indexOf(`data-anker="${anker}"`);
  if (i < 0) return "";
  const start = html.lastIndexOf("<div", i);
  let tiefe = 0, j = start;
  const re = /<\/?div\b[^>]*>/g; re.lastIndex = start;
  for (let m; (m = re.exec(html));) { tiefe += m[0][1] === "/" ? -1 : 1; if (!tiefe) { j = re.lastIndex; break; } }
  return html.slice(start, j);
};

describe("① Vergleich zum Vormonat", () => {
  it("Logik : laufender Monat → keine Zahl ; abgeschlossener → Wert wie berechnet", () => {
    expect(vormonatVergleich({ monat: "2026-11", heute: "2026-11-11", veraenderung: -10439.32, veraenderungProzent: -74.54 }))
      .toEqual({ laeuft: true });
    expect(vormonatVergleich({ monat: "2026-12", heute: "2026-11-11", veraenderung: 5, veraenderungProzent: 1 }))
      .toEqual({ laeuft: true });
    expect(vormonatVergleich({ monat: "2026-10", heute: "2026-11-11", veraenderung: -10439.32, veraenderungProzent: -74.54 }))
      .toEqual({ laeuft: false, wert: -10439.32, prozent: -74.54 });
    expect(vormonatVergleich({ monat: "2026-10", heute: "2026-11-11", veraenderung: null })).toBeNull();
  });
  it("laufender Monat : keine irreführende Zahl, der Satz sagt warum", () => {
    const k = kachel(pa(laufend), "lohn-pa-vormonat");
    expect(k).toContain("Monat läuft — Vergleich am Monatsende");
    expect(k).not.toMatch(/%/);
    expect(k).not.toContain("10.439,32");
  });
  it("abgeschlossener Monat : Wert und Prozent wie bisher, Farbe neutral", () => {
    const k = kachel(pa("2025-10"), "lohn-pa-vormonat");
    expect(k).toContain("10.439,32");
    expect(k).toContain("(-74,54 %)");
    expect(k).toContain("gegenüber Vormonat");
    expect(k).not.toMatch(/class="tnum (green|red)"/);
  });
});

describe("② Stunden-Kachel", () => {
  it("Zahl, dann « Stunden », dann die Nebenzeile", () => {
    const k = kachel(pa("2025-10"), "lohn-pa-stunden");
    const b = k.indexOf("166 h"), s = k.indexOf(">Stunden<"), n = k.indexOf("+ 48 h bezahlte Abwesenheit");
    expect(b).toBeGreaterThan(-1);
    expect(s).toBeGreaterThan(b);
    expect(n).toBeGreaterThan(s);
  });
  it("die Majuskel-Regel des <small> gilt nicht für die Stunden-Kachel", () => {
    expect(REFONTE_CSS).not.toMatch(/\.lohn-pruef \.kf-zahl small\{[^}]*uppercase/);
    expect(REFONTE_CSS).toMatch(/\.lohn-pruef \.kf-zahl\[data-anker=lohn-pa-stunden\] small\{[^}]*text-transform:none/);
  });
});

describe("③ Telefon : zwei Spalten", () => {
  it("unter 620 px ein Raster aus zwei gleichen Spalten", () => {
    expect(REFONTE_CSS).toMatch(/\.lohn-pruef \.kf-zahlen\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  });
  it("keine Kachel mit <small> wird auf volle Breite gezogen", () => {
    expect(css).not.toContain(".lohn-pruef .kf-zahlen>.kf-zahl:has(>small){order:1;flex-basis:100%}");
  });
});
