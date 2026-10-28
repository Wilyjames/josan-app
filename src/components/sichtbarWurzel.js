// ============================================================
//  27.10.2026 · R3.4 LOHN-PERF — LA RACINE D'UN OBSERVATEUR « À L'APPROCHE ».
//
//  Partagée par SichtbarZeilen (une ligne) et SichtbarBlock (un bloc) : le
//  premier ancêtre qui défile verticalement, ou null (la FENÊTRE).
//
//  Mesuré dans la build (Lohn-Monat › Zeiterfassung, Stundenlöhne) : la page
//  défile par `<html>`. Un IntersectionObserver dont la racine est `<html>`
//  compare au DOCUMENT entier (28 000 px), pas à l'écran — tout « approchait »
//  d'un coup, et les gabarits ne retenaient rien. Le défileur du document
//  (documentElement, body, scrollingElement) vaut donc la fenêtre : null.
// ============================================================
export function sichtbarWurzel(start) {
  const doc = typeof document !== "undefined" ? document : null;
  for (let p = start; p; p = p.parentElement) {
    if (doc && (p === doc.documentElement || p === doc.body || p === doc.scrollingElement)) return null;
    const s = typeof getComputedStyle === "function" ? getComputedStyle(p) : null;
    if (s && /(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight) return p;
  }
  return null;
}
