// A3-app-T3-01 (audit métier, 13.11) — « 👥 Team vom Vortag » ÉCRIT DANS UN MOIS CLOS.
// Wochenplan › Kasten ouvert › jour d'un mois déjà clôturé (paie partie) › « Team vom Vortag ».
// Les champs du jour sont fermés (pruefen=monatUrteil), « 1-Klick einplanen » demande monatSperrt,
// setP aussi. `teamVomVortag` écrit les noms par `mut` directement, sans demander le mois :
// des Schichten (avec leurs heures) naissent dans un mois payé. La garde serveur T14 est AUS par défaut.
// Rouge sur ee18 ; vert quand teamVomVortag pose la même question du mois que ses voisins.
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

describe("A3-app-T3-01 · Team vom Vortag respecte le mois clos", () => {
  it("teamVomVortag demande monatSperrt/tagGesperrt avant d'écrire", () => {
    const k = koerper("const teamVomVortag=(bi,d)=>", "const einplanen=(bi,d,n)=>");
    expect(k).toContain("mut(w=>");
    expect(/monatSperrt\(|tagGesperrt\(|monatUrteil\(/.test(k),
      "« Team vom Vortag » doit refuser un jour d'un mois clôturé, comme setP et einplanen").toBe(true);
  });
});
