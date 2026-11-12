// ============================================================
//  01.10.2026 — CLAUSE 307 · LA BARRE DU BAS NE COUPE AUCUN MOT EN DEUX.
//
//  CE QUE LE PROPRIÉTAIRE A VU, mot pour mot : « même dans le baustellepostfach la vue
//  mobile est catastrophique … les ecriture s ecrive a la verticale … il ya
//  bcp d ecriture et bcp de panel qui sont catastrophique en vue mobile ».
//  Sur sa capture, la barre du bas rend « Entscheidu / ngen ».
//
//  CE QUE J'AI MESURÉ À L'ÉCRAN le 01.10 (local, profil dispo, 375 px, deux
//  relevés concordants). Chaque bouton reçoit 71 px, et le libellé est mesuré
//  dans la police rendue :
//    · « Baustellen-Postfach » : 116 px pour 71 — cassé ;
//    · « Entscheidungen »      :  93 px pour 71 — cassé ;
//    · « Zahlen-Cockpit »      :  89 px pour 71 — cassé ;
//    · « Berichte » (48) et « Mehr » (30) tiennent.
//
//  ET AUCUN REMÈDE CSS NE LE RÉPARE, mesuré aussi : `hyphens:auto` avec et
//  sans préfixe (la racine porte pourtant `lang="de-DE"`) et `word-break:
//  keep-all` ne changent RIEN — le dictionnaire de césure allemand n'opère pas
//  dans ce navigateur. C'est pourquoi la réponse ne pouvait pas être du style
//  seul, et pourquoi elle a dû être tranchée (clause 301, trois parties).
//
//  POURQUOI LA RÈGLE EN PLACE NE SUFFISAIT PAS, et ce n'est pas une faute de
//  qui l'a écrite : son commentaire dit « jamais au milieu de leur premier
//  mot », et c'est vrai des CINQ libellés à plusieurs mots qu'elle a mesurés.
//  Un libellé d'UN SEUL mot plus large que son bouton n'était pas dans ces
//  cinq cas, et `overflow-wrap:break-word` le casse.
//
//  CE BANC EST ROUGE TANT QUE LA DÉCISION N'EST PAS POSÉE, et c'est son rôle :
//  il nomme ce qui manque au lieu d'attendre en silence. La partie ① (trois
//  boutons plus « Mehr », donc `anzahl` à 3) vit dans `src/legacy/App.jsx`
//  l.3829 et ne m'appartient pas ; les parties ② et ③ sont du style.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { css } from "../styles.js";
import { resolveur, ohneKommentare } from "./_kaskade.js";

const R = resolveur(css);
const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

/** La pile d'un libellé de la barre : la barre, le bouton, le `span`. */
const pileLabel = (breite) => ({
  pile: [
    { tag: "nav", classes: ["mobbar"], attrs: { "data-anker": "mobbar" } },
    { tag: "button", classes: [], attrs: {} },
    { tag: "span", classes: [], attrs: {} },
  ],
  breite,
});
const val = (prop, breite) => {
  const { pile } = pileLabel(breite);
  return R.wert(R.rechnen(pile, { breite }), prop);
};

describe("① la barre tient TROIS entrées plus « Mehr » au téléphone", () => {
  it("l'hôte ne demande plus quatre entrées : à 375 px, quatre cases font 94 px et non 71", () => {
    // 375 / 5 cases = 71 px ; 375 / 4 = 94. « Entscheidungen » mesure 93 px et
    // « Zahlen-Cockpit » 89 : les deux tiennent à 94, aucun des deux à 71.
    //
    // CE CAS NE LIT PAS UN LITTÉRAL, et c'est voulu : `anzahl` doit devenir
    // fonction de la largeur (trois au-dessus de 340 px, deux en dessous), donc
    // exiger `anzahl: 3` écrit en toutes lettres rendrait ce banc IMPOSSIBLE à
    // satisfaire en même temps que ③ bis. Il exige seulement que QUATRE ne soit
    // plus le nombre d'entrées, puisque c'est lui qui donnait les 71 px.
    const appel = ohneKommentare(APP).match(/mobbarAnsichten\([^;]{0,400}?\)/);
    expect(appel, "l'appel de `mobbarAnsichten` est introuvable dans l'hôte").toBeTruthy();
    expect(appel[0], "la barre demande encore quatre entrées : chaque bouton garde 71 px")
      .not.toMatch(/anzahl\s*:\s*4(?![0-9])/);
    expect(appel[0], "le nombre d'entrées du téléphone (3) n'est pas nommé").toMatch(/3/);
  });
});

