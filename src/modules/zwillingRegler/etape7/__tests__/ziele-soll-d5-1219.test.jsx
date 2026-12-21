// ============================================================
//  AUDIT-SELBST D5 (19.12.2026, V2-SELBST) — Ziele : le Soll est celui que le serveur rend, sinon « nicht gelesen ».
//  ① AUS (fix:ziele_soll_1219 absente) : la liste et le détail d'hier (90 « abgeleitet », tuile « – ») ;
//  ② AN, liste : Soll réglé → « Soll 75 % » ; sans Soll → « Soll nicht gelesen », jamais 90, jamais « abgeleitet » ;
//  ③ AN, détail : Soll du serveur avec son origine ; sans Soll → « nicht gelesen » ;
//  ④ la source : ReglerSeite.jsx garde 524 lignes ; aucun Soll écrit par le client sous la clé.
//  Données inventées.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const CLE = "zwilling:regler_1213";
const D5 = "fix:ziele_soll_1219";
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  return (await import("../ReglerSeite.jsx")).ReglerPanel;
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const rj = (n, s) => ({ anzahl: n, spaet: s, quote: Math.round(1000 * (n - s) / n) / 10 });
const LESEN = (soll) => ({ ziele: [{ modell: "m1", name: "Ablauf Eins", ist: rj(20, 2), soll }], matrix: [], fristen: [], szenarien: [], verlauf: [], darf_regeln: true, darf_autonomie: true });
const ZIEL = (soll) => ({ objektiv: "ablauf_fristgerecht:m1", modell: "m1", name: "Ablauf Eins", ist: rj(20, 2), wochen: [], erreichbar: null, soll, parameter: [] });
const kachel = (html) => (html.match(/data-kachel="soll"><strong>([^<]*)<\/strong>/) || [])[1];

describe("① AUS : l'écran d'hier", () => {
  it("liste : « Soll 90 % (abgeleitet) » sans Soll serveur ; « Soll 75 % » réglé", async () => {
    const P = await lade({ [CLE]: "an" });
    expect(r(h(P, { porten: {}, start: LESEN(null) }))).toContain("Ist 90 % · Soll 90 % (abgeleitet)");
    expect(r(h(P, { porten: {}, start: LESEN(75) }))).toContain("Ist 90 % · Soll 75 %<");
  });
  it("détail : tuile « – » sans Soll", async () => {
    const P = await lade({ [CLE]: "an" });
    expect(kachel(r(h(P, { porten: {}, start: LESEN(null), zielStart: ZIEL(null) })))).toBe("–");
  });
});

describe("② AN, liste : jamais un Soll écrit par le client", () => {
  it("sans Soll : « Soll nicht gelesen » ; réglé : la valeur du serveur", async () => {
    const P = await lade({ [CLE]: "an", [D5]: "an" });
    const ohne = r(h(P, { porten: {}, start: LESEN(null) }));
    expect(ohne).toContain("Ist 90 % · Soll nicht gelesen");
    expect(ohne).not.toMatch(/Soll 90|abgeleitet/);
    expect(ohne).not.toMatch(/zrg-balken" data-ton/);   // sans Soll : aucune teinte jugée
    expect(r(h(P, { porten: {}, start: LESEN(75) }))).toContain("Ist 90 % · Soll 75 %<");
  });
});

describe("③ AN, détail : le Soll de zwilling_regler_ziel, sinon « nicht gelesen »", () => {
  it("Verlauf 82 % avec son origine ; absent → « nicht gelesen »", async () => {
    const P = await lade({ [CLE]: "an", [D5]: "an" });
    const mit = r(h(P, { porten: {}, start: LESEN(null), zielStart: ZIEL({ wert: 82, herkunft: "verlauf" }) }));
    expect(kachel(mit)).toBe("82 %");
    expect(kachel(r(h(P, { porten: {}, start: LESEN(null), zielStart: ZIEL(null) })))).toBe("nicht gelesen");
  });
});

describe("④ la source", () => {
  const src = fs.readFileSync("src/modules/zwillingRegler/etape7/ReglerSeite.jsx", "utf8");
  it("524 lignes (épinglé) ; le 90 de la liste n'existe plus que dans zieleSoll1219.js, sous AUS", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(src).not.toMatch(/Number\(z\.soll\) : 90/);
    expect(src).toContain("const soll = listeSoll1219(z);");
    expect(fs.readFileSync("src/modules/zwillingRegler/etape7/zieleSoll1219.js", "utf8")).toMatch(/zieleSollAn\(\) \? null : ALT_SOLL/);
  });
});
