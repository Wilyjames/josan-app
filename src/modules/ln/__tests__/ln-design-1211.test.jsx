// ============================================================
//  BANC · M3 HOTFIX 11.12.2026 — ln:design_1211 (les écrans « Eingang » du
//  LN-Postfach, en propre). Fiche : docs/schalter/ln-design-1211.md
//
//  ① AUS (carte vide, « aus », « ein », carte illisible) : le balisage de la
//    tafel est celui d'AVANT, à l'octet (empreinte prise sur le composant
//    d'avant le hotfix, même horloge, même jeu) — aucune classe nouvelle.
//  ② AN (« an » explicite) : la racine porte `ln-d1211`, un zustand vide
//    porte `lnd-leer` ; hors ces deux classes et les chips Baustelle, le
//    balisage est celui d'AUS (rien d'autre ne bouge).
//  ③ Chips Baustelle : « ( P-X ) Nord » et « (P-X) Nord » = UNE chip sous AN
//    (comptes additionnés) ; le filtre de cette chip garde les DEUX variantes.
//  ④ La feuille : chaque sélecteur passe par `.ln-d1211` ; les deux classes
//    nouvelles y sont définies.
//  ERFUNDENE DATEN : « P-Baustelle … », « P-Sakra … ».
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LnEingangTafel from "../components/LnEingangTafel.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { emptyBlock } from "../../../lib/woche.js";
import { lnKey } from "../logic.js";
import { postfachRechnen } from "../postfachLage.js";
import { LN_DESIGN_1211, lnDesign1211An, optionenBuendeln, baustelleLabelNorm, baustelleLabelSauber, gebuendeltPasst } from "../lnDesign1211.js";

const TAG_A = "28.09-04.10.26";
const TAG_B = "05.10-11.10.26";
const mkPers = () => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function block(titel, anr, kunde) {
  const b = emptyBlock();
  for (const d of [1, 3]) { b.titles[d] = titel; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde, anr }; }
  b.pers = [mkPers()];
  return b;
}
function welt(titel = ["P-Baustelle Nord", "P-Baustelle Sued"]) {
  const woche = (tag, monday) => ({ tag, monday,
    blocks: [block(titel[0], "A-N1", "P-Kunde Nord"), block(titel[1], "A-S1", "P-Kunde Sued")] });
  const WOCHEN = [woche(TAG_A, new Date(2026, 8, 28).toISOString()), woche(TAG_B, new Date(2026, 9, 5).toISOString())];
  const upLn = (o) => ({ fileId: `f-${o.st}-${o.wer}`, fname: "LN-Muster.pdf", ts: "2026-10-28T10:00:00.000Z", quelle: "sakra", baustelle: "", anr: "", ...o });
  const LN_STATE = {
    [lnKey(TAG_A, 0, 1)]: upLn({ st: "hochgeladen", wer: "P-Sakra C", von: "2026-09-29", bis: "2026-09-29", tage: [1], fname: "nord-kw40.pdf" }),
    [lnKey(TAG_A, 0, 3)]: upLn({ st: "geprueft", wer: "P-Sakra C", von: "2026-10-01", bis: "2026-10-01", tage: [3], fname: "nord-geprueft.pdf" }),
    [lnKey(TAG_A, 1, 1)]: upLn({ st: "hochgeladen", quelle: "mitarbeiter", wer: "P-Mitarbeiter A", von: "2026-09-29", bis: "2026-09-29", tage: [1], fname: "sued-ma.pdf" }),
    [lnKey(TAG_A, 1, 3)]: upLn({ st: "abgelehnt", quelle: "mitarbeiter", wer: "P-Mitarbeiter A", motiv: "unleserlich", von: "2026-10-01", bis: "2026-10-01", tage: [3], fname: "sued-abgelehnt.pdf" }),
    [lnKey(TAG_B, 0, 1)]: upLn({ st: "hochgeladen", quelle: "ln_manager", wer: "P-Buero B", von: "2026-10-06", bis: "2026-10-06", tage: [1], fname: "buero-kw41.pdf" }),
  };
  return postfachRechnen({ dokumente: [], lnState: LN_STATE, weeks: WOCHEN });
}
const karte = (k) => schalterLeserSetzen(() => k);
const zeige = (props) => renderToStaticMarkup(createElement(LnEingangTafel, props));
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const zeilen = (html) => html.split('data-testid="ln-eingang-zeile"').length - 1;
const chipTexte = (html, filterId) => {
  const m = new RegExp(`data-filter="${filterId}"[^>]*>(.*?)</div>`).exec(html);
  return m ? [...m[1].matchAll(/<span>([^<]*)<\/span>/g)].map((x) => x[1]) : null;
};
function mitSpeicher(merk, fn) {
  const vorher = globalThis.localStorage;
  Object.defineProperty(globalThis, "localStorage", { value: { getItem: (k) => (k in merk ? merk[k] : null), setItem: () => {}, removeItem: () => {} }, configurable: true, writable: true });
  try { return fn(); } finally { Object.defineProperty(globalThis, "localStorage", { value: vorher, configurable: true, writable: true }); }
}

