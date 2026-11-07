// Démo MA · trois Schichten pour le compte démo (Dorian Hellmann) : à venir, en cours, finie.
// Calées sur l'instant courant ; placées sur le jour Berlin de leur DÉBUT (jour −1 / +1 = semaine voisine) ;
// noms fictifs ; ajoutées EN DERNIER de leur semaine (aucun index de bloc ne bouge).
import { describe, it, expect, afterEach, vi } from "vitest";
import { demoData } from "../demoData.js";
import { demoSchichtenDev, DEMO_SCHICHT_ZUSTAND } from "../demoSchichtenDev.js";

const MA = "Dorian Hellmann";
const MIN = 60000;
const berlin = (ms) => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms)).map((x) => [x.type, x.value])); return { tag: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour}:${p.minute}` }; };
const tageZwischen = (a, b) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 86400000);
const isoLokal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
afterEach(() => { vi.useRealTimers(); });

// Horloges (heure de Berlin, 07.11.2026 = CET +01:00) : les bornes de minuit, du matin tôt, du soir tard.
const UHREN = ["00:05", "00:45", "01:40", "07:15", "13:00", "21:50", "22:50", "23:50"];

function pruefe(jetzt) {
  const monday = new Date(jetzt); monday.setHours(0, 0, 0, 0); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const s = demoSchichtenDev(monday, jetzt);
  expect(s.map((x) => x.zustand)).toEqual(["vor", "waehrend", "nach"]);
  expect(Object.values(DEMO_SCHICHT_ZUSTAND)).toEqual(["vor", "waehrend", "nach"]);
  const now = jetzt.getTime(), mo = isoLokal(monday);
  for (const x of s) {
    const von = Date.parse(x.von), bis = Date.parse(x.bis);
    // l'état annoncé est l'état RÉEL de l'intervalle absolu, avec 30 minutes de marge de chaque côté
    if (x.zustand === "vor") expect(von).toBeGreaterThanOrEqual(now + 30 * MIN);
    if (x.zustand === "waehrend") { expect(von).toBeLessThanOrEqual(now - 30 * MIN); expect(bis).toBeGreaterThanOrEqual(now + 30 * MIN); }
    if (x.zustand === "nach") expect(bis).toBeLessThanOrEqual(now - 30 * MIN);
    expect(bis).toBeGreaterThan(von);
    // la plage écrite = heures de Berlin du début et de la fin ; le jour = jour Berlin du début
    const a = berlin(von), e = berlin(bis);
    const [tag] = Object.keys(x.acts);
    expect(x.acts[tag].u).toBe(`${a.hm}-${e.hm}`);
    const diff = tageZwischen(mo, a.tag);
    expect(x.woche * 7 + Number(tag)).toBe(diff);
    expect(Number(tag)).toBeGreaterThanOrEqual(0); expect(Number(tag)).toBeLessThanOrEqual(6);
    expect([-1, 0, 1]).toContain(x.woche);
    expect(x.name).toMatch(/^Demo · /);
    expect(x.acts[tag].p[0][1]).toBe(MA);
  }
}

describe("demoSchichtenDev — bornes", () => {
  for (const tag of ["2026-11-07", "2026-11-09", "2026-11-15"]) for (const uhr of UHREN) {
    it(`${tag} ${uhr} Berlin : les trois états sont vrais`, () => {
      vi.useFakeTimers(); vi.setSystemTime(new Date(`${tag}T${uhr}:00+01:00`)); pruefe(new Date());
    });
  }
});

describe("demoData", () => {
  it("les trois blocs Demo sont les DERNIERS de leur semaine, répartis comme le dit la Schicht", () => {
    for (const iso of ["2026-11-07T13:00:00+01:00", "2026-11-09T00:20:00+01:00", "2026-11-08T23:40:00+01:00"]) {
      vi.useFakeTimers(); vi.setSystemTime(new Date(iso));
      const d = demoData(); let n = 0;
      for (const w of d.weeks) {
        const dem = w.blocks.filter((b) => /^Demo · /.test(b.titles.find(Boolean) || ""));
        n += dem.length;
        if (dem.length) expect(w.blocks.slice(-dem.length)).toEqual(dem);
        expect(dem.every((b) => b.pers.some((r) => Object.values(r.perDay).some((c) => c.gemeldet === MA)))).toBe(true);
      }
      expect(n, iso).toBe(3);
    }
  });
});
