// ============================================================
//  LA CARTE DES BEFUNDS — LA PORTE DE LECTURE DES CONSOMMATEURS.
//  29.09.2026 · update 17, Wortlaut 226, mission Z3 : « les lecteurs lisent le
//  Zeitbefund par le repository ou l'adaptateur, plus jamais les quatre clés
//  directement ».
//
//  (La citation s'écrit « Wortlaut 226 » et non « clause 226 » : c'est cette
//  forme-là que `scripts/v10/loi/wortlaut-abdeckung.mjs` compte quand il
//  demande quelle règle est portée par quel code. Une règle citée sous une
//  graphie qu'aucun compteur ne lit reste « sans preuve » dans le document —
//  et une couverture qui ne voit pas ce qui existe vaut un registre tenu à la
//  main, ce que la loi vivante refuse justement d'être.)
//
//  CE QUI SE PASSAIT. Sept lecteurs écrivaient la même ligne, chacun à sa
//  façon, chacun avec sa propre idée de ce qu'une case vide veut dire :
//
//      lohn/logic.js ......... ist[e.id]
//      lohn/nachweis.js ...... (ist || {})[e.id]
//      lib/lnw.js ............ ist && typeof ist === "object" ? ist[e.id] : undefined
//      ln/klaerung.js ........ anwesen[`${week.tag}_${e.block}_${e.tag}_${e.pi}`]
//      durchfuehrung/abschluss.js  (istZeiten || {})[z.id]
//
//  Cinq fabricants d'une même clé, et le n°319 puis le n°323 ont déjà montré
//  où cela finit : deux graphies pour un seul fait, et la moitié des écrans
//  qui ne retrouvent rien. Pire, `(ist || {})[e.id]` et `x || {}` ont le même
//  vice — ils transforment « je n'ai pas la donnée » en « il n'y a rien »
//  ([[le-garde-fou-qui-cache-le-manque]], [[ein-unbekanntes-als-tatsache-
//  zeigen]]).
//
//  CE QUE CE FICHIER APPORTE. UNE carte, construite une fois par écran ou par
//  calcul, qu'on interroge PAR EINSATZ. Elle ne recompose rien elle-même :
//  elle appelle `zeitbefundFuerEinsatz` (adapter.js), la seule composition de
//  la maison. Elle ajoute exactement deux choses :
//
//    · un CACHE par Einsatz — la paie d'un mois pose la question quatre fois
//      pour la même Schicht (`berechneLohnMonat`, `maVerlauf`, `maMonatDetail`,
//      le CSV) et rien ne doit dépendre de laquelle a parlé la première ;
//    · la question « QUELS MAGASINS M'A-T-ON DONNÉS » (`magazine`), parce
//      qu'un lecteur qui n'a pas reçu `durchfuehrung` ne doit PAS lire
//      « offen » comme un constat : il doit lire « pas mesuré ».
//
//  ELLE EST PURE. Aucun magasin lu, aucune écriture, aucun React, aucun
//  réseau. Ce qu'elle sait, on le lui donne — comme l'adaptateur. Les
//  ÉCRITURES, elles, ne passent jamais par ici : elles passent par les
//  commandes de `repository.js`, et par elles seules.
// ============================================================
import { isoDay, dayDate } from "../../lib/dates.js";
import { statusWirkung } from "../../lib/lohn.js";
import { NICHT_DURCHGEFUEHRT } from "../../lib/woche.js";
import { zeitbefundFuerEinsatz, istBrancheVon, antragFuerTag, eKey } from "./adapter.js";
import { istMitAbrechnung } from "./abrechnung.js";

/** Les cinq magasins que la carte sait lire. Nommés ici une fois, pour que
 *  `magazine` ne devienne pas une liste écrite à la main dans six endroits. */
export const MAGAZINE = ["anwesen", "ist", "durchfuehrung", "antraege", "conf"];

/**
 *  Le jour ISO d'un Einsatz, quelle que soit la forme sous laquelle son
 *  lecteur le lui a donné — et "" quand AUCUNE ne le dit.
 *
 *  Trois formes vivent dans le dépôt, et toutes les trois sont légitimes :
 *    · `e.date`             — la paie déplie son mois avec un `Date` (lohn/logic.js)
 *    · `e.monday` + `e.tag` — le Nachweis garde le lundi et l'index (nachweis.js)
 *    · `e.datum`            — la feuille LNW reçoit une chaîne (lib/lnw.js)
 *
 *  "" n'est PAS une date par défaut : c'est un aveu. La branche `abwesenheit`
 *  du Zeitbefund vaut alors `null` — « pas mesuré » — et jamais « aucune
 *  absence », ce qui serait un inconnu montré comme un fait.
 */
export function tagIsoVon(e) {
  if (!e) return "";
  if (e.date instanceof Date && !isNaN(e.date)) return isoDay(e.date);
  if (e.monday && Number.isInteger(e.tag)) {
    const d = dayDate(e.monday, e.tag);
    if (d) return isoDay(d);
  }
  const roh = String(e.datum || e.tagIso || "").slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(roh) ? roh : "";
}

