// T51 · W1 (M1.ba-14, 12.11.2026) — einsatzProjektLos : les cas C1–C13 du plan (docs/T51-W1-PLAN.md §1.5) + E3.
import { describe, it, expect } from "vitest";
import { einsatzProjektLos, einsatzAusKasten, chipText } from "../../modules/projekte/einsatzProjekt.js";
import { gehoertZuProjekt } from "../../modules/projekte/logic.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { P1, los, kasten } from "./_welt.js";

const e = (x) => ({ pnr: "", anr: "", baustelle: "—", ...x });

describe("einsatzProjektLos — le Los d'abord (le trou de ba-04 fermé), sans deviner", () => {
  it("C1 · la Projekt-Nr. d'un Los → ce Los", () => {
    const r = einsatzProjektLos(e({ pnr: "9002" }), [P1]);
    expect(r.art).toBe("los"); expect(r.projekt.id).toBe("p1"); expect(r.los.titel).toBe("Los 011");
  });
  it("C2 · espaces et casse ne comptent pas", () => {
    const p = { ...P1, lose: [{ ...los(10, "LX-9002") }] };
    expect(einsatzProjektLos(e({ pnr: "  lx-9002 " }), [p]).art).toBe("los");
  });
  it("C3 · la pnr du PROJET (aucun Los ne la porte) → ohne Los", () => {
    const r = einsatzProjektLos(e({ pnr: "9000" }), [{ ...P1, pnr: "9000" }]);
    expect(r).toMatchObject({ art: "ohne_los", los: null }); expect(r.projekt.id).toBe("p1");
  });
  it("C4 · par A-Nr. → ohne Los", () => { expect(einsatzProjektLos(e({ anr: "A-7" }), [{ ...P1, anrs: ["A-7"] }]).art).toBe("ohne_los"); });
  it("C5 · par Baustelle rattachée → ohne Los", () => { expect(einsatzProjektLos(e({ baustelle: "Strecke Nord" }), [{ ...P1, baustellen: ["Strecke Nord"] }]).art).toBe("ohne_los"); });
  it("C6 · E3 — la même Projekt-Nr. dans deux projets → mehrdeutig, avec les Lose possibles", () => {
    const p2 = { id: "p2", titel: "Zweite Strecke", lose: [los(20, "9001")] };
    const r = einsatzProjektLos(e({ pnr: "9001" }), [P1, p2]);
    expect(r).toMatchObject({ art: "mehrdeutig", projekt: null, los: null });
    expect(r.kandidaten).toEqual([{ projektId: "p1", losId: "los_9001" }, { projektId: "p2", losId: "los_9001" }]);
    expect(chipText(r, [P1, p2])).toBe("⚠ Projekt-Nr. mehrdeutig: Strecke Erfunden · Los Los 010 | Zweite Strecke · Los Los 020");
  });
  it("C7 · E3 — deux Lose du MÊME projet avec la même Projekt-Nr. → mehrdeutig (jamais deviner)", () => {
    const p = { ...P1, lose: [{ id: "a", projektNr: "9001", titel: "Los 010" }, { id: "b", projektNr: "9001", titel: "Los 011" }] };
    const r = einsatzProjektLos(e({ pnr: "9001" }), [p]);
    expect(r.art).toBe("mehrdeutig"); expect(r.kandidaten).toEqual([{ projektId: "p1", losId: "a" }, { projektId: "p1", losId: "b" }]);
  });
  it("C8 · Los de P1 et A-Nr. de P2 : le Los gagne (le plus précis)", () => {
    const r = einsatzProjektLos(e({ pnr: "9001", anr: "A-9" }), [P1, { id: "p2", anrs: ["A-9"], lose: [] }]);
    expect(r.art).toBe("los"); expect(r.projekt.id).toBe("p1");
  });
  it("C9 · un projet archivé ne répond pas", () => { expect(einsatzProjektLos(e({ pnr: "9001" }), [{ ...P1, archiviert: true }]).art).toBe("kein_projekt"); });
  it("C10 · le vide ne répond jamais", () => {
    expect(einsatzProjektLos(e({}), [{ ...P1, lose: [{ id: "x", projektNr: "" }] }]).art).toBe("kein_projekt");
  });
  it("C11 · entrées absentes ou fausses : kein_projekt, sans exception", () => {
    for (const [a, b] of [[e({ pnr: "9001" }), null], [e({ pnr: "9001" }), "x"], [null, [P1]], [e({ pnr: "9001" }), [null, { id: "q", lose: "x" }]]]) expect(einsatzProjektLos(a, b).art).toBe("kein_projekt");
  });
  it("C12 · le trou de ba-04 : sans pnr/anrs/baustellen, la Projekt-Nr. du Los 3 trouve P1 — et gehoertZuProjekt ne bouge pas", () => {
    const x = e({ pnr: "9003", baustelle: "Irgendwo" });
    const r = einsatzProjektLos(x, [P1]);
    expect(r.art).toBe("los"); expect(r.los.titel).toBe("Los 012");
    expect(gehoertZuProjekt(P1, x), "l'appartenance du budget (E1 : NON) reste celle d'aujourd'hui").toBe(false);
  });
  it("C13 · einsatzAusKasten lit la cellule comme weekEinsaetze (titre du jour, sinon le premier, sinon « — »)", () => {
    const b = kasten([{ titel: "", pnr: " 9001 ", anr: "A-1" }, { titel: "Strecke Süd" }, {}]);
    expect(einsatzAusKasten(b, 0)).toEqual({ pnr: "9001", anr: "A-1", baustelle: "Strecke Süd" });
    expect(einsatzAusKasten({ titles: ["", ""], days: [{}, {}] }, 1).baustelle).toBe("—");
    const week = { monday: "2026-11-09", tag: "KW46", blocks: [{ titles: ["", "Strecke Süd", "", "", "", "", ""], pers: [{ perDay: Array.from({ length: 7 }, (_, i) => (i === 0 ? { gemeldet: "Erfunden Eins", funktion: "SAKRA" } : {})) }],
      days: Array.from({ length: 7 }, (_, i) => (i === 0 ? { pnr: " 9001 ", anr: "A-1", uhrzeit: "07:00-15:00", status: "" } : {})) }] };
    const ev = (weekEinsaetze(week) || []).find((x) => x && x.pnr === "9001");
    expect(ev, "weekEinsaetze rend l Einsatz de la cellule").toBeTruthy();
    expect({ pnr: ev.pnr, anr: ev.anr, baustelle: ev.baustelle }).toEqual(einsatzAusKasten(week.blocks[0], 0));
  });
});
