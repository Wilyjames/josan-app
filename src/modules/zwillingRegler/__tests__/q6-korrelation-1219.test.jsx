// ============================================================
//  K-Q6 (compte 3, 19.12.2026) — banc de la clé fix:v2_q6_korrelation_1219 (q6/q6Korrelation.js, q6/wirkung.js,
//  leitstand/kette.js#anteileAusHistorie, q6/WirktAuf.jsx, q6/WirktAufDatiert.jsx). Concept V2 §15.1 ; recette R46-R47.
//  Monde factice FIXE, données INVENTÉES : le maillon 1 = 100 Std. chaque semaine ; Bestätigt (3) réglé, Nachgewiesen (5) en aval.
//   ① AUS = l'or relevé sur la base e47cec2c41 (sans le lot), avec et sans hotfix:wirkung_datum_1215 — à l'octet ;
//   ② contre-épreuve : la même scène clé AN ne donne pas l'or ;
//   ③ R46 : chapitre 15 (S1–S5 contre S2–S6) → r = −1 sur 4 paires, dans les deux ordres de réception, aucun signal positif ;
//   ④ R47 : zéro mesuré gardé, absence exclue, trois paires seulement → non mesuré, série constante → non interprétable ;
//   ⑤ année charnière : 2025-W01 ≠ 2026-W01 ; un jeudi et le lundi de sa semaine ISO se rejoignent ;
//   ⑥ méthode « q6-v2 » inscrite ; le texte dit « gegenläufig, kein Vorschlag ».
//  Q6_GOLD_OUT=<fichier> : écrit les sorties AUS (sert à relever l'or sur la base) et rien d'autre.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const SCHALTER = "fix:v2_q6_korrelation_1219";
const DATUM = "hotfix:wirkung_datum_1215";
const S = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"];
const zeile = (montag, glied, stunden) => ({ montag, glied, stunden });
const basis = (fmt = (m) => m) => S.map((m) => zeile(fmt(m), 1, 100));
const reihe = (glied, werte, mo = S) => werte.map((v, i) => (v === undefined ? null : zeile(mo[i], glied, v))).filter(Boolean);
const HEBEL = { wirkt: [3, 5] };

// R46 — le chapitre 15 : Bestätigt 75/90/75/90/75/— ; Nachgewiesen —/35/60/35/60/35 → communes S2–S5 : r = −1.
const KAP15 = [...basis(), ...reihe(3, [75, 90, 75, 90, 75, undefined]), ...reihe(5, [undefined, 35, 60, 35, 60, 35])];
const KAP15_UMGEKEHRT = [...KAP15].reverse();
// la même, le maillon 1 au format de la RPC (« …T00:00:00 »), les autres en date seule
const KAP15_FORMAT = [...basis((m) => `${m}T00:00:00`), ...reihe(3, [75, 90, 75, 90, 75, undefined]), ...reihe(5, [undefined, 35, 60, 35, 60, 35])];
// R47 — zéro mesuré (S2, S4), absence (S3 aucune ligne, S5 vide) : communes S1, S2, S4, S6 → y = x/2 → r = +1, n = 4.
const R47_LUECKE = [...basis(), ...reihe(3, [40, 0, 40, 0, 40, 0]), ...reihe(5, [20, 0, undefined, 0, null, 0])];
// R47 — trois paires seulement (S4–S6 en aval).
const R47_DREI = [...basis(), ...reihe(3, [40, 60, 40, 60, 40, 60]), ...reihe(5, [undefined, undefined, undefined, 30, 20, 30])];
// R47 — aval constant sur 6 semaines communes.
const R47_FLACH = [...basis(), ...reihe(3, [80, 60, 80, 60, 80, 60]), ...reihe(5, [30, 30, 30, 30, 30, 30])];
// année charnière : lundis 22.12.2025, 29.12.2025 (= 2026-W01), 05.01.2026, 12.01.2026, 19.01.2026 ; le maillon 5 est saisi
// un JEUDI (01.01.2026 → 2026-W01, 08.01.2026 → 2026-W02…) : il rejoint sa semaine ISO, jamais 2025-W01.
const J = ["2025-12-22", "2025-12-29", "2026-01-05", "2026-01-12", "2026-01-19"];
const JDO = ["2025-12-25", "2026-01-01", "2026-01-08", "2026-01-15", "2026-01-22"];
const JAHR = [...J.map((m) => zeile(m, 1, 100)), ...JDO.map((m) => zeile(m, 1, 100)),
  ...reihe(3, [50, 70, 50, 70, 50], J), ...reihe(5, [70, 50, 70, 50, 70], JDO)];

