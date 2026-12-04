// ============================================================
//  ZWILLING · LE REJEU GLOBAL PAR TRANCHES (M10, 04.12 ; lot G1, clé zwilling:rejeu_global_1204).
//  Le rejeu de TOUT le réseau (rejeuGlobalSchritte, src/modules/tagesbericht/rejeuGlobal.js : deux rejeux du jumeau rapide + la
//  différence) est un générateur ; ce pilote l'avance par tranches de `budgetMs` (≈ 12 ms), puis rend la main au navigateur
//  (setTimeout 0) : la page reste bedienbar, aucune tâche longue. La progression (fertig / gesamt) part après chaque tranche ;
//  « Abbrechen » arrête entre deux pas (rien n'est gardé, rien n'est affiché). Il ne fait que calculer : aucun réseau, aucun
//  stockage, aucune minuterie répétée. Pourquoi pas le Web Worker du lot R : le verlauf ENTIER (≈ 12 000 lignes) copié vers lui
//  coûterait une tâche longue sur le fil principal (copie structurée à l'envoi), pire que les tranches.
// ============================================================

const naechsteRunde = () => new Promise((r) => { setTimeout(r, 0); });
const jetzt = () => (typeof performance !== "undefined" && performance && typeof performance.now === "function" ? performance.now() : Date.now());
export const BUDGET_MS = 12;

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
      fortschritt(Math.min(fertig, gesamt), gesamt);
      await ruhe();
    }
  })();
  return { ergebnis, abbrechen: () => { ab = true; } };
}
