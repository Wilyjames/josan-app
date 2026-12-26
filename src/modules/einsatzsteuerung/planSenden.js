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
import { tt } from "../../i18n.js"; import { schalterAn as karteSchalterAn } from "../../lib/schalterKarte.js"; import { planNichtGespeichert } from "./planSendenGespeichert.js"; export const NICHT_GESENDET_PLAN_AM = "plan:nicht_gesendet_plan_am"; const planAmAn = () => { try { return karteSchalterAn(NICHT_GESENDET_PLAN_AM) === true; } catch { return false; } };   // HF5 (16.11) : AUS = la marque d'hier
import { uid, namensSchluessel, gleicherName } from "../../lib/format.js"; import { pontEnde } from "../../lib/vernetzung/pontHoerer.js";
import { maByName } from "../../lib/lohn.js";
import { planNachricht, planEmpfaenger } from "../../lib/planNachricht.js"; import { planErsetzen, planMarke } from "../../lib/planErsetzt1225.js";
import { weekEinsaetze, geplanteSchicht, bestaetigungsTorLesen } from "../../lib/woche.js";
import { personInhalt, kopieVon, hatKopieInWoche, inhaltGleich, kopieStempeln, tagAusKopie, zeileAusKopie } from "../../lib/planKopie.js";
import { wKey, wochenStatus } from "../bestaetigung/logic.js";
import { amVergleich, planAm } from "../../lib/schichtStand.js"; import { berlinTagPlus } from "../../lib/dates.js";   //  06.11 hotfix : la Schicht ajoutée après l'envoi (weltFuerMa)
//  URGENCE KW44 (relève, 24.10) : le lundi d'une semaine et le jour
//  courant se lisent tous deux sur l'horloge de BERLIN — `berlinTag` pour
//  l'INSTANT que la maison stocke, `heuteIso` pour l'étalon n°252.
import { berlinTag, heuteIso, montagVonWeekTag, isoDay } from "../../lib/dates.js";
import { zuweisungAvise } from "./planStille.js"; import { alteAviseZurueckziehen } from "./avisEinePlanWoche.js"; import { aviseNurOffenLeser } from "./aviseNurOffen.js"; import { entferntWiederAn, wiederNachEntzug, entferntGlockenLesen, entferntGlockenZurueckziehen } from "./entferntWieder.js";   // CONF2-3 (21.11) : einsatzsteuerung:entfernt_wieder_senden_1121 (AUS)
import { notificationsRepository } from "../notifications/repository.js";
import { sGet, sSet, frischGelesen } from "../../lib/storage.js"; import { maeClientAn } from "../bestaetigung/maeClient.js"; import { waOhneKarteUmhaengen } from "../../lib/bugs947/umbenennen.js"; import { urlaubFreigabenLesen, sitzungsLesung } from "../verwaltung/urlaubFreigabenLesen.js"; import { abwesenheitsPruefer } from "../abwesenheit/deckung.js"; import { nachVersandStrengAn } from "./nachVersandStreng.js"; import { kopieNurEigeneAn, tagNurEigeneKopie } from "./kopieNurEigene.js";   //  12.11 : read_from["schicht:nach_versand_streng"] (20261111430000) — P25 et D5 (P18) se suivent sur cette ligne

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
export function glockeFuerMaGesendet({ tag, name, waState, heute, maId = null }) {
  if ((waState || {})[wKey(tag, name)] || waMaIdWoche(waState, tag, maId)) return true;   // M9 B6bis-2 (30.11) : AUSSI la semaine envoyée à la maId de la Schicht (« <tag>#<maId> », un jour au moins), une seule réponse quand la clé par nom ET la clé « # » existent (hier : la clé par nom seule)
  const mo = montagVonWeekTag(tag);
  if (!mo) return false;
  return berlinTagPlus(isoDay(mo), 6) < (heute || heuteIso());
}

