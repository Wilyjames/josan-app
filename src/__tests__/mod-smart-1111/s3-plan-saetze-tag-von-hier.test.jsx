// ============================================================
//  AUDIT D'UN DOMAINE · smart · 11.11.2026 — S3 : les phrases du plan : « heute » est le jour d'ICI, pas celui de l'UTC.
//  Banc de COMPORTEMENT (la fonction est jouée, le composant monté) ; monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { beifahrerPlan, PLAN_REGEL } from "../../lib/smart/beifahrerPlan.js";
// Le jour passé aux phrases du plan est le jour LOCAL de l'appareil, à Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

describe("S3 · les phrases du plan, entre minuit et l'heure UTC", () => {
  // Semaine du lundi 09.11.2026 ; un Kasten, lundi : une Schicht sans Kunde ni Auftrag (unvollständig).
  const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
  const week = { tag: "KW 46", monday: "2026-11-09", blocks: [{ titles: Array(7).fill("BS Nordkurve"),
    days: Array.from({ length: 7 }, (_, d) => (d === 0 ? { uhrzeit: "07:00-15:00" } : {})),
    pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 0 ? { ...leer(), funktion: "SiPo", gemeldet: "Tessa Probe" } : leer())) }],
    mat: [] }] };
  const regeln = (jetzt) => beifahrerPlan({ week, jetzt, maDokumente: [], dokumentTypen: [], unterkunftFehlt: [] })
    .saetze.map((s) => `${s.regel}|${s.tag}`);
  it("TÉMOIN : lundi midi, la Schicht du lundi est signalée", () => {
    expect(regeln("2026-11-09T12:00:00")).toContain(`${PLAN_REGEL.UNVOLLSTAENDIG}|2026-11-09`);
  });
  it("mardi 00:30 à Berlin (lundi 23:30 UTC) : le lundi est passé, plus rien", () => {
    const mardi0030 = new Date(2026, 10, 10, 0, 30, 0, 0).toISOString();
    expect(mardi0030.slice(0, 10), "TÉMOIN : l'horodatage UTC porte encore le lundi").toBe("2026-11-09");
    expect(regeln(mardi0030)).toEqual([]);
  });
  it("un jour nu reste lu tel quel", () => {
    expect(regeln("2026-11-10")).toEqual([]);
    expect(regeln("2026-11-09")).toContain(`${PLAN_REGEL.UNVOLLSTAENDIG}|2026-11-09`);
  });
});
