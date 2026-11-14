// ============================================================
//  24.10.2026 · ORDRE DE PROPRIETAIRE — LE PLAN S'ENVOIE D'À CÔTÉ DU PLAN.
//
//  « Le bouton là doit être à côté du einsatzplan et ça envoie la
//  notification à tous les mitarbeiter planifiés... le einsatzleiter doit
//  pouvoir modifier son plan confortablement... et quand il finit il clique
//  sur ce bouton et tout le monde reçoit le planning. Et quand il y a un
//  import via Excel ça doit être pareil : il doit pouvoir vérifier l'import
//  et ensuite il clique sur le bouton et tous les mitarbeiter reçoivent la
//  notif et le plan dans l'app pour bestätigen. »
//
//  CE FICHIER EST LE FABRICANT UNIQUE de l'envoi « Plan an alle senden »
//  (n°321/345 : une règle, un fabricant). La liste des destinataires vient
//  de `planEmpfaenger` (dédoublonnée par `namensSchluessel`, pour qu'une
//  graphie divergente ne fasse pas deux messages au même homme) ; chaque
//  homme reçoit le texte de SON plan dans la langue de SA fiche
//  (`planNachricht`) en Mitteilung in-app (`from: "dispo"`) ; et `state:wa`
//  reçoit l'heure d'envoi — c'est d'elle que le board des Bestätigungen
//  tire « Plan gesendet vor 3 h », la deadline de 24 h et l'escalade
//  (07.10.2026, rueck.js, BESTAETIGUNG_FRIST_H).
//
//  DEUX SURFACES, UN SEUL CORPS : le bouton du Wochenplan
//  (components/PlanSendenKnopf.jsx) et l'écran KOMMUNIKATION → WhatsApp
//  (App.jsx, `sendAll`). AUCUNE cloche ne naît ailleurs : un import (écran
//  Excel ou outil de la Dispo) n'envoie RIEN de lui-même ; seul ce geste,
//  après la vérification d'un humain, parle aux hommes.
// ============================================================
import { frage } from "../../lib/frage.js"; import { rueckmeldung, WARTET_TEXT } from "../../lib/ehrlicheRueckmeldung.js";
import { tt } from "../../i18n.js";
import { uid, namensSchluessel } from "../../lib/format.js";
import { maByName } from "../../lib/lohn.js";
import { planNachricht, planEmpfaenger } from "../../lib/planNachricht.js";
import { weekEinsaetze, geplanteSchicht, bestaetigungsTorLesen } from "../../lib/woche.js";
import { personInhalt, kopieVon, hatKopieInWoche, inhaltGleich, kopieStempeln, tagAusKopie, zeileAusKopie } from "../../lib/planKopie.js";
import { wKey, wochenStatus } from "../bestaetigung/logic.js";
import { amVergleich, planAm } from "../../lib/schichtStand.js"; import { berlinTagPlus } from "../../lib/dates.js";   //  06.11 hotfix : la Schicht ajoutée après l'envoi (weltFuerMa)
//  URGENCE KW44 (relève, 24.10) : le lundi d'une semaine et le jour
//  courant se lisent tous deux sur l'horloge de BERLIN — `berlinTag` pour
//  l'INSTANT que la maison stocke, `heuteIso` pour l'étalon n°252.
import { berlinTag, heuteIso, montagVonWeekTag, isoDay } from "../../lib/dates.js";
import { zuweisungAvise } from "./planStille.js";
import { notificationsRepository } from "../notifications/repository.js";
import { sGet } from "../../lib/storage.js"; import { abwesenheitsPruefer } from "../abwesenheit/deckung.js"; import { nachVersandStrengAn } from "./nachVersandStreng.js";   //  12.11 : read_from["schicht:nach_versand_streng"] (20261111430000)

/** Les Einsätze qui comptent pour l'envoi : ceux du plan, qui ont lieu. */
export const planSendenEinsaetze = (week) =>
  week ? weekEinsaetze(week).filter(geplanteSchicht) : [];

