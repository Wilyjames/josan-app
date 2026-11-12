// T51 · W2 calcul — §2 et §7 de docs/T51-BANCS.md : positions (G, I, K, % Rest, statut, O, P, R, S, Ø, U, V, W). Au jour.
import { describe, it, expect } from "vitest";
import { projektTracker, STATUS } from "../../modules/projekte/tracker.js";
import { PARAM, projekt, REGISTER, LOS, pos } from "./_welt.js";

const T = projektTracker(projekt(), { register: REGISTER, param: PARAM, heute: "2026-12-31" });
const L = (k) => T.lose.find((x) => x.losId === "los_" + k);
const erwarte = (id, k, p, e) => it(`${id} · Los ${k} ${p}`, () => {
  const x = pos(L(k), p);
  for (const [f, v] of Object.entries(e)) {
    if (typeof v === "number" && !Number.isInteger(v)) expect(x[f], f).toBeCloseTo(v, 4); else expect(x[f], f).toBe(v);
  }
});

describe("B-POS Los 010 — Letzter bez. LN 31.05.2026, Monate ab Start 4,9281", () => {
  it("KPI de prévision du Los", () => { expect(L("010").kpi.letzterBezahlterLN).toBe("2026-05-31"); expect(L("010").kpi.monateAbStart).toBeCloseTo(150 / 30.4375, 10); });
  erwarte("B-POS-010-1", "010", "P1", { gesamt: 1000, mengeBezahlt: 750, rest: 250, restAnteil: 0.25, status: STATUS.ALARM, inOffenenRE: 100, restNachOffenenRE: 150, ntVorschlag: 250, ntBeantragt: 300, verbrauch: 152.1875, reichweite: 1.6427, erschoepftAm: "2026-07-20", ntBedarf: 820 });
  erwarte("B-POS-010-2", "010", "P2", { gesamt: 2000, mengeBezahlt: 1200, rest: 800, restAnteil: 0.4, status: STATUS.ACHTUNG, inOffenenRE: 200, restNachOffenenRE: 600, ntVorschlag: 0, ntBeantragt: 0, verbrauch: 243.5, reichweite: 3.2854, erschoepftAm: "2026-09-08", ntBedarf: 912 });
  erwarte("B-POS-010-3", "010", "P3", { gesamt: 40, mengeBezahlt: 40, rest: 0, restAnteil: 0, status: STATUS.ERSCHOEPFT, inOffenenRE: 0, ntVorschlag: 20, ntBeantragt: 0, verbrauch: 8.1167, reichweite: 0, erschoepftAm: "2026-05-31", ntBedarf: 58 });
  erwarte("B-POS-010-4", "010", "P4", { gesamt: 200, mengeBezahlt: 80, rest: 120, restAnteil: 0.6, status: STATUS.OK, inOffenenRE: 0, restNachOffenenRE: 120, ntVorschlag: 0, verbrauch: 16.2333, reichweite: 7.3922, erschoepftAm: "2027-01-11", ntBedarf: 0 });
});

