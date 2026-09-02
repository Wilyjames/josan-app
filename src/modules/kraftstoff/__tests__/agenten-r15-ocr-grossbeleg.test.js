// ============================================================
//  R15 · KRAFTSTOFF — AU-DESSUS DE 500 €, L OCR LIT LA TVA ET LA DONNE
//  POUR LE TOTAL.
//
//  CE QUI L A FAIT NAITRE. `logic.js` l. 371-384 borne la lecture :
//
//      const plausibel = (x) => x >= 0.5 && x <= 500;
//
//  La borne haute existe pour de bonnes raisons (un numero de ticket,
//  une quantite, un cumul annuel ne doivent pas gagner). Mais elle est
//  appliquee AVANT le choix du maximum, et le repli qui suit ne sait pas
//  qu il a jete quelque chose : un ticket dont le total depasse 500 €
//  perd sa ligne « Summe » et l heuristique repart sur ce qui reste des
//  lignes a mot-cle — la TVA, qui porte le meme mot « EUR ».
//
//  Le montant rendu n est alors ni le bon, ni `null`. Il est FAUX et il
//  se presente comme lu. Or le n242 a paye pour la regle inverse :
//  « l incertitude de la lecture va a celui qui DECIDE ». `ocrLuecken`
//  (l. 530) ne signale un fichier que s il n a produit AUCUN montant ; et
//  `ocrFelderAusText` (l. 425) ne met « betrag » dans `unsicher` que
//  lorsqu il vaut `null`. Un montant plausible mais faux ne declenche
//  donc aucune des deux alarmes, et `ocrAbweichung` comparera la saisie
//  du Mitarbeiter a la TVA.
//
//  Un plein depassant 500 € n a rien d exotique dans une entreprise de
//  travaux ferroviaires : un Bus ou un LKW a 12 l/100 km fait 92 litres
//  a 1,90 €/l — 612,45 € sur un seul ticket ARAL.
//
//  CE QUI EST MESURE ICI. Le texte d un ticket de gros plein passe dans
//  `ocrBetragAusText`, `ocrFelderAusText` et `ocrSummeAusTexten` : ce
//  qui sort, et ce que le module dit de sa propre certitude.
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect } from "vitest";
import { ocrBetragAusText, ocrFelderAusText, ocrSummeAusTexten, ocrAbweichung } from "../logic.js";

const lies = (...p) => readFileSync(join(process.cwd(), ...p), "utf8");

// Ticket ARAL d un plein de Bus — total 612,45 €, TVA 97,79 €.
const GROSSBELEG = [
  "ARAL Tankstelle Speyer",
  "12.08.2026  06:41",
  "LKW-Diesel   92,50 L",
  "Preis/L      1,899 EUR",
  "Summe      612,45 EUR",
  "MwSt 19%    97,79 EUR",
  "Beleg-Nr. 4471902",
].join("\n");

describe("R15 · le socle de la mesure (la borne est bien celle-la)", () => {
  it("KETTE — la borne de plausibilite est ecrite en dur, a 500 €", () => {
    const src = lies("src", "modules", "kraftstoff", "logic.js");
    const bornes = src.match(/const plausibel = \(x\) => x >= 0\.5 && x <= 500;/g) || [];
    expect(bornes.length, "la meme borne, deux fois (montant seul + tous les champs)").toBe(2);
  });

  it("KETTE — la loi du n242 : l incertain se nomme, il ne se devine pas", () => {
    const src = lies("src", "modules", "kraftstoff", "logic.js");
    expect(src, "la clause du bloc 16").toMatch(/une donn[ée]e incertaine doit/);
    expect(src, "et ce qu elle exige").toMatch(/demander une validation manuelle/);
  });
});

describe("R15 · DEFAUT — le gros ticket rend la TVA sans jamais dire qu il doute", () => {
  it("un total au-dessus de la borne ne devient pas un autre montant du ticket", () => {
    // Attendu : soit 612,45 (le total), soit null (« non lu »). Jamais la TVA.
    expect(ocrBetragAusText(GROSSBELEG), "le montant propose au decideur").not.toBe(97.79);
  });

  it("hors borne, le montant se declare INCERTAIN (n242) au lieu de se deviner", () => {
    const f = ocrFelderAusText(GROSSBELEG);
    // La quantite a bien ete lue : 92,50 L a 1,899 €/l = 175,68 € minimum.
    expect(f.menge, "les litres du ticket").toBe(92.5);
    expect(f.betrag === null || f.betrag >= 175,
      `betrag=${f.betrag} : soit non lu, soit compatible avec 92,50 L`).toBe(true);
  });

  it("la somme multi-tickets ne se laisse pas amputer par un gros plein", () => {
    // Deux tickets : un petit lisible (61,63 €) et le gros plein (612,45 €).
    const petit = "ARAL\nSuperE10 32,45 l\nSumme 61,63 EUR";
    const somme = ocrSummeAusTexten([petit, GROSSBELEG]);
    // 61,63 + 97,79 (la TVA de l autre) = 159,42 : un total qui n existe pas.
    expect(somme, "aucune somme ne doit contenir la TVA d un autre ticket").not.toBe(159.42);
  });

  it("l ecart MA/OCR ne se calcule pas contre un montant faux", () => {
    // Le Mitarbeiter saisit ce que porte son ticket : 612,45 €.
    const beleg = { belegBetrag: 612.45, ocrBetrag: ocrBetragAusText(GROSSBELEG) };
    const abw = ocrAbweichung(beleg);
    // Avant : ocrBetrag = 97,79 -> « Abweichung -514,66 € », une alerte rouge
    // contre une saisie exacte. Regle retenue le 02.09.2026 : hors borne, le
    // champ reste VIDE — il n y a donc plus rien a comparer (`ocrAbweichung`
    // rend null) et aucune alerte ne peut naitre. L assertion suit cette
    // regle : elle demande l ABSENCE de doute, pas un objet d ecart.
    expect(beleg.ocrBetrag, "hors borne : champ vide, jamais de substitution").toBe(null);
    expect(Boolean(abw && abw.weicht), "la saisie exacte ne doit pas etre mise en doute").toBe(false);
  });
});

describe("R15 · SAIN — ce que la lecture du ticket tient deja", () => {
  it("un ticket ordinaire : la ligne Summe gagne sur la TVA et le prix au litre", () => {
    const t = "ARAL Tankstelle\nSuperE10 32,45 l\n1,899 EUR/l\nSumme 61,63\nMwSt 9,84";
    expect(ocrBetragAusText(t)).toBe(61.63);
  });

  it("un montant seul hors borne haute ne se remplace par rien : null", () => {
    expect(ocrBetragAusText("Summe 999,99 EUR")).toBe(null);
  });

  it("champs non lus : ils partent tous dans `unsicher`, rien n est invente", () => {
    const f = ocrFelderAusText("Danke fuer Ihren Einkauf");
    expect(f.betrag).toBe(null);
    expect(f.unsicher, "les huit champs du bloc 16").toHaveLength(8);
  });

  it("le gros ticket rend quand meme ses champs non monetaires, exactement", () => {
    const f = ocrFelderAusText(GROSSBELEG);
    expect(f.station).toBe("ARAL");
    expect(f.datum).toBe("2026-08-12");
    expect(f.menge).toBe(92.5);
    expect(f.ticketNr).toBe("4471902");
    expect(f.waehrung).toBe("EUR");
  });

  it("sans OCR, aucun ecart n est fabrique", () => {
    expect(ocrAbweichung({ belegBetrag: 612.45, ocrBetrag: null })).toBe(null);
  });
});