const SZENEN = { KAP15, KAP15_UMGEKEHRT, KAP15_FORMAT, R47_LUECKE, R47_DREI, R47_FLACH, JAHR };
const KARTEN = { leer: {}, datum: { [DATUM]: "an" } };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const SK = await import("../../../lib/schalterKarte.js");
  SK.schalterLeserSetzen(() => karte);
  return { K: await import("../leitstand/kette.js"), W: await import("../q6/wirkung.js"), WA: await import("../q6/WirktAuf.jsx"), WD: await import("../q6/WirktAufDatiert.jsx") };
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

/** Tout ce qu'une scène rend : les parts (avec leurs lundis non énumérables), le résultat, le HTML, la phrase. */
function ausgabe(m, zeilen) {
  const anteile = m.K.anteileAusHistorie(zeilen);
  const wochen = Object.fromEntries(Object.entries(anteile).map(([k, v]) => [k, Array.isArray(v.wochen) ? [...v.wochen] : null]));
  const w = m.W.wirkungGemessen(anteile, 3, HEBEL);
  const html = r(h(m.WA.WirktAuf, { w }));
  const satz = w.datiert ? m.WD.wirkungSatzDatiert(w) : null;
  return JSON.stringify({ anteile, wochen, w, html, satz });
}
const sha = (s) => createHash("sha256").update(s).digest("hex");

async function alleAus() {
  const out = {};
  for (const [kn, karte] of Object.entries(KARTEN)) {
    const m = await lade(karte);
    for (const [sn, z] of Object.entries(SZENEN)) out[`${kn}/${sn}`] = ausgabe(m, z);
  }
  return out;
}

// L'OR, relevé le 19.12.2026 sur origin/reprise/pose-1218-n-essai @ e47cec2c41 (sans le lot) par Q6_GOLD_OUT, UTC.
// 24.12.2026 (ordre du Chef, « aucun plafond inventé » : MIN_WOCHEN 4 → 2 dans q6/wirkung.js, pour tous les chemins) : les scènes de moins de
// quatre semaines sont mesurées ; leur or est relevé de nouveau par Q6_GOLD_OUT : leer/R47_DREI, datum/KAP15_FORMAT, datum/R47_DREI, datum/JAHR. Les autres n'ont pas bougé.
const GOLD = Object.freeze({
  "leer/KAP15": "f7c9824f528bd541586b426514076ad4cbfe1732850748efdf03b161130234ec",
  "leer/KAP15_UMGEKEHRT": "f7c9824f528bd541586b426514076ad4cbfe1732850748efdf03b161130234ec",
  "leer/KAP15_FORMAT": "7ee537d874f59eade02e68e191824c1f7dea389ed83a25722b0dffcbc3710852",
  "leer/R47_LUECKE": "ba04b63ab77d55747190af01d6190d2bd0c51627cbadea674e37efc5ea82cd04",
  "leer/R47_DREI": "ec02b3fa5b941c612e1e77b5d8962824ab5b8ab7628bccbab8acff9647b34fb2",
  "leer/R47_FLACH": "f883a7b0fe1c41ea1110209d3f2daac46be60fb2b54226dc69dca34a80f36ae3",
  "leer/JAHR": "7325ae1d526de9c0a6099d836f726d92bcb26726d71e46ab2b3747ed450640f3",
  "datum/KAP15": "2d9d1ee36e09229a019218b58651cd30d3e6daf8f530e899d3cdc20f2c11f55d",
  "datum/KAP15_UMGEKEHRT": "2d9d1ee36e09229a019218b58651cd30d3e6daf8f530e899d3cdc20f2c11f55d",
  "datum/KAP15_FORMAT": "e0a07cddf7e9c23dd06e42cfa8ce4a2b9f40ac39f4a0884f7cdd0b61d9dc52c8",
  "datum/R47_LUECKE": "1fca504ba23de241d1665caa8f7e5100c90d5fd85db8e0da7cc961609d3df12a",
  "datum/R47_DREI": "439273eb36bf8be3ac4dccee6b4355cee0b340c6e62023378faae9408c1642e0",
  "datum/R47_FLACH": "0cd495b54d8821642cd8812133c34dd0be01a060c6e8c4015fcc0af8aa521987",
  "datum/JAHR": "ccd3f7eb0975ee2a34d71217b6d11ffb40e5bb57fe418360486e0945524bedbe",
});

