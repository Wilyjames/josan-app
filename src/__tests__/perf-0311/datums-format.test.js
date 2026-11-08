// ============================================================
//  PERF 03.11.2026 — les formateurs de dates gardés par (langue, options).
//  `toLocaleDateString(loc, opt)` construit un Intl.DateTimeFormat à chaque
//  appel (audit : startDatum 73 ms, monthLabel 45 ms Lohn / 137 ms au
//  démarrage MA). `formatFuer` garde le formateur ; ce banc prouve que la
//  chaîne rendue est la MÊME, langue par langue, date par date.
// ============================================================
import { describe, it, expect } from "vitest";
import { formatFuer, monthLabel, quartalLabel } from "../../lib/dates.js";
import { startDatum, startNaechste } from "../../lib/smart/startseite.js";

const LANGUES = ["de-DE", "fr-FR", "en-GB", "en-US", "tr-TR", "pl-PL", "ro-RO", "ar-EG", "ja-JP"];
const OPTIONS = [
  { month: "long", year: "numeric" },
  { month: "short" },
  { weekday: "long", day: "numeric", month: "long" },
  { day: "2-digit", month: "2-digit", year: "2-digit" },
  { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" },
];
const DATES = [new Date(2026, 0, 1), new Date(2026, 2, 29, 2, 30), new Date(2026, 9, 25, 3, 0), new Date(2026, 11, 31, 23, 59),
  new Date(2024, 1, 29), new Date(1999, 6, 4, 12), new Date("2026-11-03T12:00:00Z")];

describe("perf-0311 · formatFuer ≡ toLocaleDateString", () => {
  it("même chaîne pour chaque langue, chaque option, chaque date", () => {
    for (const loc of LANGUES) for (const opt of OPTIONS) for (const d of DATES)
      expect(formatFuer(loc, opt).format(d), `${loc} ${JSON.stringify(opt)} ${d.toISOString()}`)
        .toBe(d.toLocaleDateString(loc, opt));
  });

  it("le formateur est gardé : même (langue, options) → même objet", () => {
    expect(formatFuer("de-DE", { month: "long", year: "numeric" })).toBe(formatFuer("de-DE", { month: "long", year: "numeric" }));
    expect(formatFuer("fr-FR", { month: "long", year: "numeric" })).not.toBe(formatFuer("de-DE", { month: "long", year: "numeric" }));
    expect(formatFuer("de-DE", { month: "short" })).not.toBe(formatFuer("de-DE", { month: "long" }));
  });

  it("monthLabel et quartalLabel rendent les chaînes d'avant", () => {
    for (let y = 2025; y <= 2027; y++) for (let m = 1; m <= 12; m++)
      expect(monthLabel(`${y}-${String(m).padStart(2, "0")}`))
        .toBe(new Date(y, m - 1, 1).toLocaleDateString("de-DE", { month: "long", year: "numeric" }));
    expect(monthLabel("2026-13")).toBe("");
    expect(monthLabel("")).toBe("");
    expect(quartalLabel({ weeks: [{ monday: "2026-12-28" }, { monday: "2027-01-04" }] })).toBe("Dez 2026–Jan 2027");
    expect(quartalLabel({ weeks: [{ monday: "2026-03-02" }, { monday: "2026-05-04" }] })).toBe("Mär–Mai 2026");
  });

  it("startDatum et startNaechste rendent les chaînes d'avant", () => {
    for (const d of DATES) expect(startDatum(d)).toBe(d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }));
    expect(startDatum(new Date(2026, 10, 1))).toBe("Sonntag, 1. November");
    expect(startDatum(new Date("x"))).toBe("");
    const n = startNaechste({ naechste: { tag: "2026-11-04", baustelle: "B", uhrzeit: "07:00" } }, new Date(2026, 10, 3));
    expect(n.wochentag).toBe("Mittwoch, 4. November");
  });
});
