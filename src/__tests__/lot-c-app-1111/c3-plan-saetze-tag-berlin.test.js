// C3 (audit smart) — les phrases du plan recevaient `new Date().toISOString()` : entre 0 h et 1–2 h à
// Berlin, c'est encore la VEILLE en UTC. Attendu : le jour d'ici (isoDay).
import { describe, it, expect, afterAll, vi } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { isoDay } from "../../lib/dates.js";
// isoDay rend le jour LOCAL de l'appareil : l'appareil est à Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

afterAll(() => { vi.useRealTimers(); });

describe("LOT C · C3 — le jour passé aux phrases du plan", () => {
  it("11.11.2026 00:30 à Berlin → « 2026-11-11 », pas le 10", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T00:30:00+01:00"));
    const m = zeile("const planSaetze=useMemo(()=>view!==\"plan\"?undefined:beifahrerPlanQuelle({week,").match(/jetzt:([^,]+),/);
    expect(m, "le champ `jetzt` de l'appel").toBeTruthy();
    const jetzt = ausfuehren(`return ${m[1]};`, { isoDay });
    expect(String(jetzt).slice(0, 10)).toBe("2026-11-11");
  });
});
