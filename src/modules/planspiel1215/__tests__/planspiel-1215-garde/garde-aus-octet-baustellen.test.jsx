// ============================================================
//  BAUSTELLEN 1218 — H4 GARDE ⑦ ÉTENDUE : clé planspiel:baustellen_1218 AUS = la scène et la porte d'avant le lot, À L'OCTET.
//  Le Planspiel allumé (concept:planspiel_1215 = an), la clé des Baustellen absente, « aus » ou « ja » : la scène
//  (PlanspielBuehne, Leitung et bureau, avec ou sans vue) et la porte « Mein Zwilling » rendent exactement le relevé
//  `fixtures/aus-jumeau-live-1218.json` (écrit sur 18162ffef6, AVANT les lots E1, E2 et Baustellen ; même méthode et même
//  rendu que garde-aus-octet-live.test.jsx). Le comportement AUS côté ville (aucun champ, aucune lecture, aucun dessin) :
//  host/__tests__/baustellen-1218.test.js ④ et baustellen-browser-1218.test.js ①. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import * as SK from "../../../../lib/schalterKarte.js";

const { PlanspielBuehne, mitPlanspiel } = await import("../../host/PlanspielTor.jsx");

const KEY = "planspiel:baustellen_1218";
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

describe("H4 ⑦ planspiel:baustellen_1218 AUS : la scène et la porte rendent comme avant le lot, à l'octet", () => {
  it("la carte de la prod ne porte pas la clé (AUS par défaut)", () => { expect(Object.prototype.hasOwnProperty.call(PROD, KEY)).toBe(false); });
  it("le relevé couvre la scène et la porte", () => { expect(Object.keys(REF).length).toBe(14); });
  for (const [name, k] of [["absente", AN], ["aus", { ...AN, [KEY]: "aus" }], ["ja", { ...AN, [KEY]: "ja" }]]) {
    it(`clé ${name}`, () => { karte(k); expect(abdruck(releve())).toEqual(REF); });
  }
  it("AN aussi : la scène ne change pas (les Baustellen viennent après le montage, côté ville)", () => { karte({ ...AN, [KEY]: "an" }); expect(abdruck(releve())).toEqual(REF); });
});
