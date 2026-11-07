// 27.10.2026 · R3.2 F3 — décision du propriétaire : le report vaut jusqu'au 31.03 inclus, il tombe le 01.04 (dates de ce banc décalées d'autant).
// ============================================================
//  n°215 — QUATRE NOMBRES SUR UNE LIGNE, ET ILS NE S'ADDITIONNAIENT PAS.
//
//  RÉFÉRENCE 1 — l'écran, mot pour mot (`Urlaub-Verwaltung`) :
//    « Anspruch-Standard: Vollzeit 24 · Teilzeit 12 Tage (aus dem Vertrag,
//      von Hand änderbar). »
//
//  RÉFÉRENCE 2 — LE MODULE S'ÉTAIT DÉJÀ DONNÉ LA RÈGLE, trois fonctions plus
//  haut (`verwaltung/logic.js`, correction du 06.08) :
//    « Un solde négatif inventé est pire qu'un solde absent : on le croit. »
//
//  MESURÉ EN PRODUCTION le 17.08.2026, profil Administrator, tableau général
//  de l'Urlaub-Verwaltung — 69 lignes, dont :
//
//    Alain Pierre Nguemnang   ANSPRUCH 0 · GENOMMEN 0 · ÜBERTRAG 0 · REST 12
//    T14-MA-B                 ANSPRUCH 0 · GENOMMEN 5 · ÜBERTRAG 0 · REST −5
//
//  DEUX VISAGES D'UN MÊME DÉFAUT :
//   (1) `0 + 0 − 0` affiché `12` — la colonne REST dérivait bien le droit du
//       contrat (correction du 06.08), la colonne ANSPRUCH affichait la valeur
//       BRUTE. La correction avait réparé une cellule et laissé sa voisine.
//   (2) quand AUCUN droit ne se dérive (`urlaubsAnspruchStandard` → `null` :
//       ni Vollzeit ni Teilzeit), le reste tombe en NÉGATIF et s'affiche en
//       rouge — une dette inventée sur le droit d'un salarié.
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT : `urlaubAnspruchAnzeige`
//  existe, est IMPORTÉE dans ce fichier, est utilisée par la fiche
//  individuelle 70 lignes plus haut… et le tableau ne l'appelait pas.
//  Deux rendus du même fait, dans un seul fichier.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  urlaubRest, urlaubRestAnzeige, urlaubAnspruchAnzeige, uebertragVerfaelltAm,
} from "../logic.js";
import { urlaubsAnspruchStandard } from "../../../lib/vertrag.js";

const NOW = new Date("2026-08-17T12:00:00");
// Le compte de `T14-MA-B` tel qu'il est en production : cinq jours pris,
// AUCUN Anspruch saisi à la main.
const konto = (o = {}) => ({ genommen: 5, jahr: 2026, ...o });

