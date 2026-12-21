// ============================================================
//  G16 (M3.w6, 22.11.2026) — le jour d'une période est le jour de Berlin,
//  sur tout appareil, sous read_from["statistik:perioden_berlin_1122"].
//  Couvre periodenKey, periodenFenster ET inPeriode (que ST-06 laissait
//  sur new Date(iso) : la clé et le verdict d'appartenance divergeaient).
//  AUS : le code d'avant. Lancer sous TZ=America/New_York PUIS sous TZ=UTC
//  (un fuseau par processus : le cache PK_PUFFER ne porte pas le fuseau) ;
//  sans TZ hors de Berlin, le banc prend New York.
//  Monde inventé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as L from "../../modules/statistik/logic.js";
const { periodenKey, periodenFenster, inPeriode } = L;
const CLE = "statistik:perioden_berlin_1122";

const ENV_TZ = process.env.TZ;
const zone = ENV_TZ && ENV_TZ !== "Europe/Berlin" ? ENV_TZ : "America/New_York";
{
  describe(`G16 · ${zone}`, () => {
    let tz;
    beforeAll(() => { tz = process.env.TZ; process.env.TZ = zone; });
    afterAll(() => { process.env.TZ = tz; });
    afterEach(() => _readFromFuerBank(null));
    const AN = () => _readFromFuerBank({ [CLE]: "an" });

    it("le nom de la clé", () => expect(L.PERIODEN_BERLIN_1122_SCHALTER).toBe(CLE));

    it("AN : « 2026-01-01 » est en 2026, au 1er trimestre, en janvier", () => {
      AN();
      expect(periodenKey("2026-01-01", "jahr")).toBe("2026");
      expect(periodenKey("2026-01-01", "quartal")).toBe("2026-Q1");
      expect(periodenKey("2026-01-01", "monat")).toBe("2026-01");
      expect(periodenKey("2026-01-01", "tag")).toBe("2026-01-01");
    });

    it("AN : 2026-03-31T23:30Z est le 1er avril à Berlin", () => {
      AN();
      expect(periodenKey("2026-03-31T23:30:00.000Z", "monat")).toBe("2026-04");
      expect(periodenKey("2026-03-31T23:30:00.000Z", "quartal")).toBe("2026-Q2");
      expect(periodenKey("2026-03-31T23:30:00.000Z", "tag")).toBe("2026-04-01");
    });

    it("AN : la fenêtre part du jour de Berlin", () => {
      AN();
      expect(periodenFenster("jahr", "2026-01-01")).toEqual({ von: "2026-01-01", bis: "2026-12-31" });
      expect(periodenFenster("quartal", "2026-03-31T23:30:00.000Z")).toEqual({ von: "2026-04-01", bis: "2026-06-30" });
    });

    it("AN : inPeriode dit la même chose que l'égalité des clés", () => {
      AN();
      expect(inPeriode("2026-03-31T23:30:00.000Z", "monat", "2026-04-15")).toBe(true);
      expect(inPeriode("2026-03-31T23:30:00.000Z", "monat", "2026-03-15")).toBe(false);
      expect(inPeriode("2026-01-01", "jahr", "2026-06-01")).toBe(true);
      expect(inPeriode("2025-12-31T23:30:00.000Z", "jahr", "2026-06-01")).toBe(true);   // 00:30 le 1er janvier à Berlin
      expect(inPeriode(null, "jahr", "2026-06-01")).toBe(false);
      expect(inPeriode("2026-01-01", "jahr", null)).toBe(false);
    });

    it("AUS : le code d'avant (la faute reste mesurée)", () => {
      _readFromFuerBank({});
      const avant = (s) => new Date(s);
      expect(periodenKey("2026-03-31T23:30:00.000Z", "monat")).toBe(`2026-0${avant("2026-03-31T23:30:00.000Z").getMonth() + 1}`);
      expect(periodenKey("2026-01-01", "jahr")).toBe(String(avant("2026-01-01").getFullYear()));
      expect(inPeriode("2026-03-31T23:30:00.000Z", "monat", "2026-04-15")).toBe(false);
    });

    it("le cache des clés ne mélange pas AUS et AN", () => {
      _readFromFuerBank({}); const aus = periodenKey("2026-03-31T23:30:00.000Z", "monat");
      AN(); expect(periodenKey("2026-03-31T23:30:00.000Z", "monat")).toBe("2026-04");
      _readFromFuerBank({}); expect(periodenKey("2026-03-31T23:30:00.000Z", "monat")).toBe(aus);
      expect(aus).toBe("2026-03");
    });

    it("une valeur autre que « an » vaut AUS", () => {
      _readFromFuerBank({ [CLE]: "ein" });
      expect(periodenKey("2026-03-31T23:30:00.000Z", "monat")).toBe("2026-03");
    });
  });
}