// L'empreinte du balisage AUS, prise sur LnEingangTafel.jsx d'AVANT le hotfix
// (9147c747f6), avec la même horloge et le même jeu. Elle ne bouge que si la
// tafel elle-même change — ce banc le dirait alors à voix haute.
const AUS_EMPREINTE = "20b6c8587d1727c270993621db216c5586bc1392f2d7b52a69cf0226a9f6456d";

beforeAll(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-09T12:00:00Z")); });
afterAll(() => { vi.useRealTimers(); });
afterEach(() => { schalterLeserSetzen(null); });

describe("ln:design_1211 · ① AUS : la tafel d'hier, à l'octet", () => {
  it("carte vide : l'empreinte d'avant le hotfix, aucune classe nouvelle", () => {
    karte({});
    const w = welt();
    const html = zeige({ lesung: w.lesung, kaesten: w.kaesten });
    expect(lnDesign1211An()).toBe(false);
    expect(html).not.toContain("ln-d1211");
    expect(html).not.toContain("lnd-leer");
    expect(sha(html)).toBe(AUS_EMPREINTE);
  });

  it("AN doit être explicite : « aus », « ein », true, une carte qui jette = AUS", () => {
    const w = welt();
    karte({});
    const ref = zeige({ lesung: w.lesung, kaesten: w.kaesten });
    for (const v of ["aus", "ein", "AN", true, 1]) {
      karte({ [LN_DESIGN_1211]: v });
      expect(lnDesign1211An(), String(v)).toBe(false);
      expect(zeige({ lesung: w.lesung, kaesten: w.kaesten })).toBe(ref);
    }
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    expect(lnDesign1211An()).toBe(false);
    expect(zeige({ lesung: w.lesung, kaesten: w.kaesten })).toBe(ref);
  });
});

describe("ln:design_1211 · ② AN : la racine et les zustand vides, rien d'autre", () => {
  it("la racine porte ln-d1211 ; un zustand vide porte lnd-leer, un zustand plein non", () => {
    karte({ [LN_DESIGN_1211]: "an" });
    const w = welt();
    const html = zeige({ lesung: w.lesung, kaesten: w.kaesten });
    expect(html).toContain('class="lnp-liste ln-d1211" data-testid="ln-eingang"');
    expect(html).toMatch(/class="lnp-gruppe lnd-leer" data-testid="ln-eingang-zustand" data-zustand="in_korrektur"/);
    expect(html).toMatch(/class="lnp-gruppe" data-testid="ln-eingang-zustand" data-zustand="eingegangen"/);
    expect(html.split("lnd-leer").length - 1).toBe(html.split('data-zustand="').length - 1 - 3);   // 3 zustand pleins dans ce jeu
    // Les mots restent : le libellé, le satz ET la phrase « Kein Nachweis… » (masquée par la feuille, pas retirée).
    expect(html).toContain("Kein Nachweis im Zustand");
    expect(html).toContain("Zurückgegeben und erwartet eine neue Fassung.");
  });

  it("sans variantes de libellé : AN moins ses deux classes = AUS, à l'octet", () => {
    const w = welt();
    karte({});
    const aus = zeige({ lesung: w.lesung, kaesten: w.kaesten });
    karte({ [LN_DESIGN_1211]: "an" });
    const an = zeige({ lesung: w.lesung, kaesten: w.kaesten });
    expect(an).not.toBe(aus);
    expect(an.replace(/ ln-d1211/g, "").replace(/ lnd-leer/g, "")).toBe(aus);
    for (const g of ["baustelle", "kw", "keine"]) {
      const merk = { "app:modulnav:ln-eingang": JSON.stringify({ v: 1, filter: {}, gruppe: g, kw: null }) };
      karte({});
      const a = mitSpeicher(merk, () => zeige({ lesung: w.lesung, kaesten: w.kaesten }));
      karte({ [LN_DESIGN_1211]: "an" });
      const b = mitSpeicher(merk, () => zeige({ lesung: w.lesung, kaesten: w.kaesten }));
      expect(b.replace(/ ln-d1211/g, ""), g).toBe(a);
    }
  });
});

describe("ln:design_1211 · ③ chips Baustelle réunies à l'affichage", () => {
  const VARIANTEN = ["( P-X ) Nord", "(P-X)  nord"];

  it("le libellé rangé et la clé normalisée", () => {
    expect(baustelleLabelSauber("( FSG )MAINZ")).toBe("(FSG) MAINZ");
    expect(baustelleLabelSauber("( FSG ) Bf Lambrecht (Pfalz)")).toBe("(FSG) Bf Lambrecht (Pfalz)");
    expect(baustelleLabelNorm("( P-X ) Nord")).toBe(baustelleLabelNorm("(P-X)  nord"));
    expect(baustelleLabelNorm("P-Nord")).not.toBe(baustelleLabelNorm("P-Sued"));
    const o = optionenBuendeln([{ wert: "a", label: "( P-X ) Nord", anzahl: 2 }, { wert: "b", label: "(P-X) Nord", anzahl: 3 }, { wert: "c", label: "P-Y", anzahl: 1 }]);
    expect(o).toEqual([{ wert: "lnd:(p-x) nord", label: "(P-X) Nord", anzahl: 5 }, { wert: "lnd:p-y", label: "P-Y", anzahl: 1 }]);
    expect(gebuendeltPasst("p|a", { titel: "x" }, "k")).toBe(null);   // une valeur d'hier n'est pas jugée ici
  });

  it("AUS : deux chips ; AN : une seule, comptes additionnés", () => {
    const w = welt(VARIANTEN);
    karte({});
    const aus = chipTexte(zeige({ lesung: w.lesung, kaesten: w.kaesten }), "baustelle");
    karte({ [LN_DESIGN_1211]: "an" });
    const an = chipTexte(zeige({ lesung: w.lesung, kaesten: w.kaesten }), "baustelle");
    expect(aus).toEqual(["( P-X ) Nord", "(P-X)  nord"]);
    expect(an).toEqual(["(P-X) Nord"]);
  });

  it("le filtre de la chip réunie garde TOUTES les variantes ; une valeur d'hier filtre comme hier", () => {
    const w = welt(VARIANTEN);
    karte({ [LN_DESIGN_1211]: "an" });
    const alle = zeige({ lesung: w.lesung, kaesten: w.kaesten });
    const gefiltert = mitSpeicher({ "app:modulnav:ln-eingang": JSON.stringify({ v: 1, filter: { baustelle: ["lnd:(p-x) nord"] }, gruppe: "keine", kw: null }) },
      () => zeige({ lesung: w.lesung, kaesten: w.kaesten }));
    expect(zeilen(alle)).toBe(5);
    expect(zeilen(gefiltert)).toBe(5);
    expect(gefiltert).toContain("nord-kw40.pdf");
    expect(gefiltert).toContain("sued-ma.pdf");
    const eineVariante = mitSpeicher({ "app:modulnav:ln-eingang": JSON.stringify({ v: 1, filter: { baustelle: ["lnd:p-y"] }, gruppe: "keine", kw: null }) },
      () => zeige({ lesung: w.lesung, kaesten: w.kaesten }));
    expect(zeilen(eineVariante)).toBe(0);
    // AUS, la valeur d'hier (l'identité « titre|A-Nummer ») : une seule variante, comme avant.
    karte({});
    const w2 = welt();
    const nord = mitSpeicher({ "app:modulnav:ln-eingang": JSON.stringify({ v: 1, filter: { baustelle: ["p-baustelle nord|a-n1"] }, gruppe: "keine", kw: null }) },
      () => zeige({ lesung: w2.lesung, kaesten: w2.kaesten }));
    expect(zeilen(nord)).toBe(3);
    expect(nord).not.toContain("sued-ma.pdf");
  });
});

describe("ln:design_1211 · ④ la feuille reste bornée à la racine", () => {
  const CSS = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ln/lnDesign1211.css"), "utf8");
  it("chaque sélecteur passe par .ln-d1211", () => {
    const sansCommentaires = CSS.replace(/\/\*[\s\S]*?\*\//g, "");
    const selecteurs = [...sansCommentaires.matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim()).filter((s) => !s.startsWith("@"));
    expect(selecteurs.length).toBeGreaterThan(40);
    for (const groupe of selecteurs) for (const s of groupe.split(/,(?![^(]*\))/)) expect(s, s).toMatch(/\.ln-d1211\b/);
  });
  it("les deux classes nouvelles sont stylées", () => {
    expect(CSS).toMatch(/\.ln-d1211\s*\{/);
    expect(CSS).toMatch(/\.lnd-leer\b[^{]*\{/);
    const jsx = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ln/components/LnEingangTafel.jsx"), "utf8");
    expect(jsx).toContain('import "../lnDesign1211.css"');
  });
});
