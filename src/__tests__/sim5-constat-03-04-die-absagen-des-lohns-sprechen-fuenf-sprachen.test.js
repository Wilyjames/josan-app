// ===========================================================================
//  SIM5 O1 · CONSTAT-TRAIN-3-03 et -04 — LES REFUS DU LOHN PARLAIENT ALLEMAND
//  NU, ET L UN D EUX NE PASSAIT MEME PAS PAR LE DICTIONNAIRE. 23.10.2026
//
//  CE QUE LE LOT B A RELEVE SUR LE TRAIN 3 (sim5/integration-batch-b
//  396b1a18c), et que j ai remesure sur ma base avant d y toucher :
//
//  ③ CONSTAT-03 — les HUIT refus neufs du Lohn (src/modules/lohn/azk.js,
//    six constantes ; src/modules/lohn/sonderfall.js, deux) sont des phrases
//    CONSTANTES, et aucune n etait une cle dans aucune des cinq langues.
//    L ecran, lui, les passe DEJA par `tt()` (NachweisTab.jsx, les deux
//    `catch` : `toast(tt(e.message || "Fehler"), "err")`). Donc la chaine
//    etait complete SAUF le dictionnaire : huit motifs sortaient en allemand
//    a un lecteur francais, turc, polonais ou roumain.
//
//  ④ CONSTAT-04 — App.jsx:16930 (le bouton Sonderfall du tableau du mois)
//    toastait son refus SANS `tt()` : `toast(String((f8&&f8.message)||f8))`.
//    Celui-la ne traversait meme pas le dictionnaire : poser les cles sans
//    corriger cette ligne aurait laisse CE chemin-ci muet pour toujours,
//    pendant que ses voisins parlaient. C est pour ca que les deux constats
//    tiennent dans UN banc : c est la meme phrase qui sort par deux portes.
//
//  LES TEXTES NE SONT PAS DE MOI. Istzeiten les a ecrits (branche
//  sim5/feature-istzeiten-zentral, 5bfd57200) en citant cinq voisines du MEME
//  panneau. J AI VERIFIE LES CINQ CITATIONS dans le dictionnaire avant de
//  prendre les phrases — « AZK-Korrektur zurückgenommen », « Sonderfall »,
//  « Eine Ablehnung braucht einen Grund. », « Buchung nicht gefunden » et
//  « Mitarbeiter » disent bien ce que la note leur fait dire. Je ne pose pas
//  un texte sur la foi d un relais : c est la lecon du tour precedent, ou
//  j avais affirme deux faits mesures sur la mauvaise base.
//
//  LA FORME EST UN CRAN, PAS UN GEL : le balayage part des CONSTANTES
//  EXPORTEES par les deux modules, jamais d une liste recopiee ici. Un refus
//  ajoute demain sans ses cinq langues fait rougir celui qui le pose, et
//  reparer fait BAISSER le compte — personne ne devient rouge en reparant.
// ===========================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import auto from "../i18n.auto.js";
import * as azk from "../modules/lohn/azk.js";
import * as sonderfall from "../modules/lohn/sonderfall.js";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const APP = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
const NACHWEIS = fs.readFileSync(
  path.resolve("src/modules/lohn/components/NachweisTab.jsx"), "utf8");

/** Les refus, releves SUR LES MODULES : `AZK_*` et `SONDERFALL_*` qui portent
 *  une phrase. Une constante ajoutee demain entre seule dans la mesure. */
const refus = () => {
  const phrase = (v) => typeof v === "string" && /[A-Za-zÄÖÜäöüß]/.test(v)
    && !/^state:/.test(v);
  return [
    ...Object.keys(azk).filter((k) => /^AZK_/.test(k)).map((k) => [k, azk[k]]),
    ...Object.keys(sonderfall).filter((k) => /^SONDERFALL_/.test(k))
      .map((k) => [k, sonderfall[k]]),
  ].filter(([, v]) => phrase(v));
};

describe("les refus du Lohn parlent la langue de qui les lit", () => {
  it("① la mesure porte bien sur les huit refus annonces", () => {
    // Sans cette clause, zero muet sur zero refus passerait pour une preuve.
    expect(refus().length, "constantes de refus exportees par les deux modules")
      .toBe(8);
  });

  it("② CRAN — aucun refus du Lohn ne sort en allemand nu", () => {
    const muets = refus()
      .filter(([, t]) => LANGUES.some((l) => !auto[l] || !auto[l][t]))
      .map(([k]) => k);
    expect(muets, "refus du Lohn sans ses cinq langues").toEqual([]);
  });

  it("③ et les cinq langues disent autre chose que l allemand", () => {
    for (const [code, t] of refus())
      for (const l of LANGUES)
        expect(auto[l][t], code + " en " + l).not.toBe(t);
  });

  it("④ l ecran du Nachweis passe bien ses refus par le dictionnaire", () => {
    // La chaine etait complete de ce cote-la AVANT ce commit : le banc la
    // tient pour qu une reecriture du panneau ne la defasse pas.
    const passages = NACHWEIS.match(/toast\(tt\(e\.message \|\| "Fehler"\), "err"\)/g) || [];
    expect(passages.length, "les deux catch du panneau AZK").toBeGreaterThanOrEqual(2);
  });

  it("⑤ CONSTAT-04 — le bouton Sonderfall du tableau du mois aussi", () => {
    // Le refus du Sonderfall sortait par DEUX portes : le panneau (clause ④)
    // et ce bouton-ci, qui ne traversait pas le dictionnaire. Poser les cles
    // sans cette ligne aurait laisse ce chemin muet pour toujours.
    expect(APP, "le toast sans tt() ne doit plus exister")
      .not.toContain('toast(String((f8&&f8.message)||f8),"err")');
    expect(APP, "le refus du Sonderfall passe par tt() comme ses voisins")
      .toContain('toast(tt(String((f8&&f8.message)||f8)),"err")');
  });
});
