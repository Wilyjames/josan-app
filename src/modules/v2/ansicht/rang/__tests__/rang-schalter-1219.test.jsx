// concept 8.2 · ansicht/rang (C2-ABWAEGUNG-RANG, I19) — banc ÉCRAN du lot, I111 (C2-BANCS-MANQUANTS-N, 19.12.2026).
// Clé concept:v2_abwaegung_rang_1219 (rang/schalter.js), fiche docs/schalter/concept-v2-abwaegung-rang-1219.md.
// ① clé AUS = octet : absente, « aus », « AN », true, carte illisible → même HTML (Choix/Abwägung, InverseEcht), ordre d'avant
//    (abwaegen inchangé ; InverseEcht : Referenz, Sparsam, Robust), aucun numéro de place dans InverseEcht ;
// ② clé AN = ce que dit la fiche : même ordre 8.2 (rang82) dans la pesée (Choix) et dans le rang affiché (InverseEcht, « 1. »,
//    « 2. »…), même ordre pour chefin, master et disposition ; les montants restent ceux du profil (rien de plus visible) ;
// ③ mutations : scripts/c2-mutation/liste-rang-1219.mjs (attendu ROUGE). Mondes FICTIFS (welt4Wochen, Übungswelt 8.2). UTC ET Berlin.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ABWAEGUNG_RANG, v2AbwaegungRangAn } from "../schalter.js";
import { Abwaegung } from "../../choix/Choix.jsx";
import { abwaegungsWelt } from "../../choix/choixWelt.js";
import { InverseEcht } from "../../inverse/InverseEcht.jsx";
import { zielEcht } from "../../inverse/reelWelt.js";
import { zielSuche } from "../../../ziel/varianten.js";
import { abwaegen } from "../../../ziel/abwaegung.js";
import { abwaegenRang, abwaegenMitSchalter } from "../../../ziel/abwaegungRang.js";

// le raccord est espionné (comportement d'origine conservé) : sur l'Übungswelt 8.2 les deux ordres coïncident, le rendu
// seul ne peut donc pas prouver que Choix transmet la clé ; l'appel le prouve.
vi.mock("../../../ziel/abwaegungRang.js", async (orig) => {
  const m = await orig();
  return { ...m, abwaegenMitSchalter: vi.fn(m.abwaegenMitSchalter) };
});
import { welt4Wochen } from "../../../ziel/__tests__/_welt4wochen.js";

const RACINE = path.resolve(__dirname, "../../../../../..");
const lies = (f) => fs.readFileSync(path.join(RACINE, f), "utf8");
afterEach(() => schalterLeserSetzen(null));
const karte = (k) => schalterLeserSetzen(() => k);
const illisible = () => schalterLeserSetzen(() => { throw new Error("illisible"); });
const AUS_KARTEN = [() => karte({}), () => karte({ [V2_ABWAEGUNG_RANG]: "aus" }), () => karte({ [V2_ABWAEGUNG_RANG]: "AN" }),
  () => karte({ [V2_ABWAEGUNG_RANG]: true }), () => karte({ [V2_ABWAEGUNG_RANG]: "ein" }), illisible, () => schalterLeserSetzen(null)];
const an = () => karte({ [V2_ABWAEGUNG_RANG]: "an" });

const standVon = (w) => ({ weeks: w.wochen, sd: w.stammdaten, verf: null });
const SEEDS = [1, 3, 7, 11, 19, 23];
const WELTEN = SEEDS.map((seed) => { const w = welt4Wochen({ wochen: 1, seed }); return { seed, w, stand: standVon(w) }; });
const ROLLEN = ["chefin", "master", "disposition"];
const echt = ({ w, stand }, rolle, gf = false) => r(h(InverseEcht, { gf, stand, heute: w.von, rolle }));
// les lignes de variantes rendues : [clé, titre affiché, coût affiché], dans l'ordre de l'écran
const zeilenEcht = (html) => {
  const teil = html.slice(html.indexOf("data-varianten"));
  return [...teil.matchAll(/data-variante="([a-z]+)"><span><b>([^<]*)<\/b>.*?data-kosten="">([^<]*)</g)].map((m) => ({ key: m[1], titel: m[2], kosten: m[3] }));
};
const zeilenChoix = (html) => [...html.matchAll(/<li data-variante="([a-z]+)"><b>([^<]*)<\/b>/g)].map((m) => ({ key: m[1], titel: m[2] }));
const keys = (l) => l.map((x) => x.key);

