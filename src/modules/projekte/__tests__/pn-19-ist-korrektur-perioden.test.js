// PN-19 · PJ-04 (audit GF-Cockpit, AUDIT.md:29) — LA CORRECTION MANUELLE DE L'IST
// DOIT AUSSI CHANGER LES TABLEAUX KW / MONAT / JAHR.
// `mitIstKorrektur` recalcule bien le total (gesamtStunden, verbraucht), mais rend
// `{ ...ist }` : `perioden` reste celui du plan. L'en-tête du projet dit alors une
// chose et le tableau par période en dit une autre — et le PDF (export.js:61) sort
// les lignes NON corrigées, qui partent au client.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { projektIst, mitIstKorrektur } from "../logic.js";

// L'interrupteur projekte:ist_korrektur_perioden est AUS par défaut : on passe
// donc le 4e paramètre à la main, AUS puis EIN, et on vérifie les DEUX états.

const zeile = (name, tage) => ({ perDay: Array.from({ length: 7 }, (_, d) => tage.includes(d)
  ? { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" }
  : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }) });
function woche(tag, monday, tage) {
  const b = emptyBlock();
  for (const d of tage) {
    b.titles[d] = "Mannheim Hbf";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-1" };
  }
  b.pers = [zeile("Anna Weber", tage)];
  return { tag, monday: monday.toISOString(), blocks: [b] };
}
// Deux semaines, 2 Schichten chacune : 4 Schichten de 8 h = 32 h au plan.
const weeks = [
  woche("21.09-27.09.26", new Date(2026, 8, 21), [1, 3]),
  woche("28.09-04.10.26", new Date(2026, 8, 28), [1, 3]),
];
const projekt = { id: "p1", titel: "X (erfunden)", anrs: ["A-1"], preise: { 100: 40 } };

describe("PN-19 — la correction manuelle de l'Ist et les tableaux par période", () => {
  it("le plan seul : le total et la somme des KW disent la même chose", () => {
    const ist = projektIst({ weeks, projekt });
    const somme = ist.perioden.kw.reduce((s, z) => s + z.stunden, 0);
    expect(somme).toBeCloseTo(ist.gesamtStunden, 2);
  });

  it("après correction, la somme des KW suit le total corrigé", () => {
    const plan = projektIst({ weeks, projekt });
    const eff = mitIstKorrektur(plan, { ...projekt, istKorrektur: { 100: 20 } }, {}, true);
    expect(eff.korrigiert).toBe(true);
    expect(eff.gesamtStunden).toBeCloseTo(20, 2);
    const somme = eff.perioden.kw.reduce((s, z) => s + z.stunden, 0);
    expect(somme).toBeCloseTo(eff.gesamtStunden, 2);
  });

  it("et l'argent des périodes suit aussi", () => {
    const plan = projektIst({ weeks, projekt });
    const eff = mitIstKorrektur(plan, { ...projekt, istKorrektur: { 100: 20 } }, {}, true);
    const somme = eff.perioden.kw.reduce((s, z) => s + z.verbraucht, 0);
    expect(somme).toBeCloseTo(eff.verbraucht, 2);
  });

  it("interrupteur AUS : rien ne change, on garde l'écran d'aujourd'hui", () => {
    const plan = projektIst({ weeks, projekt });
    const aus = mitIstKorrektur(plan, { ...projekt, istKorrektur: { 100: 20 } }, {}, false);
    expect(aus.gesamtStunden).toBeCloseTo(20, 2);
    expect(aus.perioden.kw.reduce((s, z) => s + z.stunden, 0)).toBeCloseTo(plan.gesamtStunden, 2);
  });

  it("un code sans heure au plan ne se pose dans aucune période", () => {
    const plan = projektIst({ weeks, projekt });
    const eff = mitIstKorrektur(plan, { ...projekt, istKorrektur: { 999: 5 } }, {}, true);
    expect(eff.perioden.kw.reduce((s, z) => s + z.stunden, 0)).toBeCloseTo(plan.gesamtStunden, 2);
  });

  it("chaque KW garde sa part : deux semaines égales se partagent la correction", () => {
    const plan = projektIst({ weeks, projekt });
    const eff = mitIstKorrektur(plan, { ...projekt, istKorrektur: { 100: 20 } }, {}, true);
    const [a, b] = eff.perioden.kw;
    expect(a.stunden).toBeCloseTo(b.stunden, 2);
  });
});
