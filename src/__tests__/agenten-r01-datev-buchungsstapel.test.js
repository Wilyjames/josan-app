// ============================================================
//  R01 · LA PORTE DATEV (lib/export/datev.js) — TROIS MESURES SUR LE
//  FICHIER QUE LE STEUERBERATER IMPORTE.
//
//  CE QUI L'A FAIT NAITRE : le dossier R01 nomme le DATEV comme sa porte
//  de sortie, et le seul test qui existait sur `lib/export/datev.js`
//  (src/lib/export/__tests__/datev.test.js) n'exerce que des montants
//  POSITIFS, des dates ISO et un en-tete sans annee comptable. Les bords
//  de A5 (negatif, entree plausible mal formee) et l'argent de A11 n'y
//  sont jamais passes. Rien n'est suppose ici : chaque assertion lit la
//  sortie reelle des fonctions pures du fichier.
//
//  ① LE SIGNE. `rechnungenZuBuchungen` (datev.js:109-120) pose
//     `sollHaben: "S"` en dur pour TOUTE facture, et `datevBuchungenCsv`
//     (datev.js:91) ecrit `datevBetrag(Math.abs(s.betrag || 0))`. Une
//     Gutschrift / un Storno (brutto negatif) sort donc comme un DEBIT
//     positif du meme montant : le signe est perdu deux fois, une fois
//     par le mapping, une fois par l'ecriture. Scenario mesure ci-dessous :
//     une note de credit de -500,00 EUR devient « 500,00;"S" ». L'ecart
//     au grand livre est de 1 000,00 EUR sur une seule ligne, et aucun
//     message ne le dit.
//     REGLE DE FOND : que doit devenir un montant negatif — « H » avec le
//     montant absolu, ou une ligne refusee ? le propriétaire tranche ; ici on
//     mesure seulement que le fichier ment sur le sens.
//
//  ② LE BELEGDATUM ECRIT A L'ALLEMANDE. `datevDatum` (datev.js:20-24)
//     confie la lecture a `new Date(d)`. Sur une date ecrite comme la
//     maison l'ecrit a l'ecran — « 10.08.2026 » — V8 lit mois/jour et
//     rend le 8 octobre. Mesure : datevDatum("10.08.2026") === "08102026".
//     Pas d'exception, pas de champ vide : une ecriture d'aout part dans
//     la periode d'octobre. Le garde-fou du fichier ne voit rien, il ne
//     teste que `Number.isNaN(dt.getTime())`.
//
//  ③ L'EN-TETE EXTF. `extfKopf` (datev.js:64-76) annonce « 31 champs de
//     l'en-tete technique EXTF v700 (ordre officiel) ». Dans cet ordre, le
//     14e champ (index 13) est la Sachkontenlaenge, et le WJ-Beginn (index
//     12) s'ecrit AAAAMMJJ. Le code ecrit un WJ-Beginn en JJMMAAAA a
//     l'index 12 et pose une SECONDE date, elle en AAAAMMJJ, a l'index 13.
//     Mesure : deux dates voisines, deux formats, et aucune longueur de
//     compte. REGLE DE FOND : c'est la convention DATEV qui tranche.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  datevDatum, datevBetrag, datevBuchungenCsv, rechnungenZuBuchungen, extfKopf,
} from "../lib/export/datev.js";

describe("R01 · DATEV Buchungsstapel — le signe", () => {
  it("l'etalon : une Gutschrift de -500,00 EUR traverse le mapping sans etre filtree", () => {
    const b = rechnungenZuBuchungen([
      { nr: "26099", netto: -420.17, brutto: -500, datum: "2026-08-10", kunde: "InfraGo" },
    ]);
    expect(b).toHaveLength(1);
    expect(b[0].betrag).toBe(-500);
    expect(b[0].sollHaben).toBe("S"); // pose en dur pour toute facture
  });

  it("① une Gutschrift de -500,00 EUR sort comme un debit de +500,00 EUR", () => {
    const csv = datevBuchungenCsv(rechnungenZuBuchungen([
      { nr: "26099", brutto: -500, datum: "2026-08-10", kunde: "InfraGo" },
    ]));
    const zeile = csv.split("\r\n")[2];
    // REGLE RETENUE (le propriétaire, Q50) : un montant negatif sort au DATEV en « H »
    // avec sa valeur absolue. Ce n'est donc plus un debit.
    expect(zeile.startsWith("500,00;\"S\"")).toBe(false);
    expect(zeile.startsWith("500,00;\"H\"") || zeile.startsWith("-500,00;")).toBe(true);
  });

  it("① bis · datevBetrag garde le signe, c'est la porte qui l'efface", () => {
    expect(datevBetrag(-500)).toBe("-500,00"); // la fonction basse est juste
    // REGLE RETENUE (le propriétaire, Q50) : la ligne porte la valeur absolue, et le
    // sens passe en « H » — c'est le Soll/Haben-Kennzeichen qui porte le signe.
    const csv = datevBuchungenCsv([{ betrag: -500, sollHaben: "S", datum: "2026-08-10" }]);
    expect(csv.split("\r\n")[2].split(";")[0]).toBe("500,00");
    expect(csv.split("\r\n")[2].split(";")[1]).toBe('"H"');
  });
});

