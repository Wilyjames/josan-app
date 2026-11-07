// ============================================================
//  24.10.2026 · ORDRE DE WILFRID — LE PLAN S'ENVOIE D'À CÔTÉ DU PLAN.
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
import { uid, namensSchluessel, gleicherName } from "../../lib/format.js";
import { maByName } from "../../lib/lohn.js";
import { planNachricht, planEmpfaenger } from "../../lib/planNachricht.js";
import { weekEinsaetze, geplanteSchicht } from "../../lib/woche.js";
import { wKey, wochenStatus } from "../bestaetigung/logic.js";
import { amVergleich, planAm } from "../../lib/schichtStand.js"; import { berlinTagPlus } from "../../lib/dates.js";   //  06.11 hotfix : la Schicht ajoutée après l'envoi (weltFuerMa)
import { istMeineSchicht, meineFiche } from "../../lib/meineSchicht.js";   //  06.11 hotfix × mae (mi-5) : la propriété par maId, comme le portail
//  URGENCE KW44 (relève, 24.10) : le lundi d'une semaine et le jour
//  courant se lisent tous deux sur l'horloge de BERLIN — `berlinTag` pour
//  l'INSTANT que la maison stocke, `heuteIso` pour l'étalon n°252.
import { berlinTag, heuteIso, montagVonWeekTag, isoDay } from "../../lib/dates.js";
import { zuweisungAvise } from "./planStille.js";
import { notificationsRepository } from "../notifications/repository.js";
import { sGet, sSet, frischGelesen } from "../../lib/storage.js"; import { waOhneKarteUmhaengen } from "../../lib/bugs947/umbenennen.js"; import { urlaubFreigabenLesen, sitzungsLesung } from "../verwaltung/urlaubFreigabenLesen.js"; import { abwesenheitsPruefer } from "../abwesenheit/deckung.js";

/** Les Einsätze qui comptent pour l'envoi : ceux du plan, qui ont lieu. */
export const planSendenEinsaetze = (week) =>
  week ? weekEinsaetze(week).filter(geplanteSchicht) : [];

// ------------------------------------------------------------
//  24.10.2026, quatrième ordre de Wilfrid sur le même geste, mot pour mot :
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
//  06.11.2026 · ORDRE DE WILFRID (hotfix prod) — PLUS AUCUNE EXCEPTION.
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

//
//  06.11.2026 · HOTFIX × ma-erreichbarkeit (mi-5) — PAR CELLULE, PAS PAR NOM.
//  Quand l'appelant donne la semaine (`week`, `stammdaten`, et le `maId` de la
//  session), la semaine est « freigegeben » pour lui dès qu'UNE de SES cellules
//  (istMeineSchicht : maId d'abord, nom sinon) a reçu le plan selon
//  `waZelleGesendet` (graphie de la cellule, orphelines de state:wa_ohne).
//  Sans semaine : l'ancien juge par nom (cloche, board de la Dispo).
export function schichtFreigegeben({ tag, monday, name, waState, heute, week = null, maId = null, stammdaten = null }) {
  void monday; void heute;
  if (week && Array.isArray(week.blocks)) {
    const eigene = eigeneEinsaetze(week, name, maId, stammdaten);
    if (eigene.eins.length) return eigene.eins.some((e) => !!waZelleGesendet(waState, week, e, stammdaten, eigene.alle));
  }
  return !!(waState || {})[wKey(tag, name)];
}
/** Les Einsätze canonisés de la semaine (`alle`) et ceux de la session (`eins`). */
function eigeneEinsaetze(week, name, maId, stammdaten) {
  const alle = personenKanon(weekEinsaetze(week), stammdaten).eins;
  const me = meineFiche(stammdaten, name, maId);
  return { alle, eins: alle.filter((e) => istMeineSchicht(e, me, name)) };
}

