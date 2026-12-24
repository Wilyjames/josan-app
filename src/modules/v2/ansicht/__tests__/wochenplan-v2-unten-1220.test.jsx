// ============================================================
//  P-WOCHENPLAN-V2-UNTEN (n°122/123, 20.12.2026) — banc de fix:wochenplan_v2_unten_1220 (planHost.jsx, wochenplanUnten1220*.js*).
//  ① AUS = octet : le relais du Wochenplan (f5bAppHosts.PlanZwilling, état inventé _echtWelt.js) rend le MÊME HTML que la prod
//     87e9ac4042, pour la clé absente, « aus », « AN », « true », vide, et pour 3 cartes V2 (Wochenplan seul ; + Terrain et
//     Libellen ; + données réelles). Empreintes : fixtures/wochenplan-v2-unten-1220-aus.json, écrites par CE banc sur 87e9ac4042
//     (WP_REFERENZ=1).
//  ② AN : le relais ne rend QUE le repère invisible — aucune pile V2 (ni bande, ni Terrain, ni Zwilling) n'est rendue, donc
//     rien n'est lu ni calculé ; la section se monte sous le planning (preuve navigateur : wochenplan-v2-unten-1220-browser).
//  ③ le lecteur : « an » strict ; le repère trouve la racine du planning parmi les frères SUIVANTS seulement.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { setRechteZeilen } from "../../../../lib/rechteSpeicher.js";
import * as ZwVh from "../../../zwillingRegler/f5bAppHosts.js";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { WOCHENPLAN_V2_UNTEN_SCHALTER as SCHALTER, wochenplanV2UntenAn, planNach } from "../wochenplanUnten1220Schalter.js";

const REF = path.join(__dirname, "fixtures", "wochenplan-v2-unten-1220-aus.json");
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const KARTEN = {
  band: { "concept:v2_ecran_wochenplan_1217": "an" },
  terrain: { "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_ecran_terrain_1217": "an", "concept:v2_libellen_1218": "an" },
  echt: { "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_ecran_terrain_1217": "an", "concept:v2_libellen_1218": "an", "concept:v2_echte_daten_1217": "an", "concept:v2_ecran_lage_1217": "an" },
};
const WERTE = { absent: undefined, aus: "aus", AN: "AN", wahr: "true", leer: "" };
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); _readFromFuerBank(null); });

function rendern(karte) {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  akteurLeserSetzen(() => ({ name: "", rolle: "einsatzleiter", drole: "einsatzleiter" }));
  setRechteZeilen([{ rolle: "einsatzleiter", permission: "ansicht.plan" }, { rolle: "einsatzleiter", permission: "ansicht.antr" }]);
  try { return renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, h(ZwVh.PlanZwilling, { ...echtStand() }))); }
  catch (e) { return `FEHLER ${(e && e.message) || e}`; }
}

// 24.12. (MA-TELEFON) : une règle CSS du Terrain, voulue, vraie sans clé (Stand et Herkunft en texte calme). Elle est retirée telle quelle ; le reste est toujours à l'octet.
const TERRAIN_STIL = fs.readFileSync(path.join(__dirname, "../terrain/stil.js"), "utf8").split("\n"), RUHIG = TERRAIN_STIL.findIndex((z) => z.startsWith("/* 24.12. (MA-TELEFON) : Stand und Herkunft"));
const ohneMaTelefon = (html) => html.replace(`${TERRAIN_STIL[RUHIG]}\n${TERRAIN_STIL[RUHIG + 1]}\n`, "");

describe("fix:wochenplan_v2_unten_1220", () => {
  if (process.env.WP_REFERENZ === "1") {
    const ref = {};
    for (const [k, karte] of Object.entries(KARTEN)) ref[k] = sha(rendern(karte));
    fs.mkdirSync(path.dirname(REF), { recursive: true });
    fs.writeFileSync(REF, JSON.stringify({ basis: "87e9ac4042", ref }, null, 1) + "\n");
  }
  const REFS = JSON.parse(fs.readFileSync(REF, "utf8"));
  it("la référence vient de la prod 87e9ac4042 et couvre les 3 cartes", () => {
    expect(REFS.basis).toBe("87e9ac4042");
    expect(Object.keys(REFS.ref)).toEqual(Object.keys(KARTEN));
  });
  for (const [kn, karte] of Object.entries(KARTEN)) for (const [wn, w] of Object.entries(WERTE)) {
    it(`① AUS = octet · carte ${kn} · clé ${wn}`, () => {
      const html = rendern(w === undefined ? { ...karte } : { ...karte, [SCHALTER]: w });
      expect(html.startsWith("FEHLER"), html.slice(0, 200)).toBe(false);
      expect(sha(ohneMaTelefon(html))).toBe(REFS.ref[kn]);
    });
  }
  for (const [kn, karte] of Object.entries(KARTEN)) {
    it(`② AN · carte ${kn} : seul le repère, aucune pile V2 rendue (rien lu, rien calculé)`, () => {
      const aus = rendern({ ...karte });
      expect(aus).toMatch(/data-anker="v2\.wochenplan\.band"/);   // contre-épreuve : AUS, la bande est là
      const html = rendern({ ...karte, [SCHALTER]: "an" });
      expect(html).toBe('<span hidden="" data-anker="wochenplan.analyse-anker"></span>');
    });
  }
  it("③ lecteur « an » strict ; le repère ne cherche le planning que parmi les frères suivants", () => {
    for (const w of [undefined, "aus", "AN", "true", "", "ein"]) { schalterLeserSetzen(() => (w === undefined ? {} : { [SCHALTER]: w })); expect(wochenplanV2UntenAn()).toBe(false); }
    schalterLeserSetzen(() => ({ [SCHALTER]: "an" })); expect(wochenplanV2UntenAn()).toBe(true);
    const el = (plan, next = null) => ({ nextElementSibling: next, matches: (s) => plan && s === '.dispo-plan[data-anker="plan"]' });
    const plan = el(true); const anker = { nextElementSibling: el(false, plan) };
    expect(planNach(anker)).toBe(plan);
    expect(planNach({ nextElementSibling: el(false) })).toBe(null);
    expect(planNach(null)).toBe(null);
  });
});