describe("① AUS : l'app d'avant, à l'octet (avec et sans hotfix:wirkung_datum_1215)", () => {
  it("chaque scène rend l'or de la base", async () => {
    const aus = await alleAus();
    if (process.env.Q6_GOLD_OUT) { fs.writeFileSync(process.env.Q6_GOLD_OUT, JSON.stringify(Object.fromEntries(Object.entries(aus).map(([k, v]) => [k, sha(v)])), null, 1)); return; }
    expect(Object.keys(GOLD).length).toBe(14);
    for (const [k, v] of Object.entries(aus)) expect([k, sha(v)]).toEqual([k, GOLD[k]]);
  });
  it("clé ≠ « an » (« aus », « 1 », true) : même or", async () => {
    for (const wert of ["aus", "1", true]) {
      const m = await lade({ [DATUM]: "an", [SCHALTER]: wert });
      expect(sha(ausgabe(m, KAP15))).toBe(GOLD["datum/KAP15"]);
    }
  });
});

describe("② contre-épreuve : clé AN, l'or n'est plus rendu", () => {
  it("KAP15 et KAP15_FORMAT diffèrent de l'or, avec et sans hotfix", async () => {
    for (const [kn, karte] of Object.entries(KARTEN)) {
      const m = await lade({ ...karte, [SCHALTER]: "an" });
      for (const sn of ["KAP15", "KAP15_FORMAT"]) expect(sha(ausgabe(m, SZENEN[sn]))).not.toBe(GOLD[`${kn}/${sn}`]);
    }
  });
});

describe("③ R46 : six semaines du chapitre 15, puis l'ordre de réception inversé", () => {
  it("clé AN : r = −1 sur 4 paires (S2–S5) de 6 semaines, aucun signal positif, méthode q6-v2 — dans les deux ordres et les deux formats", async () => {
    for (const karte of Object.values(KARTEN)) {
      const m = await lade({ ...karte, [SCHALTER]: "an" });
      for (const z of [KAP15, KAP15_UMGEKEHRT, KAP15_FORMAT]) {
        const a = m.K.anteileAusHistorie(z);
        expect(a[3].wochen).toEqual(S.slice(0, 5));
        expect(a[5].wochen).toEqual(S.slice(1));
        const w = m.W.wirkungGemessen(a, 3, HEBEL);
        expect(w.methode).toBe("q6-v2");
        expect(w.gemessen).toBe(true);
        expect(w.wirkt).toEqual([{ nr: 3 }]);   // aucun maillon « touché »
        expect(w.gegenlaeufig).toEqual([{ nr: 5, r: -1, n: 4, gesamt: 6 }]);
        const html = r(h(m.WA.WirktAuf, { w }));
        expect(html).toContain("gegenläufig, kein Vorschlag");
        expect(html).toContain("(r = -1 · 4 von 6 Wochen gemeinsam)");
        expect(html).toContain("kleine Stichprobe");
        expect(html).toContain("kein Glied danach läuft messbar mit");
        expect(m.WD.wirkungSatzDatiert(w)).toContain("gegenläufig, kein Vorschlag");
      }
    }
  });
  it("témoin d'hier (clé AUS, sans hotfix) : l'alignement par la fin annonçait +1 — le défaut que la clé corrige", async () => {
    const m = await lade({});
    const w = m.W.wirkungGemessen(m.K.anteileAusHistorie(KAP15), 3, HEBEL);
    expect(w.wirkt).toEqual([{ nr: 3 }, { nr: 5, r: 1 }]);
    expect(w.methode).toBeUndefined();
  });
});

