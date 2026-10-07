// ============================================================
//  SMART · LOT F — LES MOTS DE LA SECTION « URSPRUNG ».
//
//  POURQUOI CE BANC EXISTE, et il ne vient pas d'une idée : Wilfrid a LU la
//  page du dossier au navigateur, le 07.10.2026 à 17 h, sur la tête
//  DÉPLOYÉE. La section qui promet « d'où vient cette décision » répondait
//  « befund », « lücke+wortlaut-268 » et
//  « nichtErhaltenGemeldet · materialNichtBereit ».
//
//  Trois valeurs justes, trois mots de machine. Aucun banc ne pouvait le
//  voir : les fonctions rendaient exactement ce qu'on leur demandait, le
//  composant peignait exactement ce qu'il recevait, et le banc de rendu
//  vérifiait que l'ancre existe, pas que le mot se lise. C'est la règle de la
//  maison, écrite avant ce défaut : un nom de document n'est pas un texte
//  d'écran.
//
//  CE QUE CE BANC DÉFEND.
//   ① AUCUNE CLÉ DE MACHINE NE SORT EN CLAIR. Ni une couche de preuve, ni une
//     référence de document, ni une clé du monde.
//   ② LA COUVERTURE EST EXHAUSTIVE ET LE RESTE. Chaque règle de la file a son
//     mot pour chacune de ses sources et pour chacune de ses bases. Une règle
//     neuve sans son mot rougit ICI, au lieu d'arriver muette sous les yeux
//     de Wilfrid.
//   ③ UN INCONNU SE DIT, IL NE SE RECOPIE PAS. Une clé hors table rend le mot
//     « unbekannt » ET la clé brute à part, pour que l'écran la marque comme
//     une clé. La recopier sans la marquer serait refaire le défaut.
//   ④ AUCUNE PHRASE NE PORTE SON NOMBRE. « Anforderung 268 » ne se trouverait
//     dans aucun dictionnaire ; la clé est « Anforderung » et 268 voyage à
//     côté.
//   ⑤ LES SIX LANGUES. Chaque mot posé ici se lit dans les cinq autres.
//
//  AUCUNE ÉCRITURE, AUCUN RÉSEAU.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  NACHWEISEBENE_WORT, BASIS_WORT, QUELLE_WORT,
  nachweisebeneWort, basisWorte, quelleWort, quellenWorte, worteLuecken,
} from "../dossierWorte.js";
import { ENTSCHEIDUNG_REGELN } from "../../entscheidungen.js";
import auto from "../../../i18n.auto.js";

describe("SMART · F2 ① ce que Wilfrid a lu ne se lit plus", () => {
  it("①  les trois valeurs exactes de la capture rendent des mots, pas des clés", () => {
    // Les trois, au caractère près, telles qu'elles étaient à l'écran.
    const ebene = nachweisebeneWort("befund");
    expect(ebene.roh, "« befund » n'est plus recopié tel quel").toBeNull();
    expect(ebene.text).toContain("Befund");
    expect(ebene.text.length, "un mot, pas une étiquette de trois lettres")
      .toBeGreaterThan(10);

    const basen = basisWorte("lücke+wortlaut-268");
    expect(basen.length, "deux bases, pas une chaîne collée").toBe(2);
    expect(basen.map((b) => b.roh), "aucune n'est inconnue").toEqual([null, null]);
    expect(basen[1].zahl, "le numéro de la clause voyage à côté").toBe(268);

    const quellen = quellenWorte(["nichtErhaltenGemeldet", "materialNichtBereit"]);
    expect(quellen.map((q) => q.roh)).toEqual([null, null]);
    for (const q of quellen) {
      expect(q.text, `« ${q.text} » ressemble encore à une clé`).toMatch(/\s/);
      expect(q.text, "une clé de programmeur n'a pas d'espace et des majuscules internes")
        .not.toMatch(/[a-z][A-Z]/);
    }
  });

  it("②  TÉMOIN — le détecteur de clé de programmeur voit bien une clé", () => {
    // Sans ce cas, le contrôle ci-dessus serait vert pour n'importe quel texte.
    expect("nichtErhaltenGemeldet").toMatch(/[a-z][A-Z]/);
    expect("Als nicht erhalten gemeldetes Material").not.toMatch(/[a-z][A-Z]/);
  });
});

