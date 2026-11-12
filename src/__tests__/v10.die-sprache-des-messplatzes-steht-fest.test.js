// ============================================================
//  V10 · LA LANGUE DU POSTE DE MESURE SE FIXE, ELLE NE SE SUBIT PAS.
//
//  12.09.2026, ordre de le propriétaire : « repare deja toi meme ces erreur..rend les
//  vert ».
//
//  CE QUE LA MESURE A TROUVÉ. Trois BLOCKED au rejeu du 28.09 : « caméra :
//  bouton « 📷 Scannen » introuvable ». Le bouton est pourtant rendu SANS
//  CONDITION (MaterialVerfolgung.jsx:755). Il s'écrit `📷 {tt("Scannen")}` :
//  sur un navigateur laissé en français, il dit « 📷 Numériser ».
//
//  POURQUOI C'EST MOI QUI L'AI CAUSÉ. Ce matin même, sur ordre de le propriétaire
//  (Wortlaut n°208, « la langue se change aussi localement »), la langue est
//  devenue propre à chaque poste et vit dans `localStorage["josan:anzeige"]`.
//  C'est le comportement voulu, et c'est aussi une dépendance invisible entre
//  deux campagnes séparées par des jours : les recettes visent des centaines de
//  libellés allemands, et plus rien ne garantissait la langue dans laquelle
//  elles allaient les lire.
//
//  CE QUE CE BANC TIENT. Qu'on fixe la langue sans rien écraser d'autre du
//  poste (ni le thème, ni la taille, ni la police), qu'on ne réécrive pas pour
//  rien, et qu'un magasin abîmé ne fasse pas tomber la mesure.
// ============================================================
import { describe, it, expect } from "vitest";
import { mitSprache, UI_LOKAL_KEY } from "../../scripts/v10/schirm/sprache-festlegen.mjs";

describe("fixer la langue du poste", () => {
  it("écrit la clé que l'app lit vraiment", () => {
    expect(UI_LOKAL_KEY).toBe("josan:anzeige");
  });

  it("pose l'allemand sur un poste neuf", () => {
    expect(JSON.parse(mitSprache(null, "de"))).toEqual({ lang: "de" });
    expect(JSON.parse(mitSprache("", "de"))).toEqual({ lang: "de" });
  });

  it("reprend un poste laissé en français par une mesure précédente", () => {
    expect(JSON.parse(mitSprache('{"lang":"fr"}', "de"))).toEqual({ lang: "de" });
  });

  it("NE TOUCHE PAS au reste du poste : thème, taille et police restent à l'utilisateur", () => {
    const avant = '{"lang":"fr","theme":"dunkel","fsProzent":120,"schrift":"serif"}';
    expect(JSON.parse(mitSprache(avant, "de"))).toEqual({ lang: "de", theme: "dunkel", fsProzent: 120, schrift: "serif" });
  });

  it("ne réécrit rien quand la langue est déjà la bonne — une écriture inutile est un fait de moins à lire", () => {
    expect(mitSprache('{"lang":"de","theme":"dunkel"}', "de")).toBe(null);
  });

  it("désarmée, elle ne touche à rien du tout", () => {
    expect(mitSprache('{"lang":"fr"}', "")).toBe(null);
    expect(mitSprache('{"lang":"fr"}', null)).toBe(null);
  });

  it("encaisse un magasin abîmé au lieu de faire tomber la mesure", () => {
    expect(JSON.parse(mitSprache("pas du json", "de"))).toEqual({ lang: "de" });
    expect(JSON.parse(mitSprache("[1,2,3]", "de"))).toEqual({ lang: "de" });
    expect(JSON.parse(mitSprache("null", "de"))).toEqual({ lang: "de" });
  });

  it("sait poser une autre langue que l'allemand — une recette qui éprouve le français doit le pouvoir", () => {
    expect(JSON.parse(mitSprache('{"lang":"de"}', "fr"))).toEqual({ lang: "fr" });
  });
});
