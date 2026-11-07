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
import { uid, namensSchluessel } from "../../lib/format.js";
import { maByName } from "../../lib/lohn.js";
import { planNachricht, planEmpfaenger } from "../../lib/planNachricht.js";
import { weekEinsaetze, geplanteSchicht } from "../../lib/woche.js";
import { wKey, wochenStatus } from "../bestaetigung/logic.js";
import { amVergleich, planAm } from "../../lib/schichtStand.js"; import { berlinTagPlus } from "../../lib/dates.js";   //  06.11 hotfix : la Schicht ajoutée après l'envoi (weltFuerMa)
//  URGENCE KW44 (relève, 24.10) : le lundi d'une semaine et le jour
//  courant se lisent tous deux sur l'horloge de BERLIN — `berlinTag` pour
//  l'INSTANT que la maison stocke, `heuteIso` pour l'étalon n°252.
import { berlinTag, heuteIso, montagVonWeekTag, isoDay } from "../../lib/dates.js";
import { zuweisungAvise } from "./planStille.js";
import { notificationsRepository } from "../notifications/repository.js";
import { sGet } from "../../lib/storage.js"; import { abwesenheitsPruefer } from "../abwesenheit/deckung.js";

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

export function schichtFreigegeben({ tag, monday, name, waState, heute }) {
  void monday; void heute;
  return !!(waState || {})[wKey(tag, name)];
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
export function zelleSichtbar({ week, block, d, zellName, waState, heute }) {
  const h = heute || heuteIso();
  const montag = berlinTag(week && week.monday);
  const gesendet = (waState || {})[wKey(week && week.tag, zellName)];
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
export function zelleBestaetigbar({ week, block, d, zellName, waState, heute }) {
  const h = heute || heuteIso();
  const montag = berlinTag(week && week.monday);
  const gesendet = (waState || {})[wKey(week && week.tag, zellName)];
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
      const pers = b.pers.map((p, pi) => {
        if (!p || !Array.isArray(p.perDay)) return p;
        let pGeaendert = false;
        const perDay = p.perDay.map((z, d) => {
          if (!z) return z;
          const zellName = [z.gemeldet, z.abgerechnet].find((n) => n && namensSchluessel(n) === k);
          if (!zellName) return z;
          if (zelleSichtbar({ week: w, block: b, d, zellName, waState: ws, heute: h })) {
            //  07.11 : visible ne veut pas dire confirmable.
            if (!zelleBestaetigbar({ week: w, block: b, d, zellName, waState: ws, heute: h })) nurLesen.push(`${w.tag}_${bi}_${d}_${pi}`);
            return z;
          }
          pGeaendert = true;
          return {};   //  sa case n'existe pas (encore) pour lui
        });
        if (!pGeaendert) return p;
        bGeaendert = true;
        return { ...p, perDay };
      });
      if (!bGeaendert) return b;
      wGeaendert = true;
      return { ...b, pers };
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
export function planSendenLage({ week, waState, stammdaten, eins = null }) {
  const einsaetze = eins || planSendenEinsaetze(week);
  const alle = planEmpfaenger(einsaetze);
  const mitFiche = alle.filter((n) => maByName(stammdaten, n));
  const ws = waState || {};
  const offen = mitFiche.filter((n) => !ws[wKey(week && week.tag, n)]);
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
  const veraltet = mitFiche.filter((n) => {
    const gesendet = ws[wKey(week && week.tag, n)];
    const stand = neuester.get(namensSchluessel(n));
    return !!gesendet && !!stand && stand > gesendet;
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
  const abwesend = await abwesenheitsLeser({ antraege, freigaben, monday: week && week.monday });
  const abgelehnt = await abgelehntLeser({ week, statusMap });
  const einsaetze = (eins || planSendenEinsaetze(week)).filter((e) => !abwesend(e) && !abgelehnt(e));
  const names = nurNeue
    ? planSendenLage({ week, waState, stammdaten, eins: einsaetze }).zuSenden
    : planEmpfaenger(einsaetze);
  if (!names.length) return false;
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
  const empfangen = new Set(add.map((a) => a.maId));
  const avise = zuweisungAvise(einsaetze.filter((e) => e && empfangen.has(e.maId)), { wi });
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
