// ============================================================
//  02.10.2026 · Wortlaut 371, ORDRE DE WILFRID — « l update de l app doit se faire
//  automatiquement.. ce n est pas nécessaire que quelqu un l accepte.. ça doit
//  se faire automatiquement.. »
//
//  CE QUI ÉTAIT DÉJÀ AUTOMATIQUE. Depuis la décision du 06.09, le Service
//  Worker s installe, prend la main et recharge seul les fenêtres qui
//  tournaient sur l ancienne version (public/sw.js). Personne n accepte rien.
//
//  CE QUI ATTENDAIT ENCORE UN CLIC. Deux cas, et seulement deux :
//   ① une saisie en cours : le rechargement s arrêtait pour ne pas effacer
//     trois champs tapés (S88), et l écran laissait un bouton « Neu laden » ;
//   ② un rechargement venait d avoir lieu dans la minute : la garde
//     anti-boucle refusait le second, et le bouton restait la seule issue.
//
//  CE QUI CHANGE. Le premier cas ATTEND la fin de la saisie, puis recharge
//  seul. Le second réessaie seul UNE fois la minute passée, et une fois
//  seulement : un paquet vraiment cassé ne doit jamais faire tourner la page
//  en boucle. Le bouton reste, en secours ; plus personne n a besoin de lui.
//  La saisie passe toujours avant la mise à jour, elle ne passe plus avant
//  pour toujours.
// ============================================================

/** Tous les combien on regarde si la saisie est finie. */
export const FREI_TAKT_MS = 2000;

/**
 * Attend que `besetzt()` rende faux, puis appelle `ausfuehren()` UNE fois.
 * Rend une fonction qui annule l attente. Un `besetzt` qui lève compte pour
 * « libre » : sans DOM, il n y a rien à protéger.
 */
export function nachDerEingabe(besetzt, ausfuehren, {
  takt = (fn, ms) => setInterval(fn, ms), stopp = (id) => clearInterval(id), ms = FREI_TAKT_MS,
} = {}) {
  let fertig = false;
  let id = null;
  const pruefe = () => {
    if (fertig) return;
    // Pas de valeur de depart : les deux chemins ecrivent (voir
    // FaulerBildschirm, meme tournure et meme raison).
    let b;
    try { b = !!besetzt(); } catch { b = false; }
    if (b) return;
    fertig = true;
    if (id != null) stopp(id);
    ausfuehren();
  };
  id = takt(pruefe, ms);
  return () => { if (!fertig) { fertig = true; if (id != null) stopp(id); } };
}
