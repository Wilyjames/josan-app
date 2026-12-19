// ============================================================
//  T4 (QUELLEN, 19.12.2026, ordre COORD) — la Lage V2 reçoit le RÉSULTAT de la semaine, déposé par l'hôte Leitstand.jsx.
//  ① le résultat déposé (leitstandPremium/lageErgebnis.js) = le calcul actuel `leitstandRechnen(daten, faelle || [], heute, "woche")`,
//    sur les mondes de banc existants (fuseau : lancé en UTC ET en Europe/Berlin) ;
//  ② même mémoire qu'avant (useMemo [daten, faelle, heute]) : mêmes références → même objet ; contre-épreuve : autre entrée → recalcul ;
//  ③ Lage invisible (clé AUS, toute autre valeur) → rien n'est calculé (undefined ; les données ne sont même pas lues) ;
//  ④ l'hôte : les 2 compléments nommés T4 de Leitstand.jsx, et la Lage n'importe plus leitstandPremium/modell.js ;
//  ⑤ lageErgebnis.js n'importe que modell.js et la porte de visibilité V2.
//  Preuve à l'octet, une fois, à la pose (QUELLEN, PRÊT T4) : empreintes HTML de V2LageKopf (Kopf et Voll, 3 mondes) relevées sur
//  d3a0217aac avec l'ANCIEN code, retrouvées à l'identique avec le résultat déposé — 30/30, UTC et Berlin.
//  Ce banc (hors src/modules/v2) exécute le calcul ; il n'ouvre aucun fichier de paie.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { leitstandRechnen } from "../../modules/zwillingRegler/leitstandPremium/modell.js";
import { lageErgebnis, _lageErgebnisVergessen } from "../../modules/zwillingRegler/leitstandPremium/lageErgebnis.js";
import { V2LageKopf } from "../../modules/v2/ansicht/V2LageKopf.jsx";
import * as KW from "../../modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import * as RW from "../../modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
import { daten as KD } from "../../modules/zwillingRegler/__tests__/kette-im-leitstand-1214.welt.js";

const WURZEL = path.resolve(__dirname, "../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const LAGE = { "concept:v2_ecran_lage_1217": "an" };
const VOLL = { ...LAGE, "concept:v2_ecran_lage_voll_1218": "an" };
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); _lageErgebnisVergessen(); });

const WELTEN = {
  "daten null": () => ({ daten: null, faelle: [], heute: "2026-12-16" }),
  "hotfix-regler-1213": () => ({ daten: RW.leitstand(KW.HEUTE), faelle: [], heute: KW.HEUTE }),
  "kette-im-leitstand-1214": () => ({ daten: KD(), faelle: KW.faelle(), heute: KW.HEUTE }),
};
const aktuell = ({ daten, faelle, heute }) => { try { return leitstandRechnen(daten, faelle || [], heute, "woche"); } catch { return null; } };

describe("① résultat déposé = calcul actuel", () => {
  for (const [name, welt] of Object.entries(WELTEN)) {
    it(`${name} : lageErgebnis ≡ leitstandRechnen(…, "woche"), et la Lage rend le même HTML (Kopf, Voll)`, () => {
      karte(LAGE);
      const w = welt();
      const d = lageErgebnis(w.daten, w.faelle, w.heute);
      expect(d).toEqual(aktuell(w));
      for (const k of [LAGE, VOLL]) {
        karte(k);
        expect(r(h(V2LageKopf, { ...w, lage: lageErgebnis(w.daten, w.faelle, w.heute) }))).toBe(r(h(V2LageKopf, { ...w, lage: aktuell(w) })));
      }
    });
  }
  it("les mondes ne sont pas vides : au moins un calcul porte une chaîne mesurée (sinon l'égalité ne prouverait rien)", () => {
    karte(LAGE);
    const w = WELTEN["kette-im-leitstand-1214"]();
    const d = lageErgebnis(w.daten, w.faelle, w.heute);
    expect(d && d.kette && Array.isArray(d.kette.glieder) && d.kette.glieder.some((g) => g.gemessen)).toBe(true);
    expect(r(h(V2LageKopf, { ...w, lage: d }))).not.toBe(r(h(V2LageKopf, { ...w, lage: null })));
  });
});

