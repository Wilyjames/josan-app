// A6 · 23.12.2026 — Material, Unterkunft und QM am Telefon (390 px) : was gemessen wurde, bleibt so.
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { rollenUm } from "../../lib/reiterSichtbar.js";
import { echtzeitAnfang, ECHTZEIT_SCHRITT } from "../../modules/material/echtzeitOrdnung.js";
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
  it("am Telefon zuerst 10 Karten, am Schreibtisch unverändert", () => {
    vi.stubGlobal("window", { matchMedia: () => ({ matches: true }) }); expect(echtzeitAnfang()).toBe(10);
    vi.stubGlobal("window", { matchMedia: () => ({ matches: false }) }); expect(echtzeitAnfang()).toBe(ECHTZEIT_SCHRITT);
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

describe("Karten am Telefon : jede Zelle nennt ihr Wort", () => {
  const app = lies("legacy/App.jsx");
  const tabelle = (von) => { const a = app.indexOf(von); expect(a).toBeGreaterThan(0); return app.slice(app.lastIndexOf("table-scroll", a), app.indexOf("</tbody></table>", a) > 0 ? app.indexOf("</table>", a) : a); };
  it.each([['<th>{tt("Tag · Datum")}</th><th>{tt("Material")}</th>', 6], ['<th>{tt("Artikel")}</th><th>{tt("Kategorie")}</th><th>{tt("Gruppe")}</th>', 10]])("Material %#", (kopf, n) => {
    const t = tabelle(kopf); expect(t.startsWith("table-scroll tbl-karten")).toBe(true);
    const worte = [...t.slice(t.indexOf(kopf), t.indexOf("</thead>")).matchAll(/<th[^>]*>\{tt\("([^"]+)"\)\}/g)].map((m) => m[1]);
    const zellen = [...t.matchAll(/data-l=\{tt\("([^"]+)"\)\}/g)].map((m) => m[1]);
    expect(zellen).toHaveLength(n); expect(zellen).toEqual(worte);
  });
  it("Bedarf der Woche rendert mit Umschlag", () => {
    expect(renderToStaticMarkup(createElement(WochenBedarfTafel, { kw: "2026-W46" }))).toContain("ukb-buchhaltung");
    expect(lies("modules/unterkunft/components/UnterkunftBuchhaltung.jsx").match(/<table/g)).toHaveLength(3);
    // Chef 24.12. : am Telefon wieder Tabellen mit ihrer Kopfzeile, wie am 22.12.
    expect(lies("modules/unterkunft/components/UnterkunftBuchhaltung.jsx")).not.toContain("tbl-karten");
    expect(lies("modules/unterkunft/components/UnterkunftBuchhaltung.jsx").match(/<table className="tbl"><thead>/g)).toHaveLength(3);
  });
});
