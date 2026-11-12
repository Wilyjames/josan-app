// T51 · W2b — le pont app → calcul (trackerDaten.js) sur le jeu fictif (docs/T51-BANCS.md B-COCK, B-KPI, B-SUM). Données inventées.
import { describe, it, expect } from "vitest";
import { trackerStand, registerAusNachtraegen, trackerProjekt, trackerParam, lnFeldPatch, pct1, statusKlasse } from "../trackerDaten.js";
import { vierLose, register, P1, P2 } from "./fixtures/t51-vier-lose.js";

const stand = () => trackerStand(vierLose(), { nachtraege: register() });
const los = (s, id) => s.lose.find((x) => x.losId === id);

describe("① registre : statuts de l'app ramenés au tableur", () => {
  it("erfasst → entwurf, eingereicht → beantragt, genehmigt → genehmigt, abgelehnt → abgelehnt ; une ligne par position", () => {
    const r = registerAusNachtraegen(register(), "p-t51");
    expect(r.map((x) => [x.ntNr, x.losId, x.status])).toEqual([["NT-01", "los_010", "beantragt"], ["NT-02", "los_010", "entwurf"], ["NT-03", "los_011", "genehmigt"], ["NT-04", "los_011", "abgelehnt"], ["NT-05", "los_011", "genehmigt"], ["NT-06", "los_013", "beantragt"]]);
    expect(r[2]).toMatchObject({ nr: P2, mengeBeantragt: 500, mengeGenehmigt: 400 });
  });
  it("abgerechnet compte genehmigt ; un autre projet, un ref sans « lv: », un statut inconnu : ignorés ; le point final de l'OZ ne compte pas", () => {
    const r = registerAusNachtraegen([{ projektId: "p-t51", ref: "lv:los_010", status: "abgerechnet", positionen: [{ nr: `${P1}.`, menge: 3 }] },
      { projektId: "autre", ref: "lv:los_010", status: "genehmigt", positionen: [{ nr: P1, menge: 9 }] }, { projektId: "p-t51", ref: "x", status: "genehmigt", positionen: [{ nr: P1, menge: 9 }] },
      { projektId: "p-t51", ref: "lv:los_010", status: "zurueck", positionen: [{ nr: P1, menge: 9 }] }], "p-t51");
    expect(r).toEqual([{ losId: "los_010", ntNr: "", nr: P1, status: "genehmigt", mengeBeantragt: 3, mengeGenehmigt: 3 }]);
  });
});

describe("①bis correspondance de W3 (trackerStatus.js)", () => {
  it("pruefung → entwurf ; storniert et statut inconnu : hors registre ; Menge genehmigt vide (null) = 0", () => {
    const r = registerAusNachtraegen([{ ref: "lv:los_010", status: "pruefung", positionen: [{ nr: P1, menge: 5 }] }, { ref: "lv:los_010", status: "storniert", positionen: [{ nr: P1, menge: 5 }] },
      { ref: "lv:los_010", status: "xyz", positionen: [{ nr: P1, menge: 5 }] }, { ref: "lv:los_010", status: "genehmigt", positionen: [{ nr: P1, menge: 5, mengeGenehmigt: null }] }]);
    expect(r.map((x) => [x.status, x.mengeGenehmigt])).toEqual([["entwurf", 5], ["genehmigt", 0]]);
  });
});

describe("② forme d'entrée de tracker.js", () => {
  it("Parameter W6 : 25 / 40 / 50 / 19 %, dates du Zeitraum ; budget J et NT manuel K ; Menge NT manuelle", () => {
    expect(trackerParam(vierLose())).toEqual({ alarm: 0.25, warn: 0.4, ziel: 0.5, mwst: 0.19, beginn: "2026-01-01", ende: "2026-12-31", toleranzEur: 1, ohneDatumZaehltValidiert: false });
    const l = trackerProjekt(vierLose()).lose[1];
    expect(l.tracker).toEqual({ budgetNetto: 130000, ntManuellEur: 2000 });
    expect(l.positionen.find((p) => p.nr === "03.02.0020").mengeNT).toBe(50);
  });
  it("Rechnung brutto absente du LN : la facture du Rechnungsausgang × 1,19 ; saisie sur le LN : elle prime", () => {
    const p = vierLose(); p.lose[0].abrufe[0] = { ...p.lose[0].abrufe[0], rechnungBrutto: undefined };
    const a = trackerProjekt(p, { reg: [{ nr: "RE-010-1", netto: 46800 }] }).lose[0].abrufe;
    expect(a[0].rechnungBrutto).toBe(55692);
    expect(a[1].rechnungBrutto).toBe(52800);
    expect(trackerProjekt(p).lose[0].abrufe[0].rechnungBrutto).toBeNull();
  });
});

