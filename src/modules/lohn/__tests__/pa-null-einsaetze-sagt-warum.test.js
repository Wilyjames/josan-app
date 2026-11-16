// ============================================================
//  27.10.2026 · BEFUND DU STAGING-SMOKE RELEASE 3 (Koordination) — Lohn
//  10/2026 : « Spalte Einsätze = 0 bei ALLEN MA », Konstat-Hinweis 0, ohne
//  ein Wort warum. Gemessen : 117 Einsätze 01.–14.10., alle « Nicht
//  bestätigt » ; die Bestätigungen der Wochen liegen unter Namen, die im Plan
//  niemand trägt. Der Prüfassistent zählt jetzt beides : die nicht bestätigten
//  Schichten des Monats (sie werden nicht bezahlt) und die Bestätigungen, die
//  keinem Namen des Plans gehören — die Spur, die zur Ursache führt.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { fremdeBestaetigungenJeWoche, bestaetigungsStandImMonat } from "../logic.js";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const WEEKS = [{ tag: "05.10-11.10.26" }, { tag: "12.10-18.10.26" }];
const E = [
  { wi: 0, name: "Pia Probe", date: new Date(2026, 9, 5), unbestaetigt: true },
  { wi: 0, name: "Pia Probe", date: new Date(2026, 9, 6), unbestaetigt: true },
  { wi: 1, name: "Udo Test", date: new Date(2026, 9, 12), unbestaetigt: false },
  { wi: 1, name: "Udo Test", date: new Date(2026, 8, 30), unbestaetigt: true },   // septembre
];
const CONF2 = { "05.10-11.10.26_m01 pia probe": { schichten: {} }, "12.10-18.10.26_udo test": { schichten: {} } };
const CONF = { "05.10-11.10.26_m01 pia probe": "2026-10-04T10:00:00.000Z|app" };

describe("0 Einsätze sagt, warum", () => {
  it("je Woche : die Bestätigungen, deren Name im Plan fehlt (conf und conf2, einmal gezählt)", () => {
    expect(fremdeBestaetigungenJeWoche(WEEKS, E, CONF, CONF2)).toEqual([1, 0]);
  });
  it("im Monat : nicht bestätigte Schichten und fremde Bestätigungen der Wochen des Monats", () => {
    const f = fremdeBestaetigungenJeWoche(WEEKS, E, CONF, CONF2);
    expect(bestaetigungsStandImMonat({ einsaetze: E, monat: "2026-10", fremdJeWoche: f })).toEqual({ unbestaetigt: 2, fremd: 1 });
    expect(bestaetigungsStandImMonat({ einsaetze: E, monat: "2026-09", fremdJeWoche: f })).toEqual({ unbestaetigt: 1, fremd: 0 });
  });
  it("der Prüfassistent zeigt es neben den Stunden", () => {
    const pa = lies("../components/PruefassistentPanel.jsx");
    expect(pa).toContain('data-anker="lohn-pa-unbestaetigt"');
    const lb = lies("../components/LohnBereich.jsx");
    expect(lb).toContain("bstStand={bstStand}");
    expect(lb).toContain("fremdeBestaetigungenJeWoche(data.weeks || [], einsaetze,");
  });
});