// ------------------------------------------------------------
//  24.10.2026, quatrième ordre de Proprietaire sur le même geste, mot pour mot :
//  « Comment se fait-il qu'un collaborateur peut déjà voir dans son
//  application son plan de travail alors que l'Einsatzleiter n'a pas encore
//  cliqué sur Plan senden ? C'est pas possible. La confirmation, la
//  notification et même le fait que la Schicht apparaisse dans le compte du
//  Mitarbeiter : il faut d'abord qu'on appuie sur Plan senden. »
//
//  LA RÈGLE, en une phrase : une semaine À VENIR n'existe pour un
//  Mitarbeiter qu'une fois le plan ENVOYÉ à lui (`state:wa`, la même
//  autorité que l'horloge des Bestätigungen). Une semaine COMMENCÉE reste
//  visible même sans envoi : cacher lundi matin la Schicht d'un homme déjà
//  en route serait l'urgence du 14.10 (« keine Schicht ») refaite exprès.
// ------------------------------------------------------------
//  URGENCE KW44, mesurée le 24.10 par la fenêtre de relève — CETTE PORTE
//  S'OUVRAIT UN JOUR TROP TÔT, ET SANS QU'AUCUN PLAN SOIT PARTI.
//  `monday` est stocké en UTC (`packWeek`, lib/woche.js : `revDate(monday)
//  .toISOString()`), donc le lundi 00:00 de Berlin y est la VEILLE :
//  KW43 « 2026-10-18T22:00:00.000Z » (valeur EXACTE de la sauvegarde de
//  production du 16.10) et KW44 « 2026-10-25T23:00:00.000Z » se découpaient
//  en un DIMANCHE. Dès ce dimanche, tout Mitarbeiter voyait ses Schichten —
//  plan, Bestätigung, réveil .ics, chat — sans que « Plan senden » ait été
//  cliqué : l'inverse exact du quatrième ordre ci-dessus.
//  Le défaut de `heute` portait la MÊME faute en miroir : le jour UTC, que
//  l'étalon n°252 (lib/dates.js) refuse mot pour mot — entre 00:00 et 02:00
//  à Berlin il rend la veille, et n'eût corrigé que `monday` que la semaine
//  se serait fermée pendant la première heure de son propre lundi.
//  LES DEUX CÔTÉS NOMMENT DONC BERLIN : `berlinTag` est l'autorité du jour
//  calendaire d'un INSTANT (ce que `monday` est), et `heuteIso` celle du jour
//  courant. Pas `isoDay` : la maison a refusé le 16.10 de lui faire nommer
//  Berlin, parce qu'elle sert aussi des bornes construites en local
//  (dates.js:95-112). La règle est ainsi vraie sous tout fuseau de machine.
//
//  06.11.2026 · ORDRE DE PROPRIETAIRE (hotfix prod) — PLUS AUCUNE EXCEPTION.
//  « Un Mitarbeiter ne voit SA planification (et une Schicht ajoutée) QUE
//  lorsque l'Einsatzleiter clique Plan senden. Aucune exception. » Et : « ils
//  peuvent même bestätigen des Schichten DU PASSÉ. Ça ne doit pas être le cas. »
//  Cet ordre REMPLACE l'exception « semaine commencée » (98aaa386f, 24.10,
//  née de l'urgence du 14.10) : une semaine passée, en cours ou à venir n'est
//  « freigegeben » pour un homme QUE si `state:wa` porte son envoi. Le risque
//  du lundi matin se traite par un « Plan senden » AVANT le déploiement
//  (comptage en lecture seule), pas par une porte ouverte sans envoi.
//  `monday` et `heute` restent dans la signature (huit appelants) ; le jour ne
//  décide plus de rien ici.
/**
 *  06.11.2026 · hotfix Schicht c) (m1 du relecteur) — UNE CLOCHE DE SCHICHT
 *  VERS UN MITARBEITER n'existe que si sa Schicht existe pour lui : semaine
 *  envoyée (`state:wa`), ou semaine entièrement passée (variante b, lecture
 *  seule). Semaine illisible → non (« aucune exception »). Fonction pure.
 */
export function glockeFuerMaGesendet({ tag, name, waState, heute }) {
  if ((waState || {})[wKey(tag, name)]) return true;
  const mo = montagVonWeekTag(tag);
  if (!mo) return false;
  return berlinTagPlus(isoDay(mo), 6) < (heute || heuteIso());
}

export function schichtFreigegeben({ tag, monday, name, waState, heute }) {
  void monday; void heute;
  return !!(waState || {})[wKey(tag, name)];
}

/**
 *  24.10.2026, CINQUIÈME ORDRE DE PROPRIETAIRE — IL NAVIGUE, MAIS IL NE CONFIRME
 *  PAS ENCORE. Ce fabricant VIDAIT les cases du Mitarbeiter dans toute
 *  semaine à venir non envoyée : « pour lui la semaine est vide ». Il
 *  appliquait le QUATRIÈME ordre, cité plus haut, qui nommait trois choses
 *  d'un souffle — la confirmation, la notification, ET l'apparition de la
 *  Schicht dans son compte.
 *
 *  Proprietaire a depuis séparé les trois, mot pour mot : « le collaborateur doit
 *  avoir la possibilité de naviguer même dans les semaines futures... il peut
 *  naviguer dans son plan même 2 semaines après ou à l'avance. Mais je dis
 *  seulement qu'il REÇOIT sa planification dans son téléphone quand le
 *  planificateur a cliqué sur Plan senden. »
 *
 *  Les deux ordres se contredisaient sur la VISIBILITÉ, et la question lui a
 *  été posée avec ses deux phrases côte à côte. Sa décision :
 *    · la navigation est RÉTABLIE — il voit sa semaine à venir, envoyée ou non ;
 *    · la BESTÄTIGUNG reste fermée jusqu'au clic (le quatrième ordre la
 *      nommait, et rien de plus récent ne le contredit) ;
 *    · la CLOCHE reste muette, là où elle est déjà gardée (App.jsx:8904).
 *
 *  Vider les cases gardait les trois d'un seul geste, et c'est précisément ce
 *  qui a coûté la navigation à 86 Mitarbeiter. Ce fabricant rend donc le monde
 *  TEL QUEL ; `schichtFreigegeben` reste l'autorité UNIQUE du « cette semaine
 *  lui a-t-elle été envoyée ? », et c'est elle que la Bestätigung interroge.
 */
