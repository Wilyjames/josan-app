// ============================================================
//  30.10.2026 · W1-f « EHRLICHE RÜCKMELDUNG » (Audit 03-H2, 03-K5, 04-2,
//  04-3, 05-K2, 14-M5).
//
//  Le toast et la cloche ne parlent qu'APRÈS le verdict du magasin. Deux
//  vérités seulement :
//    - `ok:false`  → la porte a refusé ; l'appelant se tait (le refus a déjà
//      sa propre phrase, posée par `spiegelSchreiben` ou la porte) ;
//    - `ok:true`   → écrit… ou seulement DÉPOSÉ dans la file hors ligne.
//      Dans ce second cas (`wartet:true`), l'écran ne dit ni « gespeichert »
//      ni « bestätigt », mais `WARTET_TEXT`.
//
//  Une promesse qui rejette n'est pas avalée ici : l'appelant garde son
//  `catch` et sa phrase d'erreur.
// ============================================================
import { ausstehendeSchreibungen } from "./storage.js";

/** MA-TELEFON 24.12 : un problème de chantier encore sur le téléphone n'est lu par personne — le dire, et dire d'appeler. */
export const PROBLEM_WARTET = "Kein Netz — die Meldung liegt auf deinem Telefon und geht von allein raus. Die Einsatzleitung weiß noch nichts: ruf bitte an.";
export const WARTET_TEXT = "Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist.";

/** Une des clés attend-elle encore dans la file hors ligne ? */
export function wartetInSchlange(keys) {
  const liste = (Array.isArray(keys) ? keys : [keys]).filter(Boolean).map(String);
  if (!liste.length) return false;
  let offen;
  try { offen = ausstehendeSchreibungen(); } catch { return false; }
  if (!Array.isArray(offen) || !offen.length) return false;
  // La file ne connaît que les clés réelles (le mode démo n'a pas de file).
  return offen.some((o) => o && liste.includes(o.key));
}

/** Attend la zusage, puis dit ce qui s'est vraiment passé. Seul un `false`
 *  explicite est un refus : `undefined` (setter sans verdict) vaut écrit. */
export async function rueckmeldung(zusage, keys) {
  const ergebnis = await zusage;
  if (ergebnis === false) return { ok: false, wartet: false };
  return { ok: true, wartet: wartetInSchlange(keys) };
}

/** Le texte de succès, ou celui de l'attente si la saisie n'est que déposée. */
export function erfolgsText(text, r) {
  return r && r.wartet ? WARTET_TEXT : text;
}

/** MA-TELEFON 23.12.2026 — la confirmation d'un geste DÉJÀ écrit : son texte, ou celui de l'attente si une de ses clés est encore dans
 *  la file du téléphone (« Abweichung gemeldet. Die Qualitätsstelle sieht sie. » s'affichait sans réseau). */
export function wortOderWartet(text, keys, wartetText = WARTET_TEXT) {
  return wartetInSchlange(keys) ? wartetText : text;
}
