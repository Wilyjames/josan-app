// ============================================================
//  LOT K · NOMMER UNE ANOMALIE — un chiffre qui sort de sa série, avec sa
//  source.
//
//  LA QUESTION QUI DÉCIDE TOUT : qu'est-ce qui fait qu'un chiffre « sort » ?
//  Il faut un seuil, et l'étalon interdit d'en inventer un (faute n°8 : « un
//  seuil posé pour la sécurité avale le cas à corriger »). Ce module ne
//  tranche donc pas à la place de la maison : il MESURE la série, il REND sa
//  mesure, et il marque un point comme sortant selon un seuil qu'il PORTE
//  dans son résultat. Qui lit la réponse voit le seuil qui l'a produite ; qui
//  veut un autre seuil le passe, et le résultat le dit aussi.
//
//  POURQUOI L'ÉCART ABSOLU MÉDIAN ET NON LA MOYENNE. Une série de huit
//  semaines où l'une vaut le double tire la MOYENNE vers le haut : l'anomalie
//  déplace la règle qui doit la juger, et plus elle est grosse moins elle
//  dépasse. La médiane ne bouge pas, et l'écart absolu médian non plus. C'est
//  la seule raison de ce choix ; il n'y en a pas d'autre, et surtout pas
//  l'élégance.
//
//  CE QU'IL REFUSE DE FAIRE, et c'est la moitié de son travail :
//   · UNE SÉRIE TROP COURTE NE PRODUIT PAS D'ANOMALIE, elle le dit. Sur trois
//     points, « le troisième sort » n'est pas une mesure, c'est une opinion.
//   · UNE SÉRIE DONT DES POINTS NE SONT PAS LUS ne se juge pas en silence :
//     les points manquants sont nommés, et le résultat dit sur combien de
//     points il a travaillé.
//   · UNE SÉRIE PLATE (tous les points égaux) n'a pas d'anomalie, et son
//     écart nul ne sert pas de diviseur : un écart de zéro ferait sortir le
//     moindre grain de poussière.
//
//  Chaque point porte sa source. Aucune phrase : des clés et des nombres.
// ============================================================

export const GRUND = Object.freeze({
  ZU_KURZ: "reihe_zu_kurz",
  KEINE_STREUUNG: "reihe_ohne_streuung",
  KEIN_RECHT: "kein_recht",
  NICHTS_GELESEN: "nichts_gelesen",
});

/**
 *  COMBIEN DE POINTS AU MINIMUM, et pourquoi ce nombre est ÉCRIT ici plutôt
 *  que choisi au cas par cas : en dessous de cinq points lus, la médiane se
 *  déplace d'un point à l'autre, et l'écart médian davantage encore. Le
 *  module le porte dans son résultat, et l'appelant peut l'élever ; il ne
 *  peut pas l'abaisser sous trois, parce qu'une médiane de deux points est
 *  leur moyenne et qu'on retomberait sur ce qu'on voulait éviter.
 */
export const MINDEST_PUNKTE = 5;
/** Le seuil par défaut, en écarts médians. Il est NOMMÉ dans le résultat. */
export const SCHWELLE = 3;

// Lus chez leur source unique : trois copies de `zahl` rendaient ZERO pour
// `null`, parce que `+null === 0`. Voir `zahlen.js`, qui porte la raison.
import { zahl, txt } from "./zahlen.js";

/** La médiane d'une liste de nombres déjà triée. */
const medianVon = (tri) => {
  if (!tri.length) return null;
  const m = Math.floor(tri.length / 2);
  return tri.length % 2 ? tri[m] : (tri[m - 1] + tri[m]) / 2;
};

/**
 *  La mesure d'une série. `punkte` : [{ titel, wert, gemessen, grund, quelle }]
 *  — la même forme qu'un côté de `vergleichen.js`, pour qu'une série se
 *  construise avec les mêmes lectures et qu'il n'y ait pas deux grammaires.
 */