describe("② même mémoire qu'avant", () => {
  it("mêmes références → même objet ; autre faelle → recalcul (contre-épreuve)", () => {
    karte(LAGE);
    const w = WELTEN["kette-im-leitstand-1214"]();
    const a = lageErgebnis(w.daten, w.faelle, w.heute);
    expect(lageErgebnis(w.daten, w.faelle, w.heute)).toBe(a);
    const b = lageErgebnis(w.daten, [], w.heute);
    expect(b).not.toBe(a);
    expect(b).toEqual(aktuell({ ...w, faelle: [] }));
  });
});

describe("③ Lage invisible : rien n'est calculé", () => {
  for (const wert of [undefined, "aus", "AN", "true", "", "ein"]) {
    it(`concept:v2_ecran_lage_1217 = ${JSON.stringify(wert)} → undefined, les données ne sont pas lues`, () => {
      karte(wert === undefined ? {} : { "concept:v2_ecran_lage_1217": wert });
      const falle = new Proxy({}, { get() { throw new Error("daten gelesen"); } });
      expect(lageErgebnis(falle, [], "2026-12-16")).toBeUndefined();
    });
  }
  it("témoin : clé AN, les mêmes données piégées SONT lues (la porte compte vraiment)", () => {
    karte(LAGE);
    let gelesen = false;
    const falle = new Proxy({}, { get() { gelesen = true; return undefined; } });
    lageErgebnis(falle, [], "2026-12-16");
    expect(gelesen).toBe(true);
  });
});

describe("④ l'hôte et la Lage", () => {
  it("Leitstand.jsx : la prop lage et son import, une fois chacun, sur les lignes 343 et 347", () => {
    const z = lies("src/modules/zwillingRegler/leitstand/Leitstand.jsx").split("\n");
    expect(z[342].split("<V2LageKopf daten={daten} faelle={faelle} heute={heute} lage={lageErgebnis(daten, faelle, heute)} onGehZu={onGehZu} />").length - 1).toBe(1);
    expect(z[346].split(' import { lageErgebnis } from "../leitstandPremium/lageErgebnis.js";').length - 1).toBe(1);
  });
  it("V2LageKopf.jsx et lage/V2LageVoll.jsx n'importent plus leitstandPremium/modell.js", () => {
    for (const p of ["src/modules/v2/ansicht/V2LageKopf.jsx", "src/modules/v2/ansicht/lage/V2LageVoll.jsx"])
      expect(/from\s+["'][^"']*leitstandPremium\/modell(\.js)?["']/.test(lies(p)), p).toBe(false);
  });
});

describe("⑤ lageErgebnis.js", () => {
  it("n'importe que modell.js et la porte de visibilité V2 ; ne dépose aucune fonction ailleurs", () => {
    const t = lies("src/modules/zwillingRegler/leitstandPremium/lageErgebnis.js");
    expect([...t.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1])).toEqual(["./modell.js", "../../v2/ansicht/schalter.js"]);
    expect(/appTorSetzen|Setzen\(/.test(t)).toBe(false);
  });
});

describe("⑥ contrôle COORD : aucun import de leitstandPremium/modell.js dans src/modules/v2/** (hors bancs)", () => {
  const MODELL = /(?:from\s+|import\s*\(\s*)["'][^"']*leitstandPremium\/modell(\.js)?["']/;
  const alle = (d, o = []) => { for (const n of fs.readdirSync(d)) { const q = path.join(d, n); if (fs.statSync(q).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") alle(q, o); } else if (/\.(m?js|jsx|tsx?)$/.test(n)) o.push(q); } return o; };
  it("ni statique ni à la demande", () => {
    const treffer = alle(path.join(WURZEL, "src/modules/v2")).filter((q) => MODELL.test(fs.readFileSync(q, "utf8"))).map((q) => path.relative(WURZEL, q));
    expect(treffer).toEqual([]);
  });
  it("témoin : le motif attrape bien les deux formes", () => {
    expect(MODELL.test('import { leitstandRechnen } from "../../zwillingRegler/leitstandPremium/modell.js";')).toBe(true);
    expect(MODELL.test('const m = await import("../../zwillingRegler/leitstandPremium/modell");')).toBe(true);
    expect(MODELL.test('import { x } from "../../zwillingRegler/leitstandPremium/lageErgebnis.js";')).toBe(false);
  });
});
