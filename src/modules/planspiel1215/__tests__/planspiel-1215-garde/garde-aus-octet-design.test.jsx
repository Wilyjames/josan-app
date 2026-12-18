// ============================================================
//  DESIGN PREMIUM 1218 — H4 GARDE ⑦ ÉTENDUE : clé planspiel:design_premium_1218 AUS = la scène et la porte d'avant le lot, À L'OCTET.
//  Le Planspiel allumé (concept:planspiel_1215 = an), la clé du design absente, « aus » ou « ja » : la scène (PlanspielBuehne,
//  Leitung et bureau, avec ou sans vue) et la porte « Mein Zwilling » rendent exactement le relevé `fixtures/aus-jumeau-live-1218.json`
//  (écrit sur 18162ffef6, AVANT les lots E1, E2, Baustellen et design ; même méthode et même rendu que
//  garde-aus-octet-baustellen.test.jsx). Clé AN aussi : le rendu ne change pas — la feuille de la porte est posée au montage
//  (host/puls.js → host/design.js), jamais dans le rendu. Le comportement AUS et AN dans Chromium :
//  host/__tests__/design-browser-1218.test.js. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import * as SK from "../../../../lib/schalterKarte.js";

const { PlanspielBuehne, mitPlanspiel } = await import("../../host/PlanspielTor.jsx");

const KEY = "planspiel:design_premium_1218";
const PROD = JSON.parse(readFileSync(new URL("./fixtures/carte-prod-1215.json", import.meta.url), "utf8"));
const REF = JSON.parse(readFileSync(new URL("./fixtures/aus-jumeau-live-1218.json", import.meta.url), "utf8"));
const karte = (k) => { _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); };
const R = (C, p) => renderToStaticMarkup(createElement(C, p));
const abdruck = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, [createHash("sha256").update(v).digest("hex"), v.length]]));
afterEach(() => { SK.schalterLeserSetzen(null); });

function Gestern(p) { return createElement("section", { "data-gestern": "1" }, `Mein Zwilling (erfunden) ${p && p.titel ? p.titel : ""}`); }
const tor = (drole) => mitPlanspiel(Gestern, { akteur: () => (drole ? { name: "Person A (erfunden)", drole } : null), starten: () => {}, an: () => true });
function releve() {
  const out = {};
  for (const profil of ["chefin", "master", "einsatzleiter", "lohn"]) {
    out[`buehne-${profil}`] = R(PlanspielBuehne, { profil, starten: () => {} });
    out[`buehne-${profil}-ausnahmen`] = R(PlanspielBuehne, { profil, starten: () => {}, blick: "ausnahmen" });
  }
  for (const drole of ["chefin", "einsatzleiter", "lohn", "mitarbeiter", null]) out[`tor-${drole || "ohne"}`] = R(tor(drole), { titel: "Woche (erfunden)" });
  out["tor-eingebettet"] = R(tor("chefin"), { eingebettet: true });
  return out;
}
const AN = { ...PROD, "concept:planspiel_1215": "an" };

describe("H4 ⑦ planspiel:design_premium_1218 AUS : la scène et la porte rendent comme avant le lot, à l'octet", () => {
  it("la carte de la prod ne porte pas la clé (AUS par défaut)", () => { expect(Object.prototype.hasOwnProperty.call(PROD, KEY)).toBe(false); });
  it("le relevé couvre la scène et la porte", () => { expect(Object.keys(REF).length).toBe(14); });
  for (const [name, k] of [["absente", AN], ["aus", { ...AN, [KEY]: "aus" }], ["ja", { ...AN, [KEY]: "ja" }]]) {
    it(`clé ${name}`, () => { karte(k); expect(abdruck(releve())).toEqual(REF); });
  }
  it("AN aussi : le rendu ne change pas (la feuille est posée au montage, jamais dans le rendu)", () => {
    karte({ ...AN, [KEY]: "an" });
    const r = releve();
    expect(abdruck(r)).toEqual(REF);
    for (const v of Object.values(r)) { expect(v).not.toContain("ps1215-design"); expect(v).not.toContain("data-pl-design"); }
  });
});