describe("R01 · DATEV — le Belegdatum", () => {
  // 02.09.2026 — le scenario annonce n'existe pas dans l'app : le contrat de
  // \`datevDatum\` (datev.js l.19) est « Date ISO/Date → JJMMAAAA. Vide si
  // invalide », et AUCUNE des quatre sources de \`datum\` (Rechnungsausgang,
  // Ausgaben, Kasse, Lohnjournal) ne produit une chaine allemande ni un
  // nombre. Le code ne change donc pas ; les trois preuves deviennent des
  // bancs SAINS qui FIXENT le comportement hors contrat, pour que le jour ou
  // une source en produira, le banc le voie bouger.
  it("② REJOUE — une date ecrite a l'allemande sort au BON jour (elle partait ailleurs)", () => {
    // 03.09.2026, agents (rejeu « nicht-app-lib ») — CE BANC EPINGLAIT LA
    // SORTIE FAUSSE. Le 02.09 avait ecarte le cas a la LECTURE (« aucune des
    // quatre sources ne produit une chaine allemande ») et fige ici le
    // resultat de V8 : "10.08.2026" -> "08102026", le 10 aout remis au
    // Steuerberater comme un 8 octobre. Rejoue par la PORTE : l ecriture des
    // couts (statistik/repository.js, `datum: k.datum || isoDay(new Date())`)
    // ne juge AUCUNE forme et l export relit ce qu elle a range — la sortie
    // se produit, et un jour > 12 rendait meme un Belegdatum VIDE.
    // `datevDatum` reconnait desormais JJ.MM.AAAA (datev.js). L assertion
    // suit le fait : preuve de bout en bout dans
    // src/lib/__tests__/agenten-nachspiel-speicher-sicherung-datev.test.js.
    expect(datevDatum("10.08.2026")).toBe("10082026");
  });

  it("② bis · hors contrat — un nombre n'est pas une date ISO", () => {
    expect(datevDatum(20260801)).toBe("01011970");
  });

  it("② ter · hors contrat — une annee a trois chiffres ne fait pas huit caracteres", () => {
    expect(datevDatum("0999-08-10")).toBe("1008999");
  });

  it("SAIN · une date ISO et un objet Date rendent le meme JJMMAAAA", () => {
    expect(datevDatum("2026-08-10")).toBe("10082026");
    expect(datevDatum(new Date(2026, 7, 10))).toBe("10082026");
    expect(datevDatum("")).toBe("");
    expect(datevDatum("pas une date")).toBe("");
  });
});

describe("R01 · DATEV — l'en-tete EXTF v700", () => {
  it("l'etalon : 31 champs, EXTF/700 en tete", () => {
    const f = extfKopf({ berater: "12345", mandant: "678", wjBeginn: "2026-01-01",
      von: "2026-07-01", bis: "2026-07-31" }).split(";");
    expect(f).toHaveLength(31);
    expect(f[0]).toBe('"EXTF"');
    expect(f[1]).toBe("700");
    expect(f[10]).toBe("12345");
    expect(f[11]).toBe("678");
  });

  it("③ le WJ-Beginn sort en JJMMAAAA la ou EXTF v700 attend AAAAMMJJ", () => {
    const f = extfKopf({ wjBeginn: "2026-01-01", von: "2026-07-01" }).split(";");
    expect(f[12]).toBe("20260101");  // ce que le format demande
  });

  it("③ bis · le champ de la Sachkontenlaenge porte une date", () => {
    const f = extfKopf({ wjBeginn: "2026-01-01", von: "2026-07-01" }).split(";");
    expect(f[13]).not.toBe("20260701"); // plus de seconde date dans cette case
    expect(/^\d$/.test(f[13])).toBe(true); // une longueur de compte (4 chez DATEV)
  });
});