describe("② un libellé composé se coupe à son trait d'union, et nulle part ailleurs", () => {
  it("les libellés de la barre n'autorisent plus la coupure au milieu d'un mot", () => {
    // `break-word` coupe où il peut dès qu'un mot dépasse ; `normal` ne coupe
    // qu'aux points de césure naturels, et le trait d'union en est un. C'est
    // ce qui rend « Baustellen- / Postfach » licite et « Entscheidu / ngen »
    // impossible — la distinction exacte du défaut n°303.
    // LA MESURE A CORRIGÉ CE CAS, et voici pourquoi il ne vaut qu'au-dessus de
    // 380 px. Les 68 libellés du menu ont été mesurés dans les SIX langues,
    // plus long morceau indivisible : allemand 117,8 px (« Leistungsnachweise »),
    // français 90,3, polonais 82,5, anglais 81,7, turc 81,3, roumain 68,6.
    // L'allemand décide seul. Avec trois cases, la place utile vaut 121 px à
    // 375 et seulement 102,7 à 320 : quatre libellés allemands n'y tiennent pas,
    // et la règle porte `overflow:hidden`. Sans filet, ils seraient ROGNÉS SANS
    // AUCUN SIGNE sous cette largeur, ce que la clause 270 ③ refuse plus
    // durement encore qu'une coupure. Le filet est donc voulu, et ce cas le
    // vérifie des deux côtés du seuil au lieu de l'ignorer.
    for (const prop of ["overflow-wrap", "word-break"]) {
      const v = val(prop, 430);
      expect(v, `${prop} à 430 px`).not.toBe("break-word");
      expect(v, `${prop} à 430 px`).not.toBe("anywhere");
      expect(v, `${prop} à 430 px`).not.toBe("break-all");
    }
    expect(val("overflow-wrap", 375), "à 375 px la coupure au milieu d'un mot doit avoir cessé")
      .not.toBe("break-word");
    expect(val("overflow-wrap", 320), "sous 380 px le filet doit Être là : un mot rogné sans signe est pire")
      .toBe("break-word");
  });

  it("TÉMOIN — le résolveur lit bien cette propriété sur cette pile", () => {
    // Sans ce témoin, un sélecteur qui cesserait de matcher rendrait le cas
    // ci-dessus vert pour toujours : `null` n'est ni `break-word` ni `anywhere`.
    const R2 = resolveur(".mobbar button span{overflow-wrap:break-word}");
    const { pile } = pileLabel(375);
    expect(R2.wert(R2.rechnen(pile, { breite: 375 }), "overflow-wrap")).toBe("break-word");
  });

  it("et rien ne met d'ellipse : la clause 270 ③ l'interdit", () => {
    for (const breite of [320, 375]) {
      expect(val("text-overflow", breite), `text-overflow à ${breite}`).not.toBe("ellipsis");
    }
  });
});

// ============================================================
//  ③ A ÉTÉ RETIRÉE PAR LA MESURE, ET LE BANC LE DIT PLUTÔT QUE DE L'OUBLIER.
//
//  La décision disait : « sous 340 px, la barre passe d'un cran de taille ».
//  Le calcul sur la charte l'a renversée, et il n'y avait pas de second cran :
//    · la barre écrit en `--t-mikro` = `--fs-xxs` = 11,5 px ;
//    · le cran en dessous est `--fs-3xs` = 11 px, LE PLUS PETIT de l'échelle
//      (11 / 11,5 / 12 / 13 / 14) ;
//    · « Entscheidungen » mesure 93 px à 11,5 px, donc 89 px à 11 px ;
//    · à 320 px avec quatre cases, un bouton reçoit 80 px bruts et 76 utiles
//      (`padding:6px 2px`) ;
//    · il faudrait 9,4 px, c'est-à-dire sortir de la charte — une charte à
//      deux régimes, que la décision 49 refuse déjà.
//
//  LA RÈGLE QUI LA REMPLACE prolonge ① au lieu de toucher à la typographie :
//  sous 340 px la barre tient DEUX entrées plus « Mehr », soit trois cases de
//  107 px bruts et 103 utiles, et les trois libellés tiennent sans qu'une
//  seule taille ne bouge. Une décision renversée par une mesure s'écrit comme
//  telle, pas en silence.
// ============================================================
describe("③ bis · sous 340 px, la barre tient DEUX entrées plus « Mehr »", () => {
  it("le nombre d'entrées suit la largeur : trois au-dessus de 340 px, deux en dessous", () => {
    // `anzahl` cesse d'être une constante et devient fonction de la largeur.
    // Le banc exige que les DEUX nombres soient nommés dans l'hôte, pour qu'une
    // main qui en retirerait un le voie tomber.
    // LE SEUIL EST 430 ET NON 340, et c'est MOI qui l'ai fait changer : la
    // mesure a montré que quatre cases ne tiennent qu'à partir de 389 px, donc
    // que 375 px en avait besoin aussi. Ce cas portait encore 340, le seuil de
    // la décision d'avant, et il est resté rouge APRÈS que l'hôte était juste.
    // Un banc qui garde un chiffre périmé accuse le code à tort.
    const src = ohneKommentare(APP);
    const seuil = src.match(/matchMedia\(\s*["'`]\(max-width:\s*(\d+)px\)["'`]\s*\)/);
    expect(seuil, "aucun `matchMedia` de largeur ne pilote la barre").toBeTruthy();
    expect(Number(seuil[1]), "le seuil de la barre n'est pas celui que la mesure donne").toBe(430);
    // `ohneKommentare` ne retire que les blocs /* */ ; les lignes // restent,
    // et délimiter l'appel par sa parenthèse fermante tombait sur celle d'un
    // commentaire (« (clause 301) »). On vise donc la déclaration elle-même.
    expect(src, "l'appel de `mobbarAnsichten` est introuvable dans l'hôte").toMatch(/mobbarAnsichten\s*\(/);
    expect(src, "le nombre d'entrées ne suit pas la largeur")
      .toMatch(/anzahl\s*:\s*\w+\s*\?\s*2\s*:\s*3/);
  });

  it("et AUCUNE taille de la barre ne change avec la largeur", () => {
    // C'est l'autre moitié de la décision retirée : la typographie ne bouge
    // plus du tout. Si quelqu'un revenait au cran de taille, ce cas tombe.
    expect(val("font-size", 320)).toBe(val("font-size", 375));
  });
});
