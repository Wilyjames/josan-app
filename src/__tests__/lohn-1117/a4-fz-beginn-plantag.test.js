// A4 (17.11.2026) · FZ « toute la Schicht qui commence le férié » : le jour de début est celui du PLAN, pas la première
// minute pointée. Arriver 10 min avant minuit ne fait pas perdre le FZ ; arriver en retard après minuit ne le donne pas.
// Clé lohn:fz_beginn_plantag_1117 — AUS = le calcul d'avant. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { normSd, lohnVoll, netMinutes, statusWirkung } from "../../lib/lohn.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
import { FZ_BEGINN_PLANTAG_SCHALTER, FZ_GANZE_SCHICHT_OKT_SCHALTER } from "../../lib/lnOptimierung.js";

const NAME = "Probe Beta";
const sd = normSd({ mitarbeiter: [{ id: "m2", name: NAME, vertrag: "vollzeit_168" }], loehne: { m2: { std: 20 } } });
const schicht = (date, von, bis) => ({ id: "s1", name: NAME, funktion: "100 SI", date, von, bis, uhrzeit: `${von}-${bis}`,
  net: netMinutes(von, bis, date), status: "", wirk: statusWirkung("") });
const fz = (date, von, bis, ist = null) => lohnVoll(sd, schicht(date, von, bis), date, ist).zu.list.filter((z) => z.name === "Feiertagszuschlag").reduce((s, z) => s + z.h, 0);
const WEIHNACHT = new Date(2026, 11, 25), HEILIGABEND = new Date(2026, 11, 24), EINHEIT = new Date(2026, 9, 3);
const frueh = { st: "ok", von: "23:50", bis: "08:00" }, spaet = { st: "ok", von: "00:05", bis: "07:30" }, puenktlich = { st: "ok", von: "23:30", bis: "07:30" };

afterEach(() => { lohnEntscheidSetzen(FZ_BEGINN_PLANTAG_SCHALTER, null); lohnEntscheidSetzen(FZ_GANZE_SCHICHT_OKT_SCHALTER, null); });

describe("A4 · FZ ganze Schicht : le jour de début est le jour du plan", () => {
  it("témoin : plan 25.12 00:00–08:00 sans pointage → FZ sur toute la Schicht", () => {
    expect(fz(WEIHNACHT, "00:00", "08:00")).toBe(7.5);
  });
  it("AN : pointé 10 min plus tôt (23:50) → le FZ reste, sur toute la Schicht pointée", () => {
    lohnEntscheidSetzen(FZ_BEGINN_PLANTAG_SCHALTER, true);
    expect(fz(WEIHNACHT, "00:00", "08:00", frueh)).toBeGreaterThanOrEqual(7.5);
  });
  it("AN : la veille du férié, en retard après minuit → pas plus de FZ que le ponctuel (0)", () => {
    lohnEntscheidSetzen(FZ_BEGINN_PLANTAG_SCHALTER, true);
    expect(fz(HEILIGABEND, "23:30", "07:30", puenktlich)).toBe(0);
    expect(fz(HEILIGABEND, "23:30", "07:30", spaet)).toBe(0);
  });
  it("AN : vaut aussi pour la règle d'octobre (lohn:fz_ganze_schicht_okt_1117)", () => {
    lohnEntscheidSetzen(FZ_GANZE_SCHICHT_OKT_SCHALTER, true);
    const aus = fz(EINHEIT, "00:00", "08:00", frueh);
    lohnEntscheidSetzen(FZ_BEGINN_PLANTAG_SCHALTER, true);
    expect(aus).toBe(0);
    expect(fz(EINHEIT, "00:00", "08:00", frueh)).toBeGreaterThanOrEqual(7.5);
  });
  it("AN : sans pointage, rien ne bouge", () => {
    const aus = [fz(WEIHNACHT, "00:00", "08:00"), fz(HEILIGABEND, "23:30", "07:30"), fz(WEIHNACHT, "21:00", "06:00")];
    lohnEntscheidSetzen(FZ_BEGINN_PLANTAG_SCHALTER, true);
    expect([fz(WEIHNACHT, "00:00", "08:00"), fz(HEILIGABEND, "23:30", "07:30"), fz(WEIHNACHT, "21:00", "06:00")]).toEqual(aus);
  });
  it("AUS (défaut) : comme avant — 10 min d'avance font tomber le FZ à 0, le retard donne toute la Schicht", () => {
    expect(fz(WEIHNACHT, "00:00", "08:00", frueh)).toBe(0);
    expect(fz(HEILIGABEND, "23:30", "07:30", spaet)).toBeGreaterThan(0);
  });
});
