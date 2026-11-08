// ============================================================
//  r363.8 · MA-PLAN REST (Auflage 2 aus R56 #43 6550056847) — die
//  Scroll-Wache des J-Knopfs, ohne React (Bank ohne DOM prüfbar).
//  Sie wird NUR angeschaltet, wenn der Aufrufer es verlangt (JosanKnopf
//  `rolltWeg`, das nur die MA-Ansicht setzt) ; ohne Fenster nichts.
// ============================================================

/**
 * Meldet beim Scrollen `true` und ~`ms` nach dem letzten Scrollen `false`.
 * @param {object|null} win      das Fenster (oder null : keine Wache)
 * @param {Function}    melde    (rollt:boolean) => void
 * @param {number}      [ms=900]
 * @returns {Function|undefined} Aufräumen (Listener weg, Timer weg)
 */
export function rolltWache(win, melde, ms = 900) {
  if (!win || typeof win.addEventListener !== "function") return undefined;
  let t = null;
  const an = () => { melde(true); clearTimeout(t); t = setTimeout(() => melde(false), ms); };
  win.addEventListener("scroll", an, { passive: true });
  return () => { win.removeEventListener("scroll", an); clearTimeout(t); };
}