//  06.11.2026 · ORDRE DE PROPRIETAIRE (hotfix prod) — CE QUI PRÉCÈDE EST REMPLACÉ.
//  La décision du 24.10 (60e28611c, « il navigue, mais il ne confirme pas
//  encore ») laissait VOIR les Schichten non envoyées. L'ordre du 06.11 :
//  « un Mitarbeiter ne voit SA planification (et une Schicht ajoutée) QUE
//  lorsque l'Einsatzleiter clique Plan senden. Aucune exception. »
//  Il navigue toujours dans toutes les semaines ; mais SES cases n'y existent
//  que si elles lui ont été envoyées :
//    · semaine jamais envoyée à lui (`state:wa` par `wKey(tag, nom de la
//      case)`) → ses cases sont vides, passé, en cours ou à venir ;
//    · semaine envoyée, mais une Schicht d'aujourd'hui ou plus tard datée
//      (`stand.am`, Wortlaut 410 ①) APRÈS son envoi → cette case est vide
//      jusqu'au prochain « Plan senden » (le bouton la compte en `veraltet`).
//      Un jour déjà passé d'une semaine envoyée reste visible : une
//      correction après coup n'efface pas un jour travaillé (et
//      `selbstAntwortErlaubt` interdit de toute façon de le confirmer).
//  DÉCISION DE PROPRIETAIRE DU 06.11 SUR LE PASSÉ (variante b) : une semaine
//  ENTIÈREMENT PASSÉE jamais envoyée (512 Schichten, 62 MA mesurés en prod en
//  lecture seule) reste VISIBLE à l'homme, en lecture seule — elle n'est
//  jamais bestätigbar (`schichtFreigegeben` dit non, et la Schicht est finie).
//  La règle stricte vaut à partir de la semaine EN COURS.
//  Plan, cases, Bestätigung, .ics, chat et cloche du portail lisent ce monde-ci
//  (App.jsx, `MA`) : vider la case ferme tout d'un geste.
//  07.11.2026 · HOTFIX « PLAN SENDEN » (ordre de Proprietaire) — LE JUGE EST PAR
//  PERSONNE, ET CE QUI A ÉTÉ ENVOYÉ RESTE VALIDE.
//  « la modification ne doit pas effacer ce qui avait deja ete envoyer
//  anterieurement... tant que la modification n es pas envoyer... ce qui a ete
//  envoyer anterieurement reste valide » ; « un änderung sans plan senden
//  n enleve pas la visibilite de ce qui etait deja la au prealable. ce n est
//  que le änderung qui ne sera dans ce cas pas encore visible ».
//  Le tampon `stand` est posé par Kasten-JOUR : retirer un collègue datait la
//  journée de tous. Le juge lit désormais LA COPIE ENVOYÉE (lib/planKopie.js) :
//    'aktuell'    — il voit la case telle qu'elle est (rien de ce qu'il voit
//                   n'a changé depuis son envoi, ou jour passé) ;
//    'kopie'      — ce qu'il voit a changé : il voit CE QU'IL A REÇU ;
//    'unsichtbar' — jamais envoyée à lui, ou ajoutée après son envoi.
//  TRANSITION (envois d'avant ce hotfix, sans copie) : on ne sait pas ce qui
//  est parti. Rien ne disparaît (le hotfix provisoire 822355e74) : la case est
//  montrée telle qu'elle est ; datée après l'envoi, elle est en LECTURE SEULE
//  (zelleBestaetigbar, nurLesenIds) et son homme est « veraltet » — sauf s'il
//  l'a confirmée et que sa confirmation vaut encore (rien à lui renvoyer).
//  Le prochain Plan senden pose la copie et sort de la transition.
export function zellUrteil({ week, block, d, zellName, waState, heute, bi = null, pi = null, status = null }) {
  const h = heute || heuteIso();
  const montag = berlinTag(week && week.monday);
  const gesendet = (waState || {})[wKey(week && week.tag, zellName)];
  if (!gesendet) return montag && berlinTagPlus(montag, 6) < h ? "aktuell" : "unsichtbar";   //  (b) semaine passée : lecture seule
  const tagIso = montag ? berlinTagPlus(montag, d) : "";
  if (tagIso && tagIso < h) return "aktuell";   //  jour passé d'une semaine envoyée
  const D = ((block && block.days) || [])[d];
  const k = namensSchluessel(zellName);
  if (hatKopieInWoche(week, k)) {
    const kopie = kopieVon(D, k);
    if (!kopie) return "unsichtbar";   //  ajoutée après l'envoi
    return inhaltGleich(kopie.i, personInhalt(block, d, k)) ? "aktuell" : "kopie";
  }
  //  Transition : visible ; la lecture seule se décide dans zelleBestaetigbar.
  void bi; void pi; void status;
  return "aktuell";
}
//  Transition : l'homme a-t-il CONFIRMÉ cette case, et sa confirmation
//  vaut-elle encore (wochenStatus : « bestaetigt », pas « geaendert ») ?
function uebergangBestaetigt({ week, bi, d, pi, k, status }) {
  const m = status || statusAusTor(week);
  if (!m || typeof m.get !== "function" || bi == null || bi < 0) return false;
  const b = (week.blocks || [])[bi];
  const pis = pi != null ? [pi] : ((b && b.pers) || []).map((_, i) => i);
  return pis.some((i) => {
    const z = (((b && b.pers) || [])[i] || {}).perDay;
    const c = z && z[d];
    if (!c || ![c.gemeldet, c.abgerechnet].some((n) => n && namensSchluessel(n) === k)) return false;
    return ((m.get(`${week.tag}_${bi}_${d}_${i}`) || {}).st) === "bestaetigt";
  });
}
const _torStatus = new WeakMap();
function statusAusTor(week) {
  const t = bestaetigungsTorLesen();
  if (!t || !week) return null;
  const c = _torStatus.get(week);
  if (c && c.conf === t.conf && c.conf2 === t.conf2) return c.m;
  let m;
  try { m = wochenStatus(week, t.conf || {}, t.conf2 || {}); } catch { m = null; }
  _torStatus.set(week, { conf: t.conf, conf2: t.conf2, m });
  return m;
}
export function zelleSichtbar(arg) {
  return zellUrteil(arg) !== "unsichtbar";
}
/** Train 24 (822355e74, hotfix provisoire du 07.11) : visible ne veut pas dire
 *  confirmable. Même juge que le serveur (schicht_sicht_fuer_ma, 20261107138000) :
 *  sous le régime de la copie, une case visible est confirmable (elle porte ce
 *  qui a été envoyé) ; en transition, seulement si elle n'est pas datée après
 *  l'envoi (jour passé excepté) — la case gardée visible par sa confirmation
 *  reste en lecture seule (elle est déjà confirmée). */
