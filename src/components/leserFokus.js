// ============================================================
//  leserFokus — LE LECTEUR PREND LE FOCUS, ET LE REND (mod-components 15).
//
//  Le lecteur de document se dit `role="dialog" aria-modal="true"`, mais le
//  focus restait sur le bouton qui l'avait ouvert, DERRIÈRE le voile : au
//  clavier, Tab continuait dans l'écran caché, et un lecteur d'écran
//  n'annonçait pas la fenêtre.
//
//  TRANCHÉ PRUDEMMENT (délégation du 10.11) :
//   · le voile prend le focus à l'ouverture et le rend à la fermeture ;
//   · JAMAIS quand le lecteur porte un pad (signature du Bauüberwacher) : là,
//     le champ du nom et le clavier du téléphone priment, on ne touche à rien ;
//   · jamais si le focus est déjà dans le lecteur ;
//   · aucun piège à tabulation (il changerait la navigation de tout le monde).
//  Pur : il reçoit le document, donc il se mesure sans navigateur.
// ============================================================

export const LESER_ANKER = '[data-anker="dokument.leser"]';

/** Pose le focus sur le voile du lecteur ; rend la fonction qui le restitue. */
export function leserFokusNehmen(doc, { mitPad = false } = {}) {
  const nichts = () => {};
  if (!doc || mitPad || typeof doc.querySelector !== "function") return nichts;
  const vor = doc.activeElement || null;
  const voile = doc.querySelector(LESER_ANKER);
  if (!voile || typeof voile.focus !== "function") return nichts;
  if (vor && typeof voile.contains === "function" && voile.contains(vor)) return nichts;
  try { voile.focus({ preventScroll: true }); } catch { return nichts; }
  return () => {
    if (!vor || vor === doc.body || typeof vor.focus !== "function") return;
    if (typeof doc.contains === "function" && !doc.contains(vor)) return;
    try { vor.focus({ preventScroll: true }); } catch { /* l'élément a disparu : rien à rendre */ }
  };
}
