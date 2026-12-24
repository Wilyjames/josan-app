// ============================================================
//  AGENT LOHNKERN · 02.09.2026 — LA COUPE CARBURANT DEMANDE LE NOM BRUT.
//
//  CE QUI L'A FAIT NAÎTRE. Le n°321 puis le n°345 ont posé UNE autorité pour
//  la question « est-ce le même homme ? » : `format.js#gleicherName`, qui ne
//  distingue plus deux hommes par une espace ni par la casse (décision de
//  Proprietaire du 26.08, Wortlaut 169 : « Hans Müller » et « hans müller » sont
//  le MÊME homme, PARTOUT).
//
//  Le memo qui fabrique les retenues du Mitarbeiter-Verlauf
//  (`LohnBereich.jsx:586-621`) écrit la loi dans son propre commentaire —
//  « une avance qu'on ne retrouve pas est une avance qu'on ne retient pas » —
//  et l'applique à SA PREMIÈRE porte, celle des Vorschüsse :
//      l.597   if (!a || a.typ !== "vorschuss" || !gleicherName(a.name, name)) continue;
//  Quinze lignes plus bas, la SECONDE porte du même memo — la coupe
//  carburant, l'autre moitié des Abzüge du n°113 — repose la même question
//  avec une égalité de chaîne NUE :
//      l.606   if ((l.maName || "") !== name) continue;
//
//  Ce sont les deux moitiés d'un seul montant : l'onglet Abzüge et
//  `logic.js#abzuegeJeMitarbeiter` additionnent Vorschuss ET Kraftstoff. Une
//  ligne de carburant saisie « hans müller » (ou avec une espace finale
//  d'import, le cas MESURÉ du n°321 sur T14-MA-B) est donc perdue là où
//  l'avance du même homme, dans le même écran, est retrouvée.
//
//  CE QUI EST MESURÉ. Le TEXTE des deux lignes de la source, lu par
//  `readFileSync` — pas un comportement supposé de React. Et, en regard, ce
//  que l'autorité `gleicherName` répond aux mêmes noms.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { gleicherName } from "../../../lib/format.js";

const SRC = readFileSync(
  `${process.cwd()}/src/modules/lohn/components/LohnBereich.jsx`, "utf8");
const ZEILEN = SRC.split("\n");
/** La ligne qui filtre les coupes carburant du Verlauf, retrouvée par son
 *  texte et non par son numéro : le numéro bouge, la règle non. */
const KRAFTSTOFF_FILTER = ZEILEN.find((z) => z.includes('lohnVerlaufTrifft(verlaufSicht, l, "maName")') && z.includes("continue"));   // M3.w11b : la fiche du Verlauf ; AUS = gleicherName(l.maName, name), voir TRIFFT
const VORSCHUSS_FILTER = ZEILEN.find((z) => z.includes('a.typ !== "vorschuss"')); const TRIFFT = readFileSync(`${process.cwd()}/src/modules/lohn/lohnGruppeZeile.js`, "utf8");

describe("LOHNKERN · les deux portes des Abzüge du Verlauf", () => {
  it("le socle du scénario tient : les deux filtres existent dans la même source", () => {
    expect(VORSCHUSS_FILTER, "filtre Vorschuss introuvable").toBeTruthy();
    expect(KRAFTSTOFF_FILTER, "filtre Kraftstoff introuvable").toBeTruthy();
  });

  it("SAIN · la porte du Vorschuss passe par l'autorité des noms", () => {
    expect(VORSCHUSS_FILTER).toContain('lohnVerlaufTrifft(verlaufSicht, a, "name")'); expect(TRIFFT).toContain("if (!sicht || !sicht.fiche) return gleicherName(rec && rec[feld], name) && !(sicht && sicht.trennt && !sicht.trennt({ maId }));");   // M3.w11b : même autorité, par la fiche · MA-2 24.12 : sauf la retenue d'une personne partie du même nom
  });

  it("SAIN · l'autorité tient la promesse du n°345 sur ces trois graphies", () => {
    expect(gleicherName("Hans Müller", "hans müller")).toBe(true);
    expect(gleicherName("Hans Müller ", "Hans Müller")).toBe(true);
    expect(gleicherName("Hans Müller", "Hans Mueller")).toBe(false); // ni surnom, ni transcription
  });

  // RÉPARÉ le 02.09.2026 — la seconde porte du même memo comparait des
  // chaînes nues ; elle appelle désormais la même autorité que sa voisine.
  it("la porte du Kraftstoff pose la même question que celle du Vorschuss", () => {
    expect(KRAFTSTOFF_FILTER).toContain("lohnVerlaufTrifft");   // M3.w11b : la même porte que le Vorschuss (gleicherName sous AUS)
    expect(KRAFTSTOFF_FILTER).not.toContain("!== name");
  });

  // Conséquence chiffrée, posée sur la règle que la ligne applique.
  it("une coupe carburant saisie « hans müller » atteint « Hans Müller »", () => {
    const maName = "hans müller";   // la ligne Kraftstoff, saisie au bureau
    const name = "Hans Müller";     // le nom des Stammdaten, celui du Verlauf
    // Ce que fait la ligne réparée, à l'identique :
    const erreicht = gleicherName(maName, name);
    // Et l'espace finale d'import, mesurée en production sur T14-MA-B :
    expect(gleicherName("Hans Müller ", name)).toBe(true);
    expect(erreicht).toBe(true);
  });
});