describe("②bis E2 (ba-14) : facture validée, jour du calcul", () => {
  it("validiert = Rechnungs-Nr. bestätigt et non abgelehnt dans state:rechnungzuordnung (casse ignorée)", () => {
    const z = { a: { nr: "re-010-3", bestaetigt: true }, b: { nr: "RE-010-1", bestaetigt: true, abgelehnt: true }, c: { nr: "RE-010-2", bestaetigt: false } };
    const a = trackerProjekt(vierLose(), { zuordnung: z }).lose[0].abrufe;
    expect(a.map((x) => x.validiert)).toEqual([false, false, true, false, false]);
  });
  it("heute : un paiement daté après aujourd'hui ne compte pas (Los 013 payé les 20.11 et 30.11.2026)", () => {
    expect(los(trackerStand(vierLose(), { nachtraege: register() }, { heute: "2026-11-12" }), "los_013").kpi.lnBezahlt).toBe(0);
    expect(los(trackerStand(vierLose(), { nachtraege: register() }, { heute: "2026-12-31" }), "los_013").kpi.lnBezahlt).toBe(2);
  });
});

describe("③ le jeu fictif de bout en bout (B-COCK, B-KPI-1, B-SUM-011, B-KACH)", () => {
  it("Cockpit : 562 000 · 290 170,59 · 271 829,41 · 48,37 % pondéré · RE offen 22 200 (3) · 4 positions en alarme dans 2 Lose · NT-Vorschlag 41 000", () => {
    const c = stand().cockpit;
    expect(c.budget).toBeCloseTo(562000, 2);
    expect(c.bezahltNetto).toBeCloseTo(290170.59, 2);
    expect(c.restNetto).toBeCloseTo(271829.41, 2);
    expect(c.restNachOffenenRE).toBeCloseTo(249629.41, 2);
    expect(c.restAnteil).toBeCloseTo(0.48368, 4);
    expect(c.reOffenNetto).toBeCloseTo(22200, 2);
    expect([c.reOffenAnzahl, c.posAlarm, c.loseMitAlarm, c.lnBezahlt]).toEqual([3, 4, 2, 5]);
    expect(c.ntVorschlagEur).toBeCloseTo(41000, 2);
    expect(c.status).toBe("OK");
  });
  it("Los 011 : budget 148 000 ; SUMME 155 000 (la Menge NT manuelle compte aux positions, pas au budget) ; tuiles", () => {
    const s = stand();
    expect(los(s, "los_011").kpi.budget).toBeCloseTo(148000, 2);
    expect(los(s, "los_011").summe.betragGesamt).toBeCloseTo(155000, 2);
    expect(s.lose.map((x) => x.kachel)).toEqual(["2 Alarme", "Achtung", "OK", "2 Alarme"]);
    expect(los(s, "los_010").positionen.find((p) => p.nr === P1).ntBeantragt).toBe(300);
  });
});

describe("④ un champ d'un LN", () => {
  const p = vierLose();
  it("Bemerkung, bezahlt am, Rechnung brutto ; vide = retiré", () => {
    let n = lnFeldPatch("los_010", 2, "bezahltAm", "2026-07-03")(p);
    expect(n.lose[0].abrufe[2].bezahltAm).toBe("2026-07-03");
    expect(n.lose[1]).toBe(p.lose[1]);
    n = lnFeldPatch("los_010", 2, "bemerkung", "  KW 26  ")(n);
    expect(n.lose[0].abrufe[2].bemerkung).toBe("KW 26");
    n = lnFeldPatch("los_010", 2, "bezahltAm", "")(n);
    expect("bezahltAm" in n.lose[0].abrufe[2]).toBe(false);
    expect(lnFeldPatch("los_010", 3, "rechnungBrutto", 12.5)(p).lose[0].abrufe[3].rechnungBrutto).toBe(12.5);
  });
  it("refus : date illisible ou avant 2000, montant négatif, champ inconnu", () => {
    expect(() => lnFeldPatch("los_010", 0, "bezahltAm", "3.7.26")).toThrow(/gültiges Datum/);
    expect(() => lnFeldPatch("los_010", 0, "bezahltAm", "1999-12-31")).toThrow(/gültiges Datum/);
    expect(() => lnFeldPatch("los_010", 0, "rechnungBrutto", -1)).toThrow(/≥ 0/);
    expect(() => lnFeldPatch("los_010", 0, "mengen", 1)).toThrow(/Unbekanntes/);
  });
  it("aides d'affichage", () => {
    expect(pct1(0.25)).toBe("25,0 %");
    expect(pct1(-0.125)).toBe("-12,5 %");
    expect(["Erschöpft – NT", "Alarm – NT beantragen", "Achtung", "OK", "–"].map(statusKlasse)).toEqual(["erschoepft", "alarm", "achtung", "ok", "leer"]);
  });
});
