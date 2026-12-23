// ============================================================
//  Z1 · Q6 ligne 166 (13.12.2026) — le côté app de l'Übernehmen d'un Personal- / Baustelle-Ausfall.
//   ① planAktionen : les cases exactes que la simulation change (indices, aucun nom) ; AUS : aucune.
//   ② aktionenAufWoche : ausfall → la personne part, la Funktion reste ; baustelle → la case est vidée ; une case sans
//      personne est refusée ; l'original ne bouge pas.
//   ③ aktionenAnwenden : par la porte du plan (writeWeekZusammengefuehrt + ausServer), un refus = rien d'écrit.
//   ④ les écrans : Szenarien « Im Plan übernehmen … » (Rückfrage d'abord) ; Vergleich « als Entwurf speichern » ; les portes.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { welt } from "../../../lib/zwilling/__tests__/_musterstadt-welt.js";
import { planAktionen, simulieren } from "../leitstand/simulator.js";
import { aktionenAufWoche, aktionenAnwenden } from "../q6/planUebernehmen.js";

const AN = () => _readFromFuerBank({ "zwilling:q6_konzept_1213": "an", "zwilling:regler_premium_1213": "an" });
const AUS = () => _readFromFuerBank({});
afterEach(() => AUS());
const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

describe("Q6 l.166 ① les Aktionen de la simulation", () => {
  it("ausfall : les cases de la personne retirée ; baustelle : celles du chantier ; AUS : aucune", () => {
    const w = welt().weeks[0];
    AUS();
    expect(planAktionen("plan_baustelle", { baustelle: "Beispielhausen" }, w)).toEqual([]);
    AN();
    expect(planAktionen("plan_baustelle", { baustelle: "Beispielhausen" }, w)).toEqual([{ b: 0, t: 1, p: 0 }, { b: 0, t: 2, p: 0 }]);
    const aus = planAktionen("ausfall_personal", { funktion: "100 SI", anzahl: 1 }, w);
    expect(aus).toEqual([{ b: 1, t: 1, p: 0 }]);
    // autant de cases que de Schichten perdues dans la simulation
    const sim = simulieren("ausfall_personal", { funktion: "100 SI", anzahl: 1 }, { week: w });
    expect(aus.length).toBe(sim.zeilen.find((z) => z.key === "offen").simuliert);
    expect(JSON.stringify(aus)).not.toMatch(/[A-Za-z]{3,}/);   // des indices, aucun nom
  });
});

describe("Q6 l.166 ② les cases changées", () => {
  it("la personne part, la Funktion reste ; la case du chantier vidée ; case vide refusée ; original intact", () => {
    const w = welt().weeks[0];
    const avant = JSON.stringify(w);
    const a = aktionenAufWoche(w, "ausfall_personal", [{ b: 1, t: 1, p: 0 }, { b: 1, t: 3, p: 0 }]);
    expect([a.ok, a.abgelehnt]).toEqual([1, 1]);
    const z = a.woche.blocks[1].pers[0].perDay[1];
    expect(z.funktion).toBe("100 SI");
    expect(z.gemeldet).toBe("");
    const b = aktionenAufWoche(w, "plan_baustelle", [{ b: 0, t: 1, p: 0 }]);
    expect(b.woche.blocks[0].pers[0].perDay[1]).toEqual({});
    expect(aktionenAufWoche(w, "plan_baustelle", [{ b: 9, t: 0, p: 0 }]).abgelehnt).toBe(1);
    expect(JSON.stringify(w)).toBe(avant);
  });
});

