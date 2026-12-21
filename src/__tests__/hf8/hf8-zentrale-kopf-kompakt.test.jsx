// ============================================================
//  HF8 (17.11.2026, DIAG) — L'EN-TÊTE « RESSORT » DES ZENTRALEN, COMPACT.
//  Propriétaire (via M6) : l'en-tête sombre « Ressort » (ModulKopf sous
//  ui:zentrale_kopf) coupe l'écran en deux (LnZentrale.jsx l.60, et toutes les
//  Zentralen). Il doit aller EN HAUT, avant la recherche, sans bande pleine
//  largeur au milieu.
//  Clé ui:zentrale_kopf_kompakt, livrée AUS.
//   ① la clé et son lecteur (AUS par défaut, « an » seulement) ;
//   ② AUS : le rendu est celui du gel 8b2c35a640, octet pour octet ;
//   ③ AN : un seul attribut data-kompakt sur l'en-tête des 6 Zentralen
//      (Fuhrpark, Personal, Lohn, Controlling, LN, Dokumentation) ; aucun
//      texte, aucun ordre changé ; les autres ModulKopf ne bougent pas ;
//      la clé seule n'allume rien (sans ui:zentrale_kopf, pas d'en-tête) ;
//   ④ la CSS : chaque règle est sous [data-kompakt], pas de fond, pas de
//      bande, une ligne ; clair, sombre et téléphone ;
//   ⑤ la place : l'en-tête reste le PREMIER enfant de la Zentrale, avant la
//      recherche (LN : avant la ligne Ordnung ; ailleurs : avant suchKopf).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as K from "../../modules/gemeinsam/zentraleKopfKompakt.js";
import ZentraleKopf from "../../modules/gemeinsam/ZentraleKopf.jsx";
import ModulKopf from "../../modules/gemeinsam/ModulKopf.jsx";
import LnZentrale from "../../modules/ln/components/LnZentrale.jsx";

afterEach(() => _readFromFuerBank(null));
const KLEF = "ui:zentrale_kopf_kompakt";
const ROOT = new URL("../../../", import.meta.url).pathname;
const src = (p) => readFileSync(ROOT + p, "utf8");
const GEL = JSON.parse(readFileSync(new URL("./gel-rendu.json", import.meta.url), "utf8"));   // rendu AU GEL 8b2c35a640, avec ui:zentrale_kopf = an
const BOX = { key: "b1", title: "Kusel Bf", von: "2026-11-16", bis: "2026-11-16", anzahlTage: 1, kunde: "InfraGo", anr: "A-9001", uhrzeit: "14:00-22:00", sakra: "Sakra X", needsLn: true, team: [] };
const R = {
  zentraleKopf: () => renderToStaticMarkup(createElement(ZentraleKopf, { anker: "lohn-zentrale", titel: "Lohn & Gehalt" })),
  lnZentrale: () => renderToStaticMarkup(createElement(LnZentrale, { boxen: [BOX], lnState: {} })),
  modulKopf: () => renderToStaticMarkup(createElement(ModulKopf, { anker: "projekte", ueber: "Ressort", titel: "Projekte", satz: "3 von 8 erledigt", kennzahl: { wert: "2", label: "offen" }, aktionen: [{ text: "Neu", anker: "pj.neu" }] })),
};
const ohne = (h) => h.split(' data-kompakt=""').join("");

describe("HF8 ① la clé, livrée AUS", () => {
  it("le nom de la clé", () => expect(K.ZENTRALE_KOPF_KOMPAKT).toBe(KLEF));
  it("AUS : carte vide, clé absente, « ein », « aus » → faux ; « an » → vrai", () => {
    for (const k of [null, {}, { [KLEF]: "ein" }, { [KLEF]: "aus" }]) { _readFromFuerBank(k); expect(K.zentraleKopfKompaktAn()).toBe(false); }
    _readFromFuerBank({ [KLEF]: "an" }); expect(K.zentraleKopfKompaktAn()).toBe(true);
  });
});

describe("HF8 ② AUS : le gel, octet pour octet", () => {
  for (const carte of [{ "ui:zentrale_kopf": "an" }, { "ui:zentrale_kopf": "an", [KLEF]: "aus" }]) {
    it(`carte ${JSON.stringify(carte)}`, () => {
      _readFromFuerBank(carte);
      for (const n of Object.keys(R)) expect(R[n](), n).toBe(GEL[n]);
    });
  }
  it("sans ui:zentrale_kopf : aucun en-tête, comme au gel", () => {
    _readFromFuerBank({});
    expect(R.zentraleKopf()).toBe("");
    expect(R.lnZentrale()).not.toContain("mod-kopf");
  });
});

