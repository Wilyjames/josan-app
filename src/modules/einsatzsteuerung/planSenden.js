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
import { frage } from "../../lib/frage.js";
import { tt } from "../../i18n.js";
import { uid } from "../../lib/format.js";
import { maByName } from "../../lib/lohn.js";
import { planNachricht, planEmpfaenger } from "../../lib/planNachricht.js";
import { weekEinsaetze, geplanteSchicht } from "../../lib/woche.js";
import { wKey } from "../bestaetigung/logic.js";

/** Les Einsätze qui comptent pour l'envoi : ceux du plan, qui ont lieu. */
export const planSendenEinsaetze = (week) =>
  week ? weekEinsaetze(week).filter(geplanteSchicht) : [];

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
  const offen = mitFiche.filter((n) => !(waState || {})[wKey(week && week.tag, n)]);
  return { einsaetze, alle, mitFiche, offen };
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
  nurNeue = false, waState = null }) {
  const einsaetze = eins || planSendenEinsaetze(week);
  const names = nurNeue
    ? planSendenLage({ week, waState, stammdaten, eins: einsaetze }).offen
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
  setMsgs((p) => [...(p || []), ...add]);
  setWaState((p) => { const ws = { ...(p || {}) }; add.forEach((a) => { ws[wKey(week.tag, a.name)] = now; }); return ws; });
  toast(`Plan an ${add.length} Mitarbeiter gesendet (In-App-Mitteilung)`
    + (ohneStamm.length ? ` · 📵 ${ohneStamm.join(", ")} — ${tt("Keine Kontaktdaten hinterlegt")}` : ""));
  return true;
}
