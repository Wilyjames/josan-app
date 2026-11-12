// ============================================================
//  n°452 (24.09.2026) — LE TITRE DE L'EN-TÊTE ÉCRASAIT LA CASE « MONAT: ».
//
//  MESURE, sur le PDF que le propriétaire a sorti de l'application et relu par pdfjs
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

describe("① le cas exact du PDF de le propriétaire", () => {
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
  it("le titre allemand avec sa marque passe à DEUX lignes, à 8,5 points", () => {
    const { x, xEnde } = mass(doc);
    for (const marke of ["Baustelle", "Büro"]) {
      const r = kopfTitelSchreiben(doc, `${BASIS.de} · ${marke}`, x, xEnde);
      expect(r.zeilen, marke).toBe(2);
      // 9 pt tiendrait en LARGEUR, mais pas en hauteur : à deux lignes le
      // titre doit aussi laisser vivre « Mitarbeiter: » juste en dessous.
      expect(r.groesse, marke).toBe(8.5);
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

// ------------------------------------------------------------------
//  ⑤ LA DEUXIÈME LIGNE NE TOUCHE PERSONNE (24.09, après coup).
//
//  Posée à y=44, la marque « Baustelle » mordait de 0,46 point sur les
//  hampes de « Mitarbeiter: Yves Fabrice Ngassom Tchoukouassi », le nom le
//  plus large du registre (86 personnes). Mesuré en rendant l'en-tête puis
//  en le relisant par pdfjs, en ENCRE réelle : la boîte nominale que rend
//  pdfjs vaut le corps entier et gonfle tout d'un quart, elle aurait aussi
//  bien condamné des lignes qui ne se touchent jamais.
//
//  Les deux rapports d'Helvetica utilisés ici, 0,718 au-dessus de la ligne
//  de base et 0,207 en dessous, ont été vérifiés contre ce rendu.
// ------------------------------------------------------------------
const OBEN = 0.718, UNTEN = 0.207;
const mitUnterlaenge = (t) => /[gjpqy,;]/.test(t);

/** Ce que la fonction a VRAIMENT écrit : texte, x, ligne de base, corps. */
const mitschrift = (fn) => {
  const echt = doc.text.bind(doc);
  const zeilen = [];
  doc.text = (t, x, y, opt) => {
    zeilen.push({ t: String(t), x, y, gr: doc.getFontSize() });
    return echt(t, x, y, opt);
  };
  try { fn(); } finally { doc.text = echt; }
  return zeilen;
};

describe("⑤ la deuxième ligne du titre ne touche ni celle d'au-dessus ni le nom d'en dessous", () => {
  it("« Baustelle » garde de l'air au-dessus et au-dessous", () => {
    const { x, xEnde } = mass(doc);
    const zeilen = mitschrift(() => kopfTitelSchreiben(doc, `${BASIS.de} · Baustelle`, x, xEnde));
    expect(zeilen.length, "deux lignes écrites").toBe(2);
    const [oben, unten] = zeilen;
    // au-dessus : le bas du titre (ses jambages) contre le haut de la marque
    const basDuTitre = oben.y + (mitUnterlaenge(oben.t) ? UNTEN * oben.gr : 0);
    const hautDeLaMarque = unten.y - OBEN * unten.gr;
    expect(hautDeLaMarque - basDuTitre, "air entre les deux lignes du titre")
      .toBeGreaterThan(0.5);
    // au-dessous : « Mitarbeiter: … » est écrit à y=50 en 9 pt gras
    const hautDuNom = 50 - OBEN * 9;
    const basDeLaMarque = unten.y + (mitUnterlaenge(unten.t) ? UNTEN * unten.gr : 0);
    expect(hautDuNom - basDeLaMarque, "air entre la marque et la ligne du nom")
      .toBeGreaterThan(0.5);
  });

  it("le nom le plus large du registre passe sous la marque sans la toucher", () => {
    const { x, xEnde } = mass(doc);
    const nom = "Mitarbeiter: Yves Fabrice Ngassom Tchoukouassi";
    const zeilen = mitschrift(() => kopfTitelSchreiben(doc, `${BASIS.de} · Baustelle`, x, xEnde));
    const marque = zeilen[1];
    doc.setFontSize(9);
    const finDuNom = 24 + doc.getTextWidth(nom);
    // ils se croisent bien horizontalement : sans cela l'essai ne prouve rien
    expect(finDuNom, "le nom passe SOUS la marque").toBeGreaterThan(marque.x);
    const basDeLaMarque = marque.y + (mitUnterlaenge(marque.t) ? UNTEN * marque.gr : 0);
    expect(50 - OBEN * 9 - basDeLaMarque, "air vertical").toBeGreaterThan(0.5);
  });

  it("contre-essai : à l'ancienne place (y=44) la marque touchait le nom", () => {
    const { x, xEnde } = mass(doc);
    const zeilen = mitschrift(() =>
      kopfTitelSchreiben(doc, `${BASIS.de} · Baustelle`, x, xEnde, 32, 44));
    const marque = zeilen[1];
    expect(50 - OBEN * 9 - marque.y, "l'ancienne place ne laissait pas d'air")
      .toBeLessThan(0);
  });
});
