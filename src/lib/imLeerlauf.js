// R3.5.5 · EXT-27 · H2 — einmal im Leerlauf aufrufen (requestIdleCallback mit
// Frist, sonst setTimeout). Rückgabe : abbrechen. Banc : src/__tests__/r355-app-vorladen-maske.test.js
export function imLeerlauf(fn, frist = 1500) {
  const w = typeof window !== "undefined" ? window : {};
  if (typeof w.requestIdleCallback === "function" && !w.requestIdleCallback.kompat) {   // HF-IOS 30.11 : le repli de lib/kompat.js (Safari) garde le setTimeout de 300 ms d'hier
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

// ============================================================
//  H4 · L'INTERRUPTEUR (AUS par défaut) — PERF, train 41, 14.11.2026.
//  Les deux aides ci-dessus ne changent rien à elles seules : ce sont leurs DEUX
//  appelants (src/lib/kraftstoffVorladen.js et src/main.jsx) qui décalent le
//  préchargement Kraftstoff et le premier contrôle de la veille de version. Ce
//  décalage est un comportement NEUF : il attend donc un interrupteur, et il est
//  AUS tant que personne ne l'allume.
//
//  Ce fichier est lu AU DÉMARRAGE, avant que la carte `read_from` du serveur soit
//  là : il ne peut donc pas l'importer (data/backendFlag.js tire le magasin, le
//  client Supabase et react-query). Même forme que lib/schalterKarte.js : celui
//  qui détient la carte POSE son lecteur. Sans lecteur posé, ou si le lecteur
//  échoue : AUS, et le démarrage est mot pour mot celui d'avant.
//
//  Pour allumer, il faudra DEUX gestes, et aucun n'est fait ici :
//   ① poser le lecteur (une ligne, dans data/backendFlag.js — couloir LIGNES) ;
//   ② mettre `read_from["perf:start_nach_laden"] = "an"` en base.
//  Fiche : docs/schalter/perf-start-nach-laden.md
//  Banc : src/__tests__/perf-h4-1114/h4-interrupteur-aus.test.js
// ============================================================
export const PERF_START_SCHALTER = "perf:start_nach_laden";
// H7 (train 42) — les deux clés du Profil du salarié vivent ici, chez le lecteur
// PERF, pour qu'il n'y ait qu'un seul endroit à lire. Fiches :
// docs/schalter/perf-profil-merken-5min.md, docs/schalter/perf-akte-nur-mit-recht.md
export const PERF_PROFIL_MERKEN_SCHALTER = "perf:profil_merken_5min";
export const PERF_AKTE_RECHT_SCHALTER = "perf:akte_nur_mit_recht";
/** 5 minutes : la durée que le registre du train 42 demande pour les deux listes du Profil. */
export const PERF_PROFIL_MERKEN_MS = 5 * 60 * 1000;
let perfLeser = null;
/** Pose le lecteur d'interrupteur : `(nom) => true|false`. `null` le retire (→ AUS).
 *  UNE SEULE ligne à poser dans data/backendFlag.js pour TOUS les interrupteurs du
 *  couloir PERF : le lecteur reçoit le nom, il ne connaît pas la liste. */
export function perfStartLeserSetzen(fn) { perfLeser = typeof fn === "function" ? fn : null; }
/** Vrai SEULEMENT si un lecteur est posé et dit « an » pour CE nom. Sans lecteur : AUS. */
export function perfSchalterAn(name) {
  try { return !!perfLeser && perfLeser(name) === true; } catch { return false; }
}
/** L'interrupteur du démarrage (C1b + C4). */
export function perfStartAn() { return perfSchalterAn(PERF_START_SCHALTER); }
