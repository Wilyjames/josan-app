// ============================================================
//  SIM5 · ABW-X16-LANG-01/04/07/10/13 — LES PHRASES DU FIL QUI PORTENT
//  UN THÈME.
//
//  CE QUI L'A FAIT NAÎTRE. La ligne S5 a relevé à l'écran du staging, le
//  21.10.2026, que « Allgemein » et « Problem » restaient allemands sur
//  l'écran `msgs` dans les cinq langues, aux deux largeurs — alors que le
//  dictionnaire porte les deux mots depuis longtemps. La table `TOPICS`
//  (`lib/roles.js`) n'est pas en cause : ses clefs sont allemandes, ce
//  qui est la forme normale d'une clef dans cette maison. Il manquait
//  l'appel au traducteur au moment de PEINDRE, à huit endroits de
//  `legacy/App.jsx`.
//
//  POURQUOI CE FICHIER EXISTE, ET N'EST PAS TROIS LIGNES DANS App.jsx.
//  Deux de ces huit endroits sont des INVITES de saisie, et un troisième
//  (le même écran, côté Mitarbeiter) est le message de confirmation après
//  l'envoi : trois phrases entières, allemandes, dans lesquelles le thème
//  est glissé. Les traduire demandait des clefs ; les clefs demandaient un
//  endroit. `App.jsx` est cité par numéro de ligne par les artefacts du
//  LAUF 4 et ne gagne aucune ligne — la règle « remplacer, jamais
//  insérer ». La coque a donc son propre fichier, comme
//  `schale/zeitumstellung.js` l'a fait pour la règle du changement
//  d'heure.
//
//  ⚠ LE THÈME N'ENTRE PAS DANS LA CLEF. Six thèmes feraient six clefs par
//  phrase, dix-huit phrases pour trois. Le marqueur `{thema}` reste dans
//  la clef, et le thème — lui-même TRADUIT — s'y pose après coup. C'est la
//  loi que la maison applique déjà aux nombres (`ttSatz`, bas de
//  `i18n.js`) et que le banc du changement d'heure garde pour
//  `{stunden}`.
//
//  ⚠ LE THÈME EST TRADUIT AVANT D'ÊTRE POSÉ, pas après. Si on posait la
//  clef allemande dans la phrase traduite, `tt` ne reviendrait plus
//  jamais dessus et l'écran rendrait « Message (Allgemein) au
//  collaborateur … » : une phrase à moitié traduite est pire qu'une
//  phrase entièrement allemande, parce qu'elle a l'air finie.
//
//  OÙ VIVENT LES TRADUCTIONS, ET POURQUOI PAS DANS `i18n.auto.js`. Le
//  banc `i18n.coverage` exige qu'un littéral écrit `tt("…")` DANS un
//  .jsx soit porté par `i18n.auto.js`. Aucune des trois clefs ci-dessous
//  n'en est un : elles naissent ici, dans un .js, et arrivent à l'écran
//  par une variable — exactement comme les gabarits que la décision
//  Unterkunft compose (`i18n.js`, bloc SIM5 X16 du 21.10). Elles sont donc
//  posées dans `i18n.js`, dont les lignes ne sont pas citées par le LAUF 4,
//  et le banc de ce lot vérifie ce qui compte vraiment : que `ttFor` rende
//  les trois phrases dans les cinq langues, marqueur intact.
//
//  À RELIRE PAR QUI TIENT LA LANGUE : les tournures turque, polonaise et
//  roumaine sont posées sans locuteur, comme le bloc X16 voisin le dit de
//  ses propres gabarits. Le doute est écrit, il n'est pas caché.
// ============================================================
import { tt } from "../../i18n.js";

/** L'invite du champ de saisie, côté Disposition : on écrit AU salarié. */
export const INVITE_AN_MITARBEITER = "Mitteilung ({thema}) an den Mitarbeiter …";

/** L'invite du champ de saisie, côté Mitarbeiter : on écrit À la Disposition. */
export const INVITE_AN_DISPOSITION = "Mitteilung ({thema}) an die Disposition …";

/** Ce que le salarié lit une fois son message parti. */
export const GESENDET_AN_STELLE = "Gesendet ({thema}) — die zuständige Stelle sieht es sofort"; export const GESPEICHERT_OHNE_NETZ = "Gespeichert ({thema}) — wird gesendet, sobald wieder Netz da ist";   // P007-4 (11.11.2026) : hors ligne, « sieht es sofort » était faux

/**
 * Une phrase du fil, dite dans la langue active, le thème dedans.
 *
 * `vorlage` est l'une des trois clefs ci-dessus ; `thema` est la valeur de
 * `TOPICS[…]`, c'est-à-dire une clef allemande elle aussi. Les deux passent
 * par `tt` CHACUNE de son côté, puis seulement le marqueur est rempli.
 *
 * `String.replace` avec une chaîne ne remplace que la PREMIÈRE occurrence :
 * c'est voulu, un marqueur une fois et une seule. Et si une traduction
 * perdait son `{thema}`, la phrase sortirait sans thème plutôt que
 * fausse — le banc de ce lot rougit avant.
 */
export function themenSatz(vorlage, thema) {
  return tt(String(vorlage || "")).replace("{thema}", tt(String(thema || "")));
}
