// T51 · W6 — Parameter : défauts identiques à aujourd'hui ; AUS ignore les Parameter ; validation. Données inventées.
import { describe, it, expect } from "vitest";
import { trackerParameter, lvSchwelleVon, parameterFehler, prozentAusEingabe, eingabenLesen, TRACKER_STANDARD, prozentText } from "../trackerEinstellungen.js";
import { projektLvStand, LV_REST_SCHWELLE } from "../lvLose.js";
import { vierLose, register } from "./fixtures/t51-vier-lose.js";

describe("① défauts (SPEC §6.1 ; E15)", () => {
  it("projet sans `tracker` : 25 / 40 / 19 / 50 %, tolérance 1 €, dates = Zeitraum du projet", () => {
    const p = trackerParameter(vierLose());
    expect(p).toMatchObject({ alarm: 0.25, warn: 0.40, mwst: 0.19, ziel: 0.50, toleranzEur: 1, beginn: "2026-01-01", ende: "2026-12-31", beginnAusProjekt: true, endeAusProjekt: true });
    expect(TRACKER_STANDARD.alarm).toBe(LV_REST_SCHWELLE);
  });
  it("l'Alarm du Tracker vaut d'abord `tracker.alarm`, sinon `lvSchwelle` (la règle d'aujourd'hui), sinon 25 %", () => {
    expect(trackerParameter({ lvSchwelle: 0.2 }).alarm).toBe(0.2);
    expect(trackerParameter({ lvSchwelle: 0.2, tracker: { alarm: 0.3 } }).alarm).toBe(0.3);
    expect(trackerParameter({ tracker: { beginn: "2026-02-01" }, zeitraum: { von: "2026-01-01" } })).toMatchObject({ beginn: "2026-02-01", beginnAusProjekt: false });
  });
  it("en-tête du contrat lu de `projekt.vertrag`", () => {
    expect(trackerParameter(vierLose())).toMatchObject({ auftraggeber: "<Firma>", vergabeNr: "V-0000 (erfunden)", massnahme: "Maßnahme T51 (erfunden)" });
  });
});

describe("② AUS : les Parameter ne changent aucun calcul", () => {
  const ctx = { reg: [], zuordnung: {}, nachtraege: register() };
  it("AUS + tracker.alarm 30 % : le stand est celui du même projet sans tracker", () => {
    const sans = vierLose(), mit = { ...vierLose(), tracker: { alarm: 0.3 } };
    expect(projektLvStand(mit, ctx)).toEqual(projektLvStand(sans, ctx));
    expect(lvSchwelleVon(mit, {})).toBeUndefined();
  });
  it("AN sans tracker.alarm : le seuil est celui d'aujourd'hui (Nachträge sans mengeGenehmigt : seul le seuil peut différer)", () => {
    const c = { ...ctx, nachtraege: register().map((n) => ({ ...n, positionen: n.positionen.map(({ mengeGenehmigt, ...p }) => p) })) };   // eslint-disable-line no-unused-vars
    expect(projektLvStand(vierLose(), { ...c, trackerAn: true })).toEqual(projektLvStand(vierLose(), c));
  });
  it("E4 sous AN seulement (décision M1 11:01Z) : NT-03 accordé 400 sur 500 demandés → Soll P2 2 400 sous AN, 2 500 sous AUS", () => {
    const soll = (an) => projektLvStand(vierLose(), { ...ctx, trackerAn: an }).lose[1].positionen.find((p) => p.nr.startsWith("01.02.0010")).soll;
    expect([soll(true), soll(false)]).toEqual([2400, 2500]);
  });
  it("AN + tracker.alarm 30 % : le seuil des Lose devient 30 %", () => {
    const s = projektLvStand({ ...vierLose(), tracker: { alarm: 0.3 } }, { ...ctx, trackerAn: true });
    expect(s.lose.map((l) => l.schwelle)).toEqual([0.3, 0.3, 0.3, 0.3]);
    expect(lvSchwelleVon({ tracker: { alarm: 0.3 } }, { trackerAn: true })).toBe(0.3);
  });
});

describe("③ validation des saisies", () => {
  it("bornes, ordre Alarm ≤ Warn, dates", () => {
    expect(parameterFehler({})).toBeNull();
    expect(parameterFehler({ alarm: 1.2 })).toMatch(/Alarm-Schwelle/);
    expect(parameterFehler({ alarm: 0.5, warn: 0.4 })).toMatch(/nicht über der Warn-Schwelle/);
    expect(parameterFehler({ alarm: 0.4, warn: 0.4 })).toBeNull();
    expect(parameterFehler({ beginn: "2026-12-31", ende: "2026-01-01" })).toMatch(/Projektende/);
  });
  it("saisie en pour-cent allemand ; vide = défaut ; illisible = refus", () => {
    expect(prozentAusEingabe("25")).toBe(0.25);
    expect(prozentAusEingabe("27,5 %")).toBe(0.275);
    expect(prozentAusEingabe("")).toBeNull();
    expect(Number.isNaN(prozentAusEingabe("abc"))).toBe(true);
    expect(prozentText(0.275)).toBe("27,5 %");
    const r = eingabenLesen({ alarm: "30", warn: "", mwst: "19", ziel: "", toleranzEur: "", beginn: "", ende: "", lose: { los_011: { budgetNetto: "130.000", ntManuellNetto: "2.000", farbe: "petrol" } } });
    expect(r.tracker).toMatchObject({ alarm: 0.3, warn: null, mwst: 0.19 });
    expect(r.lose.los_011).toMatchObject({ budgetNetto: 130000, ntManuellNetto: 2000, farbe: "petrol" });
    expect(eingabenLesen({ alarm: "50", warn: "40", lose: {} }).fehler).toMatch(/Warn-Schwelle/);
    expect(eingabenLesen({ lose: { x: { budgetNetto: "-5" } } }).fehler).toMatch(/nicht negativ/);
  });
});
