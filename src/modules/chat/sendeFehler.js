// ============================================================
//  10.11.2026 · AUDIT 2 (fonction) · F3 — UN ENVOI QUI ÉCHOUE SE DIT.
//
//  Constat : dans les fils du Mitarbeiter (TeamFil, ChatFil de
//  MaChatSchichten), tout ce qui LEVAIT pendant l'envoi — `prepFile`
//  (« Datei zu groß (max. ~2,5 MB) » pour un PDF trop lourd), `saveFile`
//  (« Datei konnte nicht gespeichert werden »), le réseau — finissait dans un
//  `console.warn`. Le bouton se rallumait, le texte restait, et l'homme ne
//  savait ni que rien n'était parti, ni pourquoi. R16 ② (03.09.2026) avait
//  fermé le REFUS rendu par le dépôt ; l'exception, elle, restait muette.
//
//  Ici, en pur : la phrase que l'écran pose sous le fil. Le motif passe par
//  `fehlerKlartext` (un « Failed to fetch » devient la phrase allemande de la
//  maison) ; sans motif lisible, la phrase courte seule.
// ============================================================
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

export const SENDE_FEHLER_KOPF = "Nicht gesendet";
export const SENDE_FEHLER_OHNE_GRUND = "Nicht gesendet — bitte erneut versuchen.";

/** L'erreur d'un envoi → la phrase à montrer (jamais vide, jamais un objet). */
export function sendeFehlerText(e) {
  let grund = "";
  try { grund = String(fehlerKlartext(e) || "").trim(); } catch { grund = ""; }
  if (!grund || grund === "[object Object]" || grund.length > 300) return SENDE_FEHLER_OHNE_GRUND;
  return `${SENDE_FEHLER_KOPF} — ${grund}`;
}
