// A6 · 23.12.2026 — Material, Unterkunft und QM am Telefon (390 px) : was gemessen wurde, bleibt so.
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { rollenUm } from "../../lib/reiterSichtbar.js";
import { echtzeitAnfang } from "../../modules/material/echtzeitOrdnung.js";
import { achsenWort, buchhaltungCsv, prognoseCsv } from "../../modules/unterkunft/buchhaltung.js";
import { WochenBedarfTafel } from "../../modules/unterkunft/components/UnterkunftBuchhaltung.jsx";

const lies = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");

describe("Reiterleiste", () => {
  const leiste = { left: 10, right: 380, width: 370 };
  it("ein Reiter im Bild bewegt nichts, einer ausserhalb kommt in die Mitte", () => {
    expect(rollenUm(leiste, { left: 12, right: 90, width: 78 })).toBe(0);
    expect(rollenUm(leiste, { left: 500, right: 650, width: 150 })).toBe(380);
    expect(rollenUm(leiste, { left: -100, right: 0, width: 100 })).toBeLessThan(0);
  });
});

describe("Echtzeit-Übersicht", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("am Telefon und am Schreibtisch wieder 200 Zeilen, wie vor dem 23.12.", () => {
    vi.stubGlobal("window", { matchMedia: () => ({ matches: true }) }); expect(echtzeitAnfang()).toBe(200);   // Z4 24.12., Anordnung des Inhabers : wieder 200 Zeilen, sie rollen in ihrem Rahmen
    vi.stubGlobal("window", { matchMedia: () => ({ matches: false }) }); expect(echtzeitAnfang()).toBe(200);
  });
});

describe("Buchhaltung Unterkunft : die Woche heisst überall KW", () => {
  it("Schirm und CSV sagen dasselbe Wort ; andere Achsen bleiben, wie sie sind", () => {
    expect(achsenWort("2026-W51", "woche")).toBe("KW 51 · 14.12.–20.12.2026");
    expect(achsenWort("2026-12", "monat")).toBe("12.2026");
    expect(achsenWort("Haus Übungsblick", "haus")).toBe("Haus Übungsblick");
    expect(achsenWort("—", "woche")).toBe("—");
    const z = { schluessel: "2026-W51", naechte: 1, personen: 1, betten: 1, kosten: 1, kostenProNacht: 1, kostenProPerson: 1 };
    expect(buchhaltungCsv([z], "woche")).toContain("KW 51 ·"); expect(buchhaltungCsv([z], "woche")).not.toContain("W51;");
    expect(prognoseCsv({ wochen: [{ kw: "2026-W51", planNaechte: 1, prognose: 1, istNaechte: 0, istKosten: 0 }] })).toContain("KW 51 ·");
  });
});

describe("Tabellen am Telefon", () => {
  const app = lies("legacy/App.jsx");
  // Z4 24.12., Anordnung des Inhabers : Bestand und Planung sind wieder Tabellen mit Kopfzeile, wie am 22.12. (vom 23.12. bis heute Karten)
  it.each(['<th>{tt("Tag · Datum")}</th><th>{tt("Material")}</th><th>{tt("Menge")}</th><th>{tt("Box")}</th><th>{tt("Status")}</th><th>{tt("Standort")}</th>', '<th>{tt("Artikel")}</th><th>{tt("Kategorie")}</th><th>{tt("Gruppe")}</th>'])("Material %# : Tabelle mit Kopfzeile, keine Karten", (kopf) => {
    const a = app.indexOf(kopf); expect(a).toBeGreaterThan(0); const t = app.slice(app.lastIndexOf('<div className="table-scroll', a), app.indexOf("</table>", a));
    expect(t.startsWith('<div className="table-scroll"><table className="tbl">')).toBe(true); expect(t).not.toContain("data-l=");
  });
  it("Bedarf der Woche rendert mit Umschlag", () => {
    expect(renderToStaticMarkup(createElement(WochenBedarfTafel, { kw: "2026-W46" }))).toContain("ukb-buchhaltung");
    expect(lies("modules/unterkunft/components/UnterkunftBuchhaltung.jsx").match(/<table/g)).toHaveLength(3);
    // Chef 24.12. : am Telefon wieder Tabellen mit ihrer Kopfzeile, wie am 22.12.
    expect(lies("modules/unterkunft/components/UnterkunftBuchhaltung.jsx")).not.toContain("tbl-karten");
    expect(lies("modules/unterkunft/components/UnterkunftBuchhaltung.jsx").match(/<table className="tbl"><thead>/g)).toHaveLength(3);
  });
});
