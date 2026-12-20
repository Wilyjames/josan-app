// ============================================================
//  L7 · 30.11.2026 (C47) — LA RÉPONSE D'UN MITARBEITER RETOURNE À CELUI QUI A ÉCRIT.
//
//  LE MESSAGE QUI SE PERDAIT ENTRE DEUX PILES. La Lohnbuchhaltung (de même Kraftstoff, Material,
//  LN) écrit au Mitarbeiter dans le fil Disposition (state:msgs) sous SON Thema : ROLE_TOPICS.lohn
//  = ["lohn"], elle ne lit que lui. Le Mitarbeiter touche « Antworten » : `antworten` (DispoFaden)
//  ne reprenait le Thema que s'il n'a PAS d'Abteilung — la réponse partait donc sous le Thema du
//  moment (« Allgemein » par défaut), chez l'Einsatzleitung et les profils de « allgemein », jamais
//  chez la Lohnbuchhaltung qui attendait. Et choisir « Lohn » à la main la détournait vers le fil
//  d'Abteilung (CH-03), une autre pile que celle où la question avait été posée.
//
//  SOUS L'INTERRUPTEUR read_from["team:antwort_im_thema_1130"] = "an" : la réponse à un message
//  prend le Thema de ce message, Abteilung comprise, et reste dans le fil où il a été écrit
//  (state:msgs, ce Thema). Un message NEUF garde la règle CH-03 (Thema d'Abteilung → son fil).
//  AUS (défaut) : la règle d'hier, octet pour octet. Fiche docs/schalter/team-antwort-im-thema-1130.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { TOPICS, msgTopic } from "../../lib/roles.js";

export const ANTWORT_IM_THEMA_SCHALTER = "team:antwort_im_thema_1130";
export function antwortImThemaAn() { try { return schalterAn(ANTWORT_IM_THEMA_SCHALTER); } catch { return false; } }

/** Le Thema que prend la réponse à `m` : sous EIN celui du message s'il est connu ; AUS : la règle d'hier
 *  (seulement un Thema SANS Abteilung). `null` = garder le Thema choisi. */
export function antwortThema(m, { an = antwortImThemaAn(), themaAbteilung = () => null } = {}) {
  const t = msgTopic(m);
  if (!TOPICS[t]) return null;
  if (an) return t;
  return themaAbteilung(t) ? null : t;
}

/** La réponse en cours part-elle dans le fil d'Abteilung (CH-03) ? Sous EIN, non quand elle répond à un
 *  message de CE Thema : elle reste là où la question a été posée. AUS : dès que le Thema a son Abteilung. */
export function insAbteilungsFach({ abt, zitatThema = null, topic, zitat = null, an = antwortImThemaAn() }) {
  if (!abt) return false;
  if (an && zitat && zitatThema && zitatThema === topic) return false;
  return true;
}