/** La clé des trois anciennes cases pour un Einsatz — `e.id` quand il l'a,
 *  reconstruite par l'adaptateur sinon (jamais à la main : une seule
 *  autorité sur la forme de cette clé, n°323). */
const schluesselVon = (e) => (e && e.id)
  || (e ? eKey(e.weekTag, e.block, e.tag, e.pi) : "");

/** La clé du CACHE — la case PLUS l'identité que l'appelant a donnée. Deux
 *  appels sur la même case avec des `sid` différents décrivent deux Befunde
 *  différents (`zeitbefundId` les distingue) ; les ranger sous une seule clé
 *  ferait rendre le premier à la place du second, en silence. La journée ne
 *  varie pas pour une même case, mais elle entre aussi : une clé de cache qui
 *  ignore une partie de l'identité finit toujours par mentir. */
const cacheSchluessel = (e) => `${schluesselVon(e)}|${(e && e.sid) || ""}|${tagIsoVon(e)}`;

/**
 *  LA CARTE.
 *
 *  @param anwesen        `state:anwesen`
 *  @param ist            `state:ist`
 *  @param durchfuehrung  `state:durchfuehrung`
 *  @param antraege       `state:antraege`
 *  @param conf           `state:conf2`
 *  @param zusatz         `state:zeitbefunde` (les provenances et corrections)
 *
 *  Un magasin non donné n'est pas un magasin vide : `magazine` le dit, et
 *  chaque réponse qui en dépend le dit aussi (voir `istFuer`, `praesenzFuer`).
 */
