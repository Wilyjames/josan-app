// ============================================================
// A3-app-T5-03 (audit 13.11, MAJEUR) — « Eigene Nachrichten » : seul l'AUTEUR édite ou efface son message.
// Défaut mesuré (App.jsx l.13812-13826, aujourd'hui modules/mitteilungen/MsgsView.jsx) : `mine = m.from === "dispo"`,
// donc TOUT message de bureau était « à moi » pendant 30 min. Un Einsatzleiter pouvait réécrire le texte d'un message
// de la Geschäftsführung (le champ `von` gardait le nom de la GF) ou l'effacer.
// Interrupteur AUS `komm:nur_eigene_nachrichten` (docs/schalter/komm-nur-eigene-nachrichten.md) :
//   · AUS (défaut) : comme aujourd'hui, au bit près ;
//   · "an" : le crayon et la corbeille ne paraissent que sur les messages dont `von` est l'auteur de la session,
//     calculé EXACTEMENT comme à l'envoi (akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || "Disposition").
// Limite déclarée : garde de l'écran seulement ; le serveur n'a pas de garde d'auteur sur state:msgs (hors de ce lot).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { akteurPerson, verlaufAkteur } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js";

export const NUR_EIGENE_NACHRICHTEN = "komm:nur_eigene_nachrichten";
export function nurEigeneNachrichtenAn() { try { return schalterAn(NUR_EIGENE_NACHRICHTEN); } catch { return false; } }

/** Le nom d'auteur que l'écran écrit dans `von` à l'envoi (même formule que MsgsView#send). */
export function ichAlsAbsender(drole, akteur = verlaufAkteur()) {
  return akteurPerson(akteur) || DROLE_LABEL[drole] || "Disposition";
}

/** Vrai si ce message de bureau peut être édité/effacé par la session. AUS : toujours vrai (comportement d'aujourd'hui). */
export function eigeneNachricht(m, drole, { an = nurEigeneNachrichtenAn, ich = null } = {}) {
  if (!an()) return true;
  if (!m || m.from !== "dispo") return false;
  const wer = clean(ich == null ? ichAlsAbsender(drole) : ich);
  return !!wer && clean(m.von) === wer;
}
