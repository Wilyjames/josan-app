// ============================================================
//  css:v2_lage_seite_1221 et fix:v2_lage_quellen_doppelt_1221 (K-LAGE-CSS, compte 3, 21.12.2026) — le banc PUR (sans
//  navigateur ; la mesure Chromium est lage-seite-1221-chromium.test.js).
//  ① AUS À L'OCTET : la référence = le même écran, les deux clés ABSENTES, dans le même processus ; « aus », « AN », « »,
//     `true`, un lecteur qui lève lui sont égaux à l'octet, sur la copie ET sur une lecture réelle (doublon compris) ;
//     preuve pure : AUS → seiteStilDazu() null, quellenVolet() rend l'élément reçu, quellenOhneDoppel() le même tableau ;
//  ② AN : la feuille posée une fois ; « Quellen: N gelesen » repliable ; la source NON lue reste hors du repli ;
//  ③ le doublon : « Fahrzeuge » + « fahrzeuge » → une seule entrée ; « gelesen » seulement si les deux le sont ;
//  ④ la feuille : jetons seulement (aucun px hors 1px, var(--fs-*) pour les tailles), barres fines aux jetons ;
//  ⑤ contre-épreuves : AN ≠ référence ; un octet changé rougit.
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { LageVollAnsicht } from "../V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT } from "../kopie.js";
import { SEITE_CSS, V2_LAGE_SEITE, seiteStilDazu, quellenVolet } from "../seite1221.jsx";
import { V2_LAGE_QUELLEN_DOPPELT, quellenOhneDoppel, INTERN_ZU_APP } from "../quellenDoppelt1221.js";

afterEach(() => schalterLeserSetzen(null));
const S = V2_LAGE_SEITE, D = V2_LAGE_QUELLEN_DOPPELT;
const BASIS = { "concept:v2_lage_komplett_1219": "an", "concept:v2_quellen_1218": "an", "concept:v2_lage_kopf_details_1218": "an", "concept:v2_echte_daten_1217": "an" };
const Q = { Wochenplan: "gelesen", Stammdaten: "gelesen", Fahrzeuge: "gelesen", "Führerscheine": "nicht gelesen", fahrzeuge: "gelesen" };
const echt = () => ({ verdikte: kopieVerdikte().map((v) => ({ ...v, baustelle: "Bergfeld Nord (erfunden)", quellen: { ...Q } })), kopie: false, jetzt: KOPIE_JETZT, bis: null, stand: "2026-12-21", kopf: null, quellen: { Wochenplan: "gelesen" } });
const kopie = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: "2026-12-14", kopf: null, quellen: {} });
const bild = (karte, quelle) => { schalterLeserSetzen(() => karte); return r(h(LageVollAnsicht, { heute: "2026-12-16", kette: null, quelle, einsaetze: null, dossierAn: true })); };
const ohneLeser = (quelle) => { schalterLeserSetzen(() => { throw new Error("Leser kaputt"); }); return r(h(LageVollAnsicht, { heute: "2026-12-16", kette: null, quelle, einsaetze: null, dossierAn: true })); };

describe("① AUS à l'octet", () => {
  for (const [name, quelle] of [["echt", echt], ["kopie", kopie]]) for (const basis of [{}, BASIS]) {
    it(`${name} · ${Object.keys(basis).length ? "clés V2 AN" : "aucune clé"}`, () => {
      const ref = bild({ ...basis }, quelle());
      for (const w of ["aus", "AN", "", true, "an "]) expect(bild({ ...basis, [S]: w, [D]: w }, quelle()), `valeur ${JSON.stringify(w)}`).toBe(ref);
      if (!Object.keys(basis).length) expect(ohneLeser(quelle())).toBe(ref);
      expect(ref).not.toContain("data-v2l-seite-stil");
      expect(ref).not.toContain("data-v2l-quellen-zusammen");
    });
  }
  it("preuve pure", () => {
    const alt = h("i", null, "x"), l = [{ k: "fahrzeuge", s: "gelesen" }];
    expect(seiteStilDazu({ an: () => false })).toBe(null);
    expect(quellenVolet(l, null, alt, { an: () => false })).toBe(alt);
    expect(quellenOhneDoppel(l, { an: () => false })).toBe(l);
  });
  it("AUS : le doublon reste tel quel (l'écran d'avant)", () => {
    const html = bild({ ...BASIS }, echt());
    expect(html).toContain("Fahrzeuge: gelesen");
    expect(html).toContain("fahrzeuge: gelesen");
  });
});

