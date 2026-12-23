// ============================================================
//  BUGS-947 · L09 · S158-4 — LE PLAN ÉTAIT MARQUÉ AVANT QUE LA PORTE N'AIT
//  DIT OUI.
//
//  Six gestes du hook `useLnManagement` posaient le haken (`ln`/`re` = « X »,
//  ou la Rechnungsnummer) dans le plan par `updateWeek` AVANT d'écrire au
//  magasin. Les portes appelées refusent — mois clos, droit d'écriture, et
//  depuis S159-1 les portes de période aussi : sur un refus, le plan gardait
//  ses croix et aucun rec n'était écrit. C'est ce plan-là que lisent la
//  facturation et le Baustellen-Postfach : l'écran affirmait une couverture
//  que rien ne justifie.
//
//  Ces six gestes sont des fermetures d'un `useMemo` de hook React, que le
//  dépôt ne sait pas monter (aucune bibliothèque de rendu interactif) : la
//  mesure porte sur l'ORDRE dans la source, exactement comme le fait déjà
//  `agenten-bauD-verwerfen-und-grundfeld.test.jsx` pour les gestes de
//  `UnbestaetigtBoard`. Le refus des portes, lui, est mesuré pour de vrai au
//  banc S159-managementRepository.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SRC = fs.readFileSync(path.resolve(process.cwd(),
  "src/modules/ln/hooks.js"), "utf8");

const INS_PLAN = (() => { const t = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ln/rechnungInsPlan.js"), "utf8"); const i = t.indexOf("export async function rechnungZuordnenMitPlan"); return t.slice(i, t.indexOf("\n}\n", i)); })();
function korpus(deklaration) {
  const i = SRC.indexOf(deklaration);
  if (i < 0) return "";
  const open = SRC.indexOf("{", i + deklaration.length - 1);
  let tiefe = 0;
  for (let j = open; j < SRC.length; j++) {
    if (SRC[j] === "{") tiefe++;
    else if (SRC[j] === "}") { tiefe--; if (!tiefe) return SRC.slice(i, j + 1); }
  }
  return "";
}

/** La porte vient avant l'écriture du plan, et son refus se dit. */
function porteAvantPlan(k, porte, plan) {
  const iPorte = k.indexOf(porte);
  const iPlan = k.indexOf(plan);
  expect(iPorte, `porte « ${porte} » introuvable`).toBeGreaterThan(-1);
  expect(iPlan, `écriture du plan « ${plan} » introuvable`).toBeGreaterThan(-1);
  expect(iPorte).toBeLessThan(iPlan);
  expect(k).toMatch(/catch \(err\) \{\s*\n?\s*toast && toast\(String\(\(err && err\.message\) \|\| err\), "err"\);/);
}

describe("S158-4 · la porte d'abord, le plan ensuite", () => {
  it("DÉFAUT · zeitraumAufAlleAnwenden", () => {
    const k = korpus("const zeitraumAufAlleAnwenden = async (vonD, bisD, anr = null) => {");
    expect(k).not.toBe("");
    porteAvantPlan(k, "lnManagementRepository.zeitraumAlleZuordnen(", "lnSetzenMitRe(ww, box.bi, box.gedeckteTage, true, rechnreg)");
  });

  it("DÉFAUT · rechnungBestaetigen", () => {
    const k = korpus("const rechnungBestaetigen = async (e) => {");
    expect(k).not.toBe("");
    // R34 · R1 (28.10) : la porte ET le plan vivent dans UN geste attendu,
    // rechnungInsPlan.js#rechnungZuordnenMitPlan — la porte y passe d'abord.
    expect(INS_PLAN.indexOf("rechnungRepository.bestaetigen(")).toBeGreaterThan(-1);
    expect(INS_PLAN.indexOf("rechnungRepository.bestaetigen(")).toBeLessThan(INS_PLAN.indexOf("rechnungImPlanSetzen(e, nr, true"));
    expect(k).toContain("rechnungZuordnenMitPlan(");
    expect(k).toMatch(/catch \(err\) \{\s*\n?\s*toast && toast\(String\(\(err && err\.message\) \|\| err\), "err"\);/);
  });

  it("DÉFAUT · rechnungManuellZuordnen", () => {
    const k = korpus("const rechnungManuellZuordnen = async (e, nr, betrag = null) => {");
    expect(k).not.toBe("");
    // R34 · R1 (28.10) : la porte ET le plan vivent dans UN geste attendu,
    // rechnungInsPlan.js#rechnungZuordnenMitPlan — la porte y passe d'abord.
    expect(INS_PLAN.indexOf("rechnungRepository.bestaetigen(")).toBeGreaterThan(-1);
    expect(INS_PLAN.indexOf("rechnungRepository.bestaetigen(")).toBeLessThan(INS_PLAN.indexOf("rechnungImPlanSetzen(e, nr, true"));
    expect(k).toContain("rechnungZuordnenMitPlan(");
    expect(k).toMatch(/catch \(err\) \{\s*\n?\s*toast && toast\(String\(\(err && err\.message\) \|\| err\), "err"\);/);
  });

  it("DÉFAUT · rechnungAufheben", () => {
    const k = korpus("const rechnungAufheben = async (e) => {");
    expect(k).not.toBe("");
    // M3 AUDIT C11 (08.12.2026) — motif : le plan s'écrit désormais ATTENDU par rechnungImPlanSetzen (setRechnung partait
    // sans attente ni contrôle). Seul le nom de l'écriture change ; la règle (la porte d'abord, le plan ensuite) reste.
    porteAvantPlan(k, "rechnungRepository.aufheben(", 'rechnungImPlanSetzen(e, "", false)');
  });

  it("DÉFAUT · rechnungZeitraumZuordnen", () => {
    const k = korpus("const rechnungZeitraumZuordnen = async (nr, betrag, vonD, bisD) => {");
    expect(k).not.toBe("");
    porteAvantPlan(k, "rechnungRepository.zeitraumZuordnen(", "b.rechnr = nr");
  });

  it("DÉFAUT · rechnungAnrZuordnen", () => {
    const k = korpus("const rechnungAnrZuordnen = async (nr, betrag, anr, vonD = null, bisD = null) => {");
    expect(k).not.toBe("");
    porteAvantPlan(k, "rechnungRepository.zeitraumZuordnen(", "b.rechnr = nr");
  });

  it("DÉFAUT · boxManuellZuordnen (S159-1) suit la même règle", () => {
    const k = korpus("const boxManuellZuordnen = async (box, vonD, bisD) => {");
    expect(k).not.toBe("");
    porteAvantPlan(k, "lnManagementRepository.boxManuellZuordnen(", "setHakenTage(box.bi, behalten, entfernen)");
  });

  it("SAIN · boxAkzeptieren le faisait déjà depuis le 24.09 (référence)", () => {
    const k = korpus("const boxAkzeptieren = async (box) => {");
    porteAvantPlan(k, "lnManagementRepository.boxAkzeptieren(", "setHakenTage(box.bi, tage, [])");
  });

  it("DÉFAUT · le mois voyage jusqu'aux quatre portes de décision (S159-1)", () => {
    for (const geste of [
      "const akzeptieren = async (e) => {",
      "const alsErhalten = async (e) => {",
    ]) expect(korpus(geste)).toMatch(/monat: e\.dd instanceof Date \? isoDay\(e\.dd\)\.slice\(0, 7\) : null/);
    for (const geste of [
      "const boxAkzeptieren = async (box) => {",
      "const boxManuellZuordnen = async (box, vonD, bisD) => {",
    ]) expect(korpus(geste)).toMatch(/monat: /);
  });
});
