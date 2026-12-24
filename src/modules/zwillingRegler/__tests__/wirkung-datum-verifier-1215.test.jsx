// ============================================================
//  REPRISE 15.12 — banc « à vérifier » de la correction 4 (REPRISE-COORDINATION-1215 §5), clé hotfix:wirkung_datum_1215
//  (q6/wirkung.js → q6/wirkungDatum.js, leitstand/kette.js#anteileAusHistorie, q6/WirktAufDatiert.jsx). Clé DÉJÀ AN en prod.
//  Repères du concept V2, ch. 18 : R46, R47 ; ch. 15.1 « Réparer l'alignement des semaines » (zéro mesuré ≠ absence ;
//  « une série constante ou un effectif insuffisant donne relation non mesurable »).
//  Monde factice FIXE : six lundis S1–S6 (02.11.–07.12.2026), le maillon 1 = 100 Std. chaque semaine ; le maillon réglé
//  est Bestätigt (3), l'aval Durchgeführt (4) et Nachgewiesen (5). Données inventées (erfunden).
//  Valeurs d'or calculées à la main (parts = Std. / 100 ; Pearson à la main, écrit à côté de chaque cas). UTC et Berlin.
//   ⓐ un zéro MESURÉ est gardé (0 Std., aussi écrit « 0 ») : il compte comme une semaine ;
//   ⓑ une ABSENCE (aucune ligne, ou Std. vide) est exclue après rapprochement : elle ne devient ni un zéro ni un décalage ;
//   ⓒ une série CONSTANTE est dite non interprétable — celle du maillon réglé (« flach », hier déjà) ET celle d'un maillon
//     en aval : jamais « kein Glied danach läuft messbar mit » (une mesure qui n'a pas eu lieu), mais nommée.
//  AUS : l'app d'aujourd'hui, à l'octet (empreinte relevée sur la base 2cfbe7e8a3).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const SCHALTER = "hotfix:wirkung_datum_1215";
const S = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"];   // S1 … S6 (lundis)
const zeile = (montag, glied, stunden) => ({ montag, glied, stunden });
const BASIS = S.map((m) => zeile(m, 1, 100));
const reihe = (glied, werte) => werte.map((v, i) => (v === undefined ? null : zeile(S[i], glied, v))).filter(Boolean);   // undefined = aucune ligne
const HEBEL = { wirkt: [3, 5] };

