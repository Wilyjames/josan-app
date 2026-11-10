// F6 — l'heure de départ recommandée partait du début du CONDUCTEUR ; un passager qui commence plus tôt arrivait en retard.
import { describe, it, expect } from "vitest";
import { fgAnalyse } from "../../modules/fahrgemeinschaft/logic.js";
const HAUS = "Musterweg 1, 55116 Mainz", ZIEL = "Bahnhofplatz 1, 67547 Worms";
const dist = (a, b) => (a === b ? 0 : 50);   // 50 km → 60 min à 50 km/h, + 15 min de marge
const analyse = (vonFahrer, vonMitfahrer) => fgAnalyse({ datum: "2026-09-07", baustelle: "Worms Hbf", baustellenAdr: ZIEL,
  eintraege: [{ name: "Anton Beispiel", von: vonFahrer }, { name: "Bruno Muster", von: vonMitfahrer }],
  mitarbeiter: [{ id: "ma-a", name: "Anton Beispiel", start: HAUS }, { id: "ma-b", name: "Bruno Muster", start: HAUS }],
  fuehrerscheine: { "ma-a": { nummer: "T-1", privatAuto: true, gueltigBis: "2030-01-01", klassen: ["B"] } }, dist }).vorschlaege[0];
describe("F6 · le départ recommandé sert celui qui commence le plus tôt", () => {
  it("conducteur 06:00, passager 05:30 → départ 04:15 (et non 04:45)", () => {
    const v = analyse("06:00", "05:30");
    expect(v.fahrer.name).toBe("Anton Beispiel");
    expect(v.abfahrtEmpfohlen).toBe("04:15");
  });
  it("même début : rien ne change (06:00 → 04:45)", () => {
    expect(analyse("06:00", "06:00").abfahrtEmpfohlen).toBe("04:45");
  });
  it("le passager commence plus tard : le début du conducteur fait foi (04:45)", () => {
    expect(analyse("06:00", "06:30").abfahrtEmpfohlen).toBe("04:45");
  });
});