describe("Q6 l.166 ③ par la porte du plan", () => {
  it("writeWeekZusammengefuehrt avec ausServer ; refus et conflit : rien d'écrit", async () => {
    const w = welt().weeks[0];
    let geschrieben = null;
    const repo = { writeWeekZusammengefuehrt: async (tag, week, o) => { expect([tag, week]).toEqual([w.tag, null]); geschrieben = o.ausServer(w); return { gespeichert: !!geschrieben }; } };
    expect(await aktionenAnwenden({ woche: w.tag, art: "plan_baustelle", aktionen: [{ b: 0, t: 1, p: 0 }, { b: 0, t: 2, p: 0 }] }, { repo })).toEqual({ ok: 2, abgelehnt: 0 });
    expect(geschrieben.blocks[0].pers[0].perDay[2]).toEqual({});
    expect(await aktionenAnwenden({ woche: w.tag, art: "plan_baustelle", aktionen: [{ b: 9, t: 1, p: 0 }] }, { repo })).toEqual({ ok: 0, abgelehnt: 1, grund: "nichts_mehr_da" });
    const kaputt = { writeWeekZusammengefuehrt: async () => { const e = new Error("Kollision"); e.kollision = true; throw e; } };
    expect(await aktionenAnwenden({ woche: w.tag, art: "plan_baustelle", aktionen: [{ b: 0, t: 1, p: 0 }] }, { repo: kaputt })).toEqual({ ok: 0, abgelehnt: 1, grund: "kollision" });
  });
});

describe("Q6 l.166 ④ les écrans et les portes", () => {
  const S = (art) => ({ id: "s1", titel: "Ausfall", art, modus: "entwurf", eingaben: {}, ergebnis: {}, erstellt_am: "2026-12-13T10:00:00Z", meins: true });
  it("Szenarien : « Im Plan übernehmen … » pour le plan sous la clé ; l'Übernehmen d'hier pour les autres", async () => {
    const { default: Sz } = await import("../reglerPremium/SzenarienPremium.jsx");
    const P = { vorschau: async () => null, uebernehmen: async () => ({}), angewendet: async () => ({}) };
    AN();
    const an = renderToStaticMarkup(h(Sz, { daten: { darf_regeln: true, szenarien: [S("ausfall_personal"), { ...S("vertretung"), id: "s2" }] }, P, melden: () => {}, neu: async () => {} }));
    expect(an).toContain("Im Plan übernehmen …");
    expect(an.match(/>Übernehmen</g) || []).toHaveLength(1);   // seulement la Vertretung
    AUS();
    const aus = renderToStaticMarkup(h(Sz, { daten: { darf_regeln: true, szenarien: [S("ausfall_personal")] }, P, melden: () => {}, neu: async () => {} }));
    expect(aus).not.toContain("Im Plan übernehmen");
    expect(aus).not.toMatch(/>Übernehmen</);   // jamais l'annehmen d'hier pour une sorte du plan
  });
  it("Vergleich et portes : enregistrer sous la clé et la Leitung ; Rückfrage puis décision ; confirmation", () => {
    const v = src("../reglerPremium/VergleichPremium.jsx");
    expect(v).toContain('const darfPlan = q6An() && daten && simulierenDarf(daten.darf_regeln === true)');   // RECHTE-1223 : clé AUS, simulierenDarf rend la valeur d'hier telle quelle
    expect(v).toContain("planAktionen(w.art, w, naechste)");
    const st = src("../etape7/stand.js");
    expect(st).toContain('t("zwilling_szenario_uebernehmen", { p_id: id, p_bestaetigt: !!bestaetigt })');
    expect(st).toContain('t("zwilling_szenario_angewendet", { p_id: id, p_ok: ok, p_fehler: abgelehnt })');
    const sz = src("../reglerPremium/SzenarienPremium.jsx");
    expect(sz.indexOf("P.uebernehmen(s.id, false)")).toBeGreaterThan(-1);
    expect(sz.indexOf("aktionenAnwenden(")).toBeGreaterThan(sz.indexOf("P.uebernehmen(s.id, true)"));
    expect(sz.indexOf("P.angewendet(")).toBeGreaterThan(sz.indexOf("aktionenAnwenden("));
  });
});
