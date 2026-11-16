// ============================================================
//  REV-LN 1111 · P032-5 — UN DOIGT, UNE DEMANDE.
//
//  Parcours 032 (Disposition · LN-Management, téléphone) : double tap sur
//  « 📨 LN anfordern » → la demande était créée PUIS relancée 40 ms plus
//  tard (`mahnungen: 1`, cloche « Leistungsnachweis — Erinnerung », kritisch).
//  La clef `clientRequestId` (MOD-LN 24) vient de l'état VU : dès que le
//  premier envoi est revenu et que la file est relue, le second tap porte une
//  AUTRE clef, et la porte y lit une relance délibérée (be-2409 ⑤).
//
//  La garde vit donc dans le hook, pas dans la vue (be-2409 ⑭ épingle la
//  forme des `onClick`) ni dans la porte (une relance VOULUE reste une
//  Mahnung) : tant qu'un envoi pour cette box est en route, et pendant
//  `ruheMs` après son retour, le même geste n'est pas rejoué. Passé ce
//  délai — le temps de lire « Erneut erinnern » — la relance part.
//  Pur : aucun état de module, l'horloge est donnée.
// ============================================================

/** Le délai pendant lequel un second tap est le MÊME doigt (double tap). */
export const ANFORDERN_RUHE_MS = 1000;

/** L'état de la garde — un par hook (`useRef`). */
export const anfordernWache = () => ({ laeuft: new Set(), fertig: new Map() });

/**
 *  Joue `fn()` une fois par `schluessel` : rend `null` sans rien jouer si un
 *  envoi est en route pour cette clef, ou revenu depuis moins de `ruheMs`.
 */
export async function einmalJeSchluessel(wache, schluessel, fn, { ruheMs = ANFORDERN_RUHE_MS, jetzt = () => Date.now() } = {}) {
  const k = String(schluessel || "");
  if (wache.laeuft.has(k)) return null;
  const f = wache.fertig.get(k);
  if (f != null && jetzt() - f < ruheMs) return null;
  wache.laeuft.add(k);
  try { return await fn(); }
  finally { wache.laeuft.delete(k); wache.fertig.set(k, jetzt()); }
}
