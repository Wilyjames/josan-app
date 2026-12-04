// ============================================================
//  ZWILLING · LE REJEU GLOBAL PAR TRANCHES (M10, 04.12 ; lot G1, clé zwilling:rejeu_global_1204).
//  Le rejeu de TOUT le réseau (rejeuGlobalSchritte, src/modules/tagesbericht/rejeuGlobal.js : deux rejeux du jumeau rapide + la
//  différence) est un générateur ; ce pilote l'avance par tranches de `budgetMs` (≈ 12 ms), puis rend la main au navigateur
//  (setTimeout 0) : la page reste bedienbar, aucune tâche longue. La progression (fertig / gesamt) part après chaque tranche ;
//  « Abbrechen » arrête entre deux pas (rien n'est gardé, rien n'est affiché). Il ne fait que calculer : aucun réseau, aucun
//  stockage, aucune minuterie répétée. Pourquoi pas le Web Worker du lot R : le verlauf ENTIER (≈ 12 000 lignes) copié vers lui
//  coûterait une tâche longue sur le fil principal (copie structurée à l'envoi), pire que les tranches.
//  M10 (04.12) lot G1-bis : tranche de 4 ms (hier : 12) — avec un pas du générateur de quelques ms au plus (morceaux FINS du jumeau
//  rapide), une tâche reste loin de 50 ms sur un téléphone (CPU ×4) ; la main est rendue par un message (MessageChannel, comme le
//  planificateur de React : ni le plancher de 4 ms des setTimeout imbriqués, ni de priorité sur les rendus en attente), setTimeout
//  à défaut (hier : setTimeout).
// ============================================================

const naechsteRunde = () => new Promise((r) => {
  if (typeof MessageChannel !== "function") { setTimeout(r, 0); return; }
  const k = new MessageChannel();
  k.port1.onmessage = () => { k.port1.close(); r(); };
  k.port2.postMessage(0);
});
/** Rend la main au navigateur une fois (le même moyen que les tranches). */
export const globalRunde = () => naechsteRunde();
const jetzt = () => (typeof performance !== "undefined" && performance && typeof performance.now === "function" ? performance.now() : Date.now());
export const BUDGET_MS = 4;
/** M10 (04.12) lot G1-bis : la progression part au plus toutes les FORTSCHRITT_MS (chaque pas redessine la barre et la page se remet en
 *  page : avec des tranches de 4 ms, à chaque tranche, la mise en page coûterait plus que le calcul) ; 0 et 100 % partent toujours. */
export const FORTSCHRITT_MS = 100;

/**
 * @param {Generator} gen  — `yield n` : n unités de progression faites (0 : un morceau sans unité) ; valeur de retour = le résultat
 * @param {{ gesamt?: number, fortschritt?: (fertig:number, gesamt:number) => void, budgetMs?: number, ruhe?: () => Promise<void> }} [opts]
 * @returns {{ ergebnis: Promise<{ wert, ms }>, abbrechen: () => void }}  ergebnis rejette { abgebrochen: true } après abbrechen,
 *   { fehler: true } si le calcul échoue ; `ms` : la durée du clic au résultat (tranches et pauses comprises).
 */
export function globalRechnen(gen, { gesamt = 1, fortschritt = () => {}, budgetMs = BUDGET_MS, ruhe = naechsteRunde } = {}) {
  let ab = false;
  const t0 = jetzt();
  const ergebnis = (async () => {
    let fertig = 0;
    let gemeldet = -Infinity;
    await ruhe();   // le clic se dessine d'abord (bouton occupé, barre à 0 %) ; le calcul commence à la tâche suivante
    for (;;) {
      if (ab) throw { abgebrochen: true };
      const start = jetzt();
      let r;
      try {
        for (;;) {
          r = gen.next();
          if (r.done) break;
          if (typeof r.value === "number" && r.value > 0) fertig += r.value;
          if (jetzt() - start >= budgetMs) break;
        }
      } catch { throw { fehler: true }; }
      if (r.done) { fortschritt(gesamt, gesamt); return { wert: r.value, ms: Math.round(jetzt() - t0) }; }
      if (jetzt() - gemeldet >= FORTSCHRITT_MS) { gemeldet = jetzt(); fortschritt(Math.min(fertig, gesamt), gesamt); }
      await ruhe();
    }
  })();
  return { ergebnis, abbrechen: () => { ab = true; } };
}
