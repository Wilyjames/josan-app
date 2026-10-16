// ============================================================
//  BUGS-947 · L02 · CHAQUE LANGUE N'ECRIT QUE SES PROPRES LETTRES.
//
//  POURQUOI CE BANC EXISTE. En traduisant les textes routés par L01, j'ai
//  écrit huit fois `ş`/`ţ` (s et t CÉDILLE) dans le roumain, là où la maison
//  écrit `ș`/`ț` (s et t VIRGULE SOUSCRITE). Les deux paires se ressemblent à
//  l'œil, se lisent pareil à voix haute, et sont deux lettres différentes :
//  la cédille est turque, la virgule est roumaine. Rien ne rougissait — ni le
//  lint, ni `tt`, ni le banc des douze textes, qui ne mesure que « ce n'est
//  pas resté en allemand ». Un Roumain, lui, voit tout de suite qu'un
//  Turc a écrit sa phrase.
//
//  CE BANC EST UNE DIGUE, PAS LE TÉMOIN D'UN DÉFAUT POUSSÉ. Les huit
//  cédilles n'ont jamais quitté ma machine : elles ont été vues à la
//  relecture et corrigées avant le commit — mesuré, les quatre commits de
//  ma branche qui touchent `src/i18n.js` en portent zéro. Ce banc est donc
//  VERT sur la base comme sur chacun de mes états ; ce qui prouve qu'il sait
//  rougir, c'est le témoin ④, qui rejoue la faute en mémoire. Un banc vert
//  dont personne n'a vu le rouge ne prouve rien.
//
//  CE QU'IL MESURE : pour les cinq langues du dictionnaire de `src/i18n.js`,
//  qu'aucune valeur ne porte une lettre PROPRE à une autre des cinq. La
//  propriété est entière — elle couvre les 1 500 valeurs du fichier, pas
//  seulement les miennes.
//
//  CE QU'IL NE MESURE PAS : `src/i18n.auto.js`, qui est hors de mon
//  périmètre (consignes §3). Ce banc ne lit QUE mon fichier, et ne charge
//  donc pas le tableau auto : `nachtraege()` s'applique au démarrage, la
//  fusion du tableau auto n'arrive que par `uebersetzungenLaden()`.
//  Il ne mesure pas non plus une lettre PERDUE dans un mot — `artık` écrit
//  `artk` reste dans l'alphabet turc. Celle-là, c'est une relecture qui
//  l'attrape, et c'est ainsi qu'elle a été attrapée.
//
//  CE QUE LA MAISON MESURAIT DEJA, ET CE QU'ELLE NE MESURAIT PAS. Le banc
//  `n337-das-woerterbuch-nahm-den-woertern-ihre-zeichen` demande si une
//  valeur porte DES signes ; son `DIAC` accepte `Şş` et `Șș` ensemble, si
//  bien qu'une phrase roumaine ecrite entierement a la turque passe sa porte
//  sans etre candidate. Ce banc-ci pose la question d'un cran plus profond :
//  les signes sont-ils CEUX DE CETTE LANGUE ? (Mesure : 21 valeurs de
//  `src/i18n.auto.js` repondaient non — voir RAPPORT-L02.md, RELECTURE I.)
//
//  TROIS FOIS L'INSTRUMENT A MENTI AVANT DE DIRE VRAI, toujours par le même
//  `i` sans point :
//    · un déséchappement par `unicode_escape` (qui re-encode tout le fichier
//      en latin-1) annonçait 469 fautes en français : pas une n'existait ;
//    · `"ı".toUpperCase()` rend le `I` ASCII — compter « la majuscule de ı »
//      comptait chaque I majuscule du français ;
//    · `"TAŞINMAZ".toLowerCase()` rend `taşinmaz`, qui n'est pas un mot : un
//      audit de vocabulaire a cru voir là une faute, et la valeur du
//      dictionnaire était juste.
//  C'est pourquoi, ci-dessous, LES DEUX CASSES SONT ÉCRITES, jamais
//  calculées — et le premier test de ce fichier mesure ce piège lui-même,
//  pour que personne ne « simplifie » la liste en la recalculant.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SOURCE = fileURLToPath(new URL("../../../i18n.js", import.meta.url));
const TEXTE = readFileSync(SOURCE, "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

//  Lettres propres a UNE des cinq. `â` et `î` n'y sont pas : le francais les
//  ecrit aussi (age, ile), donc leur presence en roumain ne prouve rien.
const PROPRE = {
  //  Les points de code sont donnes parce que l'oeil ne les distingue pas :
  //  le `ş` turc est U+015F (CEDILLE), le `ș` roumain est U+0219 (VIRGULE).
  tr: ["ı", "İ", "ğ", "Ğ", "ş", "Ş"],   //  U+0131 U+0130 U+011F U+011E U+015F U+015E
  pl: ["ł", "Ł", "ą", "Ą", "ę", "Ę", "ś", "Ś",
       "ż", "Ż", "ź", "Ź", "ć", "Ć", "ń", "Ń"],
  ro: ["ă", "Ă", "ș", "Ș", "ț", "Ț"],   //  U+0103 U+0102 U+0219 U+0218 U+021B U+021A
};
const NOM = { "ı": "i sans point", "ş": "s cedille", "ș": "s virgule", "ț": "t virgule" };

//  On ne touche QUE les \uXXXX : le reste du fichier est deja de l'UTF-8.
const desechappe = (s) => s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));

/** Le bloc { ... } qui suit `depuis`, accolades appariees. */
function bloc(depuis) {
  const i = TEXTE.indexOf("{", depuis);
  let p = 0;
  for (let j = i; j < TEXTE.length; j++) {
    if (TEXTE[j] === "{") p++;
    else if (TEXTE[j] === "}" && --p === 0) return TEXTE.slice(i, j + 1);
  }
  throw new Error("accolade non fermee apres " + depuis);
}