describe("② AN : sources repliées", () => {
  it("la feuille une fois, le repli, la source non lue visible", () => {
    const html = bild({ ...BASIS, [S]: "an", [D]: "an" }, echt());
    expect(html.match(/data-v2l-seite-stil/g)).toHaveLength(1);
    expect(html).toMatch(/<details class="v2ls-quellen" data-v2l-quellen-zusammen=""><summary>Quellen: 3 gelesen<span> · 1 nicht gelesen<\/span><\/summary>/);
    const offen = html.split("data-v2l-quellen-offen")[1] || "";
    expect(offen).toContain("Führerscheine: nicht gelesen");
    expect(offen.split("</div>")[0]).not.toContain(": gelesen");
  });
  it("⑤ contre-épreuve : AN ≠ référence ; un octet changé rougit", () => {
    const ref = bild({ ...BASIS }, echt());
    expect(bild({ ...BASIS, [S]: "an" }, echt())).not.toBe(ref);
    expect(bild({ ...BASIS, [D]: "an" }, echt())).not.toBe(ref);
    expect(ref.replace("Fahrzeuge", "Fahrzeugf")).not.toBe(ref);
  });
});

describe("③ le doublon des sources", () => {
  const an = { an: () => true };
  it("une seule entrée, au nom de l'app, à la place de la première", () => {
    expect(quellenOhneDoppel([{ k: "Fahrzeuge", s: "gelesen" }, { k: "Wochenplan", s: "gelesen" }, { k: "fahrzeuge", s: "gelesen" }], an))
      .toEqual([{ k: "Fahrzeuge", s: "gelesen" }, { k: "Wochenplan", s: "gelesen" }]);
  });
  it("« gelesen » seulement si les deux le sont (une source non lue n'est jamais cachée)", () => {
    expect(quellenOhneDoppel([{ k: "Fahrzeuge", s: "gelesen" }, { k: "fahrzeuge", s: "nicht gelesen" }], an)).toEqual([{ k: "Fahrzeuge", s: "nicht gelesen" }]);
    expect(quellenOhneDoppel([{ k: "fahrzeuge", s: "nicht gelesen" }, { k: "Fahrzeuge", s: "gelesen" }], an)).toEqual([{ k: "Fahrzeuge", s: "nicht gelesen" }]);
  });
  it("la clé interne seule prend le nom de l'app ; les quatre autres moteurs aussi", () => {
    expect(quellenOhneDoppel(Object.keys(INTERN_ZU_APP).map((k) => ({ k, s: "gelesen" })), an).map((x) => x.k)).toEqual(["Fahrzeuge", "Führerscheine", "Unterkünfte", "Material", "Vertretungsplan"]);
  });
  it("AN dans l'écran : « fahrzeuge » n'apparaît plus", () => {
    const html = bild({ ...BASIS, [D]: "an" }, echt());
    expect(html).toContain("Fahrzeuge: gelesen");
    expect(html).not.toContain("fahrzeuge: gelesen");
  });
});

describe("④ la feuille : jetons de l'app seulement", () => {
  it("aucun px hors 1px ; tailles de texte en var(--fs-*) ; barres fines aux jetons", () => {
    expect(SEITE_CSS.match(/\d*\.?\d+px/g).every((x) => x === "1px")).toBe(true);
    for (const m of SEITE_CSS.matchAll(/font-size:([^;}]+)/g)) expect(m[1]).toMatch(/^var\(--fs-/);
    expect(SEITE_CSS).toContain("scrollbar-width:thin;scrollbar-color:var(--linie) var(--flaeche)");
    expect(SEITE_CSS).toMatch(/max-height:calc\(100dvh/);
  });
});
