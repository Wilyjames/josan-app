// A3-app-T3-04 (audit métier, 13.11) — EN MODE « Zwilling » (simulation), TROIS GESTES ÉCRIVENT
// POUR DE VRAI ET PRÉVIENNENT.
// Wochenplan › « Zwilling starten » : le bandeau dit « Simulation — niemand wurde benachrichtigt,
// nichts wurde reserviert » et « Im Zwilling: keine Benachrichtigung … ». Seul setP retient
// l'affectation (`if(sim&&!simAus.current)`). « Team vom Vortag », « Tag duplizieren » et
// « Übertragen » passent par `mut` + `zuweisungStill`/`meldeEntfernt` sans regarder `sim` :
// le plan réel change, les personnes reçoivent « Neue Schicht — bitte bestätigen » (ou
// « Aus Schicht entfernt »), et « Verwerfen » ne défait rien.
// Rouge sur ee18 ; vert quand ces trois gestes respectent la simulation (ou sont fermés pendant).
import { describe, it, expect } from "vitest";
import { quelle } from "../../_quelle.js";

function koerper(start, ende) {
  const src = quelle();
  const a = src.indexOf(start);
  expect(a, start).toBeGreaterThan(0);
  const b = src.indexOf(ende, a);
  expect(b, ende).toBeGreaterThan(a);
  return src.slice(a, b);
}
const liestSim = (k) => /[^A-Za-z0-9_]sim[^A-Za-z0-9_]/.test(k);

describe("A3-app-T3-04 · le mode Zwilling couvre les gestes de masse", () => {
  it("teamVomVortag lit `sim`", () => {
    const k = koerper("const teamVomVortag=(bi,d)=>", "const einplanen=(bi,d,n)=>");
    expect(k).toContain("zuweisungStill(");
    expect(liestSim(k), "Team vom Vortag écrit et prévient pendant la simulation").toBe(true);
  });
  it("dupAusfuehren lit `sim`", () => {
    const k = koerper("const dupAusfuehren=", "const dupRueckgaengig=");
    expect(k).toContain("zuweisungStill(");
    expect(liestSim(k), "Tag duplizieren écrit et prévient pendant la simulation").toBe(true);
  });
  it("uebAusfuehren lit `sim`", () => {
    const k = koerper("const uebAusfuehren=", "const dupOeffnen=");
    expect(k).toContain("meldeEntfernt(");
    expect(liestSim(k), "Übertragen écrit et prévient pendant la simulation").toBe(true);
  });
});