/**
 *  24.10.2026, CINQUIÈME ORDRE DE WILFRID — IL NAVIGUE, MAIS IL NE CONFIRME
 *  PAS ENCORE. Ce fabricant VIDAIT les cases du Mitarbeiter dans toute
 *  semaine à venir non envoyée : « pour lui la semaine est vide ». Il
 *  appliquait le QUATRIÈME ordre, cité plus haut, qui nommait trois choses
 *  d'un souffle — la confirmation, la notification, ET l'apparition de la
 *  Schicht dans son compte.
 *
 *  Wilfrid a depuis séparé les trois, mot pour mot : « le collaborateur doit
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
//  06.11.2026 · ORDRE DE WILFRID (hotfix prod) — CE QUI PRÉCÈDE EST REMPLACÉ.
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
//  DÉCISION DE WILFRID DU 06.11 SUR LE PASSÉ (variante b) : une semaine
//  ENTIÈREMENT PASSÉE jamais envoyée (512 Schichten, 62 MA mesurés en prod en
//  lecture seule) reste VISIBLE à l'homme, en lecture seule — elle n'est
//  jamais bestätigbar (`schichtFreigegeben` dit non, et la Schicht est finie).
//  La règle stricte vaut à partir de la semaine EN COURS.
//  Plan, cases, Bestätigung, .ics, chat et cloche du portail lisent ce monde-ci
//  (App.jsx, `MA`) : vider la case ferme tout d'un geste.
export function zelleSichtbar({ week, block, d, zellName, waState, heute, gesendet: gegeben = undefined }) {
  const h = heute || heuteIso();
  const montag = berlinTag(week && week.monday);
  //  mi-5 : l'appelant qui a jugé la CELLULE (waZelleGesendet) passe son heure d'envoi.
  const gesendet = gegeben !== undefined ? gegeben : (waState || {})[wKey(week && week.tag, zellName)];
  if (!gesendet) return !!montag && berlinTagPlus(montag, 6) < h;   //  (b) semaine passée : lecture seule
  //  07.11.2026, hotfix (Wilfrid) : « la modification ne doit pas effacer ce
  //  qui avait déjà été envoyé ». Une Schicht d'une semaine ENVOYÉE ne
  //  disparaît plus : la date d'un Kasten-jour bouge dès qu'une AUTRE ligne
  //  change (planStand), elle cachait la Schicht de tout le Kasten. Ce qui a
  //  bougé depuis l'envoi reste NON confirmable (zelleBestaetigbar) jusqu'au
  //  prochain Plan senden.
  void block; void d;
  return true;
}
/** 07.11.2026 — la porte du 06.11, gardée pour la BESTÄTIGUNG seule : semaine
 *  envoyée à lui, et Schicht non datée après l'envoi (jour à venir). Même juge
 *  que la RPC woche_bestaetigen côté serveur. */
export function zelleBestaetigbar({ week, block, d, zellName, waState, heute, gesendet: gegeben = undefined }) {
  const h = heute || heuteIso();
  const montag = berlinTag(week && week.monday);
  //  mi-5 × 07.11 (B.t25) : comme zelleSichtbar, l'heure d'envoi de la CELLULE si l'appelant l'a jugée.
  const gesendet = gegeben !== undefined ? gegeben : (waState || {})[wKey(week && week.tag, zellName)];
  if (!gesendet) return false;
  const D = ((block && block.days) || [])[d];
  //  hotfix Schicht a) : la date du PLANIFICATEUR — une écriture du
  //  Mitarbeiter (`stand.ma`) ne cache jamais une Schicht.
  const am = D && planAm(D.stand);
  if (!am) return true;
  const tagIso = montag ? berlinTagPlus(montag, d) : "";
  if (tagIso && tagIso < h) return true;   //  jour passé d'une semaine envoyée
  return !(amVergleich(am, gesendet) > 0);
}
//  mi-5 (06.11, hotfix × ma-erreichbarkeit) : SES cases sont celles que le portail
//  retient (istMeineSchicht — le maId de la session d'abord, le nom sinon), et
//  chacune se juge par SON envoi (waZelleGesendet : graphie de la cellule,
//  orphelines de state:wa_ohne). `maId` = profiles.mitarbeiter_id de la session.
export function weltFuerMa(data, name, waState, heute, maId = null) {
  if (!data || !Array.isArray(data.weeks) || !name) return data;
  const h = heute || heuteIso();
  const sd = data.stammdaten || null;
  let geaendert = false;
  const weeks = data.weeks.map((w) => {
    if (!w || !Array.isArray(w.blocks)) return w;
    const { alle, eins } = eigeneEinsaetze(w, name, maId, sd);
    const weg = new Set();
    const nurLesen = [];
    for (const e of eins) {
      const gesendet = waZelleGesendet(waState, w, e, sd, alle) || null;
      const block = w.blocks[e.block];
      if (!zelleSichtbar({ week: w, block, d: e.tag, waState, heute: h, gesendet })) { weg.add(`${e.block}|${e.pi}|${e.tag}`); continue; }
      //  07.11 (hotfix 822355e74) : visible ne veut pas dire confirmable — B.t25 : jugé par SON envoi (mi-5).
      if (!zelleBestaetigbar({ week: w, block, d: e.tag, waState, heute: h, gesendet })) nurLesen.push(e.id);
    }
    if (!weg.size && !nurLesen.length) return w;
    geaendert = true;
    const neu = !weg.size ? { ...w } : { ...w, blocks: w.blocks.map((b, bi) => (!b || !Array.isArray(b.pers) ? b : { ...b,
      pers: b.pers.map((p, pi) => (!p || !Array.isArray(p.perDay) ? p : { ...p,
        perDay: p.perDay.map((z, d) => (weg.has(`${bi}|${pi}|${d}`) ? {} : z)) })) })) };
    if (nurLesen.length) neu.nurLesenIds = nurLesen;
    return neu;
  });
  return geaendert ? { ...data, weeks } : data;
}

