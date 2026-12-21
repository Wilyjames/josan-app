// ============================================================
//  REPRISE 15.12.2026 — H4 GARDE ⑦ : clé concept:planspiel_1215 AUS = l'app d'aujourd'hui, À L'OCTET.
//  Les deux hôtes du Planspiel — « Mein digitaler Zwilling » (MeinZwilling.jsx : vide, plein, en échec, en chargement,
//  Leitung et bureau, posé dans la Lage) et le Regler (ReglerSeite.jsx : la carte, la page du menu, le panneau sur
//  chaque onglet, avec et sans droit) — rendus avec la carte de la prod du 15.12 (clé absente) et ses deux autres
//  formes AUS (« aus », « ja »). Le relevé `fixtures/aus-6346443653.json` a été écrit par CE fichier exécuté sur
//  6346443653 (PSG_AUS_DUMP=1) : pour chaque écran, l'empreinte SHA-256 et la longueur du HTML rendu (2,2 Mo de HTML
//  sinon) ; ici, on exige la même empreinte, donc l'égalité octet pour octet. Méthode des bancs « aus-octet » existants
//  (chiffres-regler-1215, rest-1215). DONNÉES INVENTÉES ; aucune heure rendue (même relevé en UTC et à Berlin).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import * as SK from "../../../../lib/schalterKarte.js";
import { _zustandZuruecksetzen } from "../../../zwillingZustand/zustand.js";

const { default: MeinZwilling } = await import("../../../tagesbericht/components/MeinZwilling.jsx");
const { ReglerKarte, ReglerPanel, ReglerAnsicht } = await import("../../../zwillingRegler/etape7/ReglerSeite.jsx");

export const KEY = "concept:planspiel_1215";
const PROD = JSON.parse(readFileSync(new URL("./fixtures/carte-prod-1215.json", import.meta.url), "utf8"));
const FIX = new URL("./fixtures/aus-6346443653.json", import.meta.url);
const karte = (k) => { _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); };
const R = (C, p) => renderToStaticMarkup(createElement(C, p));
const abdruck = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, [createHash("sha256").update(v).digest("hex"), v.length]]));
afterEach(() => { _zustandZuruecksetzen(); });

const HEUTE = "2026-12-15";
const LEER = { heute: HEUTE, funktionen: [], schritte: [], schritte_gelesen: true, auftraege: [], signale: [], vertretung: {} };
const VOLL = {
  heute: HEUTE,
  funktionen: [{ funktion_id: "fp", name: "Fuhrpark (erfunden)", als: "haupt" }, { funktion_id: "vw", name: "Verwaltung (erfunden)", als: "vertretung" }],
  schritte: [{ kette_id: "funktion_folge:fp_check:a1", aufgabe_id: "kette:funktion_folge:fp_check:a1:folge_1", ablauf_id: "fp_check", name: "Fahrzeug-Check (erfunden)", nr: 1, anzahl: 3,
    titel: "Fahrzeug prüfen", funktion_id: "fp", funktion: "Fuhrpark (erfunden)", frist: "2026-12-17", naechster: { nr: 2, funktion_id: "vw", name: "Verwaltung (erfunden)" } }],
  schritte_gelesen: true,
  auftraege: [{ id: "tba-aaaaaaaa-0001", titel: "Reifen bestellen (erfunden)", funktion: "Fuhrpark (erfunden)", als: "haupt", frist: "2026-12-18", empfang: null },
    { id: "tba-aaaaaaaa-0002", titel: "Akte nachreichen (erfunden)", funktion: "Verwaltung (erfunden)", als: "vertretung", frist: null, empfang: { art: "quittiert", von_mir: true } }],
  signale: [{ typ: "fahrzeug_bedarf", funktion_id: "fp", funktion: "Fuhrpark (erfunden)" }],
  vertretung: { ich_vertrete: [{ funktion_id: "vw", funktion: "Verwaltung (erfunden)", datum: HEUTE, titular: "Testperson T (erfunden)" }],
    mich_vertreten: [{ funktion_id: "fp", funktion: "Fuhrpark (erfunden)", rang: 1, name: "Testperson V (erfunden)", heute: true }] },
};
const PORTEN = { lesen: async () => null, sollSetzen: async () => ({}), fristSetzen: async () => ({}), autonomieSetzen: async () => ({}) };
const MZ = (start, drole, extra = {}) => R(MeinZwilling, { start, ich: { kontoId: "k-erfunden", name: "", drole }, heute: HEUTE, netzLesen: async () => ({ schritte: [] }), katalogLesen: async () => null, verteilungLesen: async () => null, reglerPorten: PORTEN, ...extra });

