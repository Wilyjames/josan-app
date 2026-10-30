// K4-Lücke G16 (Audit 27 #1) — la période « Quartal » dans la Statistik.
// Vorher : PERIODEN = Tag/Woche/Monat/Jahr ; « quartal » retombait sur « jahr ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../../modules/statistik/logic.js";
import process from "node:process";
import { tageDerPeriode } from "../../modules/statistik/firmenkosten.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");

describe("G16 · Quartal", () => {
  it("PERIODEN kennt das Quartal, und es überlebt F5", () => {
    expect(S.PERIODEN).toEqual(["tag", "woche", "monat", "quartal", "jahr"]);
    expect(S.periodeLabel("quartal")).toBe("Quartal");
    expect(S.gemerktePeriode("quartal")).toBe("quartal");   // vorher « jahr »
  });
  it("Schlüssel AAAA-Qn, Titel, Fenster, Horizont, Zugehörigkeit", () => {
    expect(S.periodenKey("2026-11-15T12:00:00", "quartal")).toBe("2026-Q4");
    expect(S.periodenKey(new Date(2026, 2, 31, 12), "quartal")).toBe("2026-Q1");
    expect(S.periodenKey(new Date(2026, 3, 1, 12), "quartal")).toBe("2026-Q2");
    expect(S.periodenTitel("2026-Q4", "quartal")).toBe("Q4/2026");
    expect(S.periodenFenster("quartal", new Date(2026, 10, 15, 12))).toEqual({ von: "2026-10-01", bis: "2026-12-31" });
    expect(S.periodenFenster("quartal", new Date(2026, 1, 10, 12))).toEqual({ von: "2026-01-01", bis: "2026-03-31" });
    expect(S.kostenHorizont("quartal", new Date(2026, 3, 2, 12))).toBe("2026-06-30");
    expect(S.inPeriode(new Date(2026, 6, 1, 12), "quartal", new Date(2026, 8, 30, 12))).toBe(true);
    expect(S.inPeriode(new Date(2026, 9, 1, 12), "quartal", new Date(2026, 8, 30, 12))).toBe(false);
    expect(tageDerPeriode("quartal", "2026-11-15")).toHaveLength(92);
  });
  it("Schirm: Blättern um drei Monate, Grenzen, Verwaltungs-Pauschale = 3 Monate", () => {
    const sb = lies("src/modules/statistik/components/StatistikBereich.jsx");
    expect(sb).toMatch(/periode === "monat" \|\| periode === "quartal"/);
    expect(sb).toMatch(/richtung \* \(periode === "quartal" \? 3 : 1\)/);
    expect(sb).toMatch(/if \(periode === "quartal"\) return periodenFenster\(periode, d\)/);
    expect(lies("src/modules/statistik/components/WirtschaftCockpit.jsx")).toMatch(/ctx\.periode === "quartal" \? 3/);
    expect(lies("src/modules/statistik/firmenkosten.js")).toMatch(/periode === "quartal" \|\| periode === "jahr"/);
  });
});

// K4-Lücke 27-3 — les bornes de période se lisent à Berlin, pas dans le
// fuseau de l'appareil. Vorher (mesuré par l'audit) : sous TZ America/New_York
// `periodenKey("2026-01-01","jahr")` = "2025", "2026-04-01" tombait en mars ;
// sous TZ UTC, "2026-03-31T23:30:00Z" (01:30 à Berlin le 1er avril) = mars.
describe("G16 / 27-3 · Periodengrenzen in Europe/Berlin", () => {
  const unter = (tz, fn) => { const alt = process.env.TZ; process.env.TZ = tz; try { return fn(); } finally { process.env.TZ = alt; } };
  it("TZ America/New_York: ein ISO-Tag bleibt sein Kalendertag", () => unter("America/New_York", () => {
    expect(new Date("2026-01-01").getFullYear()).toBe(2025);            // le piège existe bien sous ce fuseau
    expect(S.periodenKey("2026-01-01", "jahr")).toBe("2026");
    expect(S.periodenKey("2026-04-01", "monat")).toBe("2026-04");
    expect(S.periodenKey("2026-10-01", "quartal")).toBe("2026-Q4");
    expect(S.periodenFenster("monat", "2026-04-01")).toEqual({ von: "2026-04-01", bis: "2026-04-30" });
  }));
  it("TZ UTC: ein Zeitstempel zählt zum Berliner Tag", () => unter("UTC", () => {
    expect(S.periodenKey("2026-03-31T23:30:00Z", "monat")).toBe("2026-04");
    expect(S.periodenKey("2026-03-31T23:30:00Z", "quartal")).toBe("2026-Q2");
  }));
});
