// ============================================================
//  AUTO-TERRAIN · HOTFIX 15.12.2026 — clé hotfix:wirkung_datum_1215 (revue externe, point 5 : « wirkt auf » peut s'inverser).
//  Le cas de la revue : Bestätigt (maillon 3) S1–S5 = 75/90/75/90/75 %, Nachgewiesen (maillon 5) S2–S6 = 35/60/35/60/35 %,
//  le maillon 1 = 100 Std. chaque semaine. Aligné par la fin : r = +1 (faux). Joint par lundi (S2–S5) : r = −1.
//   ① AUS (absente / « aus » / « AN ») : aujourd'hui à l'octet — le défaut reste, documenté ;
//   ② AN : jointure par date, r = −1, Nachgewiesen n'est PAS annoncé ; n semaines communes rendu ; < 4 : « zu wenig Verlauf » ;
//   ③ AN : les deux taux de transmission (lernen.js#querwirkung, modellVoll.js#querWirkung) joints par date aussi ;
//   ④ AN : les mots — un lien (« Hängt zusammen mit », n Wochen), jamais « wirkt auf » ; l'effet se vérifie à part ;
//   ⑤ AN : le Soll déduit (une série par maillon) ne change pas ;
//   ⑥ les fichiers partagés : aucune ligne ajoutée, rien derrière « // ».
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const SCHALTER = "hotfix:wirkung_datum_1215";
const S = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"];   // S1 … S6 (lundis)
const zeile = (montag, glied, stunden) => ({ montag, glied, stunden });
const REVUE = [
  ...S.map((m) => zeile(m, 1, 100)),
  ...[75, 90, 75, 90, 75].map((v, i) => zeile(S[i], 3, v)),        // Bestätigt S1–S5
  ...[35, 60, 35, 60, 35].map((v, i) => zeile(S[i + 1], 5, v)),    // Nachgewiesen S2–S6
];
// En plus : Durchgeführt (4) S2–S5, au même rythme que Bestätigt sur ces semaines ; Freigegeben (6) S5–S6 seulement.
const MEHR = [...REVUE, ...[80, 66, 80, 66].map((v, i) => zeile(S[i + 1], 4, v)), zeile(S[4], 6, 30), zeile(S[5], 6, 30)];
const HEBEL = { wirkt: [3, 5] };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const SK = await import("../../../lib/schalterKarte.js");
  SK.schalterLeserSetzen(() => karte);
  return {
    K: await import("../leitstand/kette.js"),
    W: await import("../q6/wirkung.js"),
    WA: await import("../q6/WirktAuf.jsx"),
    L: await import("../leitstand/lernen.js"),
    M: await import("../reglerPremium/modellVoll.js"),
  };
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const R3 = (x) => Math.round(x * 1000) / 1000;
const R2 = (x) => Math.round(x * 100) / 100;

describe("① AUS = aujourd'hui (le défaut de la revue reste, au caractère près)", () => {
  it("clé absente : aligné par la fin, Nachgewiesen annoncé avec r = 1 ; aucune date attachée", async () => {
    const { K, W, WA } = await lade({});
    const a = K.anteileAusHistorie(REVUE);
    expect(a[3]).toEqual([0.75, 0.9, 0.75, 0.9, 0.75]);
    expect(a[5]).toEqual([0.35, 0.6, 0.35, 0.6, 0.35]);
    expect("wochen" in a[3]).toBe(false);
    expect(W.wirkungGemessen(a, 3, HEBEL)).toEqual({ gemessen: true, wirkt: [{ nr: 3 }, { nr: 5, r: 1 }] });
    expect(r(h(WA.WirktAuf, { w: W.wirkungGemessen(a, 3, HEBEL) }))).toContain("wirkt auf (gemessen)");
  });
  it("« aus » / « AN » / « true » : mêmes sorties que la clé absente (séries, wirkt auf, taux, Soll, texte)", async () => {
    const tout = async (karte) => {
      const { K, W, WA, L, M } = await lade(karte);
      const a = K.anteileAusHistorie(MEHR);
      return JSON.stringify({ a, wochen: Object.values(a).map((l) => "wochen" in l), w: W.wirkungGemessen(a, 3, HEBEL), html: r(h(WA.WirktAuf, { w: W.wirkungGemessen(a, 3, HEBEL) })), q: L.querwirkung(a, 3), qv: M.querWirkung(a, 3), soll: K.sollJeGliederVoll([], a) });
    };
    const heute = await tout({});
    for (const v of ["aus", "AN", "true"]) expect(await tout({ [SCHALTER]: v }), v).toBe(heute);
  });
});

