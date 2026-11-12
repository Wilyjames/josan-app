// ============================================================
//  24.09.2026 — LA SEMAINE COURANTE MANQUANTE : L'ÉCRITURE, PUIS SA TRACE.
//
//  D'OÙ VIENT CE FICHIER. La décision 25 de le propriétaire (05.09, pavé complet dans
//  `ladeplan.js#laufendeWocheFehlt`) veut qu'au démarrage, si la semaine
//  courante manque au plan, l'app la crée et y saute. La RÈGLE — quoi créer,
//  et quand ne rien faire — vit dans `ladeplan.js`, pure, et s'y mesure sans
//  magasin. L'ÉCRITURE, elle, tenait en six lignes au milieu de l'effet de
//  chargement d'App.jsx : aucun banc ne pouvait la JOUER, seulement relire la
//  source d'App.jsx et y chercher des sous-chaînes. Elle vit ici, appelée
//  telle quelle par App.jsx, pour que la vraie chaîne — droit, magasin,
//  index, journal — se mesure de bout en bout.
//
//  LE DÉFAUT QU'ELLE CORRIGE (relevé de la Sentinelle S1, famille i :
//  « une écriture née du chargement, avant le premier geste »). La ligne de
//  Verlauf « plan/woche_angelegt » partait À CÔTÉ de l'écriture, jamais
//  après :
//
//      planungRepository.writeWeek(neuW.tag,neuW)
//        .then(()=>planungRepository.writeIndex(idx))
//        .catch(e=>console.warn("[plan] laufende Woche nicht angelegt",e));
//      logEreignis({domaene:"plan",aktion:"woche_angelegt",…}).catch(()=>{});
//
//  Or `writeWeek` REFUSE un profil qui n'a pas le droit `plan`
//  (`planRechtFehler`, data/repositories/planung.js ; la matrice standard est
//  `DISPO_PLAN_SCHREIBT` = master, chefin, teamleiter, einsatzleiter — donc
//  mitarbeiter, lohn, statistiker, kraftstoff… sont refusés). Chez eux la
//  semaine n'était jamais posée, `plan:index` restait sans elle, et le
//  journal affirmait quand même qu'elle avait été créée. Un fait qui n'a pas
//  eu lieu, écrit comme s'il avait eu lieu.
//
//  ET IL LE RÉAFFIRMAIT À CHAQUE OUVERTURE DE PAGE : la semaine restant
//  absente, `laufendeWocheFehlt` la redemandait au boot suivant et la ligne
//  repartait. Une entrée de Verlauf par chargement, pour rien.
//
//  CE QUI NE CHANGE PAS, ET CE QUI CHANGE UN PEU. Un profil qui A le droit
//  écrit les deux mêmes clefs, et sa ligne porte les mêmes champs — une
//  fois, puisque la semaine existe ensuite et que `laufendeWocheFehlt` rend
//  `null` au chargement suivant. CE QUI CHANGE : la ligne ne part plus À
//  CÔTÉ des deux écritures mais APRÈS elles, donc deux allers-retours plus
//  tard (150 à 400 ms chacun, mesure du 03.09 citée dans l'effet de
//  chargement d'App.jsx) ; son horodatage glisse d'autant, et sa place
//  parmi les autres entrées nées du même chargement peut changer. Le
//  Verlauf se range par `ts`, et aucun banc ne dépendait de cet ordre. Et
//  TENTER reste permis à tout le monde : refuser la tentative en amont
//  serait un choix de conception, il appartient à le propriétaire.
//
//  BEST-EFFORT, JAMAIS BLOQUANT — c'est ce que le propriétaire a demandé au 05.09 :
//  l'écran montre la semaine courante même si rien n'a pu être écrit. Cette
//  fonction ne jette donc jamais ; l'échec se dit à la console, comme avant.
//
//  LE REFUS NE S'ÉCRIT PAS AU VERLAUF, et c'est voulu : il se répéterait à
//  l'identique à chaque chargement, exactement le bruit qu'on retire.
//
//  `logEreignis` GARDE SON PROPRE FILET. Un journal muet — `sSet` ne lève
//  que sur une collision CAS ou un refus ferme du serveur (storage.js : le
//  tunnel, lui, met en file et RÉSOUT) — ne doit pas faire dire « laufende
//  Woche nicht angelegt » d'une semaine bel et bien posée : son échec se
//  rattrape à part et ne touche pas au verdict de l'écriture.
//
//  CE QUE LE CORRECTIF DONNE EN PLUS, sans qu'on l'ait cherché : un refus
//  venu du SERVEUR (403 sur `plan:week:…`) lève lui aussi — storage.js,
//  « le refus définitif est ANNONCÉ, après la mise en file ». La ligne ne
//  part donc plus non plus quand c'est la base, et non la matrice locale,
//  qui dit non. HORS LIGNE en revanche, `sSet` met en file et RÉSOUT : la
//  ligne part pour une semaine qui n'est encore que dans la file. C'est la
//  doctrine B de la maison (la saisie attend, la file réessaie, le serveur
//  converge), c'était déjà le cas avant, et ce n'est pas tranché ici.
// ============================================================
import { planungRepository } from "../data/repositories/planung.js";
import { logEreignis } from "./verlauf.js";

/** Persiste la semaine courante née de la décision 25, puis — et seulement
 *  si les DEUX écritures ont abouti — laisse sa ligne au Verlauf.
 *
 *  @param neuW  la semaine rendue par `ladeplan.js#laufendeWocheFehlt`
 *  @param idx   l'index complet, tag déjà glissé à sa place (`indexMitWoche`)
 *  @returns `true` si la semaine ET l'index sont écrits — c'est-à-dire si la
 *           ligne de Verlauf a été TENTÉE, ce qui n'est pas « partie » : un
 *           journal muet se rattrape ici sans changer ce verdict (cas ③ du
 *           banc). `false` dès que l'une des DEUX écritures échoue, et alors
 *           rien n'est écrit au Verlauf (cas ① et ④). Ne jette jamais.
 */
export async function laufendeWocheAnlegen(neuW, idx) {
  if (!neuW || !neuW.tag) return false;
  try {
    // L'ORDRE QUI NE PERD RIEN : le magasin d'abord, l'index ensuite — une
    // semaine absente de `plan:index` serait balayée par la vague
    // d'hydratation, qui range PAR l'index (`ordneNachIndex`).
    await planungRepository.writeWeek(neuW.tag, neuW);
    await planungRepository.writeIndex(idx);
  } catch (e) {
    console.warn("[plan] laufende Woche nicht angelegt", e);
    return false;
  }
  try {
    await logEreignis({
      domaene: "plan", aktion: "woche_angelegt", ref: neuW.tag,
      vorher: null, nachher: neuW.tag,
      details: { woche: neuW.tag, quelle: "laufende_woche_fehlte" },
    });
  } catch { /* un journal muet ne fait pas mentir une semaine posée */ }
  return true;
}
