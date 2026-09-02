// ============================================================
//  AGENT LOHNKERN · 02.09.2026 — LA COUPE CARBURANT DEMANDE LE NOM BRUT.
//
//  CE QUI L'A FAIT NAÎTRE. Le n°321 puis le n°345 ont posé UNE autorité pour
//  la question « est-ce le même homme ? » : `format.js#gleicherName`, qui ne
//  distingue plus deux hommes par une espace ni par la casse (décision de
//  Wilfrid du 26.08, Wortlaut 169 : « Hans Müller » et « hans müller » sont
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
const KRAFTSTOFF_FILTER = ZEILEN.find((z) => z.includes("l.maName") && z.includes("continue"));
const VORSCHUSS_FILTER = ZEILEN.find((z) => z.includes('a.typ !== "vorschuss"'));

describe("LOHNKERN · les deux portes des Abzüge du Verlauf", () => {
  it("le socle du scénario tient : les deux filtres existent dans la même source", () => {
    expect(VORSCHUSS_FILTER, "filtre Vorschuss introuvable").toBeTruthy();
    expect(KRAFTSTOFF_FILTER, "filtre Kraftstoff introuvable").toBeTruthy();
  });

  it("SAIN · la porte du Vorschuss passe par l'autorité des noms", () => {
    expect(VORSCHUSS_FILTER).toContain("gleicherName(a.name, name)");
  });

  it("SAIN · l'autorité tient la promesse du n°345 sur ces trois graphies", () => {
    expect(gleicherName("Hans Müller", "hans müller")).toBe(true);
    expect(gleicherName("Hans Müller ", "Hans Müller")).toBe(true);
    expect(gleicherName("Hans Müller", "Hans Mueller")).toBe(false); // ni surnom, ni transcription
  });

  // DÉFAUT — la seconde porte du même memo compare des chaînes nues.
  it.fails("la porte du Kraftstoff pose la même question que celle du Vorschuss", () => {
    // Mesure : la ligne lue vaut `if ((l.maName || "") !== name) continue;`
    // — une comparaison `!==` là où la ligne voisine appelle `gleicherName`.
    expect(KRAFTSTOFF_FILTER).toContain("gleicherName");
  });

  // DÉFAUT — conséquence chiffrée, posée sur la règle que la ligne applique.
  it.fails("une coupe carburant saisie « hans müller » atteint « Hans Müller »", () => {
    const maName = "hans müller";   // la ligne Kraftstoff, saisie au bureau
    const name = "Hans Müller";     // le nom des Stammdaten, celui du Verlauf
    // Ce que fait la ligne 606, à l'identique :
    const erreicht = (maName || "") === name;
    // Mesure : `false`. La coupe existe, elle est confirmée, elle porte le
    // bon mois — et le Verlauf de cet homme ne la retient jamais, pendant
    // que son Vorschuss du même mois, lui, est retenu.
    expect(erreicht).toBe(true);
  });
});