describe("HF8 ③ AN : un attribut, rien d'autre", () => {
  const AN = { "ui:zentrale_kopf": "an", [KLEF]: "an" };
  it("ZentraleKopf (Fuhrpark, Personal, Lohn, Controlling, Dokumentation) porte data-kompakt", () => {
    _readFromFuerBank(AN);
    const h = R.zentraleKopf();
    expect(h.startsWith('<header class="mod-kopf" data-anker="lohn-zentrale.kopf" data-kompakt="">')).toBe(true);
    expect(ohne(h)).toBe(GEL.zentraleKopf);
  });
  it("LnZentrale : l'en-tête porte data-kompakt, le reste est le gel", () => {
    _readFromFuerBank(AN);
    const h = R.lnZentrale();
    expect(h).toContain('<header class="mod-kopf" data-anker="ln-zentrale.kopf" data-kompakt="">');
    expect(h.split("data-kompakt").length - 1).toBe(1);
    expect(ohne(h)).toBe(GEL.lnZentrale);
  });
  it("les autres ModulKopf (Projekte, Material, …) ne bougent pas", () => {
    _readFromFuerBank(AN);
    expect(R.modulKopf()).toBe(GEL.modulKopf);
  });
  it("la clé seule n'allume rien : sans ui:zentrale_kopf, pas d'en-tête", () => {
    _readFromFuerBank({ [KLEF]: "an" });
    expect(R.zentraleKopf()).toBe("");
    expect(R.lnZentrale()).not.toContain("mod-kopf");
  });
});

describe("HF8 ④ la CSS, seulement sous [data-kompakt]", () => {
  const css = src("src/modules/gemeinsam/zentraleKopfKompakt.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const selecteurs = [...css.matchAll(/([^{}@]+)\{[^{}]*\}/g)].map((m) => m[1].trim()).filter((s) => s && !/^(from|to|\d+%)$/.test(s));
  it("chaque sélecteur est sous .mod-kopf[data-kompakt]", () => {
    expect(selecteurs.length).toBeGreaterThan(5);
    for (const s of selecteurs) for (const t of s.split(",")) expect(t, t).toMatch(/\.mod-kopf\.mod-kopf\[data-kompakt\]/);
  });
  it("pas de bande : fond, ombre et filet décoratif retirés", () => {
    expect(css).toMatch(/background:\s*none\s*!important/);
    expect(css).toMatch(/box-shadow:\s*none\s*!important/);
    expect(css).toMatch(/::after[^{]*\{[^}]*display:\s*none\s*!important/);
  });
  it("une ligne : texte en rangée, titre et phrase côte à côte", () => {
    expect(css).toMatch(/\.mod-kopf-text[^{]*\{[^}]*display:\s*flex\s*!important[^}]*flex-direction:\s*row/);
  });
  it("sombre et téléphone", () => {
    expect(css).toMatch(/\[data-theme=dark\][^{]*\.mod-kopf\.mod-kopf\[data-kompakt\]/);
    expect(css).toMatch(/@media\s*\(max-width:\s*640px\)/);
  });
  it("la feuille est chargée par ModulKopf", () => {
    expect(src("src/modules/gemeinsam/ModulKopf.jsx")).toContain('import "./zentraleKopfKompakt.css";');
  });
});

describe("HF8 ⑤ la place : en haut, avant la recherche", () => {
  it("LN : l'en-tête est le premier enfant de .lnz, avant la ligne Ordnung (KW · Baustelle · Suche)", () => {
    _readFromFuerBank({ "ui:zentrale_kopf": "an", [KLEF]: "an" });
    const h = R.lnZentrale();
    expect(h.indexOf('<div class="lnz rf-ln-eingang" data-anker="ln.zentrale"><header class="mod-kopf"')).toBe(0);
    expect(h.indexOf("mod-kopf")).toBeLessThan(h.indexOf("lnz-ordnung"));
  });
  it("les 5 autres : ZentraleKopf passe AVANT la recherche", () => {
    expect(src("src/modules/fuhrpark/suche/FuhrparkSuche.jsx")).toMatch(/<ZentraleKopf anker="fuhrpark-zentrale"/);
    expect(src("src/modules/verwaltung/components/VerwaltungBereich.jsx")).toMatch(/<ZentraleKopf anker="personal-zentrale" titel="Personal" \/>\{suchKopf\}/);
    expect(src("src/modules/statistik/components/StatistikBereich.jsx")).toMatch(/<ZentraleKopf anker="controlling-zentrale" titel="Controlling" \/><SucheKopf/);
    expect(src("src/modules/lohn/components/LohnBereich.jsx")).toMatch(/<ZentraleKopf anker="lohn-zentrale"/);
    expect(src("src/modules/dokumentation/components/DokumentationBereich.jsx")).toMatch(/<ZentraleKopf anker="dokumentation-zentrale"/);
  });
  it("ZentraleKopf et LnZentrale passent la clé à ModulKopf", () => {
    expect(src("src/modules/gemeinsam/ZentraleKopf.jsx")).toContain("kompakt={zentraleKopfKompaktAn()}");
    expect(src("src/modules/ln/components/LnZentrale.jsx")).toContain("kompakt={zentraleKopfKompaktAn()}");
  });
});
