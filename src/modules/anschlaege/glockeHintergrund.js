// ============================================================
//  NUIT 21.11.2026 (M8, n°87) — UN GESTE DU BRETT N'ATTEND PAS SA CLOCHE.
//
//  L'appel annexe (cloche posée ou retirée) est LANCÉ tout de suite et jamais
//  attendu : sur un réseau qui ne répond pas, l'écriture déjà faite rend la
//  main. Son refus va à la console sous la même étiquette qu'hier — aucun
//  refus de cloche n'était dit à l'écran, aucun ne l'est devenu.
//  Extraite pour être MESURÉE (porte muette / porte qui lève) :
//  src/__tests__/m8-nuit-1121/anschlag-glocken-hintergrund.test.js
// ============================================================
/** Lance `lauf()` en tâche de fond. Ne rend rien, ne lève jamais. */
export function glockeImHintergrund(etikett, lauf) {
  try { void Promise.resolve(lauf()).catch((e) => { console.warn(etikett, e); }); }
  catch (e) { console.warn(etikett, e); }
}
