// ============================================================
//  n°452 (24.09.2026) — LE TITRE DE L'EN-TÊTE ÉCRASAIT LA CASE « MONAT: ».
//
//  MESURE, sur le PDF que Wilfrid a sorti de l'application et relu par pdfjs
//  (`Nachweis_Baustelle_M01_Jonas_Weber_2026-10.pdf`, page 1, ligne du haut) :
//      x=155,3  largeur 198,5  « Stundenzettel – Zusammenstellung · Baustelle »
//      x=325,0               « Monat: Oktober 2026 »
//  Le titre entrait de presque 29 points DANS la case du mois : les deux
//  textes se superposaient, et le lecteur voyait une bouillie de lettres.
//
//  LA CAUSE. L'en-tête pose ses quatre textes à des FRACTIONS fixes de la
//  largeur utile (0 · 0,24 · 0,55 · droite). Le titre du gabarit tient dans
//  ses 164 points ; `nachweisPdfErzeugen` lui ajoute « · Baustelle » (ou
//  « · Büro ») pour séparer les deux paies — et c'est ce suffixe qui déborde.
//  Rien ne mesurait le texte avant de l'écrire.
//
//  LE REMÈDE, et ce qu'il refuse de faire. On ne tronque pas (« Baustelle »
//  est précisément ce qui distingue les deux documents) et on ne descend pas
//  le titre à une taille de note de bas de page : sous 8,5 pt il deviendrait
//  plus petit que « Josan GmbH » et « Monat: », et un corps qui détonne se
//  lit comme un défaut d'impression. On essaie 9 puis 8,5 sur UNE ligne ;
//  sinon on coupe au « · » et la marque descend sur la deuxième ligne du
//  titre, à taille pleine, dans une colonne que le gabarit laisse libre.
//
//  CE BANC MESURE POUR DE VRAI : il instancie jsPDF, la même police et le
//  même corps que le document, et lit `getTextWidth`. Pas de règle de trois.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { jsPDF } from "jspdf";
import { kopfTitelSchreiben } from "../nachweisPdf.js";

/** Les coordonnées RÉELLES de l'en-tête (nachweisPdf.js, `zeichneSeite`). */
const mass = (doc) => {
  const W = doc.internal.pageSize.getWidth(), M = 24, contentW = W - 2 * M;
  return { x: M + contentW * 0.24, xEnde: M + contentW * 0.55 - 6, xMonat: M + contentW * 0.55 };
};

const BASIS = {
  de: "Stundenzettel – Zusammenstellung",
  fr: "Feuille d'heures – récapitulatif",
  en: "Timesheet – summary",
  tr: "Puantaj – özet",
  pl: "Karta godzin – zestawienie",
  ro: "Fișă de pontaj – centralizator",
};

let doc;
beforeEach(() => {
  doc = new jsPDF({ unit: "pt", format: "a4" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
});

/** Le plus large des morceaux réellement écrits, au corps réellement choisi. */
const breiteGeschrieben = (titel, r) => {
  doc.setFontSize(r.groesse);
  const teile = r.zeilen === 2 ? titel.split(" · ") : [titel];
  const b = Math.max(...teile.map((t) => doc.getTextWidth(t)));
  doc.setFontSize(9);
  return b;
};

describe("① le cas exact du PDF de Wilfrid", () => {
  it("« Stundenzettel – Zusammenstellung · Baustelle » ne mord plus sur « Monat: »", () => {
    const { x, xEnde, xMonat } = mass(doc);
    const titel = `${BASIS.de} · Baustelle`;
    // l'état d'AVANT, celui qu'on a mesuré dans le fichier : 198,5 pt à 9 pt
    doc.setFontSize(9);
    expect(doc.getTextWidth(titel)).toBeGreaterThan(xEnde - x);
    expect(x + doc.getTextWidth(titel), "avant : le titre entrait dans la case du mois")
      .toBeGreaterThan(xMonat);
    // l'état d'APRÈS
    const r = kopfTitelSchreiben(doc, titel, x, xEnde);
    expect(x + breiteGeschrieben(titel, r), "après : il s'arrête avant la case du mois")
      .toBeLessThanOrEqual(xMonat);
    expect(breiteGeschrieben(titel, r)).toBeLessThanOrEqual(xEnde - x);
  });
});

describe("② aucune langue, aucune marque ne déborde", () => {
  it("les six langues × (sans marque · Baustelle · Büro) tiennent toutes", () => {
    const { x, xEnde } = mass(doc);
    for (const basis of Object.values(BASIS)) {
      for (const marke of ["", " · Baustelle", " · Büro"]) {
        const titel = basis + marke;
        const r = kopfTitelSchreiben(doc, titel, x, xEnde);
        expect(breiteGeschrieben(titel, r), `« ${titel} »`).toBeLessThanOrEqual(xEnde - x + 0.01);
      }
    }
  });
});

describe("③ la règle : une ligne tant que c'est lisible, deux lignes plutôt que du minuscule", () => {
  it("ce qui tient reste sur UNE ligne, à sa taille d'origine", () => {
    const { x, xEnde } = mass(doc);
    const r = kopfTitelSchreiben(doc, BASIS.de, x, xEnde);
    expect(r).toEqual({ zeilen: 1, groesse: 9 });
  });
  it("le titre allemand avec sa marque passe à DEUX lignes, et garde ses 9 points", () => {
    const { x, xEnde } = mass(doc);
    for (const marke of ["Baustelle", "Büro"]) {
      const r = kopfTitelSchreiben(doc, `${BASIS.de} · ${marke}`, x, xEnde);
      expect(r.zeilen, marke).toBe(2);
      expect(r.groesse, marke).toBe(9);
    }
  });
  it("une ligne ne descend JAMAIS sous 8,5 points — en dessous, on prend deux lignes", () => {
    const { x, xEnde } = mass(doc);
    for (const basis of Object.values(BASIS)) {
      for (const marke of ["", " · Baustelle", " · Büro"]) {
        const r = kopfTitelSchreiben(doc, basis + marke, x, xEnde);
        if (r.zeilen === 1) expect(r.groesse, `« ${basis + marke} »`).toBeGreaterThanOrEqual(8.5);
      }
    }
  });
  it("un titre sans « · » qui dépasse reste sur une ligne : on ne coupe pas un mot en deux", () => {
    const { x, xEnde } = mass(doc);
    const r = kopfTitelSchreiben(doc, "Stundenzettel Zusammenstellung Baustelle Oktober", x, xEnde);
    expect(r.zeilen).toBe(1);
  });
});

describe("④ l'en-tête qui suit n'est pas contaminé", () => {
  it("le corps est remis à 9 points en sortant — « Monat: » garde sa taille", () => {
    const { x, xEnde } = mass(doc);
    kopfTitelSchreiben(doc, `${BASIS.de} · Baustelle`, x, xEnde);
    expect(doc.getFontSize()).toBe(9);
  });
  it("un titre vide n'écrit rien et ne casse rien", () => {
    const { x, xEnde } = mass(doc);
    expect(() => kopfTitelSchreiben(doc, "", x, xEnde)).not.toThrow();
    expect(doc.getFontSize()).toBe(9);
  });
});