export function schichtFreigegeben({ tag, monday, name, waState, heute, maId = null }) {
  void monday; void heute;
  return !!(waState || {})[wKey(tag, name)] || !!waMaIdWoche(waState, tag, maId == null ? sitzungsMaId() : maId);   // M9 B6bis-2 (30.11) : AUSSI la semaine envoyée à la maId (donnée, ou celle de la session Mitarbeiter : sa part de state:wa ne porte que SES clés « # », 960100) (hier : le nom seul — la case réécrite sous une autre graphie restait visible mais « noch nicht freigegeben »)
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
  const gesendet = (waState || {})[wKey(week && week.tag, zellName)] || waMaIdGesendet(waState, week, block, d, pi, zellName);   // M9 B6bis (29.11) : AUSSI par la maId de la case (« <tag>#<maId> », ce jour-là envoyé à cette maId) (hier : le nom ACTUEL de la case seul)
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
  const gesendet = (waState || {})[wKey(week && week.tag, zellName)]; if (!gesendet && waMaIdGesendet(waState, week, block, d, arg.pi, zellName)) return zellUrteil(arg) !== "unsichtbar";   // M9 B6bis-2 (30.11) : la case jugée par SA maId (même règle que zellUrteil, δ : ce jour-là — son sid — envoyé à cette maId) est confirmable dès qu'elle est visible ; un jour ajouté après l'envoi (sid absent) ne l'est pas (hier : le nom ACTUEL de la case seul — visible par la maId, jamais confirmable)
  if (!gesendet || zellUrteil(arg) === "unsichtbar") return false;
  if (hatKopieInWoche(week, namensSchluessel(zellName))) return !streng || !!kopieVon(((block && block.days) || [])[d], namensSchluessel(zellName));   //  « an » : SA copie sur CETTE case, jour passé ou non
  const montag = berlinTag(week && week.monday);
  const tagIso = montag ? berlinTagPlus(montag, d) : "";
  if (!streng && tagIso && tagIso < (heute || heuteIso())) return true;
  const am = planAm((((block && block.days) || [])[d] || {}).stand);
  return !am || !(amVergleich(am, gesendet) > 0);
}
export function weltFuerMa(data, name, waState, heute, maId = sitzungsMaId()) {   //  M3 konto-fix 1208 (B4) : + maId (défaut : celle de la session Mitarbeiter)
  if (!data || !Array.isArray(data.weeks) || !name) return data;
  const k = namensSchluessel(name);
  //  M3 konto-fix 1208 (B4) — HOMONYMES. La case se choisissait au NOM seul : deux
  //  fiches « même nom » voyaient chacune les Schichten de l'autre. Une case qui
  //  porte la maId d'une AUTRE fiche (gemeldet → maId, abgerechnet → abMaId) n'est
  //  plus la sienne. Sans maId (vue empruntée, case sans maId) : le nom, comme hier.
  const ich = String(maId == null ? "" : maId).trim();
  const fremd = (z, n) => { if (!ich) return false; const id = String((n === z.gemeldet ? z.maId : z.abMaId) || "").trim(); return !!id && id !== ich; };
  const h = heute || heuteIso();
  const ws = waState || {};
  const nurEigeneKopie = kopieNurEigeneAn();   //  P3 P92 : STANDARD AUS
  let geaendert = false;
  const weeks = data.weeks.map((w) => {
    if (!w || !Array.isArray(w.blocks)) return w;
    let wGeaendert = false;
    const nurLesen = [], wartet = [];   // wartet (23.12) : ses cases tenues mais pas (encore) parties — « zurückgehalten », pas « weg »
    const blocks = w.blocks.map((b, bi) => {
      if (!b || !Array.isArray(b.pers)) return b;
      let bGeaendert = false;
      const kopieTage = new Map();   //  d → la copie à montrer pour ce jour
      const pers = b.pers.map((p, pi) => {
        if (!p || !Array.isArray(p.perDay)) return p;
        let pGeaendert = false;
        const perDay = p.perDay.map((z, d) => {
          if (!z) return z;
          const namen = [z.gemeldet, z.abgerechnet].filter((n) => n && namensSchluessel(n) === k);
          const zellName = namen.find((n) => !fremd(z, n));
          if (!zellName && namen.length) { pGeaendert = true; return {}; }   //  M3 konto-fix 1208 (B4) : la case de l'HOMONYME n'existe pas pour lui
          if (!zellName) return z;
          const u = zellUrteil({ week: w, block: b, d, zellName, waState: ws, heute: h, bi, pi });
          //  07.11 (train 24) : visible ne veut pas dire confirmable.
          if (u !== "unsichtbar" && !zelleBestaetigbar({ week: w, block: b, d, zellName, waState: ws, heute: h, pi })) nurLesen.push(`${w.tag}_${bi}_${d}_${pi}`);   // M9 B6bis-2 (30.11) : la ligne `pi` voyage, comme pour zellUrteil (hier : sans pi, la case vue par la maId restait en lecture seule)
          if (u === "aktuell") return z;
          pGeaendert = true;
          if (u === "unsichtbar") { wartet.push(`${bi}:${d}`); return {}; }   //  sa case n'existe pas (encore) pour lui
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
    //  P3 P92 (14.11) · réserve m2 de l'audit plan-schicht, famille E1 : la
    //  carte `gesendet` du jour (index 17) porte les entrées de TOUS les
    //  hommes servis. Elle ne doit suivre que son destinataire. Le filtre
    //  passe sur TOUS les jours — y compris ceux que rien n'a fait recopier
    //  plus haut, qui sont justement le cas le plus courant. Sous AUS, rien
    //  ne bouge (kopieNurEigene.js).
    let kopieGefiltert = false;
    const blocks2 = !nurEigeneKopie ? blocks : blocks.map((b) => {
      if (!b || !Array.isArray(b.days)) return b;
      let ch = false;
      const days = b.days.map((D) => { const T = tagNurEigeneKopie(D, k); if (T !== D) ch = true; return T; });
      if (!ch) return b;
      kopieGefiltert = true;
      return { ...b, days };
    });
    if (!wGeaendert && !nurLesen.length && !kopieGefiltert) return w;
    geaendert = true;
    const neu = (wGeaendert || kopieGefiltert) ? { ...w, blocks: blocks2 } : { ...w };
    if (nurLesen.length) neu.nurLesenIds = nurLesen; if (wartet.length) neu.nichtFreigegeben = wartet;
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
export function planSendenLage({ week, waState, stammdaten, eins = null, heute = null, statusMap = null, ausser = null, entfernt = null, zurueck = null }) {   // CONF2-3 : `entfernt` = les cloches « Aus Schicht entfernt » (entferntGlockenLesen), lues sous EIN seulement
  //  D5 (train 39) — sous l'interrupteur mae:client : le lot ma-erreichbarkeit (tours 2–8 : `ausser`,
  //  une personne par maId, « reçu » par nom de cellule, orphelines). AUS : le calcul du 38, à l'identique.
  const maeAn = maeClientAn();
  //  LAUF 4 · tour 2 (M2) : `ausser` = le même filtre que l'envoi (refus,
  //  absence accordée) — le compteur ne promet plus ce que le clic n'enverra pas.
  //  Tour 3 (R2) : une personne par maId (personenKanon) — un seul destinataire.
  const { eins: einsaetze, namenVon } = maeAn ? personenKanon(
    (eins || planSendenEinsaetze(week)).filter((e) => !(ausser && ausser(zellSicht(e)))), stammdaten)
    : { eins: eins || planSendenEinsaetze(week), namenVon: (n) => [n] };
  const alle = planEmpfaenger(einsaetze);
  const mitFiche = alle.filter((n) => maeAn ? ficheFuer(stammdaten, n, einsaetze) : maByName(stammdaten, n));
  const ws = maeAn ? sicht(waState || {}) : (waState || {});
  //  Tour 4 (P1) — « REÇU » SE JUGE PAR NOM DE CELLULE. Un nom de cellule qui
  //  porte des Schichten et n'a pas d'heure d'envoi n'a rien reçu (le lien
  //  wa.me d'avant n'écrivait qu'un nom : le mardi sous « John Doe » ne partait
  //  jamais). La personne garde UN message, qui part dès qu'un de ses noms n'a
  //  pas reçu (offen) ou a changé depuis SON envoi (veraltet).
  const waVon = (x) => ws[wKey(week && week.tag, x)] || null;
  const offen = !maeAn ? mitFiche.filter((n) => !ws[wKey(week && week.tag, n)])
    : mitFiche.filter((n) => namenVon(n).some((x) => !waVon(x))
    //  Tour 8 (m1) : une cellule orpheline à l'envoi, livrable depuis, n'a rien reçu
    || einsaetze.some((e) => gleicherName(e.name, n) && !waZelleGesendet(ws, week, e, stammdaten, einsaetze)));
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
  const veraltet = mitFiche.filter((n) => (!maeAn || !offen.includes(n)) && namenVon(n).some((x) => {   //  D5 (39, sous mae:client) : la même règle de la copie, sur CHAQUE nom de cellule de la personne (AUS : namenVon(n) = [n])
    const gesendet = ws[wKey(week && week.tag, x)];
    if (!gesendet) return false;
    const k = namensSchluessel(x);
    const kopieRegime = hatKopieInWoche(week, k);
    return ((week && week.blocks) || []).some((b, bi) => b && Array.isArray(b.days) && b.days.some((D, d) => {
      const jetzt = personInhalt(b, d, k); if (zurueck && D && zurueck.has(`${k}|${D.sid}`)) return false;   // A1 23.12 : retenue à cet envoi, elle n'en fait pas un destinataire
      if (kopieRegime) {
        const kopie = kopieVon(D, k);
        if (!jetzt) return !!kopie;   //  case quittée depuis l'envoi
        return !kopie || !inhaltGleich(kopie.i, jetzt) || (!!entfernt && entferntWiederAn() && wiederNachEntzug(entfernt, { maId: ((maeAn ? ficheFuer(stammdaten, n, einsaetze) : maByName(stammdaten, n)) || {}).id, weekTag: week && week.tag, bi, d, gesendet }));   // CONF2-3 : remis dans une case d'où une cloche ouverte, posée après son envoi, le dit retiré
      }
      if (!jetzt) return false;
      const am = D && planAm(D.stand);   //  hotfix a) : pas la saisie du MA
      if (!am || !(am > gesendet)) return false;
      return !uebergangBestaetigt({ week, bi, d, pi: null, k, status: statusMap });
    }));
  }));
  return { einsaetze, alle, mitFiche, offen, veraltet, zuSenden: [...offen, ...veraltet] };
}

/**
 *  LAUF 4 · ma-erreichbarkeit · D1 (06.11.2026) — « NICHT GESENDET », SCHICHT
 *  PAR SCHICHT. Mesuré en prod : 6 MA sur 29 de la semaine 02.11-08.11.26
 *  avaient des Schichten posées APRÈS le « Plan senden » du 01.11 ; la Lage les
 *  comptait dans une ligne repliée, et la grille ne disait rien. Rend l'ensemble
 *  des ids d'Einsatz (`${tag}_${bi}_${d}_${pi}`, l'identité de la couleur de
 *  Bestätigung) dont la personne (avec fiche) n'a PAS d'heure d'envoi, ou dont
 *  la Schicht a changé APRÈS cette heure (`stand.am`, Wortlaut 410 ①).
 *  Une semaine jamais envoyée ne marque rien case par case : elle est
 *  entièrement à envoyer, et la ligne « Plan senden » le dit déjà.
 */
export function nichtGesendeteSchichten({ week, waState, stammdaten, ausser = null }) {
  //  Tour 2 (relecture A) : rend une Map id → « neu » (la personne n'a jamais
  //  reçu cette semaine) | « geaendert » (le JOUR du Kasten — donc la Schicht ou
  //  son équipe — a changé après son envoi : `stand` est tenu au grain du jour,
  //  la marque le dit honnêtement) ; `ausser` écarte ce que l'envoi écarte (M2).
  const out = new Map();
  if (!week || !week.tag) return out;
  const ws = sicht(waState || {});
  const praefix = `${week.tag}_`;
  if (!Object.keys(ws).some((k) => k.startsWith(praefix) && ws[k])) return out;
  const einsaetze = planSendenEinsaetze(week).filter((e) => !(ausser && ausser(e)));
  //  Tour 8 (MJ1', m2) : le destinataire se juge sur les Einsätze CANONISÉS, comme l'envoi
  const kanon = stammdaten ? personenKanon(einsaetze, stammdaten).eins : einsaetze;
  einsaetze.forEach((e, i) => {
    if (!e || !e.name) return;
    //  Tour 7 (MJ1) : la cellule qui ne peut partir vers personne se DIT, au lieu de se taire
    if (stammdaten && !zelleHatEmpfaenger(kanon[i], stammdaten, kanon)) { out.set(`${week.tag}_${e.block}_${e.tag}_${e.pi}`, "ohneAkte"); return; }
    if (!ficheFuer(stammdaten, e.name, einsaetze)) return;
    const gesendet = waZelleGesendet(ws, week, kanon[i], stammdaten, kanon);   //  Tour 8 (m1)
    const b = (week.blocks || [])[e.block];
    const D = b && Array.isArray(b.days) ? b.days[e.tag] : null;
    const neuRegel = planAmAn(); const am = neuRegel ? (D ? planAm(D.stand) : null) : D && D.stand && D.stand.am;   // HF5 : sous plan:nicht_gesendet_plan_am, le tampon d'un MA ne compte pas (planAm, comme la Lage)
    const kk = neuRegel && gesendet ? namensSchluessel(e.name) : ""; const kopieRegime = !!kk && hatKopieInWoche(week, kk); const jetzt = kopieRegime ? personInhalt(b, e.tag, kk) : null; const kopie = kopieRegime ? kopieVon(D, kk) : null; const grund = !gesendet ? "neu" : kopieRegime ? (jetzt && (!kopie || !inhaltGleich(kopie.i, jetzt)) ? "geaendert" : null) : (am && (neuRegel ? amVergleich(am, gesendet) > 0 : am > gesendet)) ? (uebergangBestaetigt({ week, bi: e.block, d: e.tag, pi: null, k: namensSchluessel(e.name), status: null }) ? null : "geaendert") : null;   /* A1 23.12 : sans copie envoyée, la marque suit la règle de la Lage — une confirmation encore valable ne se marque pas « nicht gesendet » */   // HF6 (17.11) : dès que la personne a une copie envoyée, la marque se juge comme le bouton (planSendenLage, veraltet) — sur SA copie, plus sur le tampon du jour, que la ligne d'un collègue ou le matériel font bouger : « Plan senden » ne renvoyait pas à ces personnes et leur marque restait. Banc : src/__tests__/hf6/hf6-nicht-gesendet-nach-plan-senden.test.js
    if (grund) out.set(`${week.tag}_${e.block}_${e.tag}_${e.pi}`, grund);
  });
  return out;
}

/** Tour 2 (M2) — le filtre de l'envoi, en prédicat synchrone : une Schicht
 *  refusée (conf2 « abgelehnt ») ou couverte par une absence accordée. */
//  Tour 3 (R1) — `freigaben` sont les VRAIES urlaubFreigaben (state:verwaltung) :
//  un Urlaub genehmigt dont l'Einsatzfreigabe est « offen » ou « abgelehnt »
//  n'écarte pas la personne (elle travaille). `freigaben` inconnues (undefined :
//  pas encore lues) : un Urlaub n'écarte personne — le doute n'enlève pas un
//  homme de son plan ; la porte de l'envoi relit, elle, les deux magasins.
export function planAusschluss({ statusMap = null, antraege = [], freigaben, monday = null } = {}) {
  const liste = Array.isArray(antraege) ? antraege : [];
  const abw = abwesenheitsPruefer({ monday, freigaben: freigaben || null,
    antraege: freigaben === undefined ? liste.filter((a) => a && a.typ !== "urlaub") : liste });
  return (e) => !!e && (!!abw(e)
    || !!(statusMap && typeof statusMap.get === "function" && (statusMap.get(e.id) || {}).st === "abgelehnt"));
}

/** Tour 3 (R2) — UNE PERSONNE, UN MESSAGE. Un même maId porté par deux noms
 *  de cellule (« Jon Doe », « John Doe ») faisait deux destinataires, donc deux
 *  Mitteilungen au total partiel. Les cellules d'un maId prennent un nom
 *  CANONIQUE (le nom de la fiche s'il figure parmi elles, sinon le premier vu) ;
 *  le nom écrit au plan reste dans `zellName` (absences par nom, clés state:wa
 *  de chaque cellule). Sans maId : rien ne change. */
export function personenKanon(einsaetze, stammdaten = null) {
  const liste = (stammdaten && stammdaten.mitarbeiter) || [];
  const gruppen = new Map();   //  maId → noms de cellule (ordre du plan)
  for (const e of einsaetze || []) {
    const id = e && e.maId ? String(e.maId).trim() : "";
    if (!id || !e.name) continue;
    const g = gruppen.get(id) || [];
    const roh = e.zellName || e.name;
    if (!g.some((n) => namensSchluessel(n) === namensSchluessel(roh))) g.push(roh);
    gruppen.set(id, g);
  }
  const kanon = new Map();
  gruppen.forEach((namen, id) => {
    const f = liste.find((m) => m && String(m.id || "").trim() === id);
    const ficheN = f && namen.find((n) => namensSchluessel(n) === namensSchluessel(f.name));
    kanon.set(id, { name: ficheN || namen[0], namen });
  });
  const eins = (einsaetze || []).map((e) => {
    const k = e && e.maId ? kanon.get(String(e.maId).trim()) : null;
    if (!k || k.namen.length < 2) return e;
    const roh = e.zellName || e.name;
    return { ...e, name: k.name, zellName: roh };
  });
  //  tous les noms de cellule d'une personne, par son nom canonique
  //  Tour 8 : l'UNION des noms de cellule de TOUTES les personnes de ce nom canonique — deux
  //  maId sous un même nom (homonymes de fiche) font un seul destinataire ; ne rendre que la
  //  première laissait un nom de cellule de la seconde sans clé, donc « à envoyer » à jamais.
  const namenVon = (n) => {
    const out = [];
    for (const k of kanon.values()) if (namensSchluessel(k.name) === namensSchluessel(n))
      for (const x of k.namen) if (!out.some((y) => namensSchluessel(y) === namensSchluessel(x))) out.push(x);
    return out.length ? out : [n];
  };
  return { eins, namenVon };
}
/** Tour 5 (B1, règle de la coordination) — LES CLÉS state:wa D'UN TEXTE ENVOYÉ :
 *  on n'écrit la clé d'un nom de cellule QUE si les cellules de ce nom sont dans
 *  le texte. Le texte d'un destinataire porte les Einsätze dont le nom est le
 *  sien (`planNachricht` : `gleicherName(e.name, name)`) ; sur des Einsätze
 *  canonisés (personenKanon), ce sont TOUTES les cellules de la personne, et
 *  `zellName` garde le nom écrit au plan. Au tour 4, le lien wa.me écrivait les
 *  clés de tous les noms du maId alors que le texte (Einsätze bruts) ne portait
 *  que le lundi : le mardi passait pour reçu. */
export function zellNamenImText(eins, name) {
  const m = new Map();
  for (const e of eins || []) {
    if (!e || !gleicherName(e.name, name)) continue;
    const roh = e.zellName || e.name;
    const k = namensSchluessel(roh);
    if (k && !m.has(k)) m.set(k, roh);
  }
  return [...m.values()];
}
export function waSchluesselImText(week, eins, name) {
  const namen = zellNamenImText(eins, name);
  return namen.length ? namen.map((n) => wKey(week && week.tag, n)) : [wKey(week && week.tag, name)];
}
/** Tour 6 (B1', B1'', décision de la coordination) — UNE CLÉ state:wa VAUT POUR
 *  TOUTES LES CELLULES DE SON NOM. On ne l'écrit donc que si TOUTES les cellules
 *  ouvertes de la semaine portant ce nom (tous maId confondus, sans maId compris)
 *  sont dans le texte envoyé — un texte porte les Einsätze dont le nom est celui
 *  d'un destinataire (`gleicherName`). Sinon la clé n'est pas écrite et ces
 *  cellules restent « à envoyer » : le cas se voit, il ne disparaît pas. Au tour
 *  5, wa.me vers « Maxi Muster » (ma-1, cellule « Max Muster » le mercredi)
 *  écrivait `max muster` : le vendredi de l'homonyme ma-2 passait pour reçu. */
//  Tour 7 (MJ1, décision de la coordination) — une cellule qui ne peut partir vers
//  PERSONNE (sans maId ET sans fiche à son nom, « ohne Akte ») ne bloque plus la
//  clé : elle n'entrera dans aucun texte, et la bloquer faisait renvoyer le plan
//  sans fin à la personne qui avait tout reçu (3 clics, 3 envois). La règle :
//  une clé s'écrit si TOUTES les cellules ouvertes de ce nom QUI ONT UN
//  DESTINATAIRE sont dans le texte. La cellule « ohne Akte » reste visible
//  (« nicht zustellbar (ohne Akte) », nichtGesendeteSchichten). Sans
//  `stammdaten` (inconnues), toute cellule compte : on ne devine pas.
//  Tour 8 (MJ1', m2, décision de la coordination) — le destinataire se résout
//  EXACTEMENT comme l'envoi le résout : `ficheFuer` (maId RÉSOLU dans les fiches,
//  y compris par une cellule sœur du même nom, puis le nom). Un maId qui ne pointe
//  vers aucune fiche (« ma-alt », personne partie) n'est PAS un destinataire ; une
//  cellule sans maId livrée par le maId de sa sœur l'est. `eins` = les Einsätze de
//  l'appelant, canonisés (personenKanon) comme ceux de l'envoi.
export function zelleHatEmpfaenger(e, stammdaten, eins = null) {
  if (!e || !e.name) return false;
  return !!ficheFuer(stammdaten, e.name, eins || [e]);
}
//  Tour 8 (m1) : avec `ws` (l'état state:wa courant), une cellule DÉJÀ reçue et
//  inchangée depuis (son heure vaut, `stand.am` n'est pas plus récent) ne bloque
//  pas non plus : réécrire la clé ne lui fait rien perdre. C'est ce qui laisse
//  l'orpheline devenue livrable (ma-9, « Jon Doe ») recevoir SON plan alors que la
//  clé `jon doe` est partagée avec le lundi déjà reçu de ma-7.
export function waSchluesselSchreibbar(week, eins, empfaenger, kandidaten, stammdaten = null, ws = null) {
  const tag = week && week.tag; if (ws) ws = sicht(ws);
  const an = (empfaenger || []).filter(Boolean);
  const draussen = new Set();
  const aktuell = (e) => {
    const t = ws && waZelleGesendet(ws, week, e, stammdaten, eins);
    if (!t) return false;
    const b = ((week && week.blocks) || [])[e.block];
    const D = b && Array.isArray(b.days) ? b.days[e.tag] : null;
    const am = D && D.stand && D.stand.am;
    return !(am && am > t);
  };
  for (const e of eins || []) {
    const roh = e && (e.zellName || e.name);
    if (!roh) continue;
    if (stammdaten && !zelleHatEmpfaenger(e, stammdaten, eins)) continue;   //  MJ1/MJ1' : « ohne Akte » ne bloque rien
    if (ws && aktuell(e)) continue;                                          //  m1 : déjà reçue, à jour
    if (!an.some((n) => gleicherName(e.name, n))) draussen.add(wKey(tag, roh));
  }
  return [...new Set(kandidaten || [])].filter((k) => !draussen.has(k));
}
/** Les clés que le lien wa.me d'UN destinataire écrit.
 *  Tour 7 (m1) — LIMITE DÉCLARÉE : deux personnes dont l'une porte, sous un autre
 *  maId, le nom de fiche de l'autre (ma-1 « Maxi Muster » avec une cellule « Max
 *  Muster », ma-2 « Max Muster ») partagent la clé `max muster`. Un wa.me ne
 *  porte que le texte d'UNE personne : il ne peut jamais écrire cette clé (B1').
 *  L'envoi in-app, qui sert les deux dans un même lot, la solde. L'écran le dit
 *  (`waSendeHinweis` → « per In-App senden »). Un rattachement par maId
 *  demanderait une clé state:wa par personne, que lisent aussi D4 (SQL) et la
 *  Bestätigung : hors de ce tour. */
export function waSchluesselZuSchreiben(week, eins, name, stammdaten = null, ws = null) {
  return waSchluesselSchreibbar(week, eins, [name], waSchluesselImText(week, eins, name), stammdaten, ws);
}
/** La personne (nom de la liste WhatsApp) a-t-elle un destinataire ? */
export function personHatEmpfaenger(eins, name, stammdaten) {
  const ihre = (eins || []).filter((e) => e && gleicherName(e.name, name));
  if (!stammdaten) return true;
  return ihre.length ? ihre.some((e) => zelleHatEmpfaenger(e, stammdaten, eins)) : !!maByName(stammdaten, name);
}
/** « gesendet » à l'écran WhatsApp : chaque nom de cellule de la personne a son heure,
 *  et la personne a un destinataire (une cellule « ohne Akte » n'est jamais « gesendet »). */
export function waPersonGesendet(week, eins, name, waState, stammdaten = null) {
  const ws = sicht(waState || {});
  return !!name && personHatEmpfaenger(eins, name, stammdaten) && waSchluesselImText(week, eins, name).every((k) => !!ws[k])
    && (eins || []).filter((e) => e && gleicherName(e.name, name)).every((e) => !zelleHatEmpfaenger(e, stammdaten || {}, eins) || !!waZelleGesendet(ws, week, e, stammdaten, eins));   //  m1
}
//  Tour 8 (m1) — UNE CLÉ NE COUVRE PAS QUELQU'UN QUI N'A RIEN REÇU. Depuis MJ1, la
//  clé partagée s'écrit alors qu'une cellule du nom n'a PAS de destinataire (« ohne
//  Akte »). Si cette cellule en GAGNE un ensuite (fiche créée, maId posé), elle n'a
//  rien reçu. On écrit donc, avec la clé, la liste des cellules orphelines au moment
//  de l'écriture : { <clé>: « b0:t2:p1,… » } (identité conf2, sKey). Une cellule de
//  cette liste qui a MAINTENANT un destinataire redevient « à envoyer » (Lage, grille,
//  écran WhatsApp ; D4 la lit aussi, 20261106150200). Le prochain envoi réécrit la liste.
//
//  Tour 9 (kv_spiegel.wa = « an » en prod) — LA LISTE A SA PROPRE CLÉ, `state:wa_ohne`
//  (20261106150500). Écrite dans state:wa sous « ohne:<clé> », le miroir kvs_wa en
//  faisait une ligne wochenplan_versand de semaine « ohne:<tag> ». state:wa ne porte
//  plus QUE des clés d'envoi. Les lecteurs d'ici jugent sur une VUE (`waSicht`) qui
//  pose la liste sous « ohne:<clé> » EN MÉMOIRE seulement ; un appelant qui passe
//  state:wa brut (la grille de PlanEdit) lit la dernière liste connue du module.
//  ORDRE D'ÉCRITURE : la liste d'abord ; refusée → les clés ne s'écrivent PAS (les
//  cellules restent « à envoyer » : rien de faux ne se dit).
export const WA_OHNE = "state:wa_ohne";
export const waOhneSchluessel = (k) => `ohne:${k}`;
const SICHT = Symbol("waSicht");
let ohneStand = {};
const ohneHoerer = new Set();
/** La dernière liste connue (lue ou écrite par ce module). */
export const waOhneStand = () => ohneStand;
export function waOhneMerken(o) {
  ohneStand = o && typeof o === "object" && !Array.isArray(o) ? o : {};
  for (const h of ohneHoerer) { try { h(ohneStand); } catch { /* un écouteur ne casse pas les autres */ } }
}
export function waOhneHoeren(h) { ohneHoerer.add(h); return () => ohneHoerer.delete(h); }
/** La vue des lecteurs : state:wa SANS clé « ohne: », plus la liste sous « ohne:<clé> ». */
export function waSicht(ws, ohne = ohneStand) {
  const out = {};
  for (const [k, v] of Object.entries(ws || {})) if (!k.startsWith("ohne:")) out[k] = v;
  for (const [k, v] of Object.entries(ohne || {})) if (typeof v === "string") out[waOhneSchluessel(k)] = v;
  Object.defineProperty(out, SICHT, { value: true });
  return out;
}
//  Une vue par (state:wa brut, liste connue) : les lecteurs jugent cellule par cellule.
const sichtCache = new WeakMap();
function sicht(ws) {
  if (ws && ws[SICHT]) return ws;
  if (!ws || typeof ws !== "object") return waSicht({});
  const c = sichtCache.get(ws);
  if (c && c.stand === ohneStand) return c.v;
  const v = waSicht(ws); sichtCache.set(ws, { stand: ohneStand, v }); return v;
}
/** La lecture de state:wa_ohne (au montage des écrans qui jugent l'envoi). */
export async function waOhneLaden({ lesen = null } = {}) {
  try {
    waOhneMerken(await (lesen || sGet)(WA_OHNE, {}));
  } catch (e) { console.warn("[plan] state:wa_ohne lesen", e); }
  return ohneStand;
}
/** L'écriture de state:wa_ohne, en mise à jour FONCTIONNELLE sur la valeur fraîche.
 *  Rend true / false (refus, réseau) — jamais d'exception. Une collision se rejoue une fois.
 *  Tour 10 (MJ2, relecture T9) — LE GESTE JUGE SUR CE QU'IL VIENT DE LIRE. `fn` reçoit la
 *  liste du magasin : c'est sur elle (et non sur la dernière liste connue de l'écran, vide
 *  tant que la lecture du montage n'a pas répondu) que les appelants décident des clés
 *  d'envoi. Une lecture qui n'a pas atteint le serveur (`frischGelesen` faux : sGet a rendu
 *  le miroir ou le repli) ne sert JAMAIS de base : false, rien ne s'écrit, les cellules
 *  restent « à envoyer ». `fn` qui rend la liste lue telle quelle : rien à écrire (true).
 *  `lesen` / `schreiben` / `frisch` : injectables pour les bancs (sinon le magasin). */
export async function waOhneSchreiben(fn, { lesen = null, schreiben = null, frisch = null } = {}) {
  for (let versuch = 0; versuch < 2; versuch++) {
    try {
      const alt = await (lesen || sGet)(WA_OHNE, {});
      if (!(frisch ? frisch(WA_OHNE) : (lesen ? true : frischGelesen(WA_OHNE)))) {
        console.warn("[plan] state:wa_ohne : lecture non fraîche — rien ne s'écrit");
        return false;
      }
      const basis = alt && typeof alt === "object" && !Array.isArray(alt) ? alt : {};
      waOhneMerken(basis);
      const neu = fn(basis);
      if (neu === basis) return true;
      await (schreiben ? schreiben(WA_OHNE, neu) : sSet(WA_OHNE, neu));
      waOhneMerken(neu);
      return true;
    } catch (e) {
      if (versuch === 0 && e && e.kollision) continue;
      console.warn("[plan] state:wa_ohne", e);
      return false;
    }
  }
  return false;
}
/** Tour 10 (MJ1, relecture T9) — le renommage d'un MA (repli client de
 *  mitarbeiterUmbenennen ; en équipe : mitarbeiter_umbenennen, 20261106150700) :
 *  les entrées de « <tag>_<ancien> » qui suivent les cellules renommées (sans maId, ou de
 *  la maId renommée) passent sous « <tag>_<neuf> » (waOhneKarteUmhaengen, lib/bugs947/
 *  umbenennen.js). Rend le nombre de clefs touchées, ou null (refus, lecture non fraîche). */
export async function waOhneUmhaengen(alt, neu, id, io = {}) {
  let zahl = 0;
  const ok = await waOhneSchreiben((p) => { const r = waOhneKarteUmhaengen(p, alt, neu, id); zahl = r.zahl; return r.karte; }, io);
  return ok ? zahl : null;
}
const zellId = (e) => `b${e.block}:t${e.tag}:p${e.pi}`;
//  Tour 9 (mi-1, relecture T8) — une entrée de la liste est « <position>@<maId de la cellule> ».
//  La position seule ne suffit pas : une ligne insérée ou déplacée après l'envoi la décale, et
//  l'orpheline passait pour reçue (H3b : ma-9 ne recevait jamais son mercredi). L'orpheline se
//  retrouve donc par son CONTENU : à sa position si la même cellule (clé, maId) y est encore ;
//  sinon, dans le même bloc et le même jour, parmi les cellules de même clé et même maId qui ne
//  sont pas déjà retrouvées — s'il y en a EXACTEMENT autant que d'entrées à replacer. Sinon
//  (ambigu, introuvable : maId posée, cellule supprimée) la liste est PÉRIMÉE : sous cette clé,
//  rien ne vaut plus « reçu » (un renvoi, bénin, puis la liste se réécrit). Même règle en SQL
//  (20261106150200, CTE `liste` … `veraltet`).
const zellMaId = (e) => String((e && e.maId) || "").trim();
const zellEintrag = (e) => `${zellId(e)}@${zellMaId(e)}`;
const eintraege = (o) => String(o || "").split(",").filter(Boolean);
const aufloesCache = new WeakMap();   //  eins → Map(« tag|clé|liste » → { veraltet, gelistet })
function listeAufloesen(o, k, tag, eins) {
  const liste = eintraege(o);
  if (!liste.length) return { veraltet: false, gelistet: new Set() };
  const m = (eins && aufloesCache.get(eins)) || new Map();
  if (eins && !aufloesCache.has(eins)) aufloesCache.set(eins, m);
  const id = `${tag}|${k}|${o}`;
  if (m.has(id)) return m.get(id);
  const zellen = (eins || []).filter((e) => e && (e.zellName || e.name) && wKey(tag, e.zellName || e.name) === k);
  const hier = new Map(zellen.map((e) => [zellEintrag(e), zellId(e)]));
  const gelistet = new Set(); const rest = new Map();   //  « b:t@maId » → entrées à replacer
  for (const x of liste) {
    if (hier.has(x)) { gelistet.add(hier.get(x)); continue; }
    const at = x.indexOf("@");
    const pos = at < 0 ? x : x.slice(0, at); const mid = at < 0 ? "" : x.slice(at + 1);
    const g = `${pos.replace(/:p[^:]*$/, "")}@${mid}`;   //  « b<bi>:t<d>@<maId> »
    rest.set(g, (rest.get(g) || 0) + 1);
  }
  let veraltet = false;
  for (const [g, n] of rest) {
    const kand = zellen.filter((e) => `b${e.block}:t${e.tag}@${zellMaId(e)}` === g && !gelistet.has(zellId(e)));
    if (kand.length !== n) { veraltet = true; break; }
    kand.forEach((e) => gelistet.add(zellId(e)));
  }
  const r = { veraltet, gelistet };
  m.set(id, r);
  return r;
}
/** La liste des orphelines de chaque clé écrite : { <clé>: « b…@…,… » } (« » = aucune). */
export function waVerwaist(week, eins, keys, stammdaten) {
  const out = {};
  if (!stammdaten) return out;
  const tag = week && week.tag;
  for (const k of keys || []) {
    const ids = (eins || []).filter((e) => e && (e.zellName || e.name) && wKey(tag, e.zellName || e.name) === k
      && !zelleHatEmpfaenger(e, stammdaten, eins)).map(zellEintrag);
    out[k] = ids.join(",");
  }
  return out;
}
/** L'heure d'envoi qui vaut pour CETTE cellule, ou null (m1 : orpheline devenue livrable ;
 *  mi-1 : liste périmée → la cellule à destinataire n'a rien de sûr). */
export function waZelleGesendet(ws, week, e, stammdaten, eins) {
  const v = sicht(ws);
  const tag = week && week.tag;
  const k = wKey(tag, e && (e.zellName || e.name));
  const t = v[k];
  if (!t) return null;
  const o = v[waOhneSchluessel(k)];
  if (!o || !stammdaten || !zelleHatEmpfaenger(e, stammdaten, eins)) return t;
  const r = listeAufloesen(o, k, tag, eins);
  return r.veraltet || r.gelistet.has(zellId(e)) ? null : t;
}
/** Ce que le lien wa.me écrit dans state:wa : les clés seules (règle B1'/MJ1'). */
export function waEintraege(week, eins, name, stammdaten, t, ws = null) {
  return Object.fromEntries(waSchluesselZuSchreiben(week, eins, name, stammdaten, ws).map((k) => [k, t]));
}
/** Ce que le lien wa.me écrit dans state:wa_ohne : la liste des orphelines de ces clés (m1). */
export function waOhneEintraege(week, eins, name, stammdaten, ws = null) {
  return waVerwaist(week, eins, waSchluesselZuSchreiben(week, eins, name, stammdaten, ws), stammdaten);
}
/** Le geste du lien wa.me (App.jsx 13024) : la liste d'abord, puis les clés ; liste refusée → rien. */
//  Tour 10 (MJ2) : le jugement se fait DANS la mise à jour de state:wa_ohne, sur la liste
//  que le geste vient de lire — jamais sur la liste connue de l'écran (vide avant sa lecture).
export async function waGesendet({ week, eins, name, stammdaten, waState, setWaState, setWaOhne = waOhneSchreiben }) {
  const t = new Date().toISOString();
  let e = {};
  const ok = await setWaOhne((p) => {
    const b = p || {};
    const ws = waSicht(waState, b);
    e = waEintraege(week, eins, name, stammdaten, t, ws);
    const o = waOhneEintraege(week, eins, name, stammdaten, ws);
    return Object.keys(o).length ? { ...b, ...o } : b;
  });
  if (!ok) return false;
  if (!Object.keys(e).length) return true; Object.assign(e, waMaIdEintraege(week, eins, [{ name, maId: (ficheFuer(stammdaten, name, eins) || {}).id }], Object.keys(e), t));   // M9 B6bis (29.11) : + la clé par maId des cases parties (hier : les clés par nom seules)
  return Promise.resolve(setWaState((p) => ({ ...(p || {}), ...e }))).then((r) => { if (r !== false) pontEnde("D1.einsatzsteuerung.planPerWhatsapp", `${(week && week.tag) || ""}:${name || ""}`, { tag: (week && week.tag) || null }); return r; });   // LOT 58 : le pont (clé vernetzung:pont_1218, AUS : rien)
}
/** Ce que la ligne de la personne doit dire en plus : « ohneAkte » (nicht zustellbar),
 *  « inApp » (le wa.me ne peut pas solder une clé partagée — limite m1), ou null. */
export function waSendeHinweis(week, eins, name, stammdaten = null) {
  if (!personHatEmpfaenger(eins, name, stammdaten)) return "ohneAkte";
  const alle = waSchluesselImText(week, eins, name);
  const gehen = new Set(waSchluesselZuSchreiben(week, eins, name, stammdaten));
  return alle.some((k) => !gehen.has(k)) ? "inApp" : null;
}
const zellSicht = (e) => (e && e.zellName ? { ...e, name: e.zellName } : e);

/** Tour 2 (M3) — la fiche d'un destinataire : par le maId que ses Schichten
 *  portent d'abord (une cellule « Jon Doe » + ma-7 est la fiche ma-7), par le
 *  nom sinon. */
function ficheFuer(stammdaten, name, einsaetze) {
  const k = namensSchluessel(name);
  const liste = (stammdaten && stammdaten.mitarbeiter) || [];
  for (const e of einsaetze || []) {
    const id = e && e.maId ? String(e.maId).trim() : "";
    if (!id || namensSchluessel(e.name) !== k) continue;
    const f = liste.find((m) => m && String(m.id || "").trim() === id);
    if (f) return f;
  }
  return maByName(stammdaten, name);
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
  //  Tour 9 : la liste des orphelines (state:wa_ohne) part AVANT les clés d'envoi.
  setWaOhne = waOhneSchreiben,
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
  //  Tour 6 (M1') : l'état de lecture que la ligne montre (« fehler » ⇒ pas de relecture, aucun Urlaub n'écarte)
  freigabenStand = undefined, freigabenLesen = urlaubFreigabenLesen,
  //  04.11.2026 · AUD-D05-G2-008 (suite) — les REFUS : une Schicht que l'homme a
  //  refusée (conf2 « abgelehnt », motif donné) ne lui est pas renvoyée comme
  //  « à confirmer ». `statusMap` (Map id → { st }) injectable ; sinon relu.
  statusMap = undefined,
  //  07.11.2026 · HOTFIX PLAN SENDEN — LA COPIE DE CE QUI PART. Chaque homme
  //  servi garde, case par case, ce qu'il vient de recevoir (lib/planKopie.js),
  //  écrit dans la semaine relue du serveur. Injectable pour le banc.
  kopieSchreiben = kopieInWocheSchreiben,
  //  24.12.2026 (ZWILLING-SMART-4, T4) — les lits réservés en silence par un plan pris (unterkunft/stilleBetten.js).
  //  Clé zwilling:ziel_drei_plaene_1224 éteinte : rien n'est lu. Injectable pour le banc.
  bett = undefined,
  //  26.12. (JUMEAU-2) : `false` = cet envoi ne vise qu'une partie (Wily, noms de la carte) — les Zusagen de la semaine attendent l'écran.
  zusagenMit = true }) {
  //  26.10.2026 — UN SECOND CLIC PENDANT L'ENVOI NE RENVOIE RIEN : la semaine
  //  est tenue jusqu'à ce que le premier envoi ait fini (réussi ou non).
  const sperre = String((week && week.tag) || "");
  if (LAUFEND.has(sperre)) return false;
  LAUFEND.add(sperre);
  try { { const ng = await planNichtGespeichert(week); if (ng) { toast(ng, "err"); return false; } }   // HF 22.11 (7, clé planung:senden_nur_gespeichert_1122, AUS : "" sans rien lire) : une Schicht de l'écran que le serveur n'a pas ne part pas — l'homme ne pourrait pas la confirmer (planSendenGespeichert.js)
  //  AUD-D05-G2-008 : une Schicht couverte par une AU bestätigt ou un Urlaub
  //  freigegeben ne part plus (« 6 eingeplante Mitarbeiter » comptait le malade
  //  et le congé) : ni dans la liste, ni dans le texte, ni dans la cloche.
  const maeAn = maeClientAn();   //  D5 (39) : le lot sous mae:client ; AUS = l'envoi du 38
  const abwesend = await abwesenheitsLeser({ antraege, freigaben, monday: week && week.monday, ...(maeAn ? { freigabenStand, freigabenLesen } : {}) });
  const abgelehnt = await abgelehntLeser({ week, statusMap }); const entfernt = await entferntGlockenLesen();   // CONF2-3 : AUS → null, rien n'est lu
  const zusagen = !zusagenMit ? null : await zusagenLesen({ week, mitarbeiter: (stammdaten && stammdaten.mitarbeiter) || [] }), zusagenText = zusagenSaetze(zusagen).filter((s) => s.wer.length).map((s) => `${s.text}\n${s.wer.join(", ")}`).join("\n");   // JUMEAU-2 26.12. (planung:zusage_folgt_1226, AUS : null) : le oui suit la personne, qui est sorti du plan l'apprend avec cet envoi
  //  A1 23.12.2026 — LA QUESTION NE PORTE QUE SUR CE QUI PART. Elle jugeait toute la semaine : pour envoyer à deux
  //  personnes, la GF devait justifier neuf Schichten d'autres personnes, déjà envoyées. Les destinataires se
  //  calculent donc d'abord, par la même Lage que l'envoi ; les jours passés tombent dans nachweisSperre (`abTag`).
  const ohneAusser = (eins || planSendenEinsaetze(week)).filter((e) => !abwesend(maeAn ? zellSicht(e) : e) && !abgelehnt(e));
  const vorab = maeAn ? personenKanon(ohneAusser, stammdaten) : { eins: ohneAusser, namenVon: (n) => [n] };
  const empfaengerVorab = new Set((nurNeue ? planSendenLage({ week, waState, stammdaten, eins: vorab.eins, entfernt }).zuSenden : planEmpfaenger(vorab.eins))
    .flatMap((n) => [n, ...vorab.namenVon(n)]).map(namensSchluessel));
  const nachweis = await nachweisSperre({ week, eins: ohneAusser.filter((e) => e && empfaengerVorab.has(namensSchluessel(e.name))), abTag: heuteIso(), stammdaten, bestaetigen, toast, akteur: akteurDerSitzung });   // Z1 N3 (13.12, business:nachweis_abgelaufen_sperre_1213, AUS : rien lu, personne bloqué) : une Schicht après l'échéance d'un Nachweis ne part pas sans motif de la GF (nachweisSperre1213.js)
  const zurueck = zurueckGehalten(week, nachweis);
  const { eins: einsaetze, namenVon } = maeAn ? personenKanon(   //  Tour 3 (R2) : un message par personne (maId)
    (eins || planSendenEinsaetze(week)).filter((e) => !abwesend(zellSicht(e)) && !abgelehnt(e) && !nachweis.gesperrt(e)), stammdaten)
    : { eins: (eins || planSendenEinsaetze(week)).filter((e) => !abwesend(e) && !abgelehnt(e) && !nachweis.gesperrt(e)), namenVon: (n) => [n] };
  const names = nurNeue
    ? planSendenLage({ week, waState, stammdaten, eins: einsaetze, entfernt, zurueck }).zuSenden
    : planEmpfaenger(einsaetze);
  if (!names.length && zusagenText) {   // personne ne reçoit de plan, mais quelqu'un en est sorti : l'avis part seul
    if (!await bestaetigen({ titel: tt("Zusagen im Plan nachziehen?"), gefahr: false, text: zusagen.weg.length ? tt("Wer nicht mehr im Plan steht, bekommt Bescheid.") : "", details: zusagenText, okLabel: tt(zusagen.weg.length ? "Bescheid geben" : "Übernehmen") })) return false;
    const e = await zusagenErledigen({ week, wi, l: zusagen }); toast(zusagenDanach(e) || tt("Es war nichts mehr zu tun"), e.nicht.length ? "err" : undefined); return e.gesagt || e.gefolgt ? "zusagen" : false;
  }
  if (!names.length) { const roh = eins || planSendenEinsaetze(week); const stumm = nurNeue ? planSendenLage({ week, waState, stammdaten, eins: roh, entfernt }).zuSenden : planEmpfaenger(roh); if (!stumm.length && maeAn) toast(tt("Niemand angesprochen"), "warn"); else if (stumm.length) toast(`${tt("Kein Plan gesendet")}: ${ohnePlanGrund(stumm, nachweis)}`, "info"); return false; }   //  11.11 (audit F2) : le bouton comptait ces hommes et restait muet   //  D5 (39) · tour 4 (P3), sous mae:client : jamais un clic muet
  const zahl = names.reduce((z, n) => z + jePerson(n, null, einsaetze, stammdaten).length, 0); if (!await bestaetigen({ titel: nurNeue ? tt("Nicht gesendete Schichten senden?") : tt("Einsatzplan an alle Eingeplanten senden?"), gefahr: false,
    text: `${zahl} ${zahl === 1 ? tt("eingeplante Person erhält eine App-Mitteilung.") : tt("eingeplante Mitarbeiter erhalten eine App-Mitteilung.")}`,
    details: [names.join(", "), zurueckText(nachweis), zusagenText].filter(Boolean).join("\n"), okLabel: tt("Senden") })) return false;   // 23.12 : qui est retenu se lit avant le clic, pas seulement dans un avis de quelques secondes
  const now = new Date().toISOString(); const add = []; const ohneStamm = [];
  const ficheName = new Map();   //  Tour 2 (M3) : nom de cellule → nom de fiche, quand ils divergent
  names.forEach((n) => { const m = maeAn ? ficheFuer(stammdaten, n, einsaetze) : maByName(stammdaten, n); if (!m) { ohneStamm.push(n); return; }
    if (maeAn && m.name && namensSchluessel(m.name) !== namensSchluessel(n)) ficheName.set(n, m.name);
    if (maeAn) namenVon(n).forEach((x) => { if (namensSchluessel(x) !== namensSchluessel(n)) ficheName.set(x, x); });   //  R2 : chaque nom de cellule de la personne reçoit son heure d'envoi
    for (const { fiche: f, eins: ihre } of jePerson(n, m, einsaetze, stammdaten)) add.push({ id: uid(), maId: f.id, name: n, from: "dispo", topic: "allgemein",   // MA-2 24.12 : gleicher Name, zwei Personen : je eine Mitteilung
      //  Le plan part dans la langue de la FICHE, comme la relance du board.
      text: planNachricht(n, week, ihre, wi, hinweise, stammdaten, { sprache: f.sprache || "", wochen }),
      ts: now, rd: true, rm: false, ...planMarke(week) }); });
  if (!add.length) { toast(`${tt("Niemand angesprochen")} · 📵 ${ohneStamm.join(", ")} — ${tt("Keine Kontaktdaten hinterlegt")}`, "err"); return false; }
  const r = await rueckmeldung(setMsgs((p) => planErsetzen(msgsOhneGleicheWiederholung(p, add), add)), "state:msgs"); if (!r.ok) return false;   // HYGIÈNE A-a (06.11) : pas deux fois de suite la même Mitteilung au même homme (fin de fichier) ;   // W1-f · 05-K2 : refus → le refus a dit sa phrase ; ni « gesendet », ni waState, ni cloche
  const zusagenFertig = await zusagenErledigen({ week, wi, l: zusagen }), nachgezogen = zusagenDanach(zusagenFertig); let waOk = true;
  if (!maeAn) setWaState((p) => { const ws = { ...(p || {}) }; add.forEach((a) => { ws[wKey(week.tag, a.name)] = now; }); Object.assign(ws, waMaIdEintraege(week, einsaetze, add, add.map((a) => wKey(week.tag, a.name)), now)); return ws; });   //  D5 : AUS → l'écriture du 38   // M9 B6bis (29.11) : + la clé par maId des cases parties (hier : les clés par nom seules)
  else {
    //  LAUF 4 · ma-erreichbarkeit · D2 (06.11.2026) — LE VERDICT DE state:wa SE LIT.
    //  Il ne se lisait pas : une heure d'envoi refusée (droit, réseau) laissait
    //  la Bestätigung d'une semaine à venir verrouillée chez l'homme qui vient de
    //  recevoir son plan (schichtFreigegeben), et l'écran disait « gesendet ».
    //  Le refus (false ou exception) se dit en erreur, et l'envoi est marqué
    //  « unvollständig » pour ces personnes : elles restent dans le compteur
    //  (state:wa ne les porte pas) et le prochain clic les reprend.
    try {
      //  Tour 10 (MJ2) : les clés se jugent sur la liste que la mise à jour de state:wa_ohne vient de lire.
      let schreibbar = new Set();
      const ro = await rueckmeldung(setWaOhne((p) => {
        const b = p || {};
        schreibbar = new Set(waSchluesselSchreibbar(week, einsaetze, add.map((a) => a.name), [...add.map((a) => wKey(week.tag, a.name)), ...[...ficheName.values()].map((f) => wKey(week.tag, f))], stammdaten || {}, waSicht(waState || {}, b)));   //  Tour 6 (B1') : jamais une clé dont une cellule n'est dans aucun texte parti
        const verwaist = waVerwaist(week, einsaetze, [...schreibbar], stammdaten || {});   //  Tour 8 (m1) ; tour 9 : dans state:wa_ohne, PAS dans state:wa
        return Object.keys(verwaist).length ? { ...b, ...verwaist } : b;
      }), WA_OHNE);
      if (!ro.ok) throw new Error("state:wa_ohne refusée : les clés d'envoi ne s'écrivent pas");
      const waZusage = setWaState((p) => { const ws = { ...(p || {}) }; schreibbar.forEach((k) => { ws[k] = now; }); Object.assign(ws, waMaIdEintraege(week, einsaetze, add, schreibbar, now)); return ws; });   //  M3 : la semaine s'ouvre aussi sous le nom de la fiche   // M9 B6bis (29.11) : + la clé par maId des cases parties (hier : les clés par nom seules)
      const rw = await rueckmeldung(waZusage, "state:wa");
      waOk = !!(rw && rw.ok);
    } catch (e) { console.warn("[plan] state:wa", e); waOk = false; }
    if (waOk) UNVOLLSTAENDIG.delete(sperre);
    else UNVOLLSTAENDIG.set(sperre, add.map((a) => a.name));
  }
  //  La copie suit l'heure d'envoi : un échec ne défait pas l'envoi (la Mitteilung
  //  est partie) ; il se DIT, et l'homme reste « veraltet » jusqu'au prochain envoi.
  try { await kopieSchreiben(week.tag, add.map((a) => a.name), now, zurueck); entferntGlockenZurueckziehen({ week, entfernt, empfaenger: add }); }   // CONF2-3 : l'envoi réussi retire la cloche « NICHT mehr eingeplant » de la case où il est de nouveau (tâche de fond)
  catch (e) { console.warn("[plan] kopie", e); toast(`${r.wartet ? tt("Der Plan ist noch nicht gesendet, und die Sendekopie wurde nicht gespeichert") : tt("Plan gesendet, aber die Sendekopie wurde nicht gespeichert")}: ${(e && e.message) || e}`, "err"); }
  //  Le toast dit l'envoi dès que les Mitteilungen sont ÉCRITES (W1-f, 30.10) :
  //  les cloches suivent, et leur attente réseau ne retient plus l'écran.
  if (!waOk) toast(`${tt("Versand unvollständig")}: ${add.length} ${r.wartet ? tt("Mitteilungen warten, und die Sendezeit wurde nicht gespeichert — die Bestätigung bleibt gesperrt. Bitte erneut senden.") : tt("Mitteilungen gesendet, aber die Sendezeit wurde nicht gespeichert — die Bestätigung bleibt gesperrt. Bitte erneut senden.")}`, "err");
  else toast((r.wartet ? `${tt("Plan für")} ${add.length} ${tt("Mitarbeiter")}: ${tt(WARTET_TEXT)}` : `Plan an ${add.length} Mitarbeiter gesendet (In-App-Mitteilung)`)
    + (ohneStamm.length ? ` · 📵 ${ohneStamm.join(", ")} — ${tt("Keine Kontaktdaten hinterlegt")}` : "") + (zurueckText(nachweis) ? ` · ${zurueckText(nachweis)}` : "") + (nachgezogen ? ` · ${nachgezogen}` : ""));
  //  UN avis par homme planifie, jamais un par case : `zuweisungAvise` plie
  //  les cinq jours d'un meme homme en une seule cloche. Un echec de la porte
  //  ne defait pas l'envoi — la Mitteilung, elle, est deja posee.
  //  26.10.2026 : la cloche ne sonne QUE chez ceux qui viennent de recevoir
  //  la Mitteilung (`add`). Avant, en « nurNeue », elle sonnait chez chaque
  //  homme planifié — celui qui avait déjà son plan était redérangé.
  const empfangen = new Set(add.map((a) => a.maId)); const idNachName = new Map(add.map((a) => [namensSchluessel(a.name), a.maId]));   //  11.11 (audit F1) : la case SANS identifiant (import Excel, semaine ancienne) retombe sur le nom, comme la Mitteilung — sa cloche se taisait
  const nochZuBestaetigen = await aviseNurOffenLeser({ week, statusMap: zusagenFertig.gefolgt ? undefined : statusMap }); const avise = zuweisungAvise(einsaetze.filter((e) => e && (e.maId ? empfangen.has(e.maId) : idNachName.has(namensSchluessel(e.name))) && nochZuBestaetigen(e)).map((e) => (e.maId ? e : { ...e, maId: idNachName.get(namensSchluessel(e.name)) })), { wi });   //  audit BEST 28.11 (einsatzsteuerung:avis_nur_offen_1128, AUS : toujours vrai, rien lu) : une Schicht déjà « bestätigt » ne repart pas dans la cloche « bitte bestätigen » (aviseNurOffen.js)
  //  06.11.2026 · notif-bout-en-bout A3 (Audit C.aud-notif) : une cloche qui
  //  n'a pas pu partir ne se tait plus dans la console — l'écran le dit, avec
  //  les noms. La Mitteilung reste envoyée (elle est posée) ; seule la cloche
  //  dans l'app manque, et la Dispo sait qui prévenir autrement.
  await bettenMitteilen({ week, maIds: add.map((a) => a.maId), bett, toast });
  const verloren = [];
  if (melde) {
    for (const avis of avise) {
      try { await melde(avis); } catch (e) { verloren.push(avis); console.warn("[plan] zuweisung", e); }
    }
  } else if (avise.length) {
    try { await meldeAlle(avise); } catch (e) { verloren.push(...avise); console.warn("[plan] zuweisung", e); }   void alteAviseZurueckziehen({ weekTag: week.tag, avise: avise.filter((a) => !verloren.includes(a)) }).catch(() => {});   // M10-B1 (04.12, einsatzsteuerung:avis_eine_pro_woche_1204, AUS : rien lu) : une seule cloche « bitte bestätigen » par homme et par semaine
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
//  Tour 6 (M1') — la porte lit les freigaben par la MÊME source que la ligne
//  (urlaubFreigabenLesen, avec son état) et suit la MÊME doctrine
//  (planAusschluss) : lecture tombée — ou déjà tombée à l'écran
//  (`freigabenStand: "fehler"`) — ⇒ un Urlaub n'écarte personne. Au tour 5,
//  `sGet` rendait null et l'Urlaub genehmigt écartait Anna au clic, alors que la
//  ligne la comptait.
export async function abwesenheitsLeser({ antraege = undefined, freigaben = undefined, monday = null,
  freigabenStand = undefined, freigabenLesen = urlaubFreigabenLesen } = {}) {
  let a = antraege, f = freigaben;
  if (!maeClientAn()) {   //  D5 (39) : AUS → la lecture du 38, à l'identique
    if (a === undefined) { try { a = await sGet("state:antraege", []); } catch { a = []; } }
    if (f === undefined) { try { const v = await sGet("state:verwaltung", null); f = (v && v.urlaubFreigaben) || null; } catch { f = null; } }
    return abwesenheitsPruefer({ antraege: Array.isArray(a) ? a : [], freigaben: f, monday });
  }
  if (a === undefined) { try { a = await sitzungsLesung("state:antraege", () => sGet("state:antraege", [])); } catch { a = []; } }   //  tour 7 (m3) : un 401 s'inscrit à leseFehler
  if (f === undefined && freigabenStand !== "fehler") {
    try { const r = await freigabenLesen(); f = r && r.stand === "gelesen" ? (r.freigaben || {}) : undefined; } catch { f = undefined; }
  }
  return planAusschluss({ antraege: Array.isArray(a) ? a : [], freigaben: f, monday });
}
/** AUD-D05-G2-008 : la Schicht a-t-elle été REFUSÉE par son homme ? (conf2 de la semaine ;
 *  une lecture ratée n'enlève personne). */
export async function abgelehntLeser({ week, statusMap = undefined, lesen = null } = {}) {
  let m = statusMap;
  if (m === undefined) {
    try {
      const l = lesen || (async (tag) => (await import("../bestaetigung/repository.js")).bestaetigungRepository.list(tag));
      const d = week && week.tag ? await (maeClientAn() ? sitzungsLesung("state:conf2", () => l(week.tag)) : l(week.tag)) : null;   //  tour 7 (m3) ; tour 8 (m4) : lecteur injecté compris
      m = d ? wochenStatus(week, d.conf || {}, d.conf2 || {}) : null;
    } catch { m = null; }
  }
  return (e) => !!(m && e && typeof m.get === "function" && (m.get(e.id) || {}).st === "abgelehnt");
}
/** 07.11.2026 · hotfix Plan senden : la copie s'écrit DANS la file de la
 *  semaine, sur la semaine relue du serveur (`ausServer`) — jamais sur
 *  l'écran, qui peut être en retard. */
export async function kopieInWocheSchreiben(tag, namen, am, ohne = null) {
  const { planungRepository } = await import("../../data/repositories/planung.js");
  const r = await planungRepository.writeWeekZusammengefuehrt(tag, null,
    { kopie: true, ausServer: (server) => (server ? kopieStempeln(server, namen, am, ohne) : null) });
  //  Pas de semaine relue (semaine absente du magasin) : rien à copier.
  if (r && r.gespeichert) wocheNachlesen(tag); return r;
}
/** T4 24.12.2026 — qui vient de recevoir son plan apprend aussi son lit réservé en silence. Jamais un échec de l'envoi : il se dit. */
async function bettenMitteilen({ week, maIds, bett, toast }) {
  if (bett === undefined && karteSchalterAn("zwilling:ziel_drei_plaene_1224") !== true) return;
  let ohne; const wer = akteurDerSitzung();
  try { ohne = await (bett || (await import("../unterkunft/stilleBetten.js")).stilleMitteilen)({ week, maIds, akteur: (wer && wer.name) || (typeof wer === "string" ? wer : "") }); }
  catch (e) { console.warn("[plan] Unterkunft", e); toast(tt("Plan gesendet. Ob eine Unterkunft mitzuteilen ist, konnte nicht gelesen werden."), "warn"); return; }
  if (ohne && ohne.length) toast(`${tt("Plan gesendet, aber die Unterkunft ist noch nicht mitgeteilt")}: ${ohne.join(", ")}`, "warn");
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
/** LAUF 4 · D2 — semaine → noms dont la Mitteilung est partie sans heure d'envoi
 *  (state:wa refusé). Vidée par le prochain envoi réussi de la semaine. */
const UNVOLLSTAENDIG = new Map();
export const versandUnvollstaendig = (weekTag) => [...(UNVOLLSTAENDIG.get(String(weekTag || "")) || [])];   /** HF10 (17.11) : la plus récente heure d'envoi de la semaine dans state:wa (clés « <tag>_<nom> »), ou null — la ligne « Plan senden » la dit, pour qu'on ne croie plus avoir envoyé quand rien n'est parti. Banc : src/__tests__/hf10/hf10-plan-senden-letzter-versand.test.js */ export function letzterVersand(week, waState) { const tag = week && week.tag; if (!tag || !waState || typeof waState !== "object") return null; const praefix = `${tag}_`; let best = null; for (const k of Object.keys(waState)) { if (!k.startsWith(praefix)) continue; const t = waState[k]; if (typeof t !== "string" || Number.isNaN(Date.parse(t))) continue; if (!best || Date.parse(t) > Date.parse(best)) best = t; } return best; } /** « Mo., 16.11., 21:59 », à l'horloge de Berlin ; "" si l'heure manque. */ export function versandWort(iso) { if (!iso || Number.isNaN(Date.parse(iso))) return ""; const d = new Date(iso); const teil = (o) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", ...o }).format(d); return `${teil({ weekday: "short" }).replace(/\.$/, "")}., ${teil({ day: "2-digit", month: "2-digit" }).replace(/\.$/, "")}., ${teil({ hour: "2-digit", minute: "2-digit" })}`; }

// ============================================================
//  M9 B6bis (29.11.2026) — LA CLÉ state:wa PAR maId, EN PLUS DES CLÉS PAR NOM.
//  Une semaine envoyée sous une graphie de la case, puis réécrite sous une autre
//  avant la fin, perdait sa clé « <tag>_<nom> » : vidée au serveur (B6) et à
//  l'écran (zellUrteil). L'envoi écrit donc AUSSI « <tag>#<maId> » pour chaque
//  maId destinataire que porte une case partie dans son texte (clé par nom
//  écrite) ; la valeur dit l'heure et les jours partis : { am, s: [sid du jour] }.
//  Forme sans collision : le tag ne porte ni « _ » ni « # », une clé par nom
//  porte « _ » juste après le tag ; aucun lecteur par nom (préfixe « <tag>_ »,
//  premier ou dernier « _ ») ne la lit. Sans maId sur la case : rien de nouveau.
//  Les clés par nom restent écrites exactement comme avant.
// ============================================================
export const waMaIdKey = (tag, maId) => `${tag}#${String(maId == null ? "" : maId).trim()}`;
/** Les clés par maId qui accompagnent les clés par nom `geschrieben` : pour chaque
 *  destinataire { name, maId }, les jours (sid) de SES cases (même maId, dans son
 *  texte : gleicherName) dont la clé par nom est écrite. */
export function waMaIdEintraege(week, eins, empfaenger, geschrieben, am) {
  const tag = week && week.tag; const out = {};
  if (!tag || !am) return out;
  const keys = new Set(geschrieben || []);
  for (const a of empfaenger || []) {
    const id = String((a && a.maId) || "").trim();
    if (!id || !a.name) continue;
    const s = [];
    for (const e of eins || []) {
      if (!e || String(e.maId || "").trim() !== id || !gleicherName(e.name, a.name)) continue;
      if (!keys.has(wKey(tag, e.zellName || e.name))) continue;
      const D = ((((week.blocks || [])[e.block]) || {}).days || [])[e.tag];
      if (D && D.sid && !s.includes(D.sid)) s.push(D.sid);
    }
    if (s.length) out[waMaIdKey(tag, id)] = { am, s };
  }
  return out;
}
/** L'heure d'envoi de CETTE case par sa maId (la maId du champ qui porte `zellName`),
 *  ou null : la clé « <tag>#<maId> » existe et le jour (sid) y est. Sans `pi`, sans
 *  maId, sans sid : null (le nom seul juge, comme hier). */
export function waMaIdGesendet(waState, week, block, d, pi, zellName) {
  if (pi == null || !block || !week || !week.tag) return null;
  const z = ((((block.pers || [])[pi]) || {}).perDay || [])[d];
  if (!z) return null;
  const id = String((gleicherName(z.gemeldet, zellName) ? z.maId : gleicherName(z.abgerechnet, zellName) ? z.abMaId : "") || "").trim();
  if (!id) return null;
  const v = (waState || {})[waMaIdKey(week.tag, id)];
  const D = (block.days || [])[d];
  if (!v || typeof v !== "object" || !Array.isArray(v.s) || !D || !D.sid || !v.s.includes(D.sid)) return null;
  return typeof v.am === "string" && v.am ? v.am : null;
}

// ============================================================
//  M9 B6bis-2 (30.11.2026) — LA CONFIRMATION SUIT LA VISIBILITÉ PAR maId.
//  zellUrteil (δ) montre la case envoyée à SA maId ; zelleBestaetigbar, schichtFreigegeben
//  et glockeFuerMaGesendet la jugent désormais de même. Au grain de la SEMAINE (porte du
//  plan, cloche) : une clé « <tag>#<maId> » qui porte au moins un jour. Au grain de la CASE
//  (zelleBestaetigbar) : waMaIdGesendet, sid compris.
// ============================================================
/** L'heure d'envoi de la semaine `tag` à `maId` (« <tag>#<maId> » → { am, s: [≥ 1 sid] }), ou null. */
export function waMaIdWoche(waState, tag, maId) {
  const id = String(maId == null ? "" : maId).trim();
  if (!tag || !id) return null;
  const v = (waState || {})[waMaIdKey(tag, id)];
  return v && typeof v === "object" && Array.isArray(v.s) && v.s.length && typeof v.am === "string" && v.am ? v.am : null;
}
/** La maId de la session quand c'est un Mitarbeiter (sa part de state:wa ne porte que SES clés « # ») ; sinon null. */
function sitzungsMaId() {
  const a = akteurDerSitzung();
  return a && a.drole === "mitarbeiter" && a.maId ? String(a.maId) : null;
}
/** L'envoi individuel (App.jsx:13024, wa.me sous mae:client AUS) : les clés « <tag>#<maId> » qui
 *  accompagnent la clé par nom `curKey` — la maId du destinataire comme waGesendet (ficheFuer). */
export function waMaIdEinzeln(week, eins, name, stammdaten, curKey, am) {
  return waMaIdEintraege(week, eins, [{ name, maId: (ficheFuer(stammdaten, name, eins) || {}).id }], [curKey], am);
}
import { verlaufAkteur as akteurDerSitzung } from "../../lib/akteurKarte.js";   // M9 B6bis-2 (30.11) : l'acteur sans le journal (aucun import en retour)
import { nachweisSperre } from "./nachweisSperre1213.js";   // Z1 N3 (13.12) : business:nachweis_abgelaufen_sperre_1213 — import en bas (aucune ligne décalée)

/** R15 (23.12.2026) : pourquoi rien n'est parti, personne par personne. Un Nachweis échu se disait « Abwesenheit genehmigt oder Schicht abgelehnt ». */
export function ohnePlanGrund(namen, nachweis) {
  const zu = new Set(((nachweis && !nachweis.grund && nachweis.treffer) || []).map((t) => namensSchluessel(t.name)));
  const mit = namen.filter((n) => zu.has(namensSchluessel(n))), ohne = namen.filter((n) => !zu.has(namensSchluessel(n)));
  return [mit.length ? `${mit.join(", ")} — ${tt(nachweis.treffer.every((t) => t.fehlt) ? "Nachweis fehlt" : nachweis.treffer.some((t) => t.fehlt) ? "Nachweis fehlt oder abgelaufen" : "Nachweis abgelaufen")}` : "", ohne.length ? `${ohne.join(", ")} — ${tt("Abwesenheit genehmigt oder Schicht abgelehnt")}` : ""].filter(Boolean).join(" · ");
}
/** A1 (23.12.2026) : les Schichten que cet envoi RETIENT (Nachweis échu, sans motif de la direction), « clé de la personne|sid ».
 *  Sans elles, la copie envoyée se posait aussi sur la Schicht retenue : comptée « gesendet », visible au téléphone. null = rien de retenu. */
export function zurueckGehalten(week, nachweis) {
  if (!nachweis || nachweis.grund || !(nachweis.treffer || []).length) return null;
  return new Set(nachweis.treffer.map(({ e }) => `${namensSchluessel(e.name)}|${(((week.blocks || [])[e.block] || {}).days || [])[e.tag]?.sid}`));
}
/** A1 23.12.2026 — L'ÉCRAN APPREND SON PROPRE ENVOI. La copie s'écrit sur la semaine du serveur ; l'écran ignore l'écho de ses écritures
 *  (1600 ms) et gardait la semaine d'avant : dès le DEUXIÈME envoi, « 3 / 15 haben den aktuellen Plan noch nicht erhalten » et 📨 restaient
 *  jusqu'au rechargement, et le bouton proposait de renvoyer à tous. Même relecture ciblée que planung.js (R7, K11) : une saisie en cours passe avant. */
const wocheNachlesen = (tag) => { setTimeout(() => { zustandNeuLesen(["plan:week:" + tag]).catch(() => {}); }, 1800); };
import { zustandNeuLesen } from "../../lib/leseFehler.js";
/** 23.12.2026 — « Zurückgehalten: Testa Eins (24.12., 25.12. · SiPo-Schein abgelaufen) » ; "" quand rien n'est retenu ou que la direction a motivé l'envoi. */
export function zurueckText(nachweis) {
  if (!nachweis || nachweis.grund || !(nachweis.treffer || []).length) return "";
  const je = new Map();
  for (const t of nachweis.treffer) { const g = je.get(t.name) || { tage: [], scheine: new Set(), fehlt: true }; const [, m, d] = String(t.datum).split("-"); g.tage.push(`${d}.${m}.`); (t.scheine || []).forEach((x) => g.scheine.add(x)); if (!t.fehlt) g.fehlt = false; je.set(t.name, g); }
  return `${tt("Zurückgehalten")}: ${[...je].map(([n, g]) => `${n} (${[...new Set(g.tage)].join(", ")} · ${[...g.scheine].join(", ")} ${tt(g.fehlt ? "fehlt" : "abgelaufen")})`).join("; ")}`;
}

/** MA-2 · 24.12.2026 — die Personen hinter einem Namen der Empfängerliste, jede mit den Einsätzen ihrer Mitteilung. Tragen die Zellen
 *  dieses Namens zwei Nummern mit Akte (ma:homonym_kein_namensrueckfall), bekommt jede Person ihren Plan ; eine Zelle ohne Nummer
 *  bleibt bei `m`, der Akte von bisher (sie steht am Ende : bei gleichem Namen gilt für die Glocke der letzte Eintrag). Sonst : eine
 *  Person, alle Einsätze, wie bisher. */
function jePerson(name, m, eins, stammdaten) {
  const nr = (x) => String((x && x.maId) || "").trim(), meine = homonymKeinNamensrueckfallAn() ? (eins || []).filter((e) => e && gleicherName(e.name, name)) : [];
  const akten = [...new Set(meine.map(nr).filter(Boolean))].map((id) => ((stammdaten && stammdaten.mitarbeiter) || []).find((x) => x && String(x.id || "").trim() === id)).filter(Boolean);
  if (akten.length < 2) return [{ fiche: m, eins }];
  const erste = m && akten.includes(m) ? m : akten[0], fremd = (e, f) => { const id = nr(e); return id ? id !== String(f.id).trim() : f !== erste; };
  return [...akten.filter((f) => f !== erste), erste].map((f) => ({ fiche: f, eins: eins.filter((e) => !(e && gleicherName(e.name, name) && fremd(e, f))) }));
}
import { homonymKeinNamensrueckfallAn } from "../bestaetigung/homonymSchluessel.js";   // import am Ende : keine Zeile verschoben
import { zusagenDanach, zusagenErledigen, zusagenLesen, zusagenSaetze } from "../bestaetigung/zusageFolgt1226.js";   // JUMEAU-2 26.12. : import en bas (aucune ligne déplacée)