describe("② AN : jointure par lundi", () => {
  it("le cas de la revue : r = −1 sur S2–S5, Nachgewiesen N'est PAS annoncé ; 4 semaines communes", async () => {
    const { K, W } = await lade({ [SCHALTER]: "an" });
    const a = K.anteileAusHistorie(REVUE);
    expect(a[3]).toEqual([0.75, 0.9, 0.75, 0.9, 0.75]);   // la forme lue par les autres appelants ne change pas
    expect(Object.keys(a[3])).toEqual(["0", "1", "2", "3", "4"]);   // `wochen` n'est pas énumérable
    expect(a[3].wochen).toEqual(S.slice(0, 5));
    expect(a[5].wochen).toEqual(S.slice(1));
    const D = await import("../q6/wirkungDatum.js");
    const j = D.gemeinsam(D.datiert(a, 3), D.datiert(a, 5));
    expect(j.wochen).toEqual(S.slice(1, 5));
    expect(W.korrelation(j.x, j.y)).toBeCloseTo(-1, 10);
    const w = W.wirkungGemessen(a, 3, HEBEL);
    expect(w.gemessen).toBe(true);
    expect(w.wirkt.map((x) => x.nr)).toEqual([3]);
    expect(w.wirkt.some((x) => x.nr === 5)).toBe(false);
  });
  it("un lien réel est rendu avec son nombre de semaines communes ; une seule semaine commune : « zu wenig Verlauf » (24.12. : plus de minimum de 4)", async () => {
    const { K, W } = await lade({ [SCHALTER]: "an" });
    const w = W.wirkungGemessen(K.anteileAusHistorie(MEHR), 3, HEBEL);
    expect(w.wirkt).toEqual([{ nr: 3 }, { nr: 4, r: 1, n: 4 }]);
    expect(w.zuWenig).toEqual([{ nr: 6, n: 1 }]);
    const kurz = W.wirkungGemessen(K.anteileAusHistorie(REVUE.filter((z) => z.montag >= S[3])), 3, HEBEL);
    expect(kurz).toEqual({ datiert: true, gemessen: true, wirkt: [{ nr: 3 }], zuWenig: [], n: 2 });   // deux semaines : mesuré, aucun maillon ne suit
    expect(W.wirkungGemessen(K.anteileAusHistorie(REVUE.filter((z) => z.montag >= S[4])), 3, HEBEL)).toMatchObject({ gemessen: false, grund: "zu_wenig_verlauf", n: 1, nArt: "eigene" });
    const getrennt = W.wirkungGemessen(K.anteileAusHistorie([...S.map((m) => zeile(m, 1, 100)), ...[70, 80, 70, 80].map((v, i) => zeile(S[i], 3, v)), ...[40, 50].map((v, i) => zeile(S[i + 3], 5, v))]), 3, HEBEL);
    expect(getrennt).toMatchObject({ gemessen: false, grund: "zu_wenig_verlauf", n: 1, nArt: "gemeinsam" });   // S4 seule en commun
  });
});

describe("③ AN : les taux de transmission joints par date", () => {
  it("lernen.js#querwirkung : médiane des taux sur S2–S5 (hier : alignés par la fin)", async () => {
    const aus = await lade({});
    const an = await lade({ [SCHALTER]: "an" });
    const q0 = aus.L.querwirkung(aus.K.anteileAusHistorie(REVUE), 3);
    const q1 = an.L.querwirkung(an.K.anteileAusHistorie(REVUE), 3);
    expect(q0[5]).toBe(R3(0.35 / 0.75));
    expect(q1[5]).toBe(R3((0.35 / 0.9 + 0.6 / 0.75) / 2));
  });
  it("modellVoll.js#querWirkung : les 4 dernières semaines de la source, jointes par lundi, avec n", async () => {
    const aus = await lade({});
    const an = await lade({ [SCHALTER]: "an" });
    const z0 = aus.M.querWirkung(aus.K.anteileAusHistorie(REVUE), 3).find((x) => x.nr === 5);
    const z1 = an.M.querWirkung(an.K.anteileAusHistorie(REVUE), 3).find((x) => x.nr === 5);
    expect(z0.pkt).toBe(R2((0.6 / 0.9 + 0.35 / 0.75 + 0.6 / 0.9 + 0.35 / 0.75) / 4));
    expect(z1).toMatchObject({ pkt: R2((0.35 / 0.9 + 0.6 / 0.75 + 0.35 / 0.9 + 0.6 / 0.75) / 4), n: 4 });
  });
});