export function befundKarte({ anwesen = null, ist = null, durchfuehrung = null,
  antraege = null, conf = null, zusatz = null } = {}) {
  const magazine = {
    anwesen: anwesen != null, ist: ist != null, durchfuehrung: durchfuehrung != null,
    antraege: antraege != null, conf: conf != null,
  };
  const cache = new Map();

  /** Le Zeitbefund d'un Einsatz — `null` quand l'Einsatz n'a pas de nom (il
   *  n'y a alors personne dont ce serait la journée). */
  function fuerEinsatz(e) {
    if (!e || !e.name) return null;
    const k = cacheSchluessel(e);
    if (cache.has(k)) return cache.get(k);
    const zb = zeitbefundFuerEinsatz(e, {
      weekTag: e.weekTag, sid: e.sid || "", tagIso: tagIsoVon(e),
      anwesen, ist, durchfuehrung, conf, antraege, zusatz,
    });
    cache.set(k, zb);
    return zb;
  }

  /**
   *  Les heures réelles d'un Einsatz, sous la forme du Zeitbefund
   *  (`{ von, bis, pause, abgleich, planNetto, ts, quelle }`) — ou `null`.
   *  C'est CELA que `lib/lohn.js#istEinsatz` consomme depuis Z3 : le lecteur
   *  n'indexe plus `state:ist`, il pose la question.
   *
   *  UNE LIGNE SANS PERSONNE A QUAND MÊME SES HEURES. La clôture
   *  (`durchfuehrung/abschluss.js`) compte les relevés d'une Schicht ligne par
   *  ligne, et certaines de ces lignes n'ont pas de nom : elles n'ont donc pas
   *  d'identité de Zeitbefund (`zeitbefundId` rend ""), mais leur case existe
   *  et elle est nommée par sa clé. On la lit par l'adaptateur — la même
   *  forme, la même autorité — sans fabriquer un Befund qui n'aurait personne
   *  pour sujet. Mesuré : sans cette branche, l'Ampel des Ist-Zeiten passait
   *  au rouge en silence (banc R10 · A5, ①).
   */
  //  30.09.2026 · UPDATE 16 (clauses 222 et 223) — ET LE DÉCOMPTE COMMANDE.
  //  « ce que le systeme propose et ce que lui il abrechnen aufinal ». Le
  //  décompte du Lohn-Manager passe PAR ICI, et par nulle part ailleurs :
  //  c'est le point unique que Z3 a ouvert, donc Lohn, Lohn-Monat, Nachweis,
  //  la feuille LNW et les exports le reçoivent tous par construction, sans
  //  qu'aucun d'eux ait à connaître l'update 16. Un branchement par écran
  //  aurait fait cinq vérités pour un seul mois de paie.
  //  LA PROPOSITION N'EST PAS RÉÉCRITE : elle repart sous `vorschlag`,
  //  intacte, `null` compris (`istMitAbrechnung`).
  function istFuer(e) {
    const zb = fuerEinsatz(e);
    if (zb) return istMitAbrechnung(zb.ist, zb.abrechnung);
    const k = schluesselVon(e);
    return k && ist && typeof ist === "object" ? istBrancheVon(ist[k]) : null;
  }

  /** La présence — toujours un objet pour un Einsatz connu, `offen` au pire.
   *  `gemessen` dit si le magasin a été donné : sans lui, « offen » veut dire
   *  « je n'ai pas regardé », pas « personne n'a rien dit ». */
  function praesenzFuer(e) {
    const zb = fuerEinsatz(e);
    if (!zb) return null;
    return { ...zb.praesenz, gemessen: magazine.anwesen };
  }

  /** L'ÉTAT DE TRAJET DU TÉLÉPHONE — `null` quand la case n'en porte pas.
   *  14.10.2026 · LAUF 4 · D1.
   *
   *  POURQUOI IL A SA PORTE. `state:anwesen` porte DEUX faits dans une seule
   *  case : la présence constatée et l'état de déplacement du téléphone
   *  (`FAHRT_STATUS`). L'adaptateur les sépare depuis la correction du constat
   *  ④ — un « unterwegs » recopié dans `praesenz.status` faisait passer la
   *  journée pour renseignée devant la clôture du mois. Mais un écran qui
   *  voulait VRAIMENT l'état de trajet le lisait, lui, dans `praesenz` : sans
   *  cette porte, séparer les deux faits le lui aurait pris en silence.
   *  `gemessen` suit la même règle que la présence : sans le magasin, `null`
   *  veut dire « je n'ai pas regardé ». */
  function fahrtFuer(e) {
    const zb = fuerEinsatz(e);
    if (!zb || !zb.fahrt) return null;
    return { ...zb.fahrt, gemessen: magazine.anwesen };
  }

  /** Le constat de Durchführung — même règle que la présence. */
  function durchfuehrungFuer(e) {
    const zb = fuerEinsatz(e);
    if (!zb) return null;
    return { ...zb.durchfuehrung, gemessen: magazine.durchfuehrung };
  }

  /** L'absence approuvée qui recouvre la journée de cet Einsatz — `null`
   *  quand il n'y en a pas, ET `null` quand le jour n'est pas connu. Les deux
   *  se distinguent par `magazine.antraege` et `tagIsoVon(e)`, jamais par
   *  devinette. */
  function abwesenheitFuer(e) {
    const zb = fuerEinsatz(e);
    return zb ? zb.abwesenheit : null;
  }

  /** L'absence approuvée d'une personne un jour donné, SANS Schicht — le
   *  bandeau des absences et la clôture posent la question ainsi. */
  function abwesenheitAmTag(name, tag) {
    return antragFuerTag(antraege, name, tag);
  }

  /**
   *  LA WIRKUNG QUE LE ZEITBEFUND COMMANDE — la question de la paie.
   *
   *  Elle vivait dans `weekEinsaetze` (lib/woche.js l. 633) et nulle part
   *  ailleurs : `e.wirk` était enrichi en consultant un état de MODULE posé
   *  par `setDurchfuehrung`. Autrement dit, la paie lisait bien la troisième
   *  clé — mais par une variable globale, sans que son appelant puisse voir
   *  laquelle, ni lui en donner une autre. C'est ce chemin invisible que Z3
   *  rend nommable : ici, le constat vient du Zeitbefund qu'on a sous la main.
   *
   *  `NICHT_DURCHGEFUEHRT` et `statusWirkung` sont IMPORTÉS, jamais recopiés :
   *  deux barèmes pour une seule décision divergent toujours.
   *
   *  @returns {?object} la Wirkung, ou `null` quand le constat n'a pas été
   *      mesuré — et `null` ne se lit pas « tout va bien ».
   */
  function wirkungFuer(e) {
    const zb = fuerEinsatz(e);
    if (!zb) return null;
    if (!magazine.durchfuehrung) return null;
    if (zb.durchfuehrung && zb.durchfuehrung.status === "nicht_durchgefuehrt")
      return NICHT_DURCHGEFUEHRT;
    return statusWirkung(zb.plan ? zb.plan.status : "");
  }

  return { fuerEinsatz, istFuer, praesenzFuer, fahrtFuer, durchfuehrungFuer,
    abwesenheitFuer, abwesenheitAmTag, wirkungFuer, magazine };
}

/**
 *  La carte qu'un lecteur se donne quand son appelant ne lui en a pas passé.
 *
 *  POURQUOI CETTE FONCTION EXISTE, ET POURQUOI ELLE N'EST PAS UN DÉFAUT MUET.
 *  `App.jsx` (que Z3 ne touche pas) appelle encore la paie et le Nachweis avec
 *  `ist` seul. Leur retirer ce paramètre aurait cassé douze écrans d'un coup ;
 *  le garder SANS rien dire aurait laissé croire que la carte est complète
 *  alors qu'elle ne porte qu'un magasin sur cinq. Elle le porte donc, et
 *  `karte.magazine` le dit à qui demande.
 *
 *  Le jour où Z4 passera les cinq magasins depuis App.jsx, cet appel devient
 *  un `befund` fourni, et rien d'autre ne change.
 */
export function karteOder(befund, magazine) {
  return befund || befundKarte(magazine || {});
}
