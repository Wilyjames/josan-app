// ============================================================
//  SIM5 · ABW-X18-DST-01 — LA NUIT DU CHANGEMENT D'HEURE, CALCULÉE SUR DE
//  VRAIS INSTANTS. (La phrase qu'elle fait écrire vit dans
//  `components/ZeitumstellungHinweis.jsx` ; ici, rien ne se peint.)
//
//  CE QUI MANQUAIT, MESURÉ À L'ÉCRAN PAR S5 (BROWSER_STAGING, 21.10.2026,
//  `ist/formes-X18-X15.json`) : « Le Wochenplan de la semaine 19–25.10.2026
//  affiche bien le dimanche 25.10 et porte des heures, mais n'énonce AUCUNE
//  règle de comptage (0 phrase de règle relevée sur /plan). » /bilanz et
//  /monat énoncent la leur ; /plan, non. Le mot même de la bascule
//  n'apparaissait nulle part : zéro « Zeitumstellung » dans tout `src/`.
//
//  LA RÈGLE, tranchée par le propriétaire le 21.10 au soir et écrite au Soll
//  (CONSIGNES-SIM5 §0 bis) : « Tranche en heures écoulées : la nuit du
//  25.10 compte le temps réellement écoulé (la nuit fait 9 h de présence
//  réelle), pour le repos et la paie. » Cet écran l'ÉNONCE ; il ne la
//  calcule pas. Le comptage lui-même est aligné par la ligne O2 dans
//  `src/lib` — et la phrase ne vaut que si cet alignement l'accompagne.
//
//  ⚠ LE CALCUL EST SUR DE VRAIS INSTANTS, ET C'EST TOUT L'ENJEU.
//  Une arithmétique de 1440 minutes par jour — celle de `netMinutes`,
//  d'`arbzgMessung` et d'`arbzgMap` — ne PEUT PAS voir une bascule : elle
//  rendra toujours 24. On compare donc deux MIDIS LOCAUX consécutifs.
//  Midi, et pas minuit : à Berlin l'heure de 02:00 à 03:00 est doublée le
//  25.10.2026 et sautée le 28.03.2027 — un minuit nu est ambigu certains
//  jours, midi ne l'est jamais. L'écart midi→midi EST la durée de la nuit
//  qui les sépare : 25 h en octobre, 23 h fin mars, 24 h sinon.
//
//  L'UTILITAIRE QUI MÉRITERAIT D'EXISTER, et qui n'est pas écrit ici
//  parce que `src/lib` appartient à la ligne O2 : une
//  `zeitumstellungIn(vonInstant, bisInstant)` dans `src/lib/dates.js`,
//  voisine de `berlinTag` / `berlinTageDiff`, qui rendrait la nuit de
//  bascule d'un intervalle et sa durée. Six lieux du moteur la voudraient
//  (`lohn.js:netMinutes`, `arbzg.js`, `planungsAssistent.js:arbzgMap`,
//  `woche.js:ruheVerstoesse`, `durchfuehrung/differenz.js`,
//  `zeitbefund/abrechnung.js`). Tant qu'elle n'existe pas, la coque
//  compte chez elle — et ne compte QUE pour savoir quoi écrire.
//
//  LES TEXTES. L'allemand naît ici (c'est le périmètre de la coque) ; la
//  clef et ses six langues appartiennent à `src/i18n.js`, prêté à la ligne
//  O6 — le routage est écrit dans `ROUTAGE.jsonl`. Jusqu'à son passage,
//  `tt()` rend l'allemand, qui EST la clef : la maison fait ainsi partout.
//  Le nombre (25 / 23) s'INTERPOLE — il n'entre jamais dans la clef.
// ============================================================
import { berlinTag, berlinTagPlus, berlinInstant } from "../../lib/dates.js";

/** La clef i18n, avec son gabarit. Le nombre n'y est pas, et n'y sera jamais. */
export const ZEITUMSTELLUNG_REGEL =
  "Diese Woche trägt die Zeitumstellung: Stunden zählen als tatsächlich verstrichene Zeit — die Nacht der Umstellung dauert {stunden} Stunden. Das gilt für Ruhezeit und Lohn.";

/**
 * La nuit de bascule d'une semaine affichée, s'il y en a une.
 *
 * @param {string|Date} montag le lundi de la semaine AFFICHÉE (`week.monday`,
 *   que la maison stocke en ISO d'un minuit local).
 * @returns {{stunden:number, tag:number}|null} `stunden` = la durée réelle de
 *   la nuit (25 en octobre, 23 fin mars) ; `tag` = l'index du jour qui SUIT
 *   la bascule (0 = lundi, 6 = dimanche). `null` si la semaine n'en porte pas,
 *   ou si le lundi est illisible — une date qu'on ne sait pas lire ne fabrique
 *   pas une règle.
 */
export function umstellungsNacht(montag) {
  let tag0 = berlinTag(montag);   // 11.11.2026 : le jour DE BERLIN, pas celui du poste — en UTC ou à l'étranger la règle se taisait (ou parlait la mauvaise semaine)
  if (!tag0) return null;
  if (new Date(`${tag0}T12:00:00Z`).getUTCDay() === 0) tag0 = berlinTagPlus(tag0, 1);   // un lundi rangé à l'est de Berlin : son minuit est encore dimanche soir ici
  // Midi DE BERLIN du jour `i` de la semaine. `berlinTagPlus` normalise le
  // débordement de mois et d'année : la semaine 28.12–03.01 est juste.
  const mittag = (i) => { const [j, mo, t] = berlinTagPlus(tag0, i).split("-"); return berlinInstant(j, mo, t, 12) || new Date(NaN); };
  // Six nuits, toutes ENTIÈREMENT dans la semaine affichée : lundi→mardi
  // jusqu'à samedi→dimanche. Dans l'Union, la bascule tombe toujours sur la
  // dernière ; la boucle ne le suppose pas pour autant.
  for (let i = 0; i < 6; i++) {
    const stunden = Math.round((mittag(i + 1).getTime() - mittag(i).getTime()) / 36e5);
    if (Number.isFinite(stunden) && stunden !== 24) return { stunden, tag: i + 1 };
  }
  return null;
}
