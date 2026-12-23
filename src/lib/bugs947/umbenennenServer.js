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
    throw new Error("Umbenennung nicht übernommen: Planung und Einträge tragen weiter den alten Namen. Bitte den alten Namen wieder eintragen und später erneut ändern. (" + (error.message || error) + ")");   // A3 23.12 : la fiche porte déjà le nouveau nom, le reste non ; l'écran le dit
  }
  return data || { nichts: false, geteilt: false, zahlen: {} };
}

// ============================================================
//  L-REFUS-4 · 019-F1b (11.11.2026) — LE DÉROULÉ DU RENOMMAGE : LE SERVEUR D'ABORD.
//
//  Constat (parcours 019) : la cascade du client (`updateWeek` sur chaque
//  semaine, App.jsx ~3050) et le toast « Name geändert » (~18535) partaient
//  AVANT la réponse de `mitarbeiter_umbenennen`. Même quand le serveur
//  acceptait (Verwaltung), les 25 écritures de semaine étaient refusées
//  (« Keine Berechtigung … Einsatztabelle ») ; quand il refusait (Teamleiter),
//  le faux succès précédait le refus.
//
//  Le déroulé, UNE fois, pour tout appelant :
//    · `amServer()` d'abord, attendu ;
//    · `null` (pas de serveur ici : démo, hors ligne, fonction absente) →
//      `imClient()` (la cascade de l'appareil), puis `erfolg(null)` ;
//    · une réponse → `erfolg(antwort)` seulement : le serveur a tout écrit,
//      la cascade du client n'a rien à refaire (et serait refusée) ;
//    · un refus (amServer lève) → `fehler(err)` seul : ni cascade, ni succès.
//  Une cascade client qui lève va aussi à `fehler` (pas de succès annoncé).
//  Rend `{ ok, antwort }` pour qui veut enchaîner.
// ============================================================
export async function umbenennenAblauf({ amServer, imClient, erfolg, fehler } = {}) {
  let antwort;
  try { antwort = await amServer(); }
  catch (err) { if (fehler) fehler(err); return { ok: false, antwort: null }; }
  if (antwort == null) {
    try { if (imClient) await imClient(); }
    catch (err) { if (fehler) fehler(err); return { ok: false, antwort: null }; }
    if (erfolg) erfolg(null);
    return { ok: true, antwort: null };
  }
  if (erfolg) erfolg(antwort);
  return { ok: true, antwort };
}
