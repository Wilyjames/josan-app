// Même bornes, mais avec une horloge système HORS fuseau Berlin : la démo se lit en heure de Berlin,
// jamais en heure locale (getDay / getHours) — sinon l'état annoncé serait faux pour qui n'est pas à Berlin.
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { demoSchichtenDev } from "../demoSchichtenDev.js";

const MIN = 60000;
const alt = process.env.TZ;
beforeAll(() => { process.env.TZ = "America/Los_Angeles"; });
afterAll(() => { process.env.TZ = alt; vi.useRealTimers(); });

describe("demoSchichtenDev — horloge hors Berlin (Los Angeles)", () => {
  for (const iso of ["2026-11-07T00:05:00+01:00", "2026-11-09T01:40:00+01:00", "2026-11-08T22:50:00+01:00", "2026-11-08T23:50:00+01:00", "2026-11-07T13:00:00+01:00"]) {
    it(iso, () => {
      vi.useFakeTimers(); vi.setSystemTime(new Date(iso));
      const jetzt = new Date(), now = jetzt.getTime();
      const monday = new Date(jetzt); monday.setHours(0, 0, 0, 0); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
      const s = demoSchichtenDev(monday, jetzt);
      const z = Object.fromEntries(s.map((x) => [x.zustand, x]));
      expect(Date.parse(z.vor.von)).toBeGreaterThanOrEqual(now + 30 * MIN);
      expect(Date.parse(z.waehrend.von)).toBeLessThanOrEqual(now - 30 * MIN);
      expect(Date.parse(z.waehrend.bis)).toBeGreaterThanOrEqual(now + 30 * MIN);
      expect(Date.parse(z.nach.bis)).toBeLessThanOrEqual(now - 30 * MIN);
      for (const x of s) { const [t] = Object.keys(x.acts); expect(+t).toBeGreaterThanOrEqual(0); expect(+t).toBeLessThanOrEqual(6); }
    });
  }
});