export function reiheMessen(punkte, { mindestens = MINDEST_PUNKTE, schwelle = SCHWELLE } = {}) {
  const liste = Array.isArray(punkte) ? punkte : [];
  //  BUGS-947/S033-2 — UN POINT TOMBAIT ENTRE LES DEUX LISTES. `gelesen` exige
  //  `gemessen === true` ET une valeur que `zahl` sait lire ; `ungelesen` ne
  //  regardait que `gemessen !== true`. Un point annoncé mesuré dont la valeur
  //  est illisible n'était donc NI dans l'une NI dans l'autre : seul le total
  //  `punkte` le comptait encore, et la série disait « 5 points, 4 lus » sans
  //  jamais nommer le cinquième. Une valeur illisible est une valeur non lue.
  const gelesen = liste.filter((p) => p && p.gemessen === true && zahl(p.wert) !== null);
  const ungelesen = liste.filter((p) => !p || p.gemessen !== true || zahl(p.wert) === null)
    .map((p) => ({ titel: txt(p && p.titel), grund: txt(p && p.grund) || null,
      quelle: txt(p && p.quelle) || null }));

  const basis = {
    punkte: liste.length, gelesene: gelesen.length, ungelesen,
    mindestens: Math.max(3, mindestens), schwelle,
    median: null, streuung: null, ausreisser: [], gemessen: false, grund: null,
  };

  if (!gelesen.length) return { ...basis, grund: GRUND.NICHTS_GELESEN };
  // UNE SÉRIE TROP COURTE NE REND PAS UNE ANOMALIE FRAGILE : elle rend son
  // motif. C'est la différence entre « je ne trouve rien » et « je ne peux
  // pas chercher », et les deux ne se disent pas de la même façon.
  if (gelesen.length < basis.mindestens) return { ...basis, grund: GRUND.ZU_KURZ };

  const valeurs = gelesen.map((p) => zahl(p.wert));
  const median = medianVon([...valeurs].sort((a, b) => a - b));
  const ecarts = valeurs.map((v) => Math.abs(v - median)).sort((a, b) => a - b);
  const streuung = medianVon(ecarts);

  // UN ÉCART NUL N'EST PAS UN DIVISEUR. Si tous les points valent la même
  // chose, la série est plate : il n'y a rien qui sorte, et diviser par zéro
  // ferait sortir le moindre grain.
  if (!streuung) return { ...basis, median, streuung: 0, gemessen: true, grund: GRUND.KEINE_STREUUNG };

  const ausreisser = gelesen
    .map((p) => ({ p, abstand: Math.abs(zahl(p.wert) - median) / streuung }))
    .filter((x) => x.abstand > schwelle)
    .sort((a, b) => b.abstand - a.abstand)
    .map((x) => ({
      titel: txt(x.p.titel), wert: zahl(x.p.wert), quelle: txt(x.p.quelle) || null,
      // L'écart est rendu TEL QUEL, en écarts médians, et aussi en valeur :
      // « trois fois l'écart habituel » ne dit rien à qui veut agir, « 240
      // minutes au-dessus de la médiane » si.
      abstand: Math.round(x.abstand * 100) / 100,
      ueberMedian: Math.round((zahl(x.p.wert) - median) * 100) / 100,
      richtung: zahl(x.p.wert) > median ? "hoch" : "niedrig",
    }));

  return { ...basis, median, streuung, ausreisser, gemessen: true, grund: null };
}

/**
 *  La réponse de l'assistant. Le droit se juge AVANT toute mesure.
 */
export function anomalien(p) {
  const basis = { frage: "anomalie", mass: txt(p && p.mass) || null };
  if (p && p.darf === false) {
    return { ...basis, gemessen: false, grund: GRUND.KEIN_RECHT, ausreisser: [], gesten: [] };
  }
  const m = reiheMessen(p && p.punkte, {
    mindestens: (p && p.mindestens) || MINDEST_PUNKTE,
    schwelle: (p && p.schwelle) || SCHWELLE,
  });
  return {
    ...basis, ...m,
    // Un seul geste, de navigation, et seulement s'il y a quelque chose à
    // aller voir.
    gesten: m.ausreisser.length ? [{ id: "anomalie_oeffnen", art: "navigation",
      // LA CIBLE EST UNE VUE QUI EXISTE, et c'est la fenetre 1 qui me l'a
      // appris sur l'autre verbe : j'avais ecrit `view: "statistik"`, qui ne
      // designe AUCUN ecran. « STATISTIK » est un nom de GROUPE dans la
      // navigation, pas une vue. Les vues de cette famille sont `monat`,
      // `statzuord`, `statkosten` et `kosten` ; une anomalie sur une serie se
      // regarde dans « Monat & Statistik ». Un geste qui vise une vue
      // inexistante est un bouton qui ne mene nulle part, et aucun banc de
      // logique ne le voit : c'est pourquoi celui d'a cote lit desormais la
      // liste chez son producteur.
      label: "Statistik öffnen", ziel: { view: "monat" } }] : [],
  };
}

/** La clé de phrase, sans aucun texte. */
export function satzSchluessel(e) {
  if (!e) return null;
  if (e.grund === GRUND.KEIN_RECHT) return "anomalie.kein_recht";
  if (e.grund === GRUND.NICHTS_GELESEN) return "anomalie.nichts_gelesen";
  if (e.grund === GRUND.ZU_KURZ) return "anomalie.reihe_zu_kurz";
  if (e.grund === GRUND.KEINE_STREUUNG) return "anomalie.reihe_flach";
  if (!e.ausreisser.length) return "anomalie.keine";
  if (e.ungelesen.length) return "anomalie.gefunden.mit_luecke";
  return "anomalie.gefunden";
}
