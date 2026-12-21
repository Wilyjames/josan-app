// ============================================================
//  ST-06 (train 41, couloir C2a) — le jour d'une période est le jour du
//  calendrier (ISO nu) ou le jour de Berlin (horodatage), sous
//  read_from["statistik.perioden_berlin_tag"]. AUS : new Date(iso), comme avant.
//  Le banc tourne dans un fuseau HORS de Berlin (New York) pour voir l'écart ;
//  sous TZ=Europe/Berlin rien ne bouge. Monde inventé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { periodenKey, periodenFenster, PERIODEN_BERLIN_TAG_SCHALTER } from "../../modules/statistik/logic.js";

let tz;
beforeAll(() => { tz = process.env.TZ; process.env.TZ = "America/New_York"; });
afterAll(() => { process.env.TZ = tz; });
afterEach(() => _readFromFuerBank(null));
const EIN = () => _readFromFuerBank({ [PERIODEN_BERLIN_TAG_SCHALTER]: "an" });

describe("ST-06 · jour de Berlin des périodes", () => {
  it("le nom de l'interrupteur", () => expect(PERIODEN_BERLIN_TAG_SCHALTER).toBe("statistik.perioden_berlin_tag"));

  it("AUS : la faute d'avant reste mesurée (le 1er janvier tombe en 2025 à New York)", () => {
    _readFromFuerBank({});
    expect(periodenKey("2026-01-01", "jahr")).toBe("2025");
    expect(periodenKey("2026-03-31T23:30:00.000Z", "monat")).toBe("2026-03");
  });

  it("EIN : un jour ISO nu est ce jour-là ; un horodatage est le jour de Berlin", () => {
    EIN();
    expect(periodenKey("2026-01-01", "jahr")).toBe("2026");
    expect(periodenKey("2026-01-01", "tag")).toBe("2026-01-01");
    expect(periodenKey("2026-03-31T23:30:00.000Z", "monat")).toBe("2026-04");   // 01:30 le 1er avril à Berlin
    expect(periodenKey("2026-03-31T23:30:00.000Z", "quartal")).toBe("2026-Q2");
  });

  it("EIN : la fenêtre d'une période part du bon jour", () => {
    EIN();
    expect(periodenFenster("monat", "2026-02-01")).toEqual({ von: "2026-02-01", bis: "2026-02-28" });
    expect(periodenFenster("tag", "2026-01-01")).toEqual({ von: "2026-01-01", bis: "2026-01-01" });
  });

  it("le cache des clés ne mélange pas AUS et EIN", () => {
    _readFromFuerBank({}); expect(periodenKey("2026-01-01", "jahr")).toBe("2025");
    EIN(); expect(periodenKey("2026-01-01", "jahr")).toBe("2026");
    _readFromFuerBank({}); expect(periodenKey("2026-01-01", "jahr")).toBe("2025");
  });

  it("une Date passée telle quelle garde son sens, sous EIN aussi", () => {
    EIN();
    const d = new Date(2026, 4, 20, 12);
    expect(periodenKey(d, "monat")).toBe("2026-05");
  });
});