// ⓐ Bestätigt 40/0/40/0/40/0, Nachgewiesen 20/0/20/0/20/0 (deux zéros écrits « 0 ») : 6 semaines communes, y = x/2 → r = +1.
const NULL_GEMESSEN = [...BASIS, ...reihe(3, [40, 0, 40, 0, 40, 0]), ...reihe(5, [20, 0, 20, "0", 20, "0"])];
// ⓑ même Bestätigt ; Nachgewiesen S1 20, S2 0 (mesuré), S3 — (aucune ligne), S4 0, S5 vide (null), S6 0.
//    Communes : S1, S2, S4, S6 → x = .4/0/0/0, y = .2/0/0/0 → y = x/2 → r = +1, n = 4.
//    (Absence prise pour 0 : 6 semaines, r ≈ 0,45 ; alignée par la fin : r ≈ 0,58.)
const LUECKE = [...BASIS, ...reihe(3, [40, 0, 40, 0, 40, 0]), ...reihe(5, [20, 0, undefined, 0, null, 0])];
// ⓒ1 Bestätigt constant 70 ×6 ; Nachgewiesen 40/20/40/20/40/20 → le maillon réglé est plat.
const FLACH_SELBST = [...BASIS, ...reihe(3, [70, 70, 70, 70, 70, 70]), ...reihe(5, [40, 20, 40, 20, 40, 20])];
// ⓒ2 Bestätigt 80/60/80/60/80/60 ; Nachgewiesen constant 30 ×6 → l'aval est plat sur ses 6 semaines communes.
const FLACH_DANACH = [...BASIS, ...reihe(3, [80, 60, 80, 60, 80, 60]), ...reihe(5, [30, 30, 30, 30, 30, 30])];
// ⓒ3 en plus Durchgeführt 70/50/70/50/70/50 (y = x − 0,1 → r = +1, n = 6) : un lien mesuré ET un aval plat.
const FLACH_GEMISCHT = [...FLACH_DANACH, ...reihe(4, [70, 50, 70, 50, 70, 50])];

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
    D: await import("../q6/wirkungDatum.js"),
    WD: await import("../q6/WirktAufDatiert.jsx"),
  };
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("ⓐ AN : un zéro mesuré est gardé", () => {
  it("0 Std. (nombre ou « 0 ») reste une part 0 datée ; 6 semaines communes ; r = +1", async () => {
    const { K, W, D } = await lade({ [SCHALTER]: "an" });
    const a = K.anteileAusHistorie(NULL_GEMESSEN);
    expect(a[3]).toEqual([0.4, 0, 0.4, 0, 0.4, 0]);
    expect(a[5]).toEqual([0.2, 0, 0.2, 0, 0.2, 0]);
    expect(a[5].wochen).toEqual(S);
    const j = D.gemeinsam(D.datiert(a, 3), D.datiert(a, 5));
    expect(j).toEqual({ x: [0.4, 0, 0.4, 0, 0.4, 0], y: [0.2, 0, 0.2, 0, 0.2, 0], wochen: S });
    expect(W.wirkungGemessen(a, 3, HEBEL)).toEqual({ datiert: true, gemessen: true, wirkt: [{ nr: 3 }, { nr: 5, r: 1, n: 6 }], zuWenig: [], n: 6 });
  });
  it("l'écran : « Nachgewiesen (Gleichlauf 1 · 6 gemeinsame Wochen) »", async () => {
    const { K, W, WA } = await lade({ [SCHALTER]: "an" });
    const html = r(h(WA.WirktAuf, { w: W.wirkungGemessen(K.anteileAusHistorie(NULL_GEMESSEN), 3, HEBEL) }));
    expect(html).toContain("Hängt zusammen mit (gemessen)");
    expect(html).toContain("Nachgewiesen (Gleichlauf 1 · 6 gemeinsame Wochen)");
  });
});

describe("ⓑ AN : une absence est exclue après rapprochement", () => {
  it("S3 sans ligne et S5 vide ne sont ni des zéros ni un décalage : 4 semaines communes S1, S2, S4, S6 ; r = +1", async () => {
    const { K, W, D } = await lade({ [SCHALTER]: "an" });
    const a = K.anteileAusHistorie(LUECKE);
    expect(a[5]).toEqual([0.2, 0, 0, 0]);
    expect(a[5].wochen).toEqual([S[0], S[1], S[3], S[5]]);
    const j = D.gemeinsam(D.datiert(a, 3), D.datiert(a, 5));
    expect(j).toEqual({ x: [0.4, 0, 0, 0], y: [0.2, 0, 0, 0], wochen: [S[0], S[1], S[3], S[5]] });
    expect(W.wirkungGemessen(a, 3, HEBEL)).toEqual({ datiert: true, gemessen: true, wirkt: [{ nr: 3 }, { nr: 5, r: 1, n: 4 }], zuWenig: [], n: 6 });
  });
  it("une absence de plus (S2 vide) : 3 semaines communes, mesurées et dites avec leur nombre (24.12. : plus de minimum de 4)", async () => {
    const { K, W } = await lade({ [SCHALTER]: "an" });
    const a = K.anteileAusHistorie([...BASIS, ...reihe(3, [40, 0, 40, 0, 40, 0]), ...reihe(5, [20, "", undefined, 0, null, 0])]);
    expect(W.wirkungGemessen(a, 3, HEBEL)).toEqual({ datiert: true, gemessen: true, wirkt: [{ nr: 3 }, { nr: 5, r: 1, n: 3 }], zuWenig: [], n: 6 });
  });
});