export function zelleBestaetigbar(arg) {
  const { week, block, d, zellName, waState, heute, streng = nachVersandStrengAn() } = arg;   //  12.11 · « an » : le juge du serveur SANS l'exception du jour passé (20261111430000)
  const gesendet = (waState || {})[wKey(week && week.tag, zellName)];
  if (!gesendet || zellUrteil(arg) === "unsichtbar") return false;
  if (hatKopieInWoche(week, namensSchluessel(zellName))) return !streng || !!kopieVon(((block && block.days) || [])[d], namensSchluessel(zellName));   //  « an » : SA copie sur CETTE case, jour passé ou non
  const montag = berlinTag(week && week.monday);
  const tagIso = montag ? berlinTagPlus(montag, d) : "";
  if (!streng && tagIso && tagIso < (heute || heuteIso())) return true;
  const am = planAm((((block && block.days) || [])[d] || {}).stand);
  return !am || !(amVergleich(am, gesendet) > 0);
}
export function weltFuerMa(data, name, waState, heute) {
  if (!data || !Array.isArray(data.weeks) || !name) return data;
  const k = namensSchluessel(name);
  const h = heute || heuteIso();
  const ws = waState || {};
  let geaendert = false;
  const weeks = data.weeks.map((w) => {
    if (!w || !Array.isArray(w.blocks)) return w;
    let wGeaendert = false;
    const nurLesen = [];
    const blocks = w.blocks.map((b, bi) => {
      if (!b || !Array.isArray(b.pers)) return b;
      let bGeaendert = false;
      const kopieTage = new Map();   //  d → la copie à montrer pour ce jour
      const pers = b.pers.map((p, pi) => {
        if (!p || !Array.isArray(p.perDay)) return p;
        let pGeaendert = false;
        const perDay = p.perDay.map((z, d) => {
          if (!z) return z;
          const zellName = [z.gemeldet, z.abgerechnet].find((n) => n && namensSchluessel(n) === k);
          if (!zellName) return z;
          const u = zellUrteil({ week: w, block: b, d, zellName, waState: ws, heute: h, bi, pi });
          //  07.11 (train 24) : visible ne veut pas dire confirmable.
          if (u !== "unsichtbar" && !zelleBestaetigbar({ week: w, block: b, d, zellName, waState: ws, heute: h })) nurLesen.push(`${w.tag}_${bi}_${d}_${pi}`);
          if (u === "aktuell") return z;
          pGeaendert = true;
          if (u === "unsichtbar") return {};   //  sa case n'existe pas (encore) pour lui
          const kopie = kopieVon((b.days || [])[d], k);
          kopieTage.set(d, kopie.i);
          return zeileAusKopie(z, kopie.i);   //  SA ligne telle qu'il l'a reçue
        });
        if (!pGeaendert) return p;
        bGeaendert = true;
        return { ...p, perDay };
      });
      //  07.11 · plan-mineurs (limite du hotfix) : l'homme RETIRÉ d'une case
      //  après l'envoi garde ce qu'il a reçu jusqu'au renvoi — « ce qui a été
      //  envoyé antérieurement reste valide ». Sa ligne est reconstituée depuis
      //  la copie, à la fin du Kasten (aucune position existante ne bouge), en
      //  LECTURE SEULE : il n'y a plus rien à confirmer.
      const verlassen = (ws[wKey(w.tag, name)] ? (b.days || []) : []).map((D, d) => d).filter((d) => {
        const kopie = kopieVon((b.days || [])[d], k);
        if (!kopie || kopieTage.has(d)) return false;
        const montag = berlinTag(w.monday);
        if (montag && berlinTagPlus(montag, d) < h) return false;   //  jour passé : il se lit tel qu'il est
        return !pers.some((p) => { const z = p && p.perDay && p.perDay[d]; return z && [z.gemeldet, z.abgerechnet].some((n) => n && namensSchluessel(n) === k); });
      });
      if (verlassen.length) {
        const pi = pers.length;
        const perDay = Array(7).fill(null).map((_, d) => {
          if (!verlassen.includes(d)) return { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
          const i = kopieVon(b.days[d], k).i;
          kopieTage.set(d, i);
          nurLesen.push(`${w.tag}_${bi}_${d}_${pi}`);
          return zeileAusKopie({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }, i);
        });
        pers.push({ perDay, ausKopie: true });
        bGeaendert = true;
      }
      if (!bGeaendert) return b;
      wGeaendert = true;
      if (!kopieTage.size) return { ...b, pers };
      //  La case du jour telle qu'il l'a reçue (heure, Kunde, titre, Treffpunkt…).
      const days = (b.days || []).map((D, d) => (kopieTage.has(d) ? tagAusKopie(D, kopieTage.get(d)) : D));
      const titles = (b.titles || []).map((t, d) => (kopieTage.has(d) ? (kopieTage.get(d).t || "") : t));
      const i0 = kopieTage.values().next().value;
      return { ...b, pers, days, titles, addr: i0.a || b.addr, rechnr: i0.rn || b.rechnr };
    });
    if (!wGeaendert && !nurLesen.length) return w;
    geaendert = true;
    const neu = wGeaendert ? { ...w, blocks } : { ...w };
    if (nurLesen.length) neu.nurLesenIds = nurLesen;
    return neu;
  });
  return geaendert ? { ...data, weeks } : data;
}

/**
 *  24.10.2026, deuxième ordre de Proprietaire sur le même bouton : « si un
 *  mitarbeiter a déjà reçu le planning, ça ne doit plus envoyer à ce
 *  mitarbeiter-là. Ça ne doit envoyer qu'à ceux qui n'ont pas reçu. »
 *  Et le chiffre affiché doit dire CELA — pas le compte brut des noms du
 *  plan (39, qui comptait aussi les noms sans fiche).
 *
 *  LA LAGE, calculée d'une seule main pour l'écran ET pour l'envoi :
 *    · `alle`      — les destinataires du plan (planEmpfaenger, dédoublonnés) ;
 *    · `mitFiche`  — ceux qu'une Mitteilung peut vraiment atteindre ;
 *    · `offen`     — ceux qui n'ont PAS ENCORE reçu le plan de CETTE semaine.
 *  « A reçu » se lit où l'app l'a toujours lu : `state:wa` par `wKey`
 *  (l'horloge des Bestätigungen, 07.10) — l'envoi in-app ET le lien wa.me
 *  la posent tous deux, une seule autorité.
 */
export function planSendenLage({ week, waState, stammdaten, eins = null, heute = null, statusMap = null }) {
  const einsaetze = eins || planSendenEinsaetze(week);
  const alle = planEmpfaenger(einsaetze);
  const mitFiche = alle.filter((n) => maByName(stammdaten, n));
  const ws = waState || {};
  const offen = mitFiche.filter((n) => !ws[wKey(week && week.tag, n)]);
  // ------------------------------------------------------------
  //  24.10.2026, troisième ordre de Proprietaire sur le même geste : « il doit
  //  avoir un système d'assistance qui lui rappelle qu'une modification
  //  qu'il a faite n'a pas encore été envoyée. »
  //  Le fait existe déjà, daté des deux côtés : chaque Schicht changée
  //  porte son tampon (`stand.am`, Wortlaut 410 ①), et chaque envoi porte
  //  son heure (`state:wa`). Est VERALTET l'homme dont une Schicht a bougé
  //  APRÈS son envoi : il a reçu un plan qui n'est plus le vrai. Lui seul
  //  repasse dans le compteur — pas ceux dont rien n'a changé.
  // ------------------------------------------------------------
  //  07.11.2026 · HOTFIX PLAN SENDEN — VERALTET SE JUGE PAR PERSONNE, sur la
  //  COPIE ENVOYÉE : est veraltet l'homme dont une case d'aujourd'hui ou plus
  //  tard montre autre chose que ce qu'il a reçu (case changée, case ajoutée,
  //  case quittée). La ligne d'un collègue n'y entre jamais. Le périmètre des
  //  jours reste celui d'avant (toute la semaine).
  //  Transition (envoi sans copie) : la règle d'avant, case par case, sauf
  //  une case qu'il a confirmée et dont sa confirmation vaut encore.
  void heute;
  const veraltet = mitFiche.filter((n) => {
    const gesendet = ws[wKey(week && week.tag, n)];
    if (!gesendet) return false;
    const k = namensSchluessel(n);
    const kopieRegime = hatKopieInWoche(week, k);
    return ((week && week.blocks) || []).some((b, bi) => b && Array.isArray(b.days) && b.days.some((D, d) => {
      const jetzt = personInhalt(b, d, k);
      if (kopieRegime) {
        const kopie = kopieVon(D, k);
        if (!jetzt) return !!kopie;   //  case quittée depuis l'envoi
        return !kopie || !inhaltGleich(kopie.i, jetzt);
      }
      if (!jetzt) return false;
      const am = D && planAm(D.stand);   //  hotfix a) : pas la saisie du MA
      if (!am || !(am > gesendet)) return false;
      return !uebergangBestaetigt({ week, bi, d, pi: null, k, status: statusMap });
    }));
  });
  return { einsaetze, alle, mitFiche, offen, veraltet, zuSenden: [...offen, ...veraltet] };
}

/**
 *  L'envoi lui-même : la boîte NOMME les destinataires (un envoi ne se
 *  reprend pas), puis une Mitteilung par homme, dans sa langue, et l'heure
 *  d'envoi posée pour l'horloge des Bestätigungen.
 *  Rend `true` quand quelque chose est parti.
 */
export async function planAnAlleSenden({ week, wi, hinweise, stammdaten, wochen,
  eins = null, setMsgs, setWaState, toast, bestaetigen = frage,
  //  `nurNeue` : la règle du 24.10 — seuls ceux qui n'ont pas encore reçu le
  //  plan de cette semaine reçoivent ; qui l'a déjà n'est plus dérangé.
  //  L'écran WhatsApp garde son geste historique (relance = renvoyer à tous).
  nurNeue = false, waState = null,
  //  24.10.2026 (hotfix) — LA CLOCHE D'AFFECTATION PART D'ICI, PLUS DU GESTE
  //  QUI ÉCRIT. Les six gestes de planification se taisent désormais
  //  (planStille.js) ; c'est ce geste-ci, explicite et vérifié par un humain,
  //  qui annonce à chaque homme planifié qu'il a une Schicht à confirmer.
  //  La porte est injectable pour que le banc la regarde sans réseau.
  melde = null,
  //  26.10.2026 (ordre « ça doit être optimisé ») — LES CLOCHES PARTENT EN UN
  //  LOT. `sende` relit et réécrit toute la liste `state:notifv2` à chaque
  //  avis : quarante hommes, quarante allers-retours en série. `sendeAlle`
  //  pose le lot en une seule photo. `melde` reste injectable (un avis à la
  //  fois) pour les bancs qui regardent la porte une par une.
  meldeAlle = (liste) => notificationsRepository.sendeAlle(liste),
  //  04.11.2026 · AUD-D05-G2-008 — les absences ACCORDÉES et les libérations
  //  de l'Einsatzleitung. Injectables pour le banc ; sinon la porte les relit
  //  juste avant d'envoyer (une lecture ratée n'enlève personne).
  antraege = undefined, freigaben = undefined,
  //  04.11.2026 · AUD-D05-G2-008 (suite) — les REFUS : une Schicht que l'homme a
  //  refusée (conf2 « abgelehnt », motif donné) ne lui est pas renvoyée comme
  //  « à confirmer ». `statusMap` (Map id → { st }) injectable ; sinon relu.
  statusMap = undefined,
  //  07.11.2026 · HOTFIX PLAN SENDEN — LA COPIE DE CE QUI PART. Chaque homme
  //  servi garde, case par case, ce qu'il vient de recevoir (lib/planKopie.js),
  //  écrit dans la semaine relue du serveur. Injectable pour le banc.
  kopieSchreiben = kopieInWocheSchreiben }) {
  //  26.10.2026 — UN SECOND CLIC PENDANT L'ENVOI NE RENVOIE RIEN : la semaine
  //  est tenue jusqu'à ce que le premier envoi ait fini (réussi ou non).
  const sperre = String((week && week.tag) || "");
  if (LAUFEND.has(sperre)) return false;
  LAUFEND.add(sperre);
  try {
  //  AUD-D05-G2-008 : une Schicht couverte par une AU bestätigt ou un Urlaub
  //  freigegeben ne part plus (« 6 eingeplante Mitarbeiter » comptait le malade
  //  et le congé) : ni dans la liste, ni dans le texte, ni dans la cloche.
  const abwesend = await abwesenheitsLeser({ antraege, freigaben, monday: week && week.monday });
  const abgelehnt = await abgelehntLeser({ week, statusMap });
  const einsaetze = (eins || planSendenEinsaetze(week)).filter((e) => !abwesend(e) && !abgelehnt(e));
  const names = nurNeue
    ? planSendenLage({ week, waState, stammdaten, eins: einsaetze }).zuSenden
    : planEmpfaenger(einsaetze);
  if (!names.length) { const roh = eins || planSendenEinsaetze(week); const stumm = nurNeue ? planSendenLage({ week, waState, stammdaten, eins: roh }).zuSenden : planEmpfaenger(roh); if (stumm.length) toast(`${tt("Kein Plan gesendet")}: ${stumm.join(", ")} — ${tt("Abwesenheit genehmigt oder Schicht abgelehnt")}`, "info"); return false; }   //  11.11 (audit F2) : le bouton comptait ces hommes et restait muet
  if (!await bestaetigen({ titel: tt("Einsatzplan an alle Eingeplanten senden?"), gefahr: false,
    text: `${names.length} ${tt("eingeplante Mitarbeiter erhalten eine App-Mitteilung.")}`,
    details: names.join(", "), okLabel: tt("Senden") })) return false;
  const now = new Date().toISOString(); const add = []; const ohneStamm = [];
  names.forEach((n) => { const m = maByName(stammdaten, n); if (!m) { ohneStamm.push(n); return; }
    add.push({ id: uid(), maId: m.id, name: n, from: "dispo", topic: "allgemein",
      //  Le plan part dans la langue de la FICHE, comme la relance du board.
      text: planNachricht(n, week, einsaetze, wi, hinweise, stammdaten, { sprache: m.sprache || "", wochen }),
      ts: now, rd: true, rm: false }); });
  if (!add.length) { toast(`${tt("Niemand angesprochen")} · 📵 ${ohneStamm.join(", ")} — ${tt("Keine Kontaktdaten hinterlegt")}`, "err"); return false; }
  const r = await rueckmeldung(setMsgs((p) => msgsOhneGleicheWiederholung(p, add)), "state:msgs"); if (!r.ok) return false;   // HYGIÈNE A-a (06.11) : pas deux fois de suite la même Mitteilung au même homme (fin de fichier) ;   // W1-f · 05-K2 : refus → le refus a dit sa phrase ; ni « gesendet », ni waState, ni cloche
  setWaState((p) => { const ws = { ...(p || {}) }; add.forEach((a) => { ws[wKey(week.tag, a.name)] = now; }); return ws; });
  //  La copie suit l'heure d'envoi : un échec ne défait pas l'envoi (la Mitteilung
  //  est partie) ; il se DIT, et l'homme reste « veraltet » jusqu'au prochain envoi.
  try { await kopieSchreiben(week.tag, add.map((a) => a.name), now); }
  catch (e) { console.warn("[plan] kopie", e); toast(`${tt("Plan gesendet, aber die Sendekopie wurde nicht gespeichert")}: ${(e && e.message) || e}`, "err"); }
  //  Le toast dit l'envoi dès que les Mitteilungen sont ÉCRITES (W1-f, 30.10) :
  //  les cloches suivent, et leur attente réseau ne retient plus l'écran.
  toast((r.wartet ? `${tt("Plan für")} ${add.length} ${tt("Mitarbeiter")}: ${tt(WARTET_TEXT)}` : `Plan an ${add.length} Mitarbeiter gesendet (In-App-Mitteilung)`)
    + (ohneStamm.length ? ` · 📵 ${ohneStamm.join(", ")} — ${tt("Keine Kontaktdaten hinterlegt")}` : ""));
  //  UN avis par homme planifie, jamais un par case : `zuweisungAvise` plie
  //  les cinq jours d'un meme homme en une seule cloche. Un echec de la porte
  //  ne defait pas l'envoi — la Mitteilung, elle, est deja posee.
  //  26.10.2026 : la cloche ne sonne QUE chez ceux qui viennent de recevoir
  //  la Mitteilung (`add`). Avant, en « nurNeue », elle sonnait chez chaque
  //  homme planifié — celui qui avait déjà son plan était redérangé.
  const empfangen = new Set(add.map((a) => a.maId)); const idNachName = new Map(add.map((a) => [namensSchluessel(a.name), a.maId]));   //  11.11 (audit F1) : la case SANS identifiant (import Excel, semaine ancienne) retombe sur le nom, comme la Mitteilung — sa cloche se taisait
  const avise = zuweisungAvise(einsaetze.filter((e) => e && (e.maId ? empfangen.has(e.maId) : idNachName.has(namensSchluessel(e.name)))).map((e) => (e.maId ? e : { ...e, maId: idNachName.get(namensSchluessel(e.name)) })), { wi });
  //  06.11.2026 · notif-bout-en-bout A3 (Audit C.aud-notif) : une cloche qui
  //  n'a pas pu partir ne se tait plus dans la console — l'écran le dit, avec
  //  les noms. La Mitteilung reste envoyée (elle est posée) ; seule la cloche
  //  dans l'app manque, et la Dispo sait qui prévenir autrement.
  const verloren = [];
  if (melde) {
    for (const avis of avise) {
      try { await melde(avis); } catch (e) { verloren.push(avis); console.warn("[plan] zuweisung", e); }
    }
  } else if (avise.length) {
    try { await meldeAlle(avise); } catch (e) { verloren.push(...avise); console.warn("[plan] zuweisung", e); }
  }
  if (verloren.length) {
    const an = new Set(verloren.map((v) => String((v && v.an) || "")));
    const wer = add.filter((a) => an.has("ma:" + a.maId)).map((a) => a.name);
    toast(`${tt("Benachrichtigung in der App nicht zugestellt")}: ${verloren.length} ${tt("von")} ${avise.length}${wer.length ? ` (${wer.join(", ")})` : ""} — ${tt("die Mitteilung ist gesendet; kommt die Benachrichtigung nicht nach, bitte die Betroffenen direkt informieren")}`, "err");
  }
  return true;
  } finally { LAUFEND.delete(sperre); }
}
/** 04.11.2026 · AUD-D05-G2-008 — le prédicat « couvert par une absence
 *  accordée » ; relit les deux magasins quand l'appelant ne les donne pas. */
export async function abwesenheitsLeser({ antraege = undefined, freigaben = undefined, monday = null } = {}) {
  let a = antraege, f = freigaben;
  if (a === undefined) { try { a = await sGet("state:antraege", []); } catch { a = []; } }
  if (f === undefined) {
    try { const v = await sGet("state:verwaltung", null); f = (v && v.urlaubFreigaben) || null; } catch { f = null; }
  }
  return abwesenheitsPruefer({ antraege: Array.isArray(a) ? a : [], freigaben: f, monday });
}
/** AUD-D05-G2-008 : la Schicht a-t-elle été REFUSÉE par son homme ? (conf2 de la semaine ;
 *  une lecture ratée n'enlève personne). */
export async function abgelehntLeser({ week, statusMap = undefined, lesen = null } = {}) {
  let m = statusMap;
  if (m === undefined) {
    try {
      const l = lesen || (async (tag) => (await import("../bestaetigung/repository.js")).bestaetigungRepository.list(tag));
      const d = week && week.tag ? await l(week.tag) : null;
      m = d ? wochenStatus(week, d.conf || {}, d.conf2 || {}) : null;
    } catch { m = null; }
  }
  return (e) => !!(m && e && typeof m.get === "function" && (m.get(e.id) || {}).st === "abgelehnt");
}
/** 07.11.2026 · hotfix Plan senden : la copie s'écrit DANS la file de la
 *  semaine, sur la semaine relue du serveur (`ausServer`) — jamais sur
 *  l'écran, qui peut être en retard. */
export async function kopieInWocheSchreiben(tag, namen, am) {
  const { planungRepository } = await import("../../data/repositories/planung.js");
  const r = await planungRepository.writeWeekZusammengefuehrt(tag, null,
    { kopie: true, ausServer: (server) => (server ? kopieStempeln(server, namen, am) : null) });
  //  Pas de semaine relue (semaine absente du magasin) : rien à copier.
  return r;
}
/** Les semaines dont un envoi est en cours (garde du double clic). */
const LAUFEND = new Set();

// ============================================================
//  HYGIÈNE BASE · A-a (06.11.2026, décision du coordinateur) — state:msgs ne
//  reçoit plus une Mitteilung IDENTIQUE à la DERNIÈRE que la Dispo a envoyée à ce
//  même homme. Prod du 06.11 : 229 doublons (43 groupes même maId + même texte),
//  67 Ko, recopiés par chaque « Plan senden » complet (relance).
//  Seule la DERNIÈRE Mitteilung « dispo » de l'homme compte : un plan changé
//  puis revenu repart, un message manuel entre-temps aussi. Les réponses de
//  l'homme (from ≠ dispo) ne comptent pas. La relance garde sa cloche et son
//  waState : seule la copie identique dans la liste disparaît.
//  Banc : src/__tests__/hygiene-base/a-plan-senden-keine-gleiche-mitteilung.test.js
// ============================================================
export function msgsOhneGleicheWiederholung(alt, add) {
  const liste = Array.isArray(alt) ? alt : [];
  const letzte = new Map();
  for (const m of liste) if (m && m.from === "dispo" && m.maId) letzte.set(m.maId, m.text);
  const neu = (add || []).filter((a) => !(a && a.maId && letzte.has(a.maId) && letzte.get(a.maId) === a.text));
  return neu.length ? [...liste, ...neu] : liste;
}
