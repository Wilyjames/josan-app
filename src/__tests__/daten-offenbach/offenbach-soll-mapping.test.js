// ============================================================
//  04.12.2026 · M3 — BANC PUR du mode --soll de
//  scripts/daten/offenbach-projekte-anlegen.mjs : le SOLL tiré du LV (valeurs,
//  TYPES = ceux que l'écran écrit), les champs non touchés, l'arrêt sur une
//  valeur déjà saisie. DONNÉES INVENTÉES hors les 4 numéros et le LV.
// ============================================================
import { describe, it, expect } from "vitest";
import { sollAusLv, sollPlan, SOLL_ZUORDNUNG, LV, PROJEKTE, projektEintrag, lvNettoCt } from "../../../scripts/daten/offenbach-projekte-anlegen.mjs";
import { FUNKTIONS_KATALOG } from "../../lib/funktionen.js";

const welt = () => PROJEKTE.map((p) => projektEintrag(p, { jetzt: "2026-12-04T11:35:51.000Z" }));

describe("offenbach --soll · le mapping pur", () => {
  it("le SOLL tiré du LV : valeurs et types (nombres, clés de code en texte)", () => {
    const s = sollAusLv();
    expect(s.gesamt).toBe(732600);
    expect(s.gesamt * 100).toBe(lvNettoCt());
    expect(s.sollStunden).toEqual({ 150: 13750, 100: 8750 });
    expect(s.preise).toEqual({ 150: 26, 100: 25 });
    for (const v of [s.gesamt, ...Object.values(s.sollStunden), ...Object.values(s.preise)]) expect(typeof v).toBe("number");
    expect(Object.keys(s.sollStunden).sort()).toEqual(["100", "150"]);
    expect(s.nichtZugeordnet).toHaveLength(15);
    expect(s.nichtZugeordnet.map((x) => x.nr)).not.toContain("01.01.0010");
    expect(s.nichtZugeordnet.some((x) => /Sh ?2/.test(x.kurztext))).toBe(true);
    expect(s.nichtZugeordnet.some((x) => /Nachtarbeit/.test(x.kurztext))).toBe(true);
  });

  it("les codes existent dans funktionen.js (150 Sakra, 100 Sicherungsposten) et pointent les bonnes lignes du LV", () => {
    const name = (c) => (FUNKTIONS_KATALOG.find((f) => f.code === c) || {}).name;
    expect(name("150")).toBe("Sakra");
    expect(name("100")).toBe("Sicherungsposten");
    const lv = (nr) => LV.find((x) => x.nr === nr).kurztext;
    expect(lv(SOLL_ZUORDNUNG.find((z) => z.code === "150").nr)).toBe("[h] Einsatz Sicherungsaufsicht");
    expect(lv(SOLL_ZUORDNUNG.find((z) => z.code === "100").nr)).toBe("[h] Einsatz Sicherungspersonal");
  });

  it("4 projets vides : remplis ; TOUT le reste identique (titre, Los, positions, autres champs)", () => {
    const vorher = welt();
    const kopie = JSON.parse(JSON.stringify(vorher));
    const plan = sollPlan(vorher);
    expect(vorher).toEqual(kopie);   // l'entrée n'est pas mutée
    expect(plan.stop).toEqual([]);
    expect(plan.schon).toEqual([]);
    expect(plan.aendern.map((a) => a.pnr)).toEqual(PROJEKTE.map((p) => p.pnr));
    for (const a of plan.aendern) {
      expect(a.neu.budget).toEqual({ gesamt: 732600 });
      expect(a.neu.sollStunden).toEqual({ 150: 13750, 100: 8750 });
      expect(a.neu.preise).toEqual({ 150: 26, 100: 25 });
      const ohne = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !["budget", "sollStunden", "preise"].includes(k)));
      expect(ohne(a.neu)).toEqual(ohne(a.alt));
      expect(Object.keys(a.neu)).toEqual(Object.keys(a.alt));
      expect(a.neu.lose[0].positionen).toHaveLength(17);
      expect(a.neu).not.toHaveProperty("geaendert");
      expect(a.felder.map((f) => f.feld).sort()).toEqual(["budget.gesamt", "preise.100", "preise.150", "sollStunden.100", "sollStunden.150"]);
    }
  });

  it("les autres codes et clés déjà présents restent ; 0 et \"\" comptent pour vides", () => {
    const w = welt();
    w[0].budget = { gesamt: 0, notiz: "x" };
    w[0].sollStunden = { 200: 40, 150: "" };
    w[0].preise = { 400: 33, 100: 0 };
    const a = sollPlan(w).aendern[0];
    expect(a.neu.budget).toEqual({ gesamt: 732600, notiz: "x" });
    expect(a.neu.sollStunden).toEqual({ 200: 40, 150: 13750, 100: 8750 });
    expect(a.neu.preise).toEqual({ 400: 33, 100: 25, 150: 26 });
  });

  it("valeur déjà saisie et DIFFÉRENTE : ce projet s'arrête (rien de lui n'est écrit), les autres passent", () => {
    const w = welt();
    w[1].preise = { 150: 27 };
    w[2].budget = { gesamt: 500000 };
    const plan = sollPlan(w);
    expect(plan.aendern.map((a) => a.pnr)).toEqual(["G011513010", "G011513013"]);
    expect(plan.stop).toHaveLength(2);
    expect(plan.stop[0]).toMatch(/G011513011.*preise\.150 = 27/);
    expect(plan.stop[1]).toMatch(/G011513012.*budget\.gesamt = 500000/);
  });

  it("valeur déjà égale : rien à écrire pour ce champ ; tout égal = « schon » ; relancer sur le résultat = rien", () => {
    const w = welt();
    w[3].preise = { 150: 26 };
    const a = sollPlan(w).aendern.find((x) => x.pnr === "G011513013");
    expect(a.felder.map((f) => f.feld)).not.toContain("preise.150");
    const fertig = sollPlan(welt()).aendern.map((x) => x.neu);
    const again = sollPlan(fertig);
    expect(again.aendern).toEqual([]);
    expect(again.schon).toHaveLength(4);
    expect(again.stop).toEqual([]);
  });

  it("projet absent ou en double : arrêt nommé", () => {
    const w = welt();
    const plan = sollPlan([w[0], w[0], w[2], w[3]]);
    expect(plan.stop.join("\n")).toMatch(/G011513010 : 2 projets/);
    expect(plan.stop.join("\n")).toMatch(/G011513011 : projet absent/);
    expect(plan.aendern.map((a) => a.pnr)).toEqual(["G011513012", "G011513013"]);
  });
});
