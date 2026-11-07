// Démo MA · trois Schichten pour le compte démo (Dorian Hellmann) : à venir, en cours, finie.
// Calées sur l'heure de Berlin AU CHARGEMENT ; noms fictifs ; ajoutées EN DERNIER (aucun index de bloc ne bouge).
import { describe, it, expect, afterEach, vi } from "vitest";
import { demoData } from "../demoData.js";
import { demoSchichtenDev, DEMO_SCHICHT_ZUSTAND } from "../demoSchichtenDev.js";

const MA = "Dorian Hellmann";
const min = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
const berlinMin = (d) => { const p = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d); return +p.find((x) => x.type === "hour").value * 60 + +p.find((x) => x.type === "minute").value; };
afterEach(() => vi.useRealTimers());

function zustand(uhr, jetzt) {
  const [a, b] = uhr.split("-"); const s = min(a); let e = min(b); const n = berlinMin(jetzt);
  if (e <= s) e += 1440;
  return n < s ? "vor" : n < e ? "waehrend" : "nach";
}

describe("demoSchichtenDev", () => {
  for (const iso of ["2026-11-07T13:00:00+01:00", "2026-11-09T10:30:00+01:00", "2026-11-11T07:15:00+01:00", "2026-11-13T17:45:00+01:00"]) {
    it("trois états pour " + iso, () => {
      vi.useFakeTimers(); vi.setSystemTime(new Date(iso));
      const jetzt = new Date();
      const monday = new Date(jetzt); monday.setHours(0, 0, 0, 0); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
      const s = demoSchichtenDev(monday, jetzt);
      expect(s.map((x) => x.zustand)).toEqual(["vor", "waehrend", "nach"]);
      expect(Object.values(DEMO_SCHICHT_ZUSTAND)).toEqual(["vor", "waehrend", "nach"]);
      const heute = (monday.getDay(), (jetzt.getDay() + 6) % 7);
      for (const x of s) {
        const [tag] = Object.keys(x.acts); expect(+tag).toBe(heute);
        expect(zustand(x.acts[tag].u, jetzt)).toBe(x.zustand);
        expect(x.acts[tag].p[0][1]).toBe(MA);
        expect(x.name).toMatch(/^Demo/);
      }
    });
  }
  it("demoData : les trois blocs sont les DERNIERS de la semaine courante, avec le compte démo", () => {
    const d = demoData();
    const w = d.weeks[1];
    expect(w).toBeTruthy();
    const dem = w.blocks.filter((b) => /^Demo · /.test(b.titles.find(Boolean) || ""));
    expect(dem.length).toBe(3);
    expect(w.blocks.slice(-3)).toEqual(dem);
    expect(dem.every((b) => b.pers.some((r) => Object.values(r.perDay).some((c) => c.gemeldet === MA)))).toBe(true);
  });
});