describe("ⓒ AN : une série constante est dite non interprétable", () => {
  it("ⓒ1 le maillon réglé constant : « flach », rien n'est mesuré", async () => {
    const { K, W, WA } = await lade({ [SCHALTER]: "an" });
    const w = W.wirkungGemessen(K.anteileAusHistorie(FLACH_SELBST), 3, HEBEL);
    expect(w).toEqual({ datiert: true, gemessen: false, wirkt: [{ nr: 3 }, { nr: 5 }], grund: "flach", n: 6 });
    const html = r(h(WA.WirktAuf, { w }));
    expect(html).toContain("angenommen, nicht gemessen");
    expect(html).toContain("der Verlauf ist zu gleichmäßig, um einen Zusammenhang zu messen");
  });
  it("ⓒ2 l'aval constant (seul aval) : non interprétable, nommé — pas « gemessen », jamais « kein Glied danach läuft messbar mit »", async () => {
    const { K, W, WA, WD } = await lade({ [SCHALTER]: "an" });
    const w = W.wirkungGemessen(K.anteileAusHistorie(FLACH_DANACH), 3, HEBEL);
    expect(w).toEqual({ datiert: true, gemessen: false, wirkt: [{ nr: 3 }, { nr: 5 }], grund: "flach", n: 6, nArt: "gemeinsam", flach: [{ nr: 5, n: 6 }], zuWenig: [] });
    const html = r(h(WA.WirktAuf, { w }));
    expect(html).toContain("angenommen, nicht gemessen");
    expect(html).toContain("nicht auswertbar, Verlauf gleichbleibend: Nachgewiesen (6 gemeinsame Wochen)");
    expect(html).not.toContain("kein Glied danach läuft messbar mit");
    expect(WD.wirkungSatzDatiert(w)).not.toContain("kein Glied danach läuft messbar mit");
  });
  it("ⓒ3 un lien mesuré ET un aval constant : le lien est rendu, l'aval plat est nommé à part", async () => {
    const { K, W, WA, WD } = await lade({ [SCHALTER]: "an" });
    const w = W.wirkungGemessen(K.anteileAusHistorie(FLACH_GEMISCHT), 3, HEBEL);
    expect(w).toEqual({ datiert: true, gemessen: true, wirkt: [{ nr: 3 }, { nr: 4, r: 1, n: 6 }], zuWenig: [], flach: [{ nr: 5, n: 6 }], n: 6 });
    const html = r(h(WA.WirktAuf, { w }));
    expect(html).toContain("Durchgeführt (Gleichlauf 1 · 6 gemeinsame Wochen)");
    expect(html).toContain("nicht auswertbar, Verlauf gleichbleibend: Nachgewiesen (6 gemeinsame Wochen)");
    expect(WD.wirkungSatzDatiert(w)).toBe("Hängt zusammen mit (gemessen): Durchgeführt (6 gemeinsame Wochen) · nicht auswertbar, Verlauf gleichbleibend: Nachgewiesen (6 gemeinsame Wochen)");
    for (const x of [html]) expect(x).not.toMatch(/undefined|NaN|wirkt auf/);
  });
});

// ---- AUS à l'octet ----
const FAELLE = [NULL_GEMESSEN, LUECKE, FLACH_SELBST, FLACH_DANACH, FLACH_GEMISCHT];
const md5 = (s) => createHash("md5").update(s).digest("hex");
const AUS_EMPREINTE = "adee9853bafb0658cf94de16db487072";   // relevée sur la base 2cfbe7e8a3 (clé absente) ; sans date : la même en UTC et à Berlin

describe("AUS = l'app d'aujourd'hui, à l'octet", () => {
  it("les 5 cas : séries, wirkt auf, texte — identiques à la base, clé absente / « aus » / « AN »", async () => {
    const tout = async (karte) => {
      const { K, W, WA } = await lade(karte);
      return JSON.stringify(FAELLE.map((f) => { const a = K.anteileAusHistorie(f); const w = W.wirkungGemessen(a, 3, HEBEL); return { a, wochen: Object.values(a).map((l) => "wochen" in l), w, html: r(h(WA.WirktAuf, { w })) }; }));
    };
    const heute = await tout({});
    for (const v of ["aus", "AN"]) expect(await tout({ [SCHALTER]: v }), v).toBe(heute);
    expect(md5(heute)).toBe(AUS_EMPREINTE);
  });
});