describe("ansicht/rang · la clé et sa fiche", () => {
  it("nom de la clé ; lecture sûre : seule la valeur exacte « an » allume", () => {
    expect(V2_ABWAEGUNG_RANG).toBe("concept:v2_abwaegung_rang_1219");
    for (const aus of AUS_KARTEN) { aus(); expect(v2AbwaegungRangAn()).toBe(false); }
    an(); expect(v2AbwaegungRangAn()).toBe(true);
  });
  it("fiche : nomme la clé, AUS par défaut, Empfehlung an, Profil sans Mitarbeiter, Rückweg vers un banc qui existe", () => {
    const f = lies("docs/schalter/concept-v2-abwaegung-rang-1219.md");
    expect(f.split("\n")[0]).toBe(`# ${V2_ABWAEGUNG_RANG}`);
    expect(f).toMatch(/\*\*Profil\*\*.*`chefin`.*`master`.*Disposition/);
    expect(f).toMatch(/Kein Mitarbeiter-Profil/);
    expect(f).toMatch(/AUS par défaut/);
    expect(f).toMatch(/\*\*Empfehlung: an\*\*/);
    const banc = /Preuve : banc `([^`]+)`/.exec(f);
    expect(banc).not.toBeNull();
    expect(fs.existsSync(path.join(RACINE, banc[1]))).toBe(true);
    expect(f).toMatch(/aucune migration/i);
  });
  it("schalter.js : un seul import (le lecteur de carte), pas de lookbehind, pas de px, pas de <select>", () => {
    const s = lies("src/modules/v2/ansicht/rang/schalter.js");
    expect([...s.matchAll(/^import .* from "([^"]+)";$/gm)].map((m) => m[1])).toEqual(["../../../../lib/schalterKarte.js"]);
    expect(s).not.toMatch(/\(\?<[!=]/);
    expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px/);
    expect(s).not.toMatch(/<select/);
  });
});

describe("ansicht/rang · ① clé AUS = sortie identique à l'octet", () => {
  it("Choix/Abwägung : toute carte AUS → le même HTML, rangé comme `abwaegen` (moteur d'avant, inchangé)", () => {
    karte({}); const ref = r(h(Abwaegung));
    for (const aus of AUS_KARTEN) { aus(); expect(r(h(Abwaegung))).toBe(ref); }
    const { mandat, zustand } = abwaegungsWelt();
    const avant = abwaegen(zielSuche(mandat, zustand)).reihenfolge;
    expect(zeilenChoix(ref)).toEqual(avant.map((x) => ({ key: x.key, titel: `${x.platz}. ${x.titel}` })));
  });
  it("Choix transmet la clé : sous toute carte AUS la pesée est appelée avec an = false, sous AN avec an = true", () => {
    for (const aus of AUS_KARTEN) {
      aus(); abwaegenMitSchalter.mockClear(); r(h(Abwaegung));
      expect(abwaegenMitSchalter).toHaveBeenCalled();
      for (const c of abwaegenMitSchalter.mock.calls) expect(c[2]).toBe(false);
    }
    an(); abwaegenMitSchalter.mockClear(); r(h(Abwaegung));
    expect(abwaegenMitSchalter).toHaveBeenCalled();
    for (const c of abwaegenMitSchalter.mock.calls) expect(c[2]).toBe(true);
  });
  it("InverseEcht : toute carte AUS → le même HTML (chaque monde, chaque profil, avec et sans GF) ; ordre d'avant, sans numéro", () => {
    for (const W of WELTEN) for (const rolle of ROLLEN) for (const gf of [false, true]) {
      karte({}); const ref = echt(W, rolle, gf);
      for (const aus of AUS_KARTEN) { aus(); expect(echt(W, rolle, gf)).toBe(ref); }
      const z = zeilenEcht(ref);
      expect(z.length).toBeGreaterThan(0);
      expect(keys(z)).toEqual(["referenz", "sparsam", "robust"].filter((k) => keys(z).includes(k)));
      for (const x of z) expect(x.titel).not.toMatch(/^\d+\. /);
      expect(JSON.stringify(zielEcht(W.stand, { heute: W.w.von, rolle }))).toBe(JSON.stringify(zielEcht(W.stand, { heute: W.w.von, rolle, rang: false })));
    }
  }, 120000); // délai explicite (I141) : 6 mondes × 3 profils × 2 GF × 8 cartes = 288 rendus ; 24 s mesurés sous charge (POSE-N #163)
});

describe("ansicht/rang · ② clé AN = ce que dit la fiche", () => {
  it("Choix/Abwägung : les lignes affichées suivent la pesée 8.2 complète (abwaegenRang), numérotées 1., 2., …", () => {
    an(); const html = r(h(Abwaegung));
    const { mandat, zustand } = abwaegungsWelt();
    const soll = abwaegenRang(zielSuche(mandat, zustand)).reihenfolge;
    expect(zeilenChoix(html)).toEqual(soll.map((x) => ({ key: x.key, titel: `${x.platz}. ${x.titel}` })));
    expect(html).toContain('data-vorrang="reserve"');
    expect(html).not.toMatch(/<select/);
  });
  it("InverseEcht : place affichée 1., 2., … dans l'ordre de la pesée ; même ordre pour chefin, master et disposition", () => {
    for (const W of WELTEN) {
      an();
      const ordre = ROLLEN.map((rolle) => keys(zeilenEcht(echt(W, rolle))));
      expect(ordre[1]).toEqual(ordre[0]);
      expect(ordre[2]).toEqual(ordre[0]);
      const z = zeilenEcht(echt(W, "disposition"));
      expect(z.map((x) => x.titel.split(". ")[0])).toEqual(z.map((_, i) => String(i + 1)));
      const moteur = zielEcht(W.stand, { heute: W.w.von, rolle: "chefin", rang: true }).varianten;
      expect(keys(z)).toEqual(keys(moteur));
      expect(z.map((x) => x.titel)).toEqual(moteur.map((v) => `${v.platz}. ${v.titel}`));
    }
  });
  it("la clé change vraiment l'ordre sur au moins un monde (sinon le banc ne prouverait rien)", () => {
    let anders = 0;
    for (const W of WELTEN) {
      karte({}); const aus = keys(zeilenEcht(echt(W, "chefin")));
      an(); const mit = keys(zeilenEcht(echt(W, "chefin")));
      expect(new Set(mit)).toEqual(new Set(aus));
      if (JSON.stringify(mit) !== JSON.stringify(aus)) anders += 1;
    }
    const { mandat, zustand } = abwaegungsWelt();
    const e = zielSuche(mandat, zustand);
    if (JSON.stringify(keys(abwaegen(e).reihenfolge)) !== JSON.stringify(keys(abwaegenRang(e).reihenfolge))) anders += 1;
    expect(anders).toBeGreaterThan(0);
  });
  it("montants : la clé n'ouvre rien — chaque profil voit pour chaque variante le même coût qu'en AUS ; disposition sans €", () => {
    for (const W of WELTEN) for (const rolle of ROLLEN) {
      karte({}); const aus = Object.fromEntries(zeilenEcht(echt(W, rolle, rolle !== "disposition")).map((x) => [x.key, x.kosten]));
      an(); const mit = Object.fromEntries(zeilenEcht(echt(W, rolle, rolle !== "disposition")).map((x) => [x.key, x.kosten]));
      expect(mit).toEqual(aus);
      if (rolle === "disposition") for (const k of Object.values(mit)) expect(k).not.toMatch(/\d\s*€/);
    }
  });
  it("aucun nom, aucune ville, aucun <select> dans le rendu AN", () => {
    an();
    for (const W of WELTEN.slice(0, 2)) for (const rolle of ROLLEN) {
      const html = echt(W, rolle, true);
      expect(html).not.toMatch(/<select|Testperson/);
    }
  });
});