/**
 *  24.10.2026, deuxième ordre de Wilfrid sur le même bouton : « si un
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
export function planSendenLage({ week, waState, stammdaten, eins = null, ausser = null }) {
  //  LAUF 4 · tour 2 (M2) : `ausser` = le même filtre que l'envoi (refus,
  //  absence accordée) — le compteur ne promet plus ce que le clic n'enverra pas.
  //  Tour 3 (R2) : une personne par maId (personenKanon) — un seul destinataire.
  const { eins: einsaetze, namenVon } = personenKanon(
    (eins || planSendenEinsaetze(week)).filter((e) => !(ausser && ausser(zellSicht(e)))), stammdaten);
  const alle = planEmpfaenger(einsaetze);
  const mitFiche = alle.filter((n) => ficheFuer(stammdaten, n, einsaetze));
  const ws = sicht(waState || {});
  //  Tour 4 (P1) — « REÇU » SE JUGE PAR NOM DE CELLULE. Un nom de cellule qui
  //  porte des Schichten et n'a pas d'heure d'envoi n'a rien reçu (le lien
  //  wa.me d'avant n'écrivait qu'un nom : le mardi sous « John Doe » ne partait
  //  jamais). La personne garde UN message, qui part dès qu'un de ses noms n'a
  //  pas reçu (offen) ou a changé depuis SON envoi (veraltet).
  const waVon = (x) => ws[wKey(week && week.tag, x)] || null;
  const offen = mitFiche.filter((n) => namenVon(n).some((x) => !waVon(x))
    //  Tour 8 (m1) : une cellule orpheline à l'envoi, livrable depuis, n'a rien reçu
    || einsaetze.some((e) => gleicherName(e.name, n) && !waZelleGesendet(ws, week, e, stammdaten, einsaetze)));
  // ------------------------------------------------------------
  //  24.10.2026, troisième ordre de Wilfrid sur le même geste : « il doit
  //  avoir un système d'assistance qui lui rappelle qu'une modification
  //  qu'il a faite n'a pas encore été envoyée. »
  //  Le fait existe déjà, daté des deux côtés : chaque Schicht changée
  //  porte son tampon (`stand.am`, Wortlaut 410 ①), et chaque envoi porte
  //  son heure (`state:wa`). Est VERALTET l'homme dont une Schicht a bougé
  //  APRÈS son envoi : il a reçu un plan qui n'est plus le vrai. Lui seul
  //  repasse dans le compteur — pas ceux dont rien n'a changé.
  // ------------------------------------------------------------
  const neuester = new Map();   //  clé de nom → le plus récent stand.am de ses Schichten
  for (const b of (week && week.blocks) || []) {
    if (!b || !Array.isArray(b.days)) continue;
    b.days.forEach((D, d) => {
      const am = D && planAm(D.stand);   //  hotfix a) : pas la saisie du MA
      if (!am) return;
      for (const p of b.pers || []) {
        const z = (p.perDay || [])[d];
        for (const nm of [z && z.gemeldet, z && z.abgerechnet]) {
          if (!nm) continue;
          const k = namensSchluessel(nm);
          if (!neuester.has(k) || neuester.get(k) < am) neuester.set(k, am);
        }
      }
    });
  }
  const veraltet = mitFiche.filter((n) => !offen.includes(n) && namenVon(n).some((x) => {
    const gesendet = waVon(x);
    const stand = neuester.get(namensSchluessel(x));
    return !!gesendet && !!stand && stand > gesendet;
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
    const am = D && D.stand && D.stand.am;
    const grund = !gesendet ? "neu" : (am && am > gesendet) ? "geaendert" : null;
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
  if (!Object.keys(e).length) return true;
  return setWaState((p) => ({ ...(p || {}), ...e }));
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
  statusMap = undefined }) {
  //  26.10.2026 — UN SECOND CLIC PENDANT L'ENVOI NE RENVOIE RIEN : la semaine
  //  est tenue jusqu'à ce que le premier envoi ait fini (réussi ou non).
  const sperre = String((week && week.tag) || "");
  if (LAUFEND.has(sperre)) return false;
  LAUFEND.add(sperre);
  try {
  //  AUD-D05-G2-008 : une Schicht couverte par une AU bestätigt ou un Urlaub
  //  freigegeben ne part plus (« 6 eingeplante Mitarbeiter » comptait le malade
  //  et le congé) : ni dans la liste, ni dans le texte, ni dans la cloche.
  const abwesend = await abwesenheitsLeser({ antraege, freigaben, freigabenStand, freigabenLesen, monday: week && week.monday });
  const abgelehnt = await abgelehntLeser({ week, statusMap });
  const { eins: einsaetze, namenVon } = personenKanon(   //  Tour 3 (R2) : un message par personne (maId)
    (eins || planSendenEinsaetze(week)).filter((e) => !abwesend(zellSicht(e)) && !abgelehnt(e)), stammdaten);
  const names = nurNeue
    ? planSendenLage({ week, waState, stammdaten, eins: einsaetze }).zuSenden
    : planEmpfaenger(einsaetze);
  if (!names.length) { toast(tt("Niemand angesprochen"), "warn"); return false; }   //  Tour 4 (P3) : jamais un clic muet
  if (!await bestaetigen({ titel: tt("Einsatzplan an alle Eingeplanten senden?"), gefahr: false,
    text: `${names.length} ${tt("eingeplante Mitarbeiter erhalten eine App-Mitteilung.")}`,
    details: names.join(", "), okLabel: tt("Senden") })) return false;
  const now = new Date().toISOString(); const add = []; const ohneStamm = [];
  const ficheName = new Map();   //  Tour 2 (M3) : nom de cellule → nom de fiche, quand ils divergent
  names.forEach((n) => { const m = ficheFuer(stammdaten, n, einsaetze); if (!m) { ohneStamm.push(n); return; }
    if (m.name && namensSchluessel(m.name) !== namensSchluessel(n)) ficheName.set(n, m.name);
    namenVon(n).forEach((x) => { if (namensSchluessel(x) !== namensSchluessel(n)) ficheName.set(x, x); });   //  R2 : chaque nom de cellule de la personne reçoit son heure d'envoi
    add.push({ id: uid(), maId: m.id, name: n, from: "dispo", topic: "allgemein",
      //  Le plan part dans la langue de la FICHE, comme la relance du board.
      text: planNachricht(n, week, einsaetze, wi, hinweise, stammdaten, { sprache: m.sprache || "", wochen }),
      ts: now, rd: true, rm: false }); });
  if (!add.length) { toast(`${tt("Niemand angesprochen")} · 📵 ${ohneStamm.join(", ")} — ${tt("Keine Kontaktdaten hinterlegt")}`, "err"); return false; }
  const r = await rueckmeldung(setMsgs((p) => msgsOhneGleicheWiederholung(p, add)), "state:msgs"); if (!r.ok) return false;   // HYGIÈNE A-a (06.11) : pas deux fois de suite la même Mitteilung au même homme (fin de fichier) ;   // W1-f · 05-K2 : refus → le refus a dit sa phrase ; ni « gesendet », ni waState, ni cloche
  //  LAUF 4 · ma-erreichbarkeit · D2 (06.11.2026) — LE VERDICT DE state:wa SE LIT.
  //  Il ne se lisait pas : une heure d'envoi refusée (droit, réseau) laissait
  //  la Bestätigung d'une semaine à venir verrouillée chez l'homme qui vient de
  //  recevoir son plan (schichtFreigegeben), et l'écran disait « gesendet ».
  //  Le refus (false ou exception) se dit en erreur, et l'envoi est marqué
  //  « unvollständig » pour ces personnes : elles restent dans le compteur
  //  (state:wa ne les porte pas) et le prochain clic les reprend.
  let waOk = true;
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
    const waZusage = setWaState((p) => { const ws = { ...(p || {}) }; schreibbar.forEach((k) => { ws[k] = now; }); return ws; });   //  M3 : la semaine s'ouvre aussi sous le nom de la fiche
    const rw = await rueckmeldung(waZusage, "state:wa");
    waOk = !!(rw && rw.ok);
  } catch (e) { console.warn("[plan] state:wa", e); waOk = false; }
  if (waOk) UNVOLLSTAENDIG.delete(sperre);
  else UNVOLLSTAENDIG.set(sperre, add.map((a) => a.name));
  //  Le toast dit l'envoi dès que les Mitteilungen sont ÉCRITES (W1-f, 30.10) :
  //  les cloches suivent, et leur attente réseau ne retient plus l'écran.
  if (!waOk) toast(`${tt("Versand unvollständig")}: ${add.length} ${tt("Mitteilungen gesendet, aber die Sendezeit wurde nicht gespeichert — die Bestätigung bleibt gesperrt. Bitte erneut senden.")}`, "err");
  else toast((r.wartet ? `${tt("Plan für")} ${add.length} ${tt("Mitarbeiter")}: ${tt(WARTET_TEXT)}` : `Plan an ${add.length} Mitarbeiter gesendet (In-App-Mitteilung)`)
    + (ohneStamm.length ? ` · 📵 ${ohneStamm.join(", ")} — ${tt("Keine Kontaktdaten hinterlegt")}` : ""));
  //  UN avis par homme planifie, jamais un par case : `zuweisungAvise` plie
  //  les cinq jours d'un meme homme en une seule cloche. Un echec de la porte
  //  ne defait pas l'envoi — la Mitteilung, elle, est deja posee.
  //  26.10.2026 : la cloche ne sonne QUE chez ceux qui viennent de recevoir
  //  la Mitteilung (`add`). Avant, en « nurNeue », elle sonnait chez chaque
  //  homme planifié — celui qui avait déjà son plan était redérangé.
  const empfangen = new Set(add.map((a) => a.maId));
  const avise = zuweisungAvise(einsaetze.filter((e) => e && empfangen.has(e.maId)), { wi });
  if (melde) {
    for (const avis of avise) {
      try { await melde(avis); } catch (e) { console.warn("[plan] zuweisung", e); }
    }
  } else if (avise.length) {
    try { await meldeAlle(avise); } catch (e) { console.warn("[plan] zuweisung", e); }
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
      const d = week && week.tag ? await sitzungsLesung("state:conf2", () => l(week.tag)) : null;   //  tour 7 (m3) ; tour 8 (m4) : lecteur injecté compris
      m = d ? wochenStatus(week, d.conf || {}, d.conf2 || {}) : null;
    } catch { m = null; }
  }
  return (e) => !!(m && e && typeof m.get === "function" && (m.get(e.id) || {}).st === "abgelehnt");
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
export const versandUnvollstaendig = (weekTag) => [...(UNVOLLSTAENDIG.get(String(weekTag || "")) || [])];
