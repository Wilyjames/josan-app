// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — L'ÉTAT DU CADRE, pur (Plattform.jsx le tient par useReducer ; le banc l'appelle
//  sans navigateur). Trois choses, rien d'autre :
//   · `reiter`  : l'onglet ouvert — un des onglets de reiter.js qui ont un contenu (« Stadt » est une porte, jamais un état) ;
//   · `frage`   : { text, t, entwurfId? } — la question que le cadre envoie à Wily (`startFrage` d'AssistentFrage) ; un autre `t` = une
//                 nouvelle question, même avec le même texte ; `entwurfId` : le brouillon qui attend revient avec son « Ja », pas un second ;
//   · `antwort` : la dernière réponse dite par Wily (`onAntwort`) : { id, frage, art, text, befehl } ou null.
// ============================================================
import { REITER, START, GESPRAECH } from "./reiter.js";

const MIT_INHALT = new Set(REITER.filter((x) => !x.tuer).map((x) => x.id));

/** L'état de départ : « Start » ; l'Unterhaltung si l'hôte arrive avec une question (`startText`) ; l'onglet que la personne a quitté
 *  (`zuletzt`) quand elle revient — la feuille « Übernehmen », un module ouvert depuis une ligne, le Zwilling. */
export const anfang = (startText, zuletzt = START) => ({ reiter: startText ? GESPRAECH : MIT_INHALT.has(zuletzt) ? zuletzt : START, frage: null, antwort: null });

const gleich = (a, b) => !!a && !!b && a.id === b.id && a.art === b.art && a.text === b.text && a.befehl === b.befehl;

/** Un pas. Rend le MÊME objet quand rien ne change (aucun rendu de plus). */
export function schritt(z, e) {
  if (!e) return z;
  if (e.art === "reiter") return MIT_INHALT.has(e.id) && e.id !== z.reiter ? { ...z, reiter: e.id } : z;
  if (e.art === "frage") {
    const text = String(e.satz == null ? "" : e.satz).trim();
    return text ? { ...z, reiter: GESPRAECH, frage: { text, t: (z.frage ? z.frage.t : 0) + 1, ...(e.entwurfId ? { entwurfId: e.entwurfId } : {}) } } : z;
  }
  if (e.art === "antwort") return !e.x || gleich(z.antwort, e.x) ? z : { ...z, antwort: e.x };
  return z;
}
