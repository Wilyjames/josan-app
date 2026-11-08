// ============================================================
//  R3.3 (27.10.2026) — LE RENOMMAGE D'UN MITARBEITER, EN ÉQUIPE, AU SERVEUR.
//
//  La Verwaltung renomme (Stammdaten › Name) mais n'écrit pas, au serveur,
//  les magasins du Zeitbefund, du Lohn, de la Bestätigung ni de la
//  Durchführung — et ne doit pas les écrire (décision de la coordination,
//  27.10). Les cascades du client tombaient donc une à une au serveur. La
//  fonction `mitarbeiter_umbenennen` (migration 20261029110100) les fait
//  toutes en UNE transaction, sous le droit de qui renomme
//  (`schreiben.verwaltung`).
//
//  `umbenennenAmServer` rend :
//    · `null`  — pas de serveur ici (démo, démo globale, poste seul, hors
//                ligne, fonction pas encore déployée) : l'appelant joue la
//                cascade du client, comme avant ;
//    · `{ nichts, geteilt, zahlen }` — le serveur a tranché ;
//  et LÈVE quand le serveur refuse (droit, magasin illisible, CAS) : rien
//  n'est écrit, et la cascade du client ne doit pas le contourner.
// ============================================================
import { DEMO, istTeamModus, istGlobalDemo } from "../storage.js";

/** Une erreur de transport (pas de réseau, fonction inconnue du schéma) — la
 *  seule qui autorise le repli sur la cascade du client. */
export function istTransportFehler(error) {
  if (!error) return false;
  const code = String(error.code || "");
  if (code === "PGRST202" || code === "42883") return true;   // fonction pas (encore) déployée
  if (code) return false;                                     // le serveur a répondu : il a tranché
  return /fetch|network|netz|offline|timeout/i.test(String(error.message || error));
}

export async function umbenennenAmServer(mitarbeiterId, alt, neu) {
  if (DEMO || istGlobalDemo() || !istTeamModus()) return null;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return null;
  const sb = await import("../../supabase.js");
  if (typeof window === "undefined" || window.storage !== sb.supabaseSpeicher) return null;
  let antwort;
  try {
    antwort = await sb.supabase.rpc("mitarbeiter_umbenennen",
      { p_mitarbeiter_id: mitarbeiterId, p_alt: alt, p_neu: neu });
  } catch (e) {
    if (istTransportFehler(e)) return null;
    throw e;
  }
  const { data, error } = antwort || {};
  if (error) {
    if (istTransportFehler(error)) return null;
    throw new Error("Umbenennung nicht übernommen: " + (error.message || error));
  }
  return data || { nichts: false, geteilt: false, zahlen: {} };
}
