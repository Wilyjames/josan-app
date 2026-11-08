// ============================================================
//  PS-05 (lot ps01-conf2, 07.11.2026) — la borne de l'écrivain automatique
//  d'absences : un mois CLOS n'est jamais touché (fail-closed), un mois OUVERT
//  bascule toujours (Wortlaut A2). Semaine à cheval : 28.09 → 04.10.2026.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { abwesenheitsKonflikte } from "../../modules/bestaetigung/absenz.js";

const MA = "Hans Probe";
function woche() {
  const b = emptyBlock();
  for (const d of [1, 4]) { b.titles[d] = "Probe"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00" }; }
  b.pers.push({ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === 1 || d === 4 ? "SIPO" : "",
    gemeldet: d === 1 || d === 4 ? MA : "", abgerechnet: "", auto: "" })) });
  return { tag: "28.09-04.10.26", monday: new Date(2026, 8, 28).toISOString(), blocks: [b] };
}
const W = woche();
const alleGruen = new Map(weekEinsaetze(W).map((e) => [e.id, { st: "bestaetigt" }]));
const krank = () => "krank";
const tage = (l) => l.map((k) => k.tagIso).sort();

describe("PS-05 · mois clos, mois ouvert", () => {
  it("sans borne : détection pure, les deux jours (29.09 et 02.10)", () => {
    expect(tage(abwesenheitsKonflikte(W, alleGruen, krank, () => "ma-hans"))).toEqual(["2026-09-29", "2026-10-02"]);
  });
  it("septembre clos : seul le 02.10 (octobre ouvert) bascule", () => {
    const g = { geschlossen: (m) => m === "2026-09" };
    expect(tage(abwesenheitsKonflikte(W, alleGruen, krank, () => "ma-hans", g))).toEqual(["2026-10-02"]);
  });
  it("fail-closed : pas de juge du mois → rien ne bascule", () => {
    expect(abwesenheitsKonflikte(W, alleGruen, krank, () => "ma-hans", {})).toEqual([]);
  });
});
