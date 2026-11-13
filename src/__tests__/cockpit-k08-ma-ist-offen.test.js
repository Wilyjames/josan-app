// K3-COCKPIT-08 · K08.18b (30.10.2026) — Cockpit-Beschreibung, Kapitel 08:
// „Fehlende Angaben dürfen nicht stillschweigend als null Stunden oder als
// vollständig erledigte Schicht interpretiert werden.“ Auf Staging zeigte die
// Karte einer vergangenen Schicht im „Mein Plan“ des Mitarbeiters
// „🕒 Ist: wie geplant“, obwohl für sie KEINE Ist-Zeit erfasst war
// (src/legacy/App.jsx, Zeile `data-testid="mc-ln-ist"`). Die Hausregel
// (durchfuehrung/differenz.js, n°193): man erklärt nicht „wie geplant“, wozu
// niemand etwas gesagt hat.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_IST_NICHT_ERFASST } from "../modules/zeitbefund/maIstAnzeige.js";
import { quelle } from "./_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle();
const i = APP.indexOf('data-testid="mc-ln-ist"');
const KARTE = APP.slice(i, APP.indexOf('data-anker="ma-ist-abgerechnet"', i));

describe("K08.18b MA-Karte: ohne Ist-Zeit steht nicht „wie geplant“", () => {
  it("die Ist-Zeile der Karte ist gefunden", () => {
    expect(i).toBeGreaterThan(0);
    expect(KARTE).toContain("rec?");
  });
  it("ohne Eintrag sagt die Karte, dass nichts erfasst ist", () => {
    expect(KARTE).not.toContain('tt("wie geplant")');
    expect(KARTE).toContain("tt(MA_IST_NICHT_ERFASST)");
    expect(MA_IST_NICHT_ERFASST).toBe("noch nicht erfasst");
    expect(APP).toContain('import { MA_IST_NICHT_ERFASST } from "../modules/zeitbefund/maIstAnzeige.js";');
  });
});