describe("④ AN : les mots", () => {
  it("un lien sur n semaines communes, jamais « wirkt auf » ; l'effet se vérifie à part", async () => {
    const { K, W, WA } = await lade({ [SCHALTER]: "an" });
    const html = r(h(WA.WirktAuf, { w: W.wirkungGemessen(K.anteileAusHistorie(MEHR), 3, HEBEL) }));
    expect(html).toContain("Hängt zusammen mit (gemessen)");
    expect(html).toContain("Durchgeführt (Gleichlauf 1 · 4 gemeinsame Wochen)");
    expect(html).toContain("zu wenig Verlauf: Freigegeben (1 gemeinsame Woche)");
    expect(html).toContain("Ein Zusammenhang, keine Wirkung");
    expect(html).not.toMatch(/wirkt auf/i);
    const revue = r(h(WA.WirktAuf, { w: W.wirkungGemessen(K.anteileAusHistorie(REVUE), 3, HEBEL) }));
    expect(revue).toContain("kein Glied danach läuft messbar mit");
    expect(revue).not.toContain("Nachgewiesen");
    const kurz = r(h(WA.WirktAuf, { w: W.wirkungGemessen(K.anteileAusHistorie(REVUE.filter((z) => z.montag >= S[3])), 3, HEBEL) }));
    expect(kurz).toContain("Hängt zusammen mit (gemessen): kein Glied danach läuft messbar mit");
    const eine = r(h(WA.WirktAuf, { w: W.wirkungGemessen(K.anteileAusHistorie(REVUE.filter((z) => z.montag >= S[4])), 3, HEBEL) }));
    expect(eine).toContain("angenommen, nicht gemessen");
    expect(eine).toContain("zu wenig Verlauf (1 Woche Verlauf · ein Zusammenhang zeigt sich erst ab der zweiten Woche)");
    expect(eine).not.toMatch(/nötig|wirkt auf/i);
    expect(kurz).not.toMatch(/wirkt auf/i);
    for (const x of [html, revue, kurz]) expect(x).not.toMatch(/undefined|NaN|<select|type="date"/);
  });
  it("la phrase du héros de GliederPremium (wirktSatz) passe par les mêmes mots", async () => {
    const { K, W } = await lade({ [SCHALTER]: "an" });
    const { wirkungSatzDatiert } = await import("../q6/WirktAufDatiert.jsx");
    const satz = wirkungSatzDatiert(W.wirkungGemessen(K.anteileAusHistorie(MEHR), 3, HEBEL));
    expect(satz).toBe("Hängt zusammen mit (gemessen): Durchgeführt (4 gemeinsame Wochen)");
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler/reglerPremium/GliederPremium.jsx"), "utf8");
    expect(src).toMatch(/const wirktSatz = \(w\) => \(wirkungDatumAn\(\) \? wirkungSatzDatiert\(w\)/);
  });
});

describe("⑤ AN : le Soll déduit ne change pas (une série par maillon)", () => {
  it("sollJeGliederVoll identique clé AUS / AN", async () => {
    const aus = await lade({});
    const an = await lade({ [SCHALTER]: "an" });
    expect(JSON.stringify(an.K.sollJeGliederVoll([], an.K.anteileAusHistorie(MEHR)))).toBe(JSON.stringify(aus.K.sollJeGliederVoll([], aus.K.anteileAusHistorie(MEHR))));
  });
});

describe("⑥ les fichiers partagés", () => {
  it("aucune ligne ajoutée ; rien derrière « // »", () => {
    const N = { "leitstand/kette.js": 461, "leitstand/lernen.js": 96, "reglerPremium/modellVoll.js": 113, "q6/wirkung.js": 48, "q6/WirktAuf.jsx": 17, "reglerPremium/GliederPremium.jsx": 181 };
    for (const [f, n] of Object.entries(N)) {
      const src = fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler", f), "utf8");
      expect(src.split("\n").length - 1, f).toBe(n);
      for (const l of src.split("\n")) { const i = l.indexOf("//"); if (i >= 0) expect(l.slice(i), f).not.toMatch(/wirkungDatum|wocheMerken|Datiert/); }
    }
  });
});
