// 07.11.2026 · MINEURS PAIE m6 (coord/lohn-mineurs) — Statistik/GF (`buildGeld`) juge l'ÜZ PAR JOUR comme la paie.
// Monde de démo (inventé), Stammdaten normalisées comme la paie (règles LN, ÜZ comprise). Le banc vérifie d'abord qu'il contient un jour à plusieurs Einsätze au-delà de 8 h nettes.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { lohnMineureAlleSetzen } from "../lohnMineurs.js";
lohnMineureAlleSetzen(true);   // D1 (13.11) : ces bancs jugent le lot ALLUMÉ (toutes les clés lohn:… sur « an ») ; AUS : mineurs/d1-aus-identique
import { buildGeld, normFin } from "../geld.js";
import { demoData } from "../demoData.js";
import { lohnVoll, normSd } from "../lohn.js";
import { monthKey } from "../dates.js";

let D, G;
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z")); D = demoData(); D.stammdaten = normSd(D.stammdaten); G = buildGeld(D, normFin({}), {}); });
afterAll(() => vi.useRealTimers());
const tagKey = (e) => `${String(e.name).toLowerCase()}|${monthKey(e.date)}|${e.date.getDate()}`;

describe("m6 · buildGeld : ÜZ par jour", () => {
  it("un jour à plusieurs Einsätze > 8 h nettes existe (sinon le banc ne mesure rien) et l'ÜZ par Einsatz y est plus petite", () => {
    const parTag = new Map();
    for (const e of G.all.filter((x) => x && x.date && x.net > 0)) { const k = tagKey(e); parTag.set(k, [...(parTag.get(k) || []), e]); }
    const lange = [...parTag.values()].filter((l) => l.length > 1 && l.reduce((s, e) => s + e.net, 0) > 480);
    expect(lange.length).toBeGreaterThan(0);
    const allein = lange.flat().reduce((s, e) => s + lohnVoll(D.stammdaten, e, e.date).zu.sum, 0);
    const geld = lange.flat().reduce((s, e) => s + (G.zuBy[e.id] || 0), 0);
    expect(geld).toBeGreaterThan(allein);
  });
});
