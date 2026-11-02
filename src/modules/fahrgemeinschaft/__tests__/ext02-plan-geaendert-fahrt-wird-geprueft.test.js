// ============================================================
//  EXT-02 · 28.10.2026 — « PLAN GEÄNDERT, FAHRT WIRD GEPRÜFT »
//  (décision du Koordinator, PR #11 : « (a) + Anzeige »).
//
//  CE QUI SE PASSAIT. Seule l'annulation d'une Schicht a sa cascade à la
//  porte (`stornoKaskade`). Un MA UMGEPLANT (autre Baustelle) ou retiré du
//  plan gardait sa Fahrgemeinschaft « Bestätigt » jusqu'à ce qu'une Dispo
//  ouvre ce jour dans l'onglet Fahrgemeinschaft (§14, `aktualitaetPruefen`).
//  Entre-temps sa carte disait « du fährst mit » vers un chantier où il
//  n'est plus, et la carte Dispo « Entschieden » ne disait rien non plus.
//
//  LA RÈGLE. Une LECTURE, calculée par `fgAktualitaet` (motifs du plan
//  seulement) : rien n'est écrit. La carte du MA ne juge QUE lui-même (sa vue
//  du plan peut ne porter que ses propres Schichten — MA-Sicht 3.5) ; la
//  carte Dispo juge tout l'équipage sur le plan du jour. Un plan pas encore
//  chargé ne prouve rien : pas de hint.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fgPlanGeaendert, planEintraegeAm } from "../logic.js";

const W = [];
vi.mock("../../../lib/storage.js", async (orig) => {
  const e = await orig();
  return { ...e, sSet: async (k, v, ...r) => { W.push(k); return e.sSet(k, v, ...r); } };
});
const { default: FgVorschlaege } = await import("../components/FgVorschlaege.jsx");

const APP = readFileSync(join(import.meta.dirname, "..", "..", "..", "legacy", "App.jsx"), "utf8");
const PANNEAU = APP.slice(APP.indexOf("function MaFahrgemeinschaftPanel("), APP.indexOf("function MaFahrzeugPanel("));

// Semaine du lundi 02.11.2026 ; tag 2 = mercredi 04.11.
const DATUM = "2026-11-04";
const FG = { id: "fg-pg", datum: DATUM, baustelle: "B1", status: "Bestätigt", plaetze: 4,
  fahrer: { maId: "m1", name: "Anna Fahrer" },
  mitfahrer: [{ maId: "m2", name: "Bernd Mit" }, { maId: "m3", name: "Cem Mit" }] };
const plan = (cem = "B1") => [
  { name: "Anna Fahrer", baustelle: "B1", status: "" },
  { name: "Bernd Mit", baustelle: "B1", status: "" },
  { name: "Cem Mit", baustelle: cem, status: "" }];

describe("EXT-02 · « Plan geändert, Fahrt wird geprüft » — lecture seule", () => {
  beforeEach(() => { W.splice(0); });

  it("MA umgeplant → sa carte le dit ; les deux autres n'ont rien", () => {
    expect(fgPlanGeaendert(FG, { eintraege: plan("B2"), nur: { maId: "m3", name: "Cem Mit" } }).length).toBe(1);
    expect(fgPlanGeaendert(FG, { eintraege: plan("B2"), nur: { maId: "m2", name: "Bernd Mit" } })).toEqual([]);
    expect(fgPlanGeaendert(FG, { eintraege: plan("B1"), nur: { maId: "m3", name: "Cem Mit" } })).toEqual([]);
  });

  it("MA retiré du plan (aucune Schicht ce jour) → hint ; plan pas chargé (null) → rien", () => {
    expect(fgPlanGeaendert(FG, { eintraege: [], nur: { maId: "m3", name: "Cem Mit" } }).length).toBe(1);
    expect(fgPlanGeaendert(FG, { eintraege: null, nur: { maId: "m3", name: "Cem Mit" } })).toEqual([]);
  });

  it("la carte du MA ne juge que lui : un plan qui ne porte QUE ses Schichten ne fait pas de faux hint pour les autres", () => {
    const nurMeine = [{ name: "Bernd Mit", baustelle: "B1", status: "" }];
    expect(fgPlanGeaendert(FG, { eintraege: nurMeine, nur: { maId: "m2", name: "Bernd Mit" } })).toEqual([]);
  });

  it("le hint ne porte que le PLAN (ni capacité, ni véhicule, ni Schicht en Problem), et pas les FG closes", () => {
    const voll = { ...FG, plaetze: 1, fahrzeugId: "fz-weg" };
    expect(fgPlanGeaendert(voll, { eintraege: plan("B1") })).toEqual([]);
    expect(fgPlanGeaendert({ ...FG, status: "Beendet" }, { eintraege: plan("B2") })).toEqual([]);
    expect(fgPlanGeaendert({ ...FG, status: "Problem" }, { eintraege: plan("B2") }).length).toBe(1);
  });

  it("`planEintraegeAm` lit le jour dans les semaines ; sans semaines (pas chargé) → null", () => {
    expect(planEintraegeAm(null, DATUM)).toBe(null);
    expect(planEintraegeAm([], DATUM)).toEqual([]);
  });

  it("la carte du MA : le hint remplace « du fährst mit », calculé de SES Schichten, sans écrire", () => {
    expect(APP).toContain("<MaFahrgemeinschaftPanel me={me} name={name} toast={toast} nurLesen={nurLesen} weeks={data.weeks}/>");
    expect(PANNEAU).toContain("function MaFahrgemeinschaftPanel({me,name,toast,nurLesen=false,weeks=null}){");
    expect(PANNEAU).toContain("const planNeu=fgPlanGeaendert(f,{eintraege:planEintraegeAm(weeks,f.datum),nur:{maId:me?.id,name}}).length>0;");
    expect(PANNEAU).toContain('planNeu?tt("Plan geändert, Fahrt wird geprüft"):binFahrer?tt("du fährst"):tt("du fährst mit")');
  });

  it("la carte Dispo « Entschieden » : le hint nomme qui a quitté le plan — et rien n'est écrit au rendu", () => {
    const html = renderToStaticMarkup(createElement(FgVorschlaege, { datum: DATUM, weeks: [{ tag: "x" }],
      fahrzeuge: [], fahrgemeinschaften: [FG], tagEintraege: plan("B2"), toast: () => {} }));
    expect(html).toContain("Plan geändert, Fahrt wird geprüft");
    expect(html).toContain("Cem Mit ist nicht mehr eingeplant");
    expect(W).toEqual([]);
  });

  it("la carte Dispo sans changement de plan : pas de hint", () => {
    const html = renderToStaticMarkup(createElement(FgVorschlaege, { datum: DATUM, weeks: [{ tag: "x" }],
      fahrzeuge: [], fahrgemeinschaften: [FG], tagEintraege: plan("B1"), toast: () => {} }));
    expect(html).not.toContain("Plan geändert, Fahrt wird geprüft");
  });
});
