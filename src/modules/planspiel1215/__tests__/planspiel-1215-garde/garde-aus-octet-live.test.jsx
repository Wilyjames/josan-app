// ============================================================
//  JUMEAU LIVE 1218 · E1 — H4 GARDE ⑦ ÉTENDUE À LA VILLE : clé planspiel:jumeau_live_1218 AUS = la ville d'aujourd'hui, À L'OCTET.
//  Le Planspiel allumé (concept:planspiel_1215 = an, pour que la ville se rende), la clé du pouls absente, « aus » ou « ja » :
//  la scène (PlanspielBuehne, Leitung et bureau, avec ou sans vue) et la porte « Mein Zwilling » (mitPlanspiel : Leitung,
//  bureau, Lohn, sans profil du bureau, sans compte) rendent comme sur 18162ffef6 (tête de reprise/v2-ecrans-1217, P1
//  compris, AVANT le lot). Relevé `fixtures/aus-jumeau-live-1218.json` écrit par CE fichier exécuté sur 18162ffef6
//  (PSG_LIVE_DUMP=1) : empreinte SHA-256 et longueur du HTML. Le relevé de 6346443653 (garde-aus-octet.test.jsx) reste
//  inchangé et vert. Le comportement AUS (0 abonnement, 0 minuterie) : host/__tests__/puls-1218.test.js. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import * as SK from "../../../../lib/schalterKarte.js";

const { PlanspielBuehne, mitPlanspiel } = await import("../../host/PlanspielTor.jsx");

const KEY = "planspiel:jumeau_live_1218";
const PROD = JSON.parse(readFileSync(new URL("./fixtures/carte-prod-1215.json", import.meta.url), "utf8"));
const FIX = new URL("./fixtures/aus-jumeau-live-1218.json", import.meta.url);
const karte = (k) => { _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); };
const R = (C, p) => renderToStaticMarkup(createElement(C, p));
const abdruck = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, [createHash("sha256").update(v).digest("hex"), v.length]]));
afterEach(() => { SK.schalterLeserSetzen(null); });

function Gestern(p) { return createElement("section", { "data-gestern": "1" }, `Mein Zwilling (erfunden) ${p && p.titel ? p.titel : ""}`); }
const tor = (drole) => mitPlanspiel(Gestern, { akteur: () => (drole ? { name: "Person A (erfunden)", drole } : null), starten: () => {}, an: () => true });

export function releve() {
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
if (process.env.PSG_LIVE_DUMP) { karte(AN); writeFileSync(FIX, `${JSON.stringify(abdruck(releve()), null, 1)}\n`); }

describe("H4 ⑦ planspiel:jumeau_live_1218 AUS : la ville rend comme sur 18162ffef6, à l'octet", () => {
  it("la carte de la prod ne porte pas la clé (AUS par défaut)", () => { expect(Object.prototype.hasOwnProperty.call(PROD, KEY)).toBe(false); });
  const REF = JSON.parse(readFileSync(FIX, "utf8"));
  it("le relevé couvre la scène et la porte", () => { expect(Object.keys(REF).length).toBe(14); });
  for (const [name, k] of [["absente", AN], ["aus", { ...AN, [KEY]: "aus" }], ["ja", { ...AN, [KEY]: "ja" }]]) {
    it(`clé ${name}`, () => {
      karte(k);
      expect(abdruck(releve())).toEqual(REF);
    });
  }
});