describe("B-POS Los 011 — clamp Monate ab Start = 1 (19 j), NT genehmigt", () => {
  it("Monate ab Start = 1", () => { expect(L("011").kpi.monateAbStart).toBe(1); expect(L("011").kpi.letzterBezahlterLN).toBe("2026-01-20"); });
  erwarte("B-POS-011-1", "011", "P1", { gesamt: 1000, mengeBezahlt: 650, rest: 350, restAnteil: 0.35, status: STATUS.ACHTUNG, ntVorschlag: 0, ntBeantragt: 0, verbrauch: 650, reichweite: 0.5385, erschoepftAm: "2026-02-05", ntBedarf: 7018 });
  erwarte("B-POS-011-2", "011", "P2", { mengeNT: 400, gesamt: 2400, mengeBezahlt: 1500, rest: 900, restAnteil: 0.375, status: STATUS.ACHTUNG, verbrauch: 1500, reichweite: 0.6, erschoepftAm: "2026-02-07", ntBedarf: 16103 });
  erwarte("B-POS-011-3", "011", "P3", { mengeNT: 0, gesamt: 40, mengeBezahlt: 10, rest: 30, restAnteil: 0.75, status: STATUS.OK, verbrauch: 10, reichweite: 3, erschoepftAm: "2026-04-21", ntBedarf: 84 });
  erwarte("B-POS-011-4", "011", "P4", { mengeNT: 50, gesamt: 250, mengeBezahlt: 100, rest: 150, restAnteil: 0.6, status: STATUS.OK, verbrauch: 100, reichweite: 1.5, erschoepftAm: "2026-03-06", ntBedarf: 984 });
  it("B-POS-011-2 bis / B-GR-17 : sans R3, P2 serait à 25 % → Alarm (le NT genehmigt l'en sort, sans drapeau)", () => {
    const t = projektTracker(projekt(), { register: REGISTER.filter((r) => !(r.losId === "los_011" && r.status === "genehmigt" && r.mengeGenehmigt === 400)), param: PARAM });
    const x = pos(t.lose[1], "P2"); expect(x.gesamt).toBe(2000); expect(x.restAnteil).toBe(0.25); expect(x.status).toBe(STATUS.ALARM);
  });
});

describe("B-POS Los 012 — aucun LN payé, prévision neutralisée (B-PROG-4, B-GR-10)", () => {
  it("Letzter bez. LN vide, Monate 0", () => { expect(L("012").kpi.letzterBezahlterLN).toBe(null); expect(L("012").kpi.monateAbStart).toBe(0); });
  erwarte("B-POS-012-1", "012", "P1", { gesamt: 1000, mengeBezahlt: 0, rest: 1000, restAnteil: 1, status: STATUS.OK, inOffenenRE: 100, restNachOffenenRE: 900, ntVorschlag: 0, verbrauch: 0, reichweite: null, erschoepftAm: null, ntBedarf: 0 });
  erwarte("B-POS-012-2", "012", "P2", { inOffenenRE: 100, restNachOffenenRE: 1900, verbrauch: 0, reichweite: null, erschoepftAm: null, ntBedarf: 0 });
  erwarte("B-POS-012-3", "012", "P3", { inOffenenRE: 0, restNachOffenenRE: 40, status: STATUS.OK });   // 012-3 est RE fehlt
  erwarte("B-POS-012-4", "012", "P4", { inOffenenRE: 10, restNachOffenenRE: 190 });
});

describe("B-POS Los 013 — Letzter bez. LN par les dates de paiement (B-PROG-7), Rest négatif", () => {
  it("Letzter bez. LN = 30.11.2026, Monate ab Start 10,9405", () => { expect(L("013").kpi.letzterBezahlterLN).toBe("2026-11-30"); expect(L("013").kpi.monateAbStart).toBeCloseTo(333 / 30.4375, 10); });
  erwarte("B-POS-013-1", "013", "P1", { gesamt: 1000, mengeBezahlt: 700, rest: 300, restAnteil: 0.3, status: STATUS.ACHTUNG, ntVorschlag: 0, ntBeantragt: 50, verbrauch: 63.9827, reichweite: 4.6888, erschoepftAm: "2027-04-21", ntBedarf: 0 });
  erwarte("B-POS-013-2", "013", "P2", { gesamt: 2000, mengeBezahlt: 1600, rest: 400, restAnteil: 0.2, status: STATUS.ALARM, ntVorschlag: 600, ntBeantragt: 0, verbrauch: 146.2462, reichweite: 2.7351, erschoepftAm: "2027-02-21", ntBedarf: 0 });
  erwarte("B-POS-013-3", "013", "P3", { gesamt: 40, mengeBezahlt: 45, rest: -5, restAnteil: -0.125, status: STATUS.ERSCHOEPFT, ntVorschlag: 25, verbrauch: 4.1132, reichweite: -1.2156, erschoepftAm: "2026-10-24", ntBedarf: 10 });
  erwarte("B-POS-013-4", "013", "P4", { mengeBezahlt: 0, rest: 200, restAnteil: 1, status: STATUS.OK, verbrauch: 0, reichweite: null, erschoepftAm: null, ntBedarf: 0 });   // B-PROG-8
});

