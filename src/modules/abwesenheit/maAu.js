// ============================================================
//  K3-FIX-MA-AU (Audit 30.10.2026, 02-H1 · 02-H3) — LA PIÈCE DU MITARBEITER.
//
//  02-H1 · Le formulaire promettait « Die AU kannst du auch später
//  nachreichen » ; la liste du Mitarbeiter n'avait aucun geste pour le faire —
//  seul le bureau (AbwesenheitenView, `AuFehlt`) le pouvait. La relance
//  (`AbwesenheitWaechter`) réclamait donc une pièce que l'homme ne pouvait pas
//  déposer. `maAuOffen` dit quelle demande porte le geste ; la porte est
//  `abwesenheitTor.auNachreichen` (relit l'état frais, même règle que le
//  bureau : `auNachreichenFehler` / `mitAuNachgereicht`).
//
//  02-H3 · Une Krankmeldung AVEC photo ne partait pas du tout dans un trou
//  réseau : `saveFile` (un binaire « ne peut pas attendre », storage.js) jetait
//  avant l'écriture du Antrag. Pour une Krankmeldung, la pièce ne bloque plus
//  la déclaration : `auDateiSichern` rend `{ fehlt: true }` au lieu de jeter,
//  et l'appelant envoie la Krankmeldung SANS pièce, en le disant.
// ============================================================
import { krankMitAU } from "./regeln.js";

/** Une SIENNE Krankmeldung encore sans AU, sur laquelle déposer a un sens. */
export function maAuOffen(a) {
  return !!(a && a.typ === "krank" && !krankMitAU(a) && !a.deletedAt && a.status !== "abgelehnt");
}

/** Le réseau manquait-il ? (le navigateur le sait, sinon le mot de l'erreur) */
export function ohneNetz(e, nav = typeof navigator !== "undefined" ? navigator : null) {
  if (nav && nav.onLine === false) return true;
  const m = String((e && (e.message || e.name)) || e || "");
  return /failed to fetch|networkerror|network request failed|load failed|offline|netz/i.test(m);
}

/**
 * Dépose la pièce d'une Krankmeldung. → `{ fileId, fname }` si elle est
 * enregistrée, `{ fehlt: true, offline, fehler }` sinon — JAMAIS d'exception :
 * la déclaration de maladie ne dépend pas de sa pièce (02-H3).
 */
export async function auDateiSichern(datei, { saveFile, neueId, nav } = {}) {
  if (!datei) return { fehlt: true, offline: false, fehler: null };
  const fid = neueId();
  try {
    await saveFile(fid, datei);
    return { fileId: fid, fname: datei.name || "AU-Bescheinigung" };
  } catch (e) {
    return { fehlt: true, offline: ohneNetz(e, nav), fehler: e };
  }
}

/** Le mot rendu à l'homme quand la Krankmeldung part sans sa pièce. */
export function krankOhneDateiWort(offline) {
  return offline
    ? "Krankmeldung gesendet — AU bitte nachreichen, sobald Netz da ist (Anträge → „AU nachreichen“)."
    : "Krankmeldung gesendet — die AU konnte nicht hochgeladen werden. Bitte unter Anträge → „AU nachreichen“ erneut hochladen.";
}