describe("④ R47 : zéro mesuré, absence, trop peu de paires, série constante", () => {
  it("zéro gardé, absence exclue : 4 paires S1/S2/S4/S6, r = +1", async () => {
    const m = await lade({ [SCHALTER]: "an" });
    const a = m.K.anteileAusHistorie(R47_LUECKE);
    expect([...a[5]]).toEqual([0.2, 0, 0, 0]);
    expect(a[5].wochen).toEqual([S[0], S[1], S[3], S[5]]);
    const w = m.W.wirkungGemessen(a, 3, HEBEL);
    expect(w.wirkt).toEqual([{ nr: 3 }, { nr: 5, r: 1, n: 4, gesamt: 6 }]);
    expect(w.gegenlaeufig).toEqual([]);
  });
  it("trois paires : mesuré et dit avec son nombre de semaines (24.12., ordre du Chef : plus de minimum de 4)", async () => {
    const m = await lade({ [SCHALTER]: "an" });
    const w = m.W.wirkungGemessen(m.K.anteileAusHistorie(R47_DREI), 3, HEBEL);
    expect(w).toMatchObject({ gemessen: true, methode: "q6-v2", wirkt: [{ nr: 3 }, { nr: 5, r: 1, n: 3, gesamt: 6 }], gegenlaeufig: [] });
    expect(r(h(m.WA.WirktAuf, { w }))).toContain("(Gleichlauf 1 · 3 gemeinsame Wochen)");
  });
  it("aval constant : non interprétable, nommé", async () => {
    const m = await lade({ [SCHALTER]: "an" });
    const w = m.W.wirkungGemessen(m.K.anteileAusHistorie(R47_FLACH), 3, HEBEL);
    expect(w).toMatchObject({ gemessen: false, grund: "flach", flach: [{ nr: 5, n: 6 }], methode: "q6-v2" });
  });
});

describe("⑤ année charnière", () => {
  it("gemeinsamIso : 2025-W01 et 2026-W01 ne se rejoignent pas ; jeudi 01.01.2026 = lundi 29.12.2025 (2026-W01)", async () => {
    const Q = await import("../q6/q6Korrelation.js");
    expect(Q.isoWochenSchluessel("2024-12-30")).toEqual({ woche: "2025-W01", montag: "2024-12-30" });
    expect(Q.isoWochenSchluessel("2026-01-01")).toEqual({ woche: "2026-W01", montag: "2025-12-29" });
    expect(Q.gemeinsamIso([{ montag: "2024-12-30", wert: 1 }], [{ montag: "2025-12-29", wert: 2 }]).x).toEqual([]);
    expect(Q.gemeinsamIso([{ montag: "2025-12-29", wert: 1 }], [{ montag: "2026-01-01T09:00:00", wert: 2 }])).toEqual({ x: [1], y: [2], wochen: ["2026-W01"], gesamt: 1 });
    expect(Q.isoWochenSchluessel("2026-13-01")).toBeNull();
  });
  it("clé AN : le maillon saisi le jeudi rejoint sa semaine ; 5 paires, r = −1, aucune semaine de 2025 mêlée à 2026", async () => {
    const m = await lade({ [SCHALTER]: "an" });
    const a = m.K.anteileAusHistorie(JAHR);
    expect(a[5].wochen).toEqual(J);
    const w = m.W.wirkungGemessen(a, 3, HEBEL);
    expect(w.gegenlaeufig).toEqual([{ nr: 5, r: -1, n: 5, gesamt: 5 }]);
    expect(w.wirkt).toEqual([{ nr: 3 }]);
  });
});
