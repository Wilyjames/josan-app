// ============================================================
//  P058-5 (parcours 058, 11.11.2026) — « LOHN FREIGEBEN » SANS RÉSEAU NE SE TAIT PLUS.
//
//  Mesuré au navigateur : réseau coupé, « Lohn freigeben » confirmé — aucun toast,
//  la ligne garde son bouton ; la Freigabe part pourtant bien au retour du réseau
//  (`lohnRepository.freigeben` attend sa lecture). Celui qui clique ne sait pas si
//  son geste a compté, et reclique.
//  L'écran le dit AVANT d'attendre, et la ligne montre « ⏳ wird gesendet » tant
//  que la porte n'a pas répondu. Rien ne change à la porte ni à ce qu'elle écrit.
// ============================================================
export const FREIGABE_OHNE_NETZ_TEXT = "Kein Netz — die Freigabe wird gesendet, sobald das Netz zurück ist.";
export const FREIGABE_WARTET_TEXT = "wird gesendet";

/** Le navigateur se dit-il hors ligne ? (`navigator.onLine === false` ; inconnu = en ligne.) */
export function istOhneNetz(nav = typeof navigator !== "undefined" ? navigator : null) {
  return !!(nav && nav.onLine === false);
}

/** Le texte du bouton de la ligne : en attente d'envoi, ou le geste. */
export function freigabeKnopfText(wartet, tt = (s) => s) {
  return wartet ? "⏳ " + tt(FREIGABE_WARTET_TEXT) : "💶 " + tt("Lohn freigeben");
}
