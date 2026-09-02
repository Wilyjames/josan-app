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
//     montant absolu, ou une ligne refusee ? Wilfrid tranche ; ici on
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

  it.fails("① une Gutschrift de -500,00 EUR sort comme un debit de +500,00 EUR", () => {
    const csv = datevBuchungenCsv(rechnungenZuBuchungen([
      { nr: "26099", brutto: -500, datum: "2026-08-10", kunde: "InfraGo" },
    ]));
    const zeile = csv.split("\r\n")[2];
    // Mesure : '500,00;"S";"EUR";;;;10082026;"26099";"";"InfraGo"'
    expect(zeile.startsWith("500,00;\"S\"")).toBe(true);
    // Un montant negatif doit rester reconnaissable : sens « H », ou signe garde.
    expect(zeile.startsWith("500,00;\"H\"") || zeile.startsWith("-500,00;")).toBe(true);
  });

  it.fails("① bis · datevBetrag garde le signe, c'est la porte qui l'efface", () => {
    expect(datevBetrag(-500)).toBe("-500,00"); // la fonction basse est juste
    const csv = datevBuchungenCsv([{ betrag: -500, sollHaben: "S", datum: "2026-08-10" }]);
    expect(csv.split("\r\n")[2].split(";")[0]).toBe("-500,00");
  });
});

describe("R01 · DATEV — le Belegdatum", () => {
  it.fails("② une date ecrite a l'allemande part deux mois plus loin, sans un mot", () => {
    // 10 aout 2026, ecrit comme la maison l'affiche.
    expect(datevDatum("10.08.2026")).toBe("08102026"); // ce que le fichier porte
    expect(datevDatum("10.08.2026")).toBe("10082026"); // ce qu'il devrait porter
  });

  it.fails("② bis · une date donnee en nombre devient le 01.01.1970 au lieu d'un champ vide", () => {
    expect(datevDatum(20260801)).toBe("01011970");
    expect(datevDatum(20260801)).toBe(""); // vide est honnete ; 1970 est un mensonge
  });

  it.fails("② ter · une annee a trois chiffres casse la longueur JJMMAAAA", () => {
    expect(datevDatum("0999-08-10")).toBe("1008999"); // sept caracteres
    expect(datevDatum("0999-08-10")).toHaveLength(8);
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

  it.fails("③ le WJ-Beginn sort en JJMMAAAA la ou EXTF v700 attend AAAAMMJJ", () => {
    const f = extfKopf({ wjBeginn: "2026-01-01", von: "2026-07-01" }).split(";");
    expect(f[12]).toBe("01012026");  // ce que le fichier porte
    expect(f[12]).toBe("20260101");  // ce que le format demande
  });

  it.fails("③ bis · le champ de la Sachkontenlaenge porte une date", () => {
    const f = extfKopf({ wjBeginn: "2026-01-01", von: "2026-07-01" }).split(";");
    expect(f[13]).toBe("20260701"); // une SECONDE date, dans un troisieme format
    expect(/^\d$/.test(f[13])).toBe(true); // une longueur de compte (4 chez DATEV)
  });
});
