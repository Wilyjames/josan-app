// ============================================================
//  K3 PLAN-WOCHE · 30.10.2026 — Audit 05-M3 : UNE ÉCRITURE DE `plan:index`
//  NE FAIT PLUS RELIRE TOUTES LES SEMAINES À CHAQUE NAVIGATEUR.
//
//  `refresh` relisait, à chaque changement de l'index, `listWeeks()` puis
//  CHAQUE semaine de l'index (archives hors fenêtre comprises), en vagues de
//  six. Une semaine anlegen = N lectures × N navigateurs ouverts.
//
//  La règle : l'index se compare à celui que l'écran tient déjà.
//    · les tags NOUVEAUX se lisent ;
//    · les tags RETIRÉS quittent l'écran (sauf frappe en cours) ;
//    · les autres semaines se rafraîchissent par leur propre clé
//      `plan:week:<tag>` (même rafale ou suivante), plus par l'index.
//  Sans index connu (`alt` absent) ou en relecture complète (`tout`) : tout,
//  comme avant.
// ============================================================

/** @returns {null | {neu: string[], weg: string[]}} */
export function indexDifferenz(alt, neu) {
  if (!Array.isArray(alt) || !Array.isArray(neu)) return null;
  const a = new Set(alt), n = new Set(neu);
  return { neu: neu.filter((t) => !a.has(t)), weg: alt.filter((t) => !n.has(t)) };
}

/** Les semaines de l'écran après la différence : retirées dehors, lues dedans,
 *  une semaine en frappe garde sa version locale ; ordre des lundis. */
export function indexMischen(weeks, gelesen, diff, inTipparbeit = () => false) {
  const weg = new Set(diff.weg);
  const frisch = new Map((gelesen || []).filter(Boolean).map((w) => [w.tag, w]));
  const aus = [];
  for (const w of weeks || []) {
    if (!w) continue;
    if (inTipparbeit(w.tag)) { aus.push(w); frisch.delete(w.tag); continue; }
    if (weg.has(w.tag)) continue;
    if (frisch.has(w.tag)) { aus.push(frisch.get(w.tag)); frisch.delete(w.tag); continue; }
    aus.push(w);
  }
  aus.push(...frisch.values());
  return aus.sort((a, b) => String(a.monday).localeCompare(String(b.monday)));
}
