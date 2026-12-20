// ============================================================
//  PLANSPIEL 1215 · O6 VUES — clé concept:planspiel_1215 AUS = l'app de 6346443653, À L'OCTET.
//  Les deux écrans complétés : le Leitstand (Lage) et la Zwilling-Steuerung (ReglerPanel, chaque onglet), rendus avec
//  la carte de la prod du 15.12 (clé absente) et ses deux autres formes AUS (« aus », « ja »).
//  Le relevé `fixtures/aus-6346443653.json` a été écrit par CE fichier exécuté sur 6346443653 (VUES_DUMP=<fichier>) ;
//  ici, on exige l'égalité octet pour octet (longueur + sha256 de chaque rendu). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const KEY = "concept:planspiel_1215";
const PROD = JSON.parse(readFileSync(new URL("../../../../../__tests__/chiffres-ressourcen-1215/fixtures/carte-prod-1215.json", import.meta.url), "utf8"));
const rj = (n, s) => ({ anzahl: n, spaet: s, quote: Math.round(1000 * (n - s) / n) / 10 });
const LESEN = (darf) => ({ ziele: [{ modell: "m1", name: "Ablauf Eins", ist: rj(20, 2), soll: null }], matrix: [], fristen: [{ art: "schritt", element: "m1#1", wert: 2, portee: "firma", aktiv: true }], szenarien: [], verlauf: [], darf_regeln: darf, darf_autonomie: darf, tag: "2026-12-15" });
const TABS = ["ziele", "glieder", "fristen", "szenarien", "vergleich", "autonomie", "uebersicht", "verlauf", "einstellen", "schwellen"];

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

async function releve(karte) {
  await lade(karte);
  const out = {};
  const { default: Leitstand } = await import("../../../../zwillingRegler/leitstand/Leitstand.jsx");
  for (const drole of ["chefin", "lohn"]) out[`leitstand-${drole}`] = r(h(Leitstand, { faelle: [], heute: "2026-12-15", darf: drole === "chefin", drole, lesen: async () => null }));
  const { ReglerPanel, ReglerAnsicht } = await import("../../../../zwillingRegler/etape7/ReglerSeite.jsx");
  for (const darf of [true, false]) for (const t of TABS) out[`regler-${darf}-${t}`] = r(h(ReglerPanel, { porten: {}, start: LESEN(darf), tabStart: t, seite: true }));
  out["regler-laden"] = r(h(ReglerPanel, { porten: { lesen: async () => LESEN(true) }, start: null, seite: true }));
  out["regler-ansicht"] = r(h(ReglerAnsicht, { porten: {}, start: LESEN(true) }));
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, `${v.length}:${createHash("sha256").update(v).digest("hex")}`]));
}

describe("clé concept:planspiel_1215 AUS : Leitstand et Regler sont ceux de 6346443653, à l'octet", () => {
  for (const [name, k] of [["absente", PROD], ["aus", { ...PROD, [KEY]: "aus" }], ["ja", { ...PROD, [KEY]: "ja" }]]) {
    it(`clé ${name}`, async () => {
      const out = await releve(k);
      if (process.env.VUES_DUMP) { writeFileSync(process.env.VUES_DUMP, JSON.stringify(out, null, 1)); return; }
      const ref = new URL("./fixtures/aus-6346443653.json", import.meta.url);
      expect(existsSync(ref)).toBe(true);
      const base = JSON.parse(readFileSync(ref, "utf8"));
      expect(Object.keys(out).sort()).toEqual(Object.keys(base).sort());
      for (const key of Object.keys(base)) expect(out[key], key).toBe(base[key]);
    });
  }
});
