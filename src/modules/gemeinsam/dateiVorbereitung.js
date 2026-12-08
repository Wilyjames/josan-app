// ============================================================
//  AUDIT 08.12.2026 (G4–G12, motif « Kraftstoff ») — PRÉPARER LES FICHIERS
//  CHOISIS SANS EN PERDRE, ET DIRE CE QUI EST REFUSÉ.
//
//  Trois défauts se répétaient d'un écran à l'autre (Tank, Teilbelege,
//  Notfall, Material, Panne/Schaden) :
//   ① un fichier refusé (type, taille, photo illisible) faisait tomber TOUT le
//     lot choisi avec lui — les bonnes pièces disparaissaient sans un mot ;
//   ② pendant la préparation (compression, plusieurs secondes au téléphone)
//     l'envoi restait possible et partait SANS la pièce en cours ;
//   ③ un double appui pouvait envoyer deux fois.
//  Ce module porte ① (`dateienVorbereiten`, `abgelehntText`) et ③
//  (`einmalig`) ; ② est un état d'écran (`VORBEREITUNG_TEXT`).
// ============================================================

export const VORBEREITUNG_TEXT = "Datei wird vorbereitet …";

/** Prépare chaque fichier SÉPARÉMENT : les bons passent, les refusés sont nommés.
 *  @returns {Promise<{ ok: object[], abgelehnt: {name: string, grund: string}[] }>} */
export async function dateienVorbereiten(files, prep) {
  const ok = [], abgelehnt = [];
  for (const f of Array.from(files || [])) {
    try { ok.push(await prep(f)); }
    catch (e) { abgelehnt.push({ name: String((f && f.name) || "Datei"), grund: String((e && e.message) || e || "abgelehnt") }); }
  }
  return { ok, abgelehnt };
}

/** « „a.png“ nicht angehängt: Grund » (une ligne par fichier), ou "" si rien n'est refusé. */
export function abgelehntText(abgelehnt, uebersetzen = (x) => x) {
  return (abgelehnt || []).map((x) => `„${x.name}“ ${uebersetzen("nicht angehängt")}: ${uebersetzen(x.grund)}`).join(" · ");
}

/** Une serrure à un tour (à garder dans un useRef) : `nehmen()` rend false si
 *  un envoi court déjà ; `geben()` rouvre. Synchrone : deux appuis dans le même
 *  instant ne passent pas tous les deux (l'état React, lui, arrive après). */
export function einmalig() {
  let laeuft = false;
  return { nehmen() { if (laeuft) return false; laeuft = true; return true; }, geben() { laeuft = false; }, get laeuft() { return laeuft; } };
}
