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
// r3638 · 01.11.2026 — K1-BAU-TEMPO-MAT (Deploy-Profil 01:29Z, sichtbarWurzel.js:13
// 0,8 s auf master/Stammdaten) : jeder Block lief die GANZE Ahnenkette hoch, je
// Ahne getComputedStyle + scrollHeight — hundert Blöcke unter demselben
// Rollkasten lasen hundertmal dieselben Ahnen. Die Antwort eines Ahnen wird
// jetzt für den laufenden synchronen Durchgang gemerkt (alle Effekte eines
// Commits) und mit der nächsten Mikroaufgabe vergessen : danach wird wieder
// live gelesen, wie bisher. Dieselbe Regel, dieselbe Antwort.
let MERK = null;
function merken() {
  if (MERK) return MERK;
  MERK = new Map();
  const weg = () => { MERK = null; };
  if (typeof queueMicrotask === "function") queueMicrotask(weg); else Promise.resolve().then(weg);
  return MERK;
}

export function sichtbarWurzel(start) {
  const doc = typeof document !== "undefined" ? document : null;
  const merk = merken();
  const pfad = [];
  let w = null;
  for (let p = start; p; p = p.parentElement) {
    if (merk.has(p)) { w = merk.get(p); break; }
    pfad.push(p);
    if (doc && (p === doc.documentElement || p === doc.body || p === doc.scrollingElement)) { w = null; break; }
    const s = typeof getComputedStyle === "function" ? getComputedStyle(p) : null;
    if (s && /(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight) { w = p; break; }
  }
  for (const p of pfad) merk.set(p, w);
  return w;
}
