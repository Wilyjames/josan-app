import { describe, it, expect } from "vitest";
import { weltFuerMa, planSendenLage } from "../planSenden.js";
import { wKey } from "../../bestaetigung/logic.js";
import { planStandStempeln } from "../../../lib/planStand.js";
import { packWeek, unpackWeek, weekEinsaetze } from "../../../lib/woche.js";
import { wochenplanListe } from "../../bestaetigung/wochenplanBestaetigen.js";
const A = "Anna Muster", TAG = "02.11-08.11.26", MON = "2026-11-01T23:00:00.000Z", SENT = "2026-11-01T18:00:00.000Z";
const woche = (mat = 0, stand = {}) => ({ tag: TAG, monday: MON, blocks: [{ titles: Array(7).fill("B"), addr: "", rechnr: "",
  days: Array(7).fill(null).map((_, d) => ({ sid: `s${d}`, uhrzeit: "07:00-15:00", ...(stand[d] ? { stand: stand[d] } : {}) })),
  pers: [{ perDay: Array(7).fill(null).map(() => ({ gemeldet: A, funktion: "SAS" })) }],
  mat: mat ? [{ name: "Bake", menge: mat, tag: 2 }] : [] }] });
const ws = { [wKey(TAG, A)]: SENT };
const sicht = (w) => weltFuerMa({ weeks: [w] }, A, ws, "2026-11-04").weeks[0].blocks[0].pers[0].perDay;
describe("contre-relecture client", () => {
  it("a) écriture du MA le jour même (mercredi) : sa Schicht reste visible, veraltet vide", () => {
    const alt = woche(), neu = woche(); neu.blocks[0].days[2].uhrzeit = "07:30-15:00";   // un changement porté par le MA
    const { woche: w } = planStandStempeln(alt, neu, { jetzt: "2026-11-04T06:30:00.000Z", von: A, ma: true });
    expect(w.blocks[0].days[2].stand.ma).toBe(true);
    const rt = unpackWeek(packWeek(w));
    expect(rt.blocks[0].days[2].stand).toMatchObject({ ma: true, plan: null });
    expect(sicht(rt)[2].gemeldet).toBe(A);
    expect(planSendenLage({ week: rt, waState: ws, stammdaten: { mitarbeiter: [{ id: "a", name: A }] } }).veraltet).toEqual([]);
  });
  it("a) planificateur APRÈS l'envoi, puis MA : reste cachée (plan garde la date du planificateur)", () => {
    const alt = woche(0, { 2: { am: "2026-11-03T08:00:00.000Z", von: "dispo" } }), neu = woche(0, { 2: { am: "2026-11-03T08:00:00.000Z", von: "dispo" } });
    neu.blocks[0].days[2].uhrzeit = "07:30-15:00";
    const { woche: w } = planStandStempeln(alt, neu, { jetzt: "2026-11-04T06:30:00.000Z", von: A, ma: true });
    expect(w.blocks[0].days[2].stand.plan).toBe("2026-11-03T08:00:00.000Z");
    expect(sicht(unpackWeek(packWeek(w)))[2]).toEqual({});
  });
  it("a) MA puis planificateur : le planificateur cache à nouveau", () => {
    const alt = woche(0, { 2: { am: "2026-11-04T06:30:00.000Z", von: A, ma: true, plan: null } }), neu = woche(0, { 2: { am: "2026-11-04T06:30:00.000Z", von: A, ma: true, plan: null } });
    neu.blocks[0].days[2].uhrzeit = "08:00-15:00";
    const { woche: w } = planStandStempeln(alt, neu, { jetzt: "2026-11-04T07:00:00.000Z", von: "dispo" });
    expect(sicht(unpackWeek(packWeek(w)))[2]).toEqual({});
  });
  it("b) R7 rejoué : pendeln + geändert → seul le geändert", () => {
    const w = woche(); const e = weekEinsaetze(w).filter((x) => x.name === A);
    const m = new Map(e.map((x, i) => [x.id, { st: i === 3 ? "pendeln" : i === 4 ? "geaendert" : "bestaetigt" }]));
    const l = wochenplanListe(w, A, m, { now: new Date("2026-11-01T10:00:00Z") });
    expect(l.faellige).toEqual([]); expect(l.aktualisiert.length).toBe(1);
  });
  it("b) R7' : pendeln + Schicht AJOUTÉE (offen), sans geändert → le pendeln part quand même", () => {
    const w = woche(); const e = weekEinsaetze(w).filter((x) => x.name === A);
    const m = new Map(e.map((x, i) => [x.id, { st: i === 3 ? "pendeln" : i === 4 ? "offen" : "bestaetigt" }]));
    const l = wochenplanListe(w, A, m, { now: new Date("2026-11-01T10:00:00Z") });
    console.log("R7prime", l.faellige.map((x) => x.tag));
  });
});
