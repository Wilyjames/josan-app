// ============================================================
//  css:v2_ohne_marke_1219 (19.12.2026, ordre n°49, K-OHNE-MARKE) — banc AUS = octet, sans sha, empreinte, fixture ni compte figés.
//  « Avant » = l'ARBRE MOINS UNE LISTE FERMÉE de blocs : Teile.jsx relu, chaque bloc du lot retiré, trouvé EXACTEMENT une fois
//  (sinon throw « NON PROUVÉ »), écrit dans un module voisin temporaire, importé, puis effacé. Les écrans réels (UeberwachungAnsicht,
//  KriseChronik) sont rendus avec ce Teile « avant » (vi.doMock) et avec le vrai Teile.
//  ① AUS (absente, « aus », « AN », true, "", carte illisible) : V2Stil, NeuMarke et deux écrans == avant, à l'octet.
//  ② AN : plus de marque « neu · V2 » (aucun data-v2-neu), V2Stil == avant + OHNE_CSS à la fin, une fois ; le reste du balisage
//     de l'écran == avant moins la marque ; 0 px hors 1px, 0 lookbehind, 0 select ; portée : seulement dans une carte V2 (.v2e…).
//  ③ contre-épreuves : mutant qui laisse la marque en AN ; mutant qui change un octet en AUS ; bloc doublé → NON PROUVÉ.
//  ④ UN seul point de décision : aucun écran (liste fermée des usages de NeuMarke) ne connaît la clé.
// ============================================================
import { describe, it, expect, afterAll, afterEach, beforeAll, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { V2_OHNE_MARKE, OHNE_CSS, OHNE_REGELN, NEU_OMBRE, ohneDazu, ohneMarkeAn } from "../ohneMarke1219.js";
import { V2E_CSS } from "../stil.js";

const ECHT = "concept:v2_echte_daten_1217";
const CIBLES = "fix:v2_r2_cibles_1219";
const FEIN = "css:v2_feinschliff_1219";
const karte = (k) => schalterLeserSetzen(() => k);
const ANSICHT = path.resolve(__dirname, "..");
const TEILE = path.join(ANSICHT, "Teile.jsx");
const VORHER_DATEI = path.join(ANSICHT, "Teile.vorher-ohne-marke-1219.jsx");

// LISTE FERMÉE des blocs de ce lot dans Teile.jsx (format : fichier, « nachher » = avec le lot, « vorher » = sans).
export const BLOECKE = Object.freeze([
  { datei: "src/modules/v2/ansicht/Teile.jsx", nachher: 'import { ohneDazu, ohneMarkeAn } from "./ohneMarke1219.js";   /* css:v2_ohne_marke_1219 (AUS : rien) */\n', vorher: "" },
  { datei: "src/modules/v2/ansicht/Teile.jsx", nachher: " + ohneDazu()", vorher: "" },
  { datei: "src/modules/v2/ansicht/Teile.jsx", nachher: "ohneMarkeAn() ? null : ", vorher: "" },
]);
/** L'arbre moins la liste fermée : chaque bloc trouvé EXACTEMENT une fois, sinon NON PROUVÉ. */
export function ohneBloecke(quelle, bloecke = BLOECKE) {
  let out = quelle;
  for (const b of bloecke) {
    const n = out.split(b.nachher).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : bloc trouvé ${n} fois (attendu 1) : ${JSON.stringify(b.nachher.slice(0, 60))}`);
    out = out.replace(b.nachher, () => b.vorher);
  }
  return out;
}

beforeAll(() => { fs.writeFileSync(VORHER_DATEI, ohneBloecke(fs.readFileSync(TEILE, "utf8"))); });
afterAll(() => { try { fs.unlinkSync(VORHER_DATEI); } catch { /* déjà effacé */ } });
afterEach(() => { schalterLeserSetzen(null); vi.doUnmock("../Teile.jsx"); vi.doUnmock("../ohneMarke1219.js"); vi.resetModules(); });

/** Un écran réel rendu avec le Teile « avant » (même carte de clés) : { texte } */
async function vorher(k, zeichne) {
  vi.resetModules();
  vi.doMock("../Teile.jsx", () => import(/* @vite-ignore */ VORHER_DATEI));
  const { schalterLeserSetzen: setzen } = await import("../../../../lib/schalterKarte.js");
  setzen(() => k);
  return zeichne(await import(/* @vite-ignore */ VORHER_DATEI));
}
const ueberwachung = async () => (await import("../ueberwachung/V2Ueberwachung.jsx")).UeberwachungAnsicht;
const chronik = async () => (await import("../krise/KriseChronik.jsx")).KriseChronik;
const SCHIRME = [
  ["Überwachung", async () => h(await ueberwachung(), { roh: null })],
  ["Krise (Chronik) im V2Stil", async () => { const T = await import("../Teile.jsx"); return h("div", null, h(T.V2Stil), h(await chronik())); }],
];
async function schirmJetzt(k, name) {
  vi.doUnmock("../Teile.jsx"); vi.resetModules();
  const { schalterLeserSetzen: setzen } = await import("../../../../lib/schalterKarte.js"); setzen(() => k);
  const el = await SCHIRME.find((s) => s[0] === name)[1](); return r(el);
}
async function schirmAlt(k, name) {
  vi.resetModules();
  vi.doMock("../Teile.jsx", () => import(/* @vite-ignore */ VORHER_DATEI));
  const { schalterLeserSetzen: setzen } = await import("../../../../lib/schalterKarte.js");
  setzen(() => k);
  const T = await import(/* @vite-ignore */ VORHER_DATEI);
  const el = name === "Überwachung"
    ? h((await import("../ueberwachung/V2Ueberwachung.jsx")).UeberwachungAnsicht, { roh: null })
    : h("div", null, h(T.V2Stil), h((await import("../krise/KriseChronik.jsx")).KriseChronik));
  const html = r(el);
  vi.doUnmock("../Teile.jsx");
  return html;
}

const KOMBIS = [[false, false, false], [true, false, false], [false, true, true], [true, true, true]];   // [echte_daten, cibles, feinschliff]
const kartenSatz = ([echt, cibles, fein], extra = {}) => ({ ...(echt ? { [ECHT]: "an" } : {}), ...(cibles ? { [CIBLES]: "an" } : {}), ...(fein ? { [FEIN]: "an" } : {}), ...extra });
const MARKE = (html) => (html.match(/data-v2-neu=""/g) || []).length;

describe("0 · le « avant » : l'arbre moins la liste fermée", () => {
  it("chaque bloc est trouvé exactement une fois ; le fichier « avant » ne parle plus du lot", () => {
    const q = fs.readFileSync(TEILE, "utf8"); const alt = ohneBloecke(q);
    for (const b of BLOECKE) expect(q.split(b.nachher).length - 1).toBe(1);
    expect(alt).not.toMatch(/ohneDazu|ohneMarkeAn|ohneMarke1219/);
    expect(alt.length).toBeLessThan(q.length);
    expect(q.split("ohneMarke1219").length - 1).toBe(1);
  });
  it("contre-épreuve : un bloc DOUBLÉ ou ABSENT → NON PROUVÉ", () => {
    const q = fs.readFileSync(TEILE, "utf8");
    expect(() => ohneBloecke(q + BLOECKE[1].nachher)).toThrow(/NON PROUVÉ.*2 fois/);
    expect(() => ohneBloecke(q + BLOECKE[0].nachher)).toThrow(/NON PROUVÉ/);
    expect(() => ohneBloecke(q + BLOECKE[2].nachher)).toThrow(/NON PROUVÉ/);
    expect(() => ohneBloecke(q.replace(BLOECKE[1].nachher, ""))).toThrow(/NON PROUVÉ.*0 fois/);
  });
});

describe("① AUS : à l'octet (avant calculé au runtime)", () => {
  for (const [n, wert] of [["absente", undefined], ["aus", "aus"], ["AN", "AN"], ["true", true], ["vide", ""]]) {
    for (const kombi of KOMBIS) {
      it(`${n} · echte ${kombi[0]} · cibles ${kombi[1]} · feinschliff ${kombi[2]}`, async () => {
        const k = kartenSatz(kombi, wert === undefined ? {} : { [V2_OHNE_MARKE]: wert });
        karte(k);
        expect(ohneMarkeAn()).toBe(false); expect(ohneDazu()).toBe("");
        const styleJetzt = r(h(V2Stil)); const markeJetzt = r(h(NeuMarke));
        const styleAlt = await vorher(k, (T) => r(h(T.V2Stil))); const markeAlt = await vorher(k, (T) => r(h(T.NeuMarke)));
        expect(styleJetzt).toBe(styleAlt); expect(markeJetzt).toBe(markeAlt);
        expect(MARKE(markeJetzt)).toBe(1); expect(markeJetzt).toContain("neu · V2");
        for (const [name] of SCHIRME) {
          const jetzt = await schirmJetzt(k, name); const alt = await schirmAlt(k, name);
          expect(MARKE(jetzt)).toBeGreaterThan(0); expect(jetzt).toBe(alt);
        }
      });
    }
  }
  it("carte illisible → AUS", () => { schalterLeserSetzen(() => { throw new Error("kaputt"); }); expect(ohneMarkeAn()).toBe(false); expect(ohneDazu()).toBe(""); });
});

describe("② AN : la marque et le cadre ont disparu", () => {
  for (const kombi of KOMBIS) {
    it(`echte ${kombi[0]} · cibles ${kombi[1]} · feinschliff ${kombi[2]}`, async () => {
      const k = kartenSatz(kombi, { [V2_OHNE_MARKE]: "an" });
      karte(k);
      expect(ohneMarkeAn()).toBe(true);
      expect(r(h(NeuMarke))).toBe("");
      const styleAlt = await vorher(k, (T) => r(h(T.V2Stil)));
      const styleJetzt = r(h(V2Stil));
      expect(styleJetzt.endsWith(`${OHNE_CSS}</style>`)).toBe(true);
      expect(styleJetzt.split(OHNE_CSS).length - 1).toBe(1);   // la règle, une fois
      expect(styleJetzt.replace(OHNE_CSS, "")).toBe(styleAlt);
      for (const [name] of SCHIRME) {
        const jetzt = await schirmJetzt(k, name); const alt = await schirmAlt(k, name);
        expect(MARKE(jetzt)).toBe(0); expect(jetzt).not.toContain("neu · V2"); expect(jetzt.replace(/<style>[\s\S]*?<\/style>/g, "")).not.toContain("v2e-marke");
        expect(MARKE(alt)).toBeGreaterThan(0);
        const ohneStil = (x) => x.replace(/<style>[\s\S]*?<\/style>/g, "<style></style>");
        const ohne = alt.replace(/<span class="v2e-marke" data-v2-neu="">neu · V2<\/span>/g, "");
        expect(ohneStil(jetzt)).toBe(ohneStil(ohne));   // le reste du balisage de l'écran == avant, moins la marque
      }
    });
  }
  it("règles : 0 px hors 1px, 0 lookbehind, 0 <select>, 0 taille de police hors var(--fs-*), toutes DANS une carte V2", () => {
    expect(OHNE_CSS.match(/(?:^|[^\d.])(?:[02-9]|1\d|\d{2,})px/g)).toBeNull();
    expect(OHNE_CSS).not.toMatch(/\(\?<[=!]/); expect(OHNE_CSS).not.toMatch(/select/i);
    for (const m of OHNE_CSS.matchAll(/font-size:([^;}]+)/g)) expect(m[1]).toMatch(/^var\(--fs-[a-z0-9]+\)$/);
    expect(OHNE_REGELN.join("")).toBe(OHNE_CSS);
    for (const regel of OHNE_REGELN) for (const sel of regel.slice(0, regel.indexOf("{")).split(",")) expect(sel.trim().startsWith(".v2e")).toBe(true);
  });
  it("l'ombre d'une carte normale = celle de stil.js (.v2e-karte), lue au runtime", () => {
    const m = V2E_CSS.match(/\.v2e-karte\{[^}]*box-shadow:([^;}]+)/);
    expect(m).not.toBeNull(); expect(m[1]).toBe(NEU_OMBRE);
    expect(V2E_CSS).toMatch(/\.v2e-karte\{[^}]*border:1px solid var\(--linie-weich\)/);
  });
});

describe("③ contre-épreuves", () => {
  const anProbleme = (html) => (MARKE(html) > 0 ? ["la marque est restée"] : []);
  it("mutant qui laisse la marque en AN : détecté", async () => {
    const k = kartenSatz([false, false, false], { [V2_OHNE_MARKE]: "an" });
    karte(k); expect(anProbleme(r(h(NeuMarke)))).toEqual([]);
    vi.resetModules();
    vi.doMock("../ohneMarke1219.js", () => ({ ohneMarkeAn: () => false, ohneDazu: () => "" }));
    const T = await import("../Teile.jsx"); const { schalterLeserSetzen: setzen } = await import("../../../../lib/schalterKarte.js"); setzen(() => k);
    expect(anProbleme(r(h(T.NeuMarke)))).toEqual(["la marque est restée"]);
  });
  it("mutant qui change un octet en AUS : détecté", async () => {
    const k = kartenSatz([false, false, false]);
    vi.resetModules();
    vi.doMock("../ohneMarke1219.js", () => ({ ohneMarkeAn: () => false, ohneDazu: () => " " }));
    const T = await import("../Teile.jsx"); const { schalterLeserSetzen: setzen } = await import("../../../../lib/schalterKarte.js"); setzen(() => k);
    const mutant = r(h(T.V2Stil));
    karte(k); const alt = await vorher(k, (X) => r(h(X.V2Stil)));
    expect(mutant).not.toBe(alt);
  });
  it("la clé AN change le rendu", () => {
    karte({}); const aus = r(h(V2Stil)); karte({ [V2_OHNE_MARKE]: "an" }); expect(r(h(V2Stil))).not.toBe(aus);
    karte({}); const m = r(h(NeuMarke)); karte({ [V2_OHNE_MARKE]: "an" }); expect(r(h(NeuMarke))).not.toBe(m);
  });
});

// ④ UN seul point de décision, CALCULÉ (aucune liste de fichiers ni total figés) : les NOMS viennent de `git ls-files -- src <pathspec>`
//    (positif de 1er niveau, règle n°50), puis le contenu des fichiers de code est lu ; la liste de ceux qui parlent de la clé doit être
//    EXACTEMENT {Teile.jsx, ohneMarke1219.js} + les bancs de ce lot (+ le banc ⑤ de K-CSS, qui vérifie l'ordre). Un fichier de plus → ROUGE.
const WURZEL = path.resolve(__dirname, "../../../../..");
const PFADSPEC = [":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude)src/modules/lohn", ":!src/lib/woche.js", ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/vertretungQuelle.js", ":(exclude,glob)**/maLohnSicht.js", ":(exclude,glob)**/lohnPruefung.js"];   // pathspec de contenu (n°50)
const PAIE_NAME = /(?!)/;   // 22.12 (C2-GARDES-RETRAIT-4) : filtre de paie neutre (ne retient plus rien)
const SCHLUESSEL = /ohneMarke1219|ohne_marke_1219|ohneMarkeAn|V2_OHNE_MARKE|OHNE_REGELN|OHNE_CSS|ohneDazu\(\)/;
const ERLAUBT_BASIS = ["src/modules/v2/ansicht/Teile.jsx", "src/modules/v2/ansicht/ohneMarke1219.js", "src/modules/v2/ansicht/__tests__/ohne-marke-1219.test.jsx", "src/modules/v2/ansicht/__tests__/ohne-marke-portee-1219-chromium.test.js"];
const ERLAUBT_OPTIONAL = ["src/modules/v2/ansicht/__tests__/feinschliff-1219.test.jsx",   // K-CSS ⑤ : l'ordre feinDazu() < ohneDazu()
  "src/modules/v2/anschluss/__tests__/ecrans-echt-1218.test.jsx",   // cb39f6c937f K-BANCS-PROD-T5 : banc, Teile.jsx moins la liste fermée ohne-marke (3 blocs)
  "src/modules/v2/ansicht/warum/__tests__/warum-1218.test.jsx"];   // a5ce3116292 K-BANCS-PROD-T5 : banc, Teile.jsx moins la liste fermée ohne-marke (3 blocs)
export function codeNamen() {
  const namen = execFileSync("git", ["ls-files", "-z", "--", "src", ...PFADSPEC], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 }).split("\0").filter(Boolean);
  if (namen.length < 100) throw new Error("NON PROUVÉ : liste de noms trop courte");
  if (namen.some((n) => PAIE_NAME.test(n))) throw new Error("NON PROUVÉ : un nom de paie est sorti de ls-files");
  return namen.filter((n) => /\.(jsx?|mjs|cjs)$/.test(n));
}
export const mitSchluessel = (namen, lesen) => namen.filter((n) => SCHLUESSEL.test(lesen(n)));
describe("④ un seul point de décision (Teile.jsx / ohneMarke1219.js)", () => {
  it("les fichiers qui parlent de la clé = Teile.jsx, ohneMarke1219.js et les bancs, rien d'autre ; chaque écran qui pose NeuMarke ne la connaît pas", () => {
    const namen = codeNamen();
    const treffer = mitSchluessel(namen, (n) => fs.readFileSync(path.join(WURZEL, n), "utf8"));
    for (const n of ERLAUBT_BASIS) expect(treffer).toContain(n);
    expect(treffer.filter((n) => !ERLAUBT_BASIS.includes(n) && !ERLAUBT_OPTIONAL.includes(n))).toEqual([]);
    const teile = fs.readFileSync(TEILE, "utf8");
    expect(teile.split("ohneMarkeAn()").length - 1).toBe(1);
    // les écrans qui posent <NeuMarke /> existent (le calcul n'est pas vide) et ne sont pas dans la liste de la clé
    const nutzer = namen.filter((n) => n.startsWith("src/modules/v2/") && !n.includes("__tests__") && fs.readFileSync(path.join(WURZEL, n), "utf8").includes("<NeuMarke />"));
    expect(nutzer.length).toBeGreaterThan(10);
    for (const n of nutzer) expect(treffer).not.toContain(n);
  });
  it("contre-épreuve : un fichier de plus qui lit la clé est vu (ROUGE)", () => {
    const namen = ["src/a.js", "src/modules/v2/ansicht/Teile.jsx", "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx"];
    const quellen = { "src/a.js": "x", "src/modules/v2/ansicht/Teile.jsx": "ohneMarkeAn()", "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx": "if (schalterAn(\"css:v2_ohne_marke_1219\")) return null;" };
    const t = mitSchluessel(namen, (n) => quellen[n]);
    expect(t.filter((n) => !ERLAUBT_BASIS.includes(n) && !ERLAUBT_OPTIONAL.includes(n))).toEqual(["src/modules/v2/ansicht/zwilling/V2Zwilling.jsx"]);
  });
});