const rj = (n, s) => ({ anzahl: n, spaet: s, quote: Math.round(1000 * (n - s) / n) / 10 });
const LESEN = (darf) => ({ ziele: [{ modell: "m1", name: "Ablauf Eins (erfunden)", ist: rj(20, 2), soll: null }, { modell: "m2", name: "Ablauf Zwei (erfunden)", ist: null, soll: { wert: 90, herkunft: "gesetzt" } }],
  matrix: [], fristen: [], szenarien: [], verlauf: [], darf_regeln: darf, darf_autonomie: darf });
const ZIEL = { objektiv: "ablauf_fristgerecht:m1", modell: "m1", name: "Ablauf Eins (erfunden)", ist: rj(20, 2), wochen: [], erreichbar: null, soll: { wert: 90, herkunft: "ausgangswert" },
  parameter: [{ art: "schritt", element: "m1#1", nr: 1, titel: "Prüfen", frist: { wert: 2, herkunft: "abgeleitet" }, varianten: [{ wert: 1, rejeu: rj(10, 4) }, { wert: 3, rejeu: rj(10, 0) }] }] };
const TABS = ["ziele", "glieder", "fristen", "szenarien", "vergleich", "autonomie", "uebersicht", "verlauf", "einstellen", "schwellen"];

export function releve() {
  const out = {};
  for (const drole of ["geschaeftsfuehrung", "administrator", "disposition", "lohn"]) {
    out[`mz-leer-${drole}`] = MZ(LEER, drole);
    out[`mz-voll-${drole}`] = MZ(VOLL, drole);
  }
  out["mz-fehler"] = MZ({ fehler: "nicht gelesen (erfunden)" }, "disposition");
  out["mz-laedt"] = MZ(null, "disposition", { lesen: () => new Promise(() => {}) });
  out["mz-lage-voll"] = MZ(VOLL, "geschaeftsfuehrung", { eingebettet: true });
  out["mz-lage-leer"] = MZ(LEER, "disposition", { eingebettet: true });
  out["regler-karte"] = R(ReglerKarte, { porten: PORTEN });
  for (const darf of [true, false]) {
    for (const tab of TABS) out[`regler-panel-${tab}-${darf ? "darf" : "liest"}`] = R(ReglerPanel, { porten: PORTEN, start: LESEN(darf), tabStart: tab });
    out[`regler-ziel-${darf ? "darf" : "liest"}`] = R(ReglerPanel, { porten: PORTEN, start: LESEN(darf), zielStart: ZIEL });
    out[`regler-seite-${darf ? "darf" : "liest"}`] = R(ReglerAnsicht, { porten: PORTEN, start: LESEN(darf) });
  }
  out["regler-panel-laedt"] = R(ReglerPanel, { porten: PORTEN, start: null });
  out["regler-panel-fehler"] = R(ReglerPanel, { porten: PORTEN, start: { fehler: "nicht gelesen (erfunden)" } });
  return out;
}

describe("H4 ⑦ concept:planspiel_1215 AUS : MeinZwilling.jsx et ReglerSeite.jsx rendent comme à 6346443653, à l'octet", () => {
  it("la carte de la prod ne porte pas la clé (AUS par défaut)", () => { expect(Object.prototype.hasOwnProperty.call(PROD, KEY)).toBe(false); });
  for (const [name, k] of [["absente", PROD], ["aus", { ...PROD, [KEY]: "aus" }], ["ja", { ...PROD, [KEY]: "ja" }]]) {
    it(`clé ${name}`, () => {
      karte(k);
      const r = abdruck(releve());
      if (process.env.PSG_AUS_DUMP) { if (name === "absente") writeFileSync(FIX, `${JSON.stringify(r, null, 1)}\n`); return; }
      expect(existsSync(FIX)).toBe(true);
      const base = JSON.parse(readFileSync(FIX, "utf8"));
      expect(Object.keys(r).sort()).toEqual(Object.keys(base).sort());
      for (const key of Object.keys(base)) expect(r[key], `${key} : rendu changé clé AUS (MeinZwilling.jsx / ReglerSeite.jsx doivent rendre comme à 6346443653)`).toEqual(base[key]);
    });
  }
  it("le relevé n'est pas creux : chaque écran rend quelque chose, les données inventées s'y lisent, les écrans diffèrent", () => {
    karte(PROD);
    const r = releve();
    for (const [n, v] of Object.entries(r)) expect(v.length, n).toBeGreaterThan(1000);
    expect(r["mz-voll-disposition"]).toContain("Reifen bestellen (erfunden)");
    expect(r["mz-leer-disposition"]).not.toContain("Reifen bestellen (erfunden)");
    expect(r["regler-karte"]).toContain("Regler öffnen");
    expect(r["regler-panel-ziele-darf"]).toContain("Ablauf Eins (erfunden)");
    expect(new Set(Object.values(r)).size).toBeGreaterThan(20);
  });
});