describe("prévision, NT-Vorschlag et cas limites", () => {
  it("B-PROG-6 : épuisement AVANT Projektende (rouge)", () => {
    const rot = (k, p) => pos(L(k), p).erschoepftVorEnde;
    expect([rot("010", "P1"), rot("010", "P2"), rot("010", "P3"), rot("011", "P1"), rot("011", "P2"), rot("011", "P3"), rot("011", "P4"), rot("013", "P3")]).toEqual(Array(8).fill(true));
    expect([rot("010", "P4"), rot("013", "P1"), rot("013", "P2"), rot("012", "P1")]).toEqual([false, false, false, false]);
  });
  it("B-GR-09 : les 13 positions sans quantité ont le statut « – », % Rest 0, aucune prévision", () => {
    const leer = L("010").positionen.filter((p) => p.gesamt === 0);
    expect(leer).toHaveLength(13);
    for (const p of leer) { expect(p.status).toBe(STATUS.LEER); expect(p.restAnteil).toBe(0); expect(p.ntVorschlag).toBe(0); expect(p.ntBedarf).toBe(0); }
  });
  it("B-NTV-6 : arrondi supérieur (G 1 000, K 249,5 → 251) ; B-NTV-7 : l'approximation de l'auteur (40 %, pas 50 %)", async () => {
    const { losTracker, lnStatusProjekt } = await import("../../modules/projekte/tracker.js");
    const los = { id: "x", positionen: [{ nr: "A", preis: 1, mengeLV: 1000 }], abrufe: [{ ln: "1", datum: "2026-03-01", rechnungNr: "R1", rechnungBrutto: 1, bezahltAm: "2026-03-02", mengen: { A: 750.5 } }] };
    const t = losTracker(los, { ln: lnStatusProjekt({ lose: [los] }, PARAM).get("x"), param: PARAM });
    expect(t.positionen[0].ntVorschlag).toBe(251);
    const p1 = pos(L("010"), "P1"); expect((p1.rest + p1.ntVorschlag) / (p1.gesamt + p1.ntVorschlag)).toBeCloseTo(0.4, 12);
  });
  it("les seuils sont des PARAMÈTRES : Alarm à 30 % fait passer 010 P2 (40 %) d'Achtung à OK avec Warn 35 %", () => {
    const t = projektTracker(projekt(), { register: REGISTER, param: { ...PARAM, alarm: 0.3, warn: 0.35 } });
    expect(pos(t.lose[0], "P2").status).toBe(STATUS.OK);
    expect(pos(t.lose[0], "P1").status).toBe(STATUS.ALARM);   // 25 % ≤ 30 %
    const d = projektTracker(projekt(), { register: REGISTER, param: { beginn: PARAM.beginn, ende: PARAM.ende } });
    expect(d.param).toMatchObject({ alarm: 0.25, warn: 0.4, ziel: 0.5, mwst: 0.19 });
    expect(pos(d.lose[0], "P2").status).toBe(STATUS.ACHTUNG);
  });
  it("le registre : un Entwurf et un Abgelehnt n'ont aucun effet (B-GR-14) ; un Genehmigt sans Menge non plus (B-GR-13)", () => {
    expect(pos(L("010"), "P3").ntBeantragt).toBe(0);
    expect(pos(L("011"), "P1").ntBeantragt).toBe(0); expect(pos(L("011"), "P1").mengeNT).toBe(0);
    expect(pos(L("011"), "P3").mengeNT).toBe(0);
    expect(LOS["010"].positionen).toHaveLength(17);
  });
});