describe("SMART · F2 ② la couverture est exhaustive, et elle le reste", () => {
  it("③  chaque règle de la file a son mot, pour chaque source et chaque base", () => {
    const l = worteLuecken();
    expect(l.quellen, "source(s) de règle sans mot : " + l.quellen.join(" | ")).toEqual([]);
    expect(l.basen, "base(s) de règle sans mot : " + l.basen.join(" | ")).toEqual([]);
  });

  it("④  le compteur de manques sait dire un manque — sinon il serait vert sur tout", () => {
    // On ne peut pas truquer `worteLuecken`, qui lit le vrai catalogue ; on
    // mesure donc le JUGE qu'elle emploie, sur une clé qui n'existe pas.
    expect(quelleWort("erfunden_nicht_im_katalog").roh).toBe("erfunden_nicht_im_katalog");
    expect(basisWorte("erfunden-nicht-im-katalog")[0].roh).toBe("erfunden-nicht-im-katalog");
  });

  it("⑤  le catalogue n'est pas vide : la file porte ses règles et ses sources", () => {
    expect(ENTSCHEIDUNG_REGELN.length, "le banc mesurerait du vide").toBeGreaterThan(10);
    expect(Object.keys(QUELLE_WORT).length).toBeGreaterThan(30);
    expect(Object.keys(BASIS_WORT).length).toBeGreaterThan(5);
    expect(Object.keys(NACHWEISEBENE_WORT)).toEqual(["plan", "befund", "beleg"]);
  });
});

describe("SMART · F2 ③ un inconnu se dit, il ne se recopie pas", () => {
  it("⑥  une clé hors table rend « unbekannt » ET la clé brute, à part", () => {
    const q = quelleWort("ganzNeueQuelle");
    expect(q.text, "le mot de l'écran est « inconnu », pas la clé").toBe("unbekannt");
    expect(q.roh, "et la clé reste disponible, dans son propre champ").toBe("ganzNeueQuelle");
    const e = nachweisebeneWort("vermutung");
    expect(e.text).toBe("unbekannt");
    expect(e.roh).toBe("vermutung");
  });

  it("⑦  rien n'est inventé quand il n'y a rien : vide rend `null`, pas « unbekannt »", () => {
    // Une source ABSENTE et une source INCONNUE ne disent pas la même chose.
    for (const vide of [null, undefined, "", "   "]) {
      expect(quelleWort(vide), JSON.stringify(vide)).toBeNull();
      expect(nachweisebeneWort(vide), JSON.stringify(vide)).toBeNull();
      expect(basisWorte(vide)).toEqual([]);
    }
    expect(quellenWorte(null)).toEqual([]);
    expect(quellenWorte("pas une liste")).toEqual([]);
  });

  it("⑧  rien ne lève sur une entrée malformée", () => {
    for (const bad of [{}, 7, [], true]) {
      expect(() => quelleWort(bad), JSON.stringify(bad)).not.toThrow();
      expect(() => basisWorte(bad), JSON.stringify(bad)).not.toThrow();
    }
  });
});

describe("SMART · F2 ④ aucune phrase ne porte son nombre", () => {
  it("⑨  les clauses et les analyses rendent leur numéro à part", () => {
    expect(basisWorte("wortlaut-266")[0]).toMatchObject({ text: "Anforderung", zahl: 266 });
    expect(basisWorte("update-16")[0].zahl).toBe(16);
    // LA COTE D UN DOCUMENT VOYAGE AUSSI A PART. « Konzept Leistungsnachweis
    // digital, §3.2 und §3.5 » etait une cle entiere : tt() ne coupe jamais
    // sur un chiffre, donc elle serait restee introuvable dans les cinq autres
    // langues le jour ou la cote change. Le nom est la cle, la cote est a cote.
    const ln = basisWorte("ln-digital-v1 §3.2 und §3.5")[0];
    expect(ln.text).toBe("Konzept Leistungsnachweis digital");
    expect(ln.abschnitt).toBe("§3.2 und §3.5");
    expect(basisWorte("konzept-smart-v2-j")[0].abschnitt).toBe("J");
    expect(basisWorte("eskalationen")[0].abschnitt, "sans cote, rien n est invente").toBeNull();
    for (const r of ENTSCHEIDUNG_REGELN) {
      for (const b of basisWorte(r.herkunft)) {
        expect(b.text, `« ${b.text} » (${r.regel}) porte un chiffre`).not.toMatch(/[0-9]/);
      }
    }
  });

  it("⑩  aucun mot de source ne porte de chiffre non plus", () => {
    for (const w of Object.values(QUELLE_WORT)) {
      expect(w, `« ${w} » porte un chiffre`).not.toMatch(/[0-9]/);
    }
  });
});

describe("SMART · F2 ⑤ les six langues", () => {
  it("⑪  chaque mot posé ici se lit dans les cinq autres langues", () => {
    const cles = [
      ...Object.values(NACHWEISEBENE_WORT),
      ...Object.values(BASIS_WORT).map((b) => b.text),
      ...Object.values(QUELLE_WORT),
      "Anforderung", "unbekannt", "Nachweisebene", "Grundlage", "Gelesene Quellen",
    ];
    const manque = [];
    for (const sprache of Object.keys(auto)) {
      for (const k of cles) if (!auto[sprache][k]) manque.push(`${sprache} : « ${k} »`);
    }
    expect(manque, manque.length + " mot(s) sans langue : " + manque.slice(0, 6).join(" | "))
      .toEqual([]);
    // TÉMOIN : les cinq langues sont là, et la boucle ne tourne pas à vide.
    expect(Object.keys(auto).length).toBeGreaterThanOrEqual(5);
    expect(cles.length).toBeGreaterThan(40);
  });
});
