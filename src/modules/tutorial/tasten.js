// ============================================================
//  TUTORIAL · LE CLAVIER ET LE FOCUS, PURS. (Audit du 11.11.2026.)
//
//  MESURÉ le 11.11 (vite + Playwright) : quand le lecteur d'un chapitre ou la
//  liste des chapitres s'ouvrait, le focus restait sur la page, DERRIÈRE le
//  voile ; au clavier il fallait traverser tout l'écran pour atteindre
//  « Weiter », et Échap ne faisait rien. La visite sur place (SeitenFuehrung)
//  le faisait déjà : le focus va à sa carte, Échap la ferme.
//
//  Échap ne quitte JAMAIS pendant que la personne essaie elle-même (« Ich
//  probiere es ») ni depuis un champ : là, la touche appartient à l'écran
//  qu'elle manipule (fermer une fenêtre de l'app, vider une saisie).
// ============================================================

/** Cette frappe quitte-t-elle le Tutorial ? */
export function escapeVerlaesst(e, { probiert = false } = {}) {
  if (!e || (e.key !== "Escape" && e.key !== "Esc")) return false;
  if (probiert) return false;
  const tag = String((e.target && e.target.tagName) || "").toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return false;
  return !(e.target && e.target.isContentEditable);
}

/** Donne le focus sans faire défiler la page. Rend `true` si c'est fait. */
export function fokusAuf(el) {
  if (!el || typeof el.focus !== "function") return false;
  try { el.focus({ preventScroll: true }); return true; } catch { return false; }
}
