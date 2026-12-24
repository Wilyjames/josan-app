// MA-TELEFON 24.12.2026 — la fin d'une Schicht de nuit se juge à l'heure de Berlin, quel que soit le réglage du téléphone.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const karte = vi.hoisted(() => ({ an: true }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => (k === "fix:zeit_berlin_ma_1218" ? karte.an : false) }));
import { heuteSchichten, schichtPhase } from "../logic.js";
import { ohneAbgefahrene, fgFrist } from "../fgAbgefahren.js";
import { berlinWand } from "../../../lib/zeitBerlinMa1218.js";

const TZ = process.env.TZ;
// KW 46 (9.–15.11.2026) : nuit du mardi 10 au mercredi 11, 22:00–06:00, heure de Berlin (UTC+1)
const je = (f) => [0, 1, 2, 3, 4, 5, 6].map((i) => f(i === 1));
const DATA = { stammdaten: { mitarbeiter: [] }, weeks: [{ tag: "KW46", monday: "2026-11-08T23:00:00.000Z", blocks: [{ titles: je((x) => (x ? "BS-021" : "")), days: je((x) => (x ? { uhrzeit: "22:00-06:00" } : {})), pers: [{ perDay: je((x) => (x ? { gemeldet: "Erika Muster", funktion: "150" } : {})) }] }] }] };
const um = (iso) => { const j = new Date(iso), l = heuteSchichten(DATA, "Erika Muster", "ma-1", j); return l.map((s) => [!!s.vortag, schichtPhase(s, j).phase, schichtPhase(s, j).minuten]); };

describe("Heute, Schicht de nuit : l'heure de Berlin", () => {
  beforeEach(() => { karte.an = true; });
  afterEach(() => { process.env.TZ = TZ; });
  for (const tz of ["Europe/Berlin", "Europe/London", "Europe/Bucharest", "America/New_York", "Asia/Tokyo"]) {
    it(`téléphone réglé sur ${tz}`, () => {
      process.env.TZ = tz;
      expect(um("2026-11-10T22:30:00Z")).toEqual([[false, "laeuft", 390]]);     // 23:30 à Berlin
      expect(um("2026-11-10T23:30:00Z")).toEqual([[true, "laeuft", 330]]);      // 00:30 à Berlin
      expect(um("2026-11-11T04:30:00Z")).toEqual([[true, "laeuft", 30]]);       // 05:30 à Berlin
      expect(um("2026-11-11T05:30:00Z")).toEqual([]);                           // 06:30 à Berlin : finie
      const f = [{ datum: "2026-11-11", abfahrtZeit: "05:00" }];
      expect(ohneAbgefahrene(f, new Date("2026-11-11T03:30:00Z"), true)).toHaveLength(1);   // 04:30 à Berlin
      expect(ohneAbgefahrene(f, new Date("2026-11-11T04:30:00Z"), true)).toHaveLength(0);   // 05:30 à Berlin
      expect(fgFrist(f[0], new Date("2026-11-11T03:30:00Z"))).toBe("bis 05:00");
    });
  }
  it("à l'heure de Berlin, ou clé AUS : le même instant, le même objet", () => {
    const d = new Date("2026-11-11T04:30:00Z");
    process.env.TZ = "Europe/Berlin"; expect(berlinWand(d)).toBe(d);
    process.env.TZ = "Asia/Tokyo"; karte.an = false; expect(berlinWand(d)).toBe(d);
  });
});