/** Les valeurs de chaine du dictionnaire de cette langue, desechappees. */
function valeurs(lang) {
  const out = [];
  const entete = new RegExp("(?:^|Object\\.assign\\()I18N\\." + lang + "\\s*[,=]", "gm");
  for (const m of TEXTE.matchAll(entete)) {
    const corps = bloc(m.index + m[0].length);
    for (const v of corps.matchAll(/:\s*"((?:[^"\\]|\\.)*)"/g)) out.push(desechappe(v[1]));
  }
  return out;
}

const DICO = Object.fromEntries(LANGUES.map((l) => [l, valeurs(l)]));

// ------------------------------------------------------------
//  ① LE PIEGE QUI A FAIT MENTIR L'INSTRUMENT TROIS FOIS.
//  Si ce test tombe un jour, c'est que le moteur a change de regle de casse
//  — et alors la liste ci-dessus, ecrite a la main, est toujours juste,
//  tandis qu'une liste calculee aurait change de sens sans un mot.
// ------------------------------------------------------------
describe("① les deux casses sont ecrites et non calculees, et voici pourquoi", () => {
  it("⭐ la majuscule du i sans point est le I ASCII, pas le I turc", () => {
    expect("ı".toUpperCase()).toBe("I");
    expect("İ".toLowerCase()).not.toBe("i");          //  İ ne redescend pas sur i
    expect("TAŞINMAZ".toLowerCase()).toBe("taşinmaz");   //  et non taşınmaz
  });

  it("les deux casses de chaque lettre sont dans la liste", () => {
    for (const [lang, lettres] of Object.entries(PROPRE))
      expect(lettres.length % 2, `${lang} : une lettre est listee sans sa casse jumelle`).toBe(0);
  });
});

// ------------------------------------------------------------
//  ② LE BANC LIT BIEN QUELQUE CHOSE.
//  Sans ce garde, une regex cassee rendrait zero valeur et tout serait vert.
// ------------------------------------------------------------
describe("② l'instrument lit le dictionnaire", () => {
  for (const lang of LANGUES) {
    it(`${lang} : le dictionnaire de mon fichier est lu, et il est fourni`, () => {
      expect(DICO[lang].length, `${lang} : aucune valeur lue — la regex ne trouve plus les blocs`)
        .toBeGreaterThan(400);
      expect(DICO[lang].every((v) => typeof v === "string")).toBe(true);
    });
  }

  it("le desechappement rend bien des lettres, pas des barres obliques", () => {
    expect(desechappe("Ad de\\u011fi\\u015ftirildi")).toBe("Ad değiştirildi");
    expect(DICO.ro.join("")).not.toContain("\\u");
  });
});

// ------------------------------------------------------------
//  ③ LA PROPRIETE : AUCUNE LANGUE NE PORTE LA LETTRE D'UNE AUTRE.
// ------------------------------------------------------------
describe("③ chaque langue n'ecrit que ses propres lettres", () => {
  for (const lang of LANGUES) {
    it(`⭐ ${lang} ne porte aucune lettre propre a une autre des cinq`, () => {
      for (const [autre, lettres] of Object.entries(PROPRE)) {
        if (autre === lang) continue;
        for (const ch of lettres) {
          const fautifs = DICO[lang].filter((v) => v.includes(ch));
          expect(
            fautifs.length,
            `${lang} porte ${NOM[ch] || ch} (U+${ch.codePointAt(0).toString(16).toUpperCase()}), propre au ${autre} : ` +
              fautifs.slice(0, 3).map((v) => `« ${v.slice(0, 70)} »`).join(" / "),
          ).toBe(0);
        }
      }
    });
  }

  it("le roumain ecrit la virgule souscrite, et il l'ecrit vraiment quelque part", () => {
    //  La moitie de la propriete est negative ; celle-ci est positive, sinon
    //  un roumain vide passerait pour un roumain propre.
    expect(DICO.ro.filter((v) => /[șț]/.test(v)).length,
      "plus une seule valeur roumaine ne porte s ou t virgule — le dictionnaire a ete recopie d'ailleurs")
      .toBeGreaterThan(50);
    expect(DICO.tr.filter((v) => /[şğ]/.test(v)).length,
      "plus une seule valeur turque ne porte s cedille ou g bref").toBeGreaterThan(50);
  });
});

// ------------------------------------------------------------
//  ④ TEMOIN : LE BANC SAIT ROUGIR.
//  Ma faute des huit cedilles est rejouee en memoire, sur une copie, et la
//  mesure doit la nommer. Sans ce temoin, un banc vert ne prouve rien : il
//  pourrait l'etre parce qu'il ne regarde rien.
// ------------------------------------------------------------
describe("④ temoin — la faute que j'ai faite est bien attrapee", () => {
  const faute = (lang, ch) => {
    const copie = DICO[lang].map((v) => v.replace(/ș/g, "ş").replace(/ț/g, "ţ"));
    return copie.filter((v) => v.includes(ch)).length;
  };

  it("⭐ la cedille turque posee dans le roumain est comptee", () => {
    //  La faute reelle etait de huit occurrences ; le temoin la rejoue sur
    //  TOUT le roumain, ce qui mesure la meme chose en plus large. Un temoin
    //  qui ne verrait que huit fautes et pas mille ne mesurerait rien.
    expect(faute("ro", "ş"), "la cedille turque passerait inapercue dans le roumain")
      .toBeGreaterThan(50);
  });

  it("et la mesure, elle, ne les compte pas dans le fichier tel qu'il est", () => {
    expect(DICO.ro.filter((v) => v.includes("ş")).length).toBe(0);
  });
});
