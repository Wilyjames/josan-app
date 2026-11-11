// ============================================================
//  24.10.2026 (hotfix de production) · ORDRE DE WILFRID — LA PLANIFICATION
//  DEVIENT SILENCIEUSE, L'ENVOI DEVIENT UN GESTE.
//
//  « comment activer la planification sans notif et ensuite envoyer par ce
//  bouton... ça doit être clair pour le einsatzleiter c'est un hotfix »
//
//  CE QUI ÉTAIT MESURÉ. Le serveur n'envoie rien de lui-même (pose KW44) —
//  mais l'ÉCRAN, si. La porte est `melde(…)` (App.jsx l.8896 →
//  `notificationsRepository.sende`), et l'avis d'affectation
//  `schichtZuweisungNotif` (notifications/ereignisse.js l.455) partait depuis
//  SIX gestes d'écriture du plan :
//    · App.jsx:7981  — reprise de noms dans les cases vides d'une journée ;
//    · App.jsx:9782  — changement de la personne d'une case (le geste
//                      cellule par cellule) ;
//    · App.jsx:8244  — « Übertragen » vers d'autres jours ;
//    · App.jsx:8280  — duplication dans la semaine ;
//    · App.jsx:8313  — duplication vers une AUTRE semaine ;
//    · App.jsx:11940 — le groupage de l'assistant.
//  L'homme était donc prévenu AVANT toute vérification humaine, une fois par
//  case touchée, pendant que l'Einsatzleiter cherchait encore son plan.
//
//  CE FICHIER EST L'AUTORITÉ UNIQUE de ce silence (n°321/345 : une règle, un
//  fabricant). Les six gestes appellent `zuweisungStill` au lieu de `melde` :
//  rien ne part, et rien n'est inventé non plus — la fonction le DIT en
//  rendant `false`, comme `melde` le fait quand la bulle avale un avis.
//
//  CE QUI NE CHANGE PAS, ET C'EST DÉLIBÉRÉ : `schichtAenderungNotif` (« ta
//  Schicht a changé », App.jsx:8853, :8932, :9121) CONTINUE DE SONNER AU
//  GESTE. Un changement d'horaire ou de lieu APRÈS un envoi est une
//  information que l'homme attend tout de suite : la taire jusqu'au prochain
//  clic l'enverrait au mauvais chantier, ou à la mauvaise heure. Le silence
//  ne couvre donc QUE l'affectation, qui est ce que le bouton annonce.
//  Aucune autre cloche n'est touchée : ni storno, ni Baustelle supprimée, ni
//  matériel, ni QM, ni Unterkunft, ni Aufgaben, ni chat.
// ============================================================
import { schichtZuweisungNotif } from "../notifications/ereignisse.js";
import { planEmpfaenger } from "../../lib/planNachricht.js";
import { wKey } from "../bestaetigung/logic.js";

/** La planification n'annonce plus rien d'elle-même. */
export const PLANUNG_IST_STILL = true;

/**
 *  Ce que les six gestes d'écriture du plan appellent à la place de `melde`.
 *  Elle ne sonne pas, et elle rend la même promesse que `melde` quand rien
 *  n'est parti : un appelant qui lit le résultat lit la vérité.
 */
export function zuweisungStill() {
  return Promise.resolve(false);
}

/**
 *  LES AVIS QUE LE BOUTON FAIT SONNER : un par Mitarbeiter planifié, jamais
 *  deux. Le chantier et le repère de la semaine viennent du PREMIER Einsatz
 *  de cet homme, celui qui ouvre sa semaine — c'est là que le clic du
 *  Mitarbeiter doit le poser.
 *
 *  Le texte de l'avis reste l'allemand plat du fabricant : la maison traduit
 *  CHEZ LE LECTEUR (règle n°163), et `schichtZuweisungNotif` est le même
 *  fabricant qu'avant. Un avis de plus n'entre pas au dictionnaire.
 */
//  06.11.2026 · notif-bout-en-bout A12 (audit C.aud-notif, PAIE, Wortlaut 167) :
//  la cloche d'un homme porte TOUTES ses Schichten (`ziel.schichten`) et son
//  nom au plan (`ziel.name`). Elle ne se solde plus à la réponse de la
//  première : schichtenGlockenErledigen la garde tant qu'une de ses Schichten
//  est encore offen. Le texte dit combien de Schichten attendent.
/** Le début d'une Schicht en minutes, pour ranger deux Schichten du MÊME jour.
 *  Une heure illisible passe en dernier — elle ne gagne pas la place du matin. */
const beginnMinuten = (u) => {
  const m = /(\d{1,2})\s*[:.hH]\s*(\d{2})?/.exec(String(u ?? ""));
  return m ? (+m[1]) * 60 + (+(m[2] || 0)) : 24 * 60 + 1;
};

export function zuweisungAvise(einsaetze, { wi = 0 } = {}) {
  const liste = (einsaetze || []).filter((e) => e && e.maId);
  const je = new Map();
  for (const e of liste) { const l = je.get(e.maId) || []; l.push(e); je.set(e.maId, l); }
  return [...je.values()].map((unsortiert) => {
    // F-PLAN-11 · `weekEinsaetze` suit les BLOCS du Kasten, pas les jours :
    // `alle[0]` donnait le premier bloc saisi, donc l'avis pouvait pointer le
    // vendredi d'un homme qui commence le lundi. L'avis nomme le PREMIER JOUR
    // travaillé ; les Schichten offertes derrière suivent le même ordre.
    const alle = [...unsortiert].sort((x, y) =>
      (x.tag ?? 0) - (y.tag ?? 0)
      || beginnMinuten(x.uhrzeit) - beginnMinuten(y.uhrzeit)
      || (x.block ?? 0) - (y.block ?? 0)
      || ((x.pi == null ? 0 : x.pi) - (y.pi == null ? 0 : y.pi)));
    const e = alle[0];
    const schichten = alle.map((x) => ({ block: x.block, tag: x.tag, pi: x.pi == null ? 0 : x.pi }));
    const n = schichtZuweisungNotif(e.maId, e.baustelle,
      { wi, weekTag: e.weekTag, block: e.block, tag: e.tag,
        ...(schichten.length > 1 ? { schichten, name: e.zellName || e.name || null } : {}) });
    return schichten.length > 1 ? { ...n, text: `${e.baustelle || "—"} — ${schichten.length} Schichten, bitte bestätigen.` } : n;
  });
}

/**
 *  QUI ATTEND ENCORE SON ENVOI, pour que le compteur du bouton dise vrai :
 *  les Mitarbeiter planifiés de la semaine dont l'heure d'envoi n'est pas
 *  encore posée dans `waState`. C'est la MÊME clé que celle que l'envoi
 *  écrit (`wKey(week.tag, name)`, planSenden.js) — sans quoi le compteur
 *  dirait un nombre que rien ne vérifie.
 */
export function offeneEmpfaenger(einsaetze, waState, weekTag) {
  const ws = waState || {};
  return planEmpfaenger(einsaetze).filter((n) => !ws[wKey(weekTag, n)]);
}
