// ============================================================
//  R3.3 · PERF P5b (27.10.2026) — UN FORMATEUR DE DATE, PAS UN PAR APPEL.
//  Profil CPU de Staging (master, CPU×4, Deploy-Agent) : dates.js:85
//  `dateLabel`, dates.js:222 `revDate`, format.js:13/16 `tsLabel` parmi les
//  points chauds du boot, de fuel et de durchfuehrung. `toLocaleDateString(loc,
//  opts)` reconstruit un formateur Intl à chaque appel (≈ 90 µs mesurés).
//   ① même chaîne qu'avant, date par date (l'app parle de-DE : dateLabel,
//     weekLabel, berlinDatum, berlinZeit, tsLabel) — y compris aux
//     changements d'heure ;
//   ② cent appels : un seul formateur construit (ROUGE SANS LE CORRECTIF) ;
//   ③ revDate : même instant qu'avant, une Date NEUVE à chaque appel, null
//     pour l'illisible.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { dateLabel, weekLabel, berlinDatum, berlinZeit, revDate, BERLIN_TZ, isoWeek } from "../dates.js";
import { tsLabel } from "../format.js";

afterEach(() => { vi.restoreAllMocks(); });

const TAGE = [new Date(2026, 0, 1), new Date(2026, 2, 29, 1, 30), new Date(2026, 2, 29, 3, 30), new Date(2026, 9, 25, 2, 30),
  new Date(2026, 11, 31, 23, 59), new Date(Date.UTC(2026, 5, 30, 22, 30))];

describe("R3.3 P5b · datumsFormat gepuffert", () => {
  it("① même chaîne qu'avant", () => {
    for (const d of TAGE) {
      expect(dateLabel(d)).toBe(d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit" }));
      expect(berlinDatum(d.toISOString())).toBe(d.toLocaleDateString("de-DE", { timeZone: BERLIN_TZ, day: "2-digit", month: "2-digit", year: "numeric" }));
      expect(berlinZeit(d.toISOString())).toBe(d.toLocaleString("de-DE", { timeZone: BERLIN_TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }));
      const m = new Date(d); const e = new Date(m.getTime() + 6 * 86400000);
      expect(weekLabel({ monday: m.toISOString(), tag: "x" })).toContain(e.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit" }));
      expect(weekLabel({ monday: m.toISOString(), tag: "x" })).toContain(String(isoWeek(revDate(m.toISOString()))).padStart(2, "0"));
      const zeit = d.toLocaleTimeString("de-DE", { timeZone: BERLIN_TZ, hour: "2-digit", minute: "2-digit" });
      expect(tsLabel(d.toISOString())).toContain(zeit);
    }
    expect(dateLabel(new Date("x"))).toBe("");
    expect(berlinDatum("kein Datum")).toBe("—");
    expect(tsLabel("")).toBe("");
  });

  it("② cent appels : un seul formateur construit", () => {
    dateLabel(TAGE[0]);
    const spion = vi.spyOn(Intl, "DateTimeFormat");
    const spionAlt = vi.spyOn(Date.prototype, "toLocaleDateString");
    for (let i = 0; i < 100; i++) dateLabel(TAGE[i % TAGE.length]);
    expect(spion).not.toHaveBeenCalled();
    expect(spionAlt).not.toHaveBeenCalled();
  });

  it("③ revDate : même instant, Date neuve, null pour l'illisible", () => {
    for (const s of ["2026-10-27", "2026-10-27T08:00:00Z", "27.10.26", "Mon Oct 26 2026", "x", ""]) {
      const alt = new Date(s);
      const a = revDate(s), b = revDate(s);
      if (isNaN(alt)) { expect(a).toBe(null); continue; }
      expect(a.getTime()).toBe(alt.getTime());
      expect(b).not.toBe(a);
      a.setDate(a.getDate() + 3);
      expect(revDate(s).getTime()).toBe(alt.getTime());
    }
  });
});
