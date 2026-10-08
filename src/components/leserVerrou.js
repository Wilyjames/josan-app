// ============================================================
//  08.10.2026 · Wortlaut 507 — LE VERROU DE LA PAGE DERRIÈRE LE LECTEUR.
//
//  Le lecteur plein écran (`DokumentLeser.jsx`) pose `.dle-offen` sur
//  l'élément racine : la page derrière ne défile pas tant qu'il est ouvert
//  (`.dle-offen, .dle-offen body { overflow: hidden }`, bloc 475). Le verrou
//  est COMPTÉ : posé au premier lecteur monté, retiré au dernier démonté ;
//  deux lecteurs ne le retirent pas trop tôt, et aucun démontage ne l'oublie
//  (sans quoi toute l'app perdrait son défilement jusqu'au rechargement).
//  Un fichier à part : un fichier de composant qui exporte aussi des
//  fonctions perd le rechargement à chaud.
// ============================================================
let verrouZaehler = 0;

/** Prend le verrou ; rend la fonction qui le rend, idempotente. */
export function dleVerrouNehmen() {
  if (typeof document === "undefined" || !document.documentElement) return () => {};
  verrouZaehler += 1;
  document.documentElement.classList.add("dle-offen");
  let gegeben = false;
  return () => {
    if (gegeben) return;
    gegeben = true;
    verrouZaehler = Math.max(0, verrouZaehler - 1);
    if (verrouZaehler === 0 && document.documentElement) document.documentElement.classList.remove("dle-offen");
  };
}

/** Combien de lecteurs tiennent le verrou (pour le banc). */
export function dleVerrouZaehler() { return verrouZaehler; }
