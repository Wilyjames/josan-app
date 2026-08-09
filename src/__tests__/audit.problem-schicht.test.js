// ============================================================
//  Test final 09.08 · S-075 — UN PROBLEM DOIT ÊTRE VU PAR QUELQU'UN.
//
//  Mesuré en production avant correction, sur une Schicht EN COURS marquée
//  « Problem » (FINALTEST-BAU-006, dimanche 09.08, 18:00-02:00) :
//    · cloche : 89 notifications avant, 89 après — rien d'émis ;
//    · Cockpit Einsatzleitung : « Keine Konflikte — sauber geplant », 0 Warnung ;
//    · Koordination Teamleiter : « ESKALATIONEN & RADAR (0) — alles im grünen
//      Bereich » ;
//    · Überwachung : rien.
//  Le statut n'était qu'une pastille orange sur le Wochenplan.
//
//  Ces tests tiennent les TROIS sorties qui manquaient : la liste que les
//  écrans lisent, l'escalade du Teamleiter, et la notification. Ils jouent la
//  logique PURE — c'est elle qui décide, pas le composant.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, problemSchichten, blockDays } from "../lib/woche.js";
import { eskalationen } from "../modules/koordination/logic.js";
import { schichtProblemNotif, istStornoStatus } from "../modules/notifications/ereignisse.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** La semaine du test final : lundi normal, dimanche en Problem. */
function mkWeek() {
  const b = emptyBlock();
  b.titles[0] = "FINALTEST-BAU-003";
  b.titles[6] = "FINALTEST-BAU-006";
  b.days[0] = { ...b.days[0], uhrzeit: "08:00-16:00", kunde: "InfraGo", status: "" };
  b.days[6] = { ...b.days[6], uhrzeit: "18:00-02:00", kunde: "InfraGo", status: "Problem" };
  b.pers = [mkPers()];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "FINALTEST-MA-01", abgerechnet: "", auto: "" };
  b.pers[0].perDay[6] = { funktion: "100 SI", gemeldet: "FINALTEST-MA-01", abgerechnet: "", auto: "" };
  return { tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(), blocks: [b] };
}

describe("S-075 · la liste des Schichten en Problem", () => {
  it("① nomme la Schicht en Problem, et elle seule", () => {
    const l = problemSchichten(mkWeek());
    expect(l).toHaveLength(1);
    expect(l[0].name).toBe("FINALTEST-BAU-006");
    expect(l[0].tag).toBe(6);
    expect(l[0].uhrzeit).toBe("18:00-02:00");
  });

  it("② une semaine sans Problem ne produit aucune ligne — et une semaine absente non plus", () => {
    const w = mkWeek();
    w.blocks[0].days[6].status = "Erfolgreich";
    expect(problemSchichten(w)).toEqual([]);
    expect(problemSchichten(null)).toEqual([]);
    expect(problemSchichten(undefined)).toEqual([]);
  });

  it("③ ne confond pas Problem avec les statuts d'annulation", () => {
    const w = mkWeek();
    for (const st of ["Storniert", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt"]) {
      w.blocks[0].days[6].status = st;
      expect(problemSchichten(w)).toEqual([]);
    }
    // …et réciproquement : Problem n'est PAS une annulation, la Schicht a lieu.
    expect(istStornoStatus("Problem")).toBe(false);
  });

  it("④ lit le même statut que blockDays — une seule source, pas deux tables", () => {
    const w = mkWeek();
    const viaBlockDays = blockDays(w).filter((b) => b.status === "Problem");
    expect(problemSchichten(w)).toEqual(viaBlockDays);
  });
});

describe("S-075 · l'escalade du Teamleiter", () => {
  it("⑤ le radar porte la Schicht en Problem, en rouge, et pointe vers le plan", () => {
    const E = eskalationen({ problemSchichten: problemSchichten(mkWeek()) });
    expect(E).toHaveLength(1);
    expect(E[0].schwere).toBe("rot");
    expect(E[0].ziel).toBe("plan");
    expect(E[0].text).toContain("1 Schicht(en)");
  });

  it("⑥ sans Problem, le radar reste vide — l'écran a le droit de dire « rien »", () => {
    expect(eskalationen({ problemSchichten: [] })).toEqual([]);
    expect(eskalationen({})).toEqual([]);
  });

  it("⑦ le Problem passe AVANT une escalade orange", () => {
    const E = eskalationen({ problemSchichten: [{ name: "X" }], kraftstoffOffen: 3 });
    expect(E).toHaveLength(2);
    expect(E[0].schwere).toBe("rot");
    expect(E[0].text).toContain("Problem");
  });
});

describe("S-075 · la notification", () => {
  it("⑧ part vers la Teamleitung — jamais vers le Mitarbeiter", () => {
    const n = schichtProblemNotif("FINALTEST-BAU-006", { tag: "Sonntag" });
    expect(n.an).toBe("dispo:teamleiter");
    expect(n.an.startsWith("ma:")).toBe(false);
    expect(n.typ).toBe("schicht_problem");
    expect(n.prioritaet).toBe("kritisch");
  });

  it("⑨ porte le chantier, le jour et le motif quand il est donné", () => {
    const n = schichtProblemNotif("FINALTEST-BAU-006", { tag: "Sonntag", grund: "Zufahrt gesperrt" });
    expect(n.text).toContain("FINALTEST-BAU-006");
    expect(n.text).toContain("Sonntag");
    expect(n.text).toContain("Zufahrt gesperrt");
  });

  it("⑩ sans motif, le texte reste lisible et ne montre ni « null » ni deux-points orphelins", () => {
    const t = schichtProblemNotif("FINALTEST-BAU-006", {}).text;
    expect(t).not.toContain("null");
    expect(t).not.toContain(": .");
  });

  it("⑪ ouvre le plan à l'endroit exact du problème", () => {
    const n = schichtProblemNotif("B", { ziel: { weekTag: "03.08-09.08.26", block: 0, tag: 6 } });
    expect(n.ziel).toEqual({ view: "plan", weekTag: "03.08-09.08.26", block: 0, tag: 6 });
  });
});
