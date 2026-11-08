// ============================================================
//  PERF 03.11 · LE TRAVAIL DE FOND ATTEND QUE L'ÉCRAN SOIT LIBRE.
//
//  La dérivation des Leistungsnachweise au démarrage (planFolger) partait
//  par `setTimeout(…, 0)` : juste après le premier rendu, avant que le
//  navigateur ait peint — une tâche longue de 2,1 s à la connexion de
//  l'Einsatzleitung (audit). Elle part désormais quand le navigateur est
//  libre (`requestIdleCallback`, au plus tard après 5 s), et rend la main
//  entre deux grappes (`kurzAtmen`). Cousin de lib/imLeerlauf.js (même
//  idée) : ici le délai d'anti-rebond se combine à l'attente du creux, et le
//  repli sans requestIdleCallback est un `setTimeout(fn, 0)`.
// ============================================================

/** Lance `fn` quand le navigateur est libre (après `verzoegerung` ms, si
 *  donné). Repli : `setTimeout(fn, 0)`. Rend une fonction qui annule. */
export function leerlaufNach(fn, { verzoegerung = 0, timeout = 5000 } = {}) {
  let tId = null, iId = null, abgesagt = false;
  const g = typeof window !== "undefined" ? window : globalThis;
  const ric = g && typeof g.requestIdleCallback === "function" ? g.requestIdleCallback.bind(g) : null;
  const cic = g && typeof g.cancelIdleCallback === "function" ? g.cancelIdleCallback.bind(g) : null;
  const los = () => { tId = null; if (!abgesagt) fn(); };
  const imLeeren = () => {
    tId = null;
    if (abgesagt) return;
    if (ric) iId = ric(() => { iId = null; if (!abgesagt) fn(); }, { timeout });
    else tId = setTimeout(los, 0);
  };
  if (verzoegerung > 0) tId = setTimeout(imLeeren, verzoegerung);
  else imLeeren();
  return () => {
    abgesagt = true;
    if (tId != null) clearTimeout(tId);
    if (iId != null && cic) cic(iId);
  };
}

const jetzt = () => (typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now());
let LETZTER_ATEM = jetzt();

/** Une vraie macro-tâche (MessageChannel ; repli setTimeout) : le navigateur
 *  peut peindre et traiter une frappe entre deux morceaux de travail. */
export function makroPause() {
  return new Promise((weiter) => {
    if (typeof MessageChannel === "function") {
      const k = new MessageChannel();
      k.port1.onmessage = () => { k.port1.close(); k.port2.close(); weiter(); };
      k.port2.postMessage(0);
    } else setTimeout(weiter, 0);
  });
}

/** Rend la main si le morceau courant dure déjà plus de `budget` ms.
 *  Sinon ne coûte rien (pas même une micro-tâche de plus que l'await). */
export async function kurzAtmen(budget = 12) {
  const t = jetzt();
  if (t - LETZTER_ATEM < budget) return false;
  await makroPause();
  LETZTER_ATEM = jetzt();
  return true;
}