// ---------------------------------------------------------------
//  ÉTAGE 1 — UNIT : « je ne sais pas » est une réponse.
// ---------------------------------------------------------------
describe("n215 · UNIT — un solde sans droit connu ne s'invente pas", () => {

  it("sans droit dérivable, le solde est INCONNU — pas −5", () => {
    const r = urlaubRestAnzeige(konto(), NOW, null);
    expect(r.unbekannt, "c est tout le defaut : l ecran affichait -5").toBe(true);
    expect(r.wert, "le nombre reste disponible pour qui calcule").toBe(-5);
  });

  it("avec un droit dérivé du contrat, le solde est un vrai solde", () => {
    expect(urlaubRestAnzeige(konto(), NOW, 12)).toEqual({ wert: 7, unbekannt: false });
    expect(urlaubRestAnzeige(konto(), NOW, 24)).toEqual({ wert: 19, unbekannt: false });
  });

  it("un Anspruch SAISI À LA MAIN prime, même s'il vaut zéro", () => {
    // Zéro saisi est une DÉCISION ; zéro par défaut est une ignorance.
    const r = urlaubRestAnzeige(konto({ anspruch: 0 }), NOW, null);
    expect(r.unbekannt, "quelqu un a tranche : ce n est plus inconnu").toBe(false);
    expect(r.wert).toBe(-5);
  });

  it("une chaîne vide n'est pas une saisie", () => {
    expect(urlaubRestAnzeige(konto({ anspruch: "  " }), NOW, null).unbekannt).toBe(true);
    expect(urlaubRestAnzeige(konto({ anspruch: "12" }), NOW, null))
      .toEqual({ wert: 7, unbekannt: false });
  });

  it("`urlaubRest` garde son contrat : un NOMBRE, toujours", () => {
    // On n'a rien cassé pour les appelants qui calculent.
    expect(urlaubRest(konto(), NOW, 12)).toBe(7);
    expect(urlaubRest(konto(), NOW, null)).toBe(-5);
  });

  it("le Übertrag encore valable entre dans le solde, et se dit valable", () => {
    const avant = new Date("2026-03-31T12:00:00");
    expect(urlaubRestAnzeige(konto({ uebertrag: 3 }), avant, 12).wert).toBe(10);
  });

  it("le 30.03 le Übertrag est déjà tombé — la date de la maison, pas une autre", () => {
    expect(uebertragVerfaelltAm(2026)).toBe("2026-04-01");
    const le30 = new Date("2026-04-01T00:00:00");
    expect(urlaubRestAnzeige(konto({ uebertrag: 3 }), le30, 12).wert).toBe(7);
  });

  // La table de vérité du contrat -> droit, telle que le n°64 l'a fixée.
  it("le contrat décide du droit — et trois familles n'en donnent aucun", () => {
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit_168" })).toBe(24);
    expect(urlaubsAnspruchStandard({ vertrag: "teilzeit_80" })).toBe(12);
    expect(urlaubsAnspruchStandard({ vertrag: "teilzeit_100_oz" })).toBe(12);
    for (const v of ["geringfuegig_36", "geringfuegig_40", "werkstudent_80", "", undefined])
      expect(urlaubsAnspruchStandard({ vertrag: v }), `${v} ne derive aucun droit`).toBeNull();
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le contrat traverse jusqu'aux DEUX écrans, et les
//  quatre nombres d'une ligne se réconcilient enfin.
//    lib/vertrag -> verwaltung/logic -> VerwaltungBereich (tableau + fiche)
//    lib/vertrag -> verwaltung/logic -> App.jsx (l'écran du Mitarbeiter)
//  Le voisin aval est le monolithe : lu en SOURCE, commentaires retirés,
//  mesuré par STRUCTURE (I11).
// ---------------------------------------------------------------
const ohneKommentare = (p) => readFileSync(p, "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("n215 · KETTE — la ligne s'additionne, sur les deux écrans", () => {

  // LE CŒUR : c'est l'incohérence lue à l'écran, gelée ici.
  it("ANSPRUCH et REST viennent enfin de la MÊME source", () => {
    const ma = { vertrag: "teilzeit_80" };            // le cas d'Alain
    const std = urlaubsAnspruchStandard(ma);
    const k = { genommen: 0, jahr: 2026 };
    const a = urlaubAnspruchAnzeige(k, std);
    const r = urlaubRestAnzeige(k, NOW, std);
    expect(a.wert, "la colonne affichait 0").toBe(12);
    expect(a.ausVertrag, "et elle doit dire d ou ca vient").toBe(true);
    // l'arithmétique de la ligne, celle que l'écran doit rendre lisible
    expect(a.wert + (+k.uebertrag || 0) - (+k.genommen || 0)).toBe(r.wert);
  });

  it("le cas mesuré en production se réconcilie aussi", () => {
    const std = urlaubsAnspruchStandard({ vertrag: "vollzeit_168" });
    const k = konto();
    const a = urlaubAnspruchAnzeige(k, std), r = urlaubRestAnzeige(k, NOW, std);
    expect([a.wert, k.genommen, r.wert]).toEqual([24, 5, 19]);
  });

  it("et sans contrat, les DEUX cellules disent « on ne sait pas »", () => {
    const std = urlaubsAnspruchStandard({ vertrag: "geringfuegig_40" });
    expect(urlaubAnspruchAnzeige(konto(), std).wert).toBeNull();
    expect(urlaubRestAnzeige(konto(), NOW, std).unbekannt).toBe(true);
  });

  it("le TABLEAU de la Verwaltung lit les helpers, plus la valeur brute", () => {
    const src = ohneKommentare("src/modules/verwaltung/components/VerwaltungBereich.jsx");
    expect(src, "la regle vient du module").toMatch(/urlaubRestAnzeige/);
    expect(src).toMatch(/urlaubAnspruchAnzeige\(k, std\)/);
    expect(src, "la cellule brute etait le defaut").not.toMatch(/\{\+k\.anspruch \|\| 0\}/);
    expect(src, "l inconnu doit s ecrire").toMatch(/unbekannt \? "—"/);
  });

  it("l'écran du MITARBEITER suit la même règle — c'est lui que ça concerne", () => {
    const src = ohneKommentare("src/legacy/App.jsx");
    expect(src, "importe la regle, ne la recopie pas").toMatch(/urlaubRestAnzeige/);
    // d-1 (07.11.2026) : le rendu est passé à MaStundenV5 ; MaStunden lui passe
    // le « inconnu » tel quel, et le module affiche « — » au lieu d'un nombre.
    expect(src, "le inconnu est transmis, pas converti en 0").toMatch(/rest:restA\.unbekannt\?null:rest,restUnbekannt:!!restA\.unbekannt/);
    const mod = ohneKommentare("src/modules/ma/MaStundenV5.jsx");
    const i = mod.indexOf("Resturlaub verfügbar");
    expect(i, "la ligne doit exister").toBeGreaterThan(0);
    const bloc = mod.slice(i - 60, i + 320);
    expect(bloc, "un solde inconnu ne s affiche pas en nombre").toMatch(/u\.restUnbekannt \|\| u\.rest == null \? "—"/);
  });
});
