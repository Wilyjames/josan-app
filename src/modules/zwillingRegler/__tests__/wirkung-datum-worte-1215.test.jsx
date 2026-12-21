// ============================================================
//  AUTO-TERRAIN · HOTFIX 15.12.2026 — clé hotfix:wirkung_datum_1215, point 2 : les MOTS des taux de transmission.
//  « +1 Std. → X +0,8 Std. » (ReglerF2b) et « +1 Pkt. hier bringt … » (GliederPremium) disaient un effet promis ; ce
//  sont des rapports historiques, joints par date : « Bisher gingen +1 … hier mit +x … dort einher (n Wochen) ».
//   ① AUS (absente / « aus » / « AN ») : les mots d'hier, au caractère près ;
//   ② AN, GliederPremium : la ligne des points, avec n semaines communes, sans « bringt », « Effekt », « wirkt » ;
//   ③ AN, ReglerF2b : la phrase des heures depuis le vrai querwirkung (n gardé, forme { [j]: taux } inchangée) ;
//   ④ fichiers partagés : aucune ligne ajoutée, rien derrière « // ».
//  Données INVENTÉES (S1…S6 : le cas de la revue, plus Durchgeführt S2–S5 et Freigegeben S5–S6).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const SCHALTER = "hotfix:wirkung_datum_1215";
const BASIS = { "zwilling:q6_konzept_1213": "an", "zwilling:regler_premium_1213": "an" };
const S = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"];
const zeile = (montag, glied, stunden) => ({ montag, glied, stunden });
const ZEILEN = [
  ...S.map((m) => zeile(m, 1, 100)),
  ...[75, 90, 75, 90, 75].map((v, i) => zeile(S[i], 3, v)),
  ...[35, 60, 35, 60, 35].map((v, i) => zeile(S[i + 1], 5, v)),
  ...[80, 66, 80, 66].map((v, i) => zeile(S[i + 1], 4, v)),
  zeile(S[4], 6, 30), zeile(S[5], 6, 30),
];

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const SK = await import("../../../lib/schalterKarte.js");
  SK.schalterLeserSetzen(() => karte);
  const K = await import("../leitstand/kette.js");
  const M = await import("../reglerPremium/modellVoll.js");
  const L = await import("../leitstand/lernen.js");
  const { GliedZeile } = await import("../reglerPremium/GliederPremium.jsx");
  const anteile = K.anteileAusHistorie(ZEILEN);
  const m = M.gliederZiele(anteile, K.sollJeGliederVoll([], anteile));
  const g = m.glieder.find((x) => x.nr === 3);
  const quer = M.querWirkung(anteile, 3);
  const html = r(h(GliedZeile, { g, offen: true, setOffen: () => {}, fristen: [], zuFrist: () => {}, quer, anteile }));
  return { html, qw: L.querwirkung(anteile, 3), quer };
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("① AUS : les mots d'hier", () => {
  it("clé absente : « Effekt auf die Kette », « +1 Pkt. hier bringt », « Was auf dieses Glied wirkt »", async () => {
    const { html } = await lade(BASIS);
    for (const t of ["Effekt auf die Kette", "+1 Pkt. hier bringt", "Was auf dieses Glied wirkt — und auf welche Glieder danach", "gerechnet aus den letzten 4 gemessenen Wochen"]) expect(html).toContain(t);
    expect(html).not.toContain("Bisher gingen");
  });
  it("« aus » / « AN » / « true » : au caractère près", async () => {
    const heute = (await lade(BASIS)).html;
    for (const v of ["aus", "AN", "true"]) expect((await lade({ ...BASIS, [SCHALTER]: v })).html, v).toBe(heute);
  });
});

describe("② AN, GliederPremium : un rapport historique", () => {
  it("« Bisher gingen +1 Pkt. hier mit … auf „X“ (n gemeinsame Wochen) einher » ; jamais un effet", async () => {
    const { html, quer } = await lade({ ...BASIS, [SCHALTER]: "an" });
    expect(quer.map((q) => [q.nr, q.n])).toEqual([[4, 4], [5, 4]]);
    expect(html).toContain("Bisheriger Zusammenhang mit der Kette");
    expect(html).toMatch(/Bisher gingen \+1 Pkt\. hier mit [^<]* auf „Durchgeführt“ \(4 gemeinsame Wochen\) · [^<]* auf „Nachgewiesen“ \(4 gemeinsame Wochen\) einher/);
    expect(html).toContain("aus den letzten 4 gemessenen Wochen — ein Zusammenhang, keine Zusage");
    expect(html).toContain("Was auf dieses Glied eingestellt ist — und womit es bisher zusammenhing");
    expect(html).not.toMatch(/bringt|Effekt|wirkt auf|Was auf dieses Glied wirkt/);
    expect(html).not.toMatch(/undefined|NaN|<select|type="date"/);
  });
});

describe("③ AN, ReglerF2b : la phrase des heures", () => {
  it("depuis le vrai querwirkung : taux joint par date, n gardé hors de la forme { [j]: taux }", async () => {
    const { qw } = await lade({ ...BASIS, [SCHALTER]: "an" });
    expect(Object.keys(qw)).toEqual(["4", "5", "6"]);   // querwirkung n'a pas de minimum (hier non plus) : Freigegeben, 1 semaine commune — dite
    expect(qw.wochen).toEqual({ 4: 4, 5: 4, 6: 1 });
    expect(Object.keys(qw)).not.toContain("wochen");
    const { querStdSatz } = await import("../q6/WirktAufDatiert.jsx");
    expect(querStdSatz(5, qw[5], qw.wochen[5])).toBe("Bisher gingen +1 Std. hier mit +0,59 Std. bei „Nachgewiesen“ einher (4 gemeinsame Wochen)");
    expect(querStdSatz(4, 0.8, 1)).toBe("Bisher gingen +1 Std. hier mit +0,8 Std. bei „Durchgeführt“ einher (1 gemeinsame Woche)");
  });
  it("ReglerF2b passe par ces mots sous la clé (titre, aria, ligne), et garde ceux d'hier sinon", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler/leitstand/ReglerF2b.jsx"), "utf8");
    expect(src).toContain('{tt(wirkungDatumAn() ? QUER_WORTE.f2bTitel : "Wirkung auf die Glieder danach")}');
    expect(src).toContain('aria-label={tt(wirkungDatumAn() ? QUER_WORTE.f2bAria : "Wirkung")}');
    expect(src).toContain("{wirkungDatumAn() ? querStdSatz(j, t, qw.wochen && qw.wochen[j]) : <>+1 Std. → {tt(GLIEDER[Number(j) - 1].label)} +{zahl(t, 2)} Std.</>}");
  });
  it("les mots de la clé ne promettent aucun effet", async () => {
    const { QUER_WORTE } = await import("../q6/WirktAufDatiert.jsx");
    for (const t of Object.values(QUER_WORTE)) expect(t).not.toMatch(/bringt|Effekt|wirkt|Wirkung/);
  });
});

describe("④ fichiers partagés", () => {
  it("ReglerF2b 364, GliederPremium 181 lignes ; rien derrière « // »", () => {
    for (const [f, n] of [["leitstand/ReglerF2b.jsx", 364], ["reglerPremium/GliederPremium.jsx", 181]]) {
      const src = fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler", f), "utf8");
      expect(src.split("\n").length - 1, f).toBe(n);
      for (const l of src.split("\n")) { const i = l.indexOf("//"); if (i >= 0) expect(l.slice(i), f).not.toMatch(/QUER_WORTE|querStdSatz|querPktSatz|wirkungDatumAn/); }
    }
  });
});
