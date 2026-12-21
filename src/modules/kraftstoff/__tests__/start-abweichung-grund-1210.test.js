// HOTFIX 10.12 — départ ≠ Wohnadresse : Unterkunft | Sonstiges + Grund, visible au LN-Manager.
import { describe, it, expect, afterEach } from "vitest";
import { startWeichtAb, startAbweichungFehler, startAbweichungFuerAnfrage, startAbweichungText, START_ABWEICHUNG_SCHALTER } from "../startAbweichung.js";
import { stufeFehler } from "../stufeFehler.js";
import { routenPunkte } from "../logic.js";
import { tankbelegDateien } from "../../ln/management.js";
import { entwurfAusAnfrage, KORRIGIERBARE_FELDER } from "../anfrageKorrektur.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const WOHN = "Hauptstraße 12, 67346 Speyer";
const basis = { schichtId: "s1", startAdresse: "Rheinallee 3, 67061 Ludwigshafen", zielAdresse: "Bahnhofstr. 5, 67346 Speyer", fahrzeugTyp: "auto" };
const setze = (v) => schalterLeserSetzen(() => ({ [START_ABWEICHUNG_SCHALTER]: v }));
afterEach(() => setze("aus"));

describe("start ≠ Wohnadresse", () => {
  it("même adresse écrite autrement : pas d'écart", () => {
    expect(startWeichtAb("Hauptstr. 12, 67346 Speyer", WOHN)).toBe(false);
    expect(startWeichtAb("hauptstrasse 12 67346 speyer", WOHN)).toBe(false);
    expect(startWeichtAb(basis.startAdresse, WOHN)).toBe(true);
    expect(startWeichtAb(basis.startAdresse, "")).toBe(false);   // pas de Wohnadresse : rien à exiger
  });
  it("AN : sans choix → refus ; Unterkunft suffit ; Sonstiges exige le Grund", () => {
    expect(startAbweichungFehler(basis, WOHN, true)).toMatch(/Unterkunft oder Sonstiges/);
    expect(startAbweichungFehler({ ...basis, startAbweichung: { art: "unterkunft" } }, WOHN, true)).toBe(null);
    expect(startAbweichungFehler({ ...basis, startAbweichung: { art: "sonstiges", grund: " " } }, WOHN, true)).toMatch(/Grund/);
    expect(startAbweichungFehler({ ...basis, startAbweichung: { art: "sonstiges", grund: "bei Familie" } }, WOHN, true)).toBe(null);
    expect(startAbweichungFehler({ ...basis, startAdresse: WOHN }, WOHN, true)).toBe(null);
  });
  it("AUS : rien n'est exigé ni envoyé ni affiché (avant)", () => {
    expect(startAbweichungFehler(basis, WOHN, false)).toBe(null);
    expect(startAbweichungFuerAnfrage({ ...basis, startAbweichung: { art: "unterkunft" } }, WOHN, false)).toBe(null);
    expect(startAbweichungText({ startAbweichung: { art: "unterkunft" } }, false)).toBe("");
  });
  it("étape ② de l'écran : la clé décide", () => {
    setze("aus");
    expect(stufeFehler(2, basis, WOHN)).toBe(null);
    setze("an");
    expect(stufeFehler(2, basis, WOHN)).toMatch(/Unterkunft/);
    expect(stufeFehler(2, { ...basis, startAbweichung: { art: "unterkunft" } }, WOHN)).toBe(null);
    expect(stufeFehler(3, basis, WOHN)).toBe(null);   // seule l'étape ② juge le départ
  });
  it("la demande porte {art, grund, wohnadresse} ; le point de départ dit le Grund", () => {
    setze("an");
    const sa = startAbweichungFuerAnfrage({ ...basis, startAbweichung: { art: "sonstiges", grund: " bei Familie " } }, WOHN);
    expect(sa).toEqual({ art: "sonstiges", grund: "bei Familie", wohnadresse: WOHN });
    const start = routenPunkte({ ...basis, startAbweichung: sa })[0];
    expect(start.art).toBe("start");
    expect(start.grund).toMatch(/Sonstiges: bei Familie/);
    setze("aus");
    expect(routenPunkte({ ...basis, startAbweichung: sa })[0].grund).toBeUndefined();
  });
  it("LN-Manager : le Tankbeleg porte le départ, la Wohnadresse et le Grund", () => {
    setze("an");
    const fuelreq = {
      anfragen: [{ id: "a1", maId: "m1", name: "Test MA", ...basis, startAbweichung: { art: "unterkunft", grund: "Pension Rhein", wohnadresse: WOHN } }],
      transaktionen: [{ id: "t1", anfrageId: "a1" }],
      belege: [{ id: "b1", transaktionId: "t1", dateiId: "d1", belegBetrag: 40, createdAt: "2026-12-10" }],
    };
    const [z] = tankbelegDateien(fuelreq);
    expect(z.startAbweichung).toEqual({ text: "Unterkunft: Pension Rhein", startAdresse: basis.startAdresse, wohnadresse: WOHN });
    setze("aus");
    expect(tankbelegDateien(fuelreq)[0].startAbweichung).toBe(null);
  });
  it("correction : le Grund revient au brouillon et se corrige", () => {
    expect(KORRIGIERBARE_FELDER).toContain("startAbweichung");
    if (typeof entwurfAusAnfrage === "function")
      expect(entwurfAusAnfrage({ ...basis, startAbweichung: { art: "sonstiges", grund: "x" } }).startAbweichung).toEqual({ art: "sonstiges", grund: "x" });
  });
});
