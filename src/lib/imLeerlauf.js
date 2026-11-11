// R3.5.5 · EXT-27 · H2 — einmal im Leerlauf aufrufen (requestIdleCallback mit
// Frist, sonst setTimeout). Rückgabe : abbrechen. Banc : src/__tests__/r355-app-vorladen-maske.test.js
export function imLeerlauf(fn, frist = 1500) {
  const w = typeof window !== "undefined" ? window : {};
  if (typeof w.requestIdleCallback === "function") {
    const id = w.requestIdleCallback(() => fn(), { timeout: frist });
    return () => { if (typeof w.cancelIdleCallback === "function") w.cancelIdleCallback(id); };
  }
  const t = setTimeout(fn, 300);
  return () => clearTimeout(t);
}

// C4 · 11.11.2026 (A.l-perf) — APRÈS LE DÉMARRAGE, PAS PENDANT.
// `imLeerlauf` a une FRIST : passé ce délai, le navigateur appelle quand même,
// occupé ou non. C'est ce qu'il faut pour un travail qui doit avoir lieu ; c'est
// exactement ce qu'il ne faut pas pour un travail qui ne doit PAS entrer dans le
// démarrage (un préchargement, un contrôle de version). `nachDemStart` attend
// deux choses, et ne force rien : la fin du chargement du document (`load`),
// puis un VRAI repos (`requestIdleCallback` sans délai). Si le repos ne vient
// jamais, le travail n'a pas lieu : c'est le prix, et il est voulu.
// Bancs : src/__tests__/l-perf-1111/c1b-kraftstoff-nach-bedienbar.test.js,
//         src/__tests__/l-perf-1111/c4-nach-dem-start.test.js
export function nachDemStart(fn) {
  const w = typeof window !== "undefined" ? window : null;
  const d = typeof document !== "undefined" ? document : null;
  if (!w || !d) { fn(); return; }
  const imRuhigen = () => { if (typeof w.requestIdleCallback === "function") w.requestIdleCallback(() => fn()); else setTimeout(fn, 0); };
  if (d.readyState === "complete") imRuhigen();
  else w.addEventListener("load", imRuhigen, { once: true });
}

// C4 · 11.11.2026 (A.l-perf) — APRÈS LE CHARGEMENT, MAIS À COUP SÛR.
// `nachDemStart` ne force rien : si le repos ne vient jamais, le travail n'a pas
// lieu. C'est bon pour un préchargement ; c'est MAUVAIS pour une veille, qui doit
// finir par s'installer (son intervalle et son écoute de la visibilité sont une
// sécurité, pas une optimisation). `nachDemLaden` attend donc la fin du
// chargement du document, puis `imLeerlauf` avec sa frist : hors du démarrage,
// et garanti. Banc : src/__tests__/l-perf-1111/c4-nach-dem-start.test.js
export function nachDemLaden(fn, frist = 1500) {
  const w = typeof window !== "undefined" ? window : null;
  const d = typeof document !== "undefined" ? document : null;
  if (!w || !d) { fn(); return; }
  if (d.readyState === "complete") { imLeerlauf(fn, frist); return; }
  w.addEventListener("load", () => imLeerlauf(fn, frist), { once: true });
}
