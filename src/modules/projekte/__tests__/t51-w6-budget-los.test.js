// T51 · W6 — budget d'un Los (SPEC §2.1 H…L ; E12) sur le jeu fictif (docs/T51-BANCS.md B-KPI-1, B-GR-16, B-REG-*). Données inventées.
import { describe, it, expect, beforeEach } from "vitest";
import { losBudget, lvNetto, ntRegisterNetto, parameterPatch, trackerParameter, TRACKER_STANDARD } from "../trackerEinstellungen.js";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { _resetDemo } from "../../notifications/repository.js";
import { projekteRepository as R } from "../repository.js";
import { PROJEKTE_KEY } from "../logic.js";
import { vierLose, register } from "./fixtures/t51-vier-lose.js";

const lose = () => Object.fromEntries(vierLose().lose.map((l) => [l.projektNr, l]));
describe("① LV netto, brutto, budget (B-KPI-1)", () => {
  it("LV netto = Σ Preis × Menge LV, hors NT : 138 000 € par Los ; brutto 164 220 €", () => {
    for (const l of Object.values(lose())) {
      expect(lvNetto(l)).toBe(138000);
      expect(losBudget(l, [], TRACKER_STANDARD).lvBrutto).toBe(164220);
    }
  });
  it("Los 010 / 012 / 013 : J vide = LV netto → 138 000 €", () => {
    for (const k of ["010", "012", "013"]) expect(losBudget(lose()[k], register()).gesamtNetto).toBe(138000);
    expect(losBudget(lose()["010"], register()).budgetUeberschrieben).toBe(false);
  });
  it("Los 011 : J écrasé 130 000 + K 2 000 + registre 40 × 400 = 148 000 €", () => {
    const b = losBudget(lose()["011"], register());
    expect(b).toMatchObject({ budgetNetto: 130000, budgetUeberschrieben: true, ntManuellNetto: 2000, ntRegisterNetto: 16000, gesamtNetto: 148000 });
  });
  it("B-GR-16 : la Menge NT manuelle du LV (P4 50) n'entre pas au budget ; l'écart avec le montant manuel est signalé", () => {
    const b = losBudget(lose()["011"], register());
    expect(b.ntManuellMengenWert).toBe(1000);
    expect(b.ntManuellAbweichung).toBe(true);
    expect(b.gesamtNetto).toBe(148000);
  });
});

describe("② le registre (B-REG-011, B-GR-13/14)", () => {
  it("seuls genehmigt et abgerechnet comptent ; Abgelehnt, Entwurf, Beantragt : rien", () => {
    expect(ntRegisterNetto(lose()["010"], register())).toBe(0);
    expect(ntRegisterNetto(lose()["013"], register())).toBe(0);
    expect(ntRegisterNetto(lose()["011"], register())).toBe(16000);
  });
  it("abgerechnet compte comme genehmigt ; prix = celui de la position dans CE Los ; Menge genehmigt prime sur la Menge demandée", () => {
    const n = [{ ref: "lv:los_010", status: "abgerechnet", positionen: [{ nr: "03.01.0010", menge: 12 }, { nr: "01.01.0010", menge: 9, mengeGenehmigt: 4 }] }];
    expect(ntRegisterNetto(lose()["010"], n)).toBe(100 * 12 + 50 * 4);
    expect(ntRegisterNetto(lose()["011"], n)).toBe(0);
  });
});

describe("③ écrit par la porte existante (aendern), relu tel quel", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
  it("parameterPatch pose tracker, vertrag et les champs du Los ; vide = retour au défaut", async () => {
    const p = await R.anlegen({ titel: "Maßnahme T51 (erfunden)", kunde: "K", von: "2026-01-01", bis: "2026-12-31" }, "PM (erfunden)");
    await R.aendern(p.id, () => ({ lose: vierLose().lose }), "PM (erfunden)");
    await R.aendern(p.id, parameterPatch({ tracker: { alarm: 0.3, warn: null }, vertrag: { vergabeNr: " V-9 " }, lose: { los_012: { budgetNetto: 120000, farbe: "ocker", kurz: " Los C " } } }), "PM (erfunden)");
    let g = (await sGet(PROJEKTE_KEY, [])).find((x) => x.id === p.id);
    expect(g.tracker).toEqual({ alarm: 0.3 });
    expect(g.vertrag.vergabeNr).toBe("V-9");
    expect(g.lose.find((l) => l.id === "los_012")).toMatchObject({ budgetNetto: 120000, farbe: "ocker", kurz: "Los C" });
    expect(losBudget(g.lose.find((l) => l.id === "los_012"), [], trackerParameter(g)).gesamtNetto).toBe(120000);
    await R.aendern(p.id, parameterPatch({ tracker: { alarm: "" }, lose: { los_012: { budgetNetto: null } } }), "PM (erfunden)");
    g = (await sGet(PROJEKTE_KEY, [])).find((x) => x.id === p.id);
    expect(g.tracker).toEqual({});
    expect("budgetNetto" in g.lose.find((l) => l.id === "los_012")).toBe(false);
  });
});
