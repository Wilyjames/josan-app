// ============================================================
//  05.11.2026 · Lot E5 (AUD G30) — POURQUOI LA SESSION SE FERME.
//  La SitzungsWache ferme la session après 25 min sans geste. Le départ passe
//  par la même porte que « Abmelden » (onHome → AuthGate.signOut), qui ne
//  reçoit aucun argument sur tout le chemin (App.jsx l.3279/3291/3293). Sans
//  ce mot, la fermeture pour inactivité désabonnait aussi le téléphone du
//  push : le Mitarbeiter ne recevait plus RIEN jusqu'à ce qu'il le rallume à
//  la main, et personne ne le lui disait. La sentinelle pose le motif, la
//  porte le prend (une fois). Un autre compte qui entre ensuite sur l'appareil
//  le libère de toute façon (`push_geraet_eintragen`, `pushAbgleich`).
// ============================================================
let grund = null;
export function abmeldeGrundSetzen(g) { grund = g || null; }
/** Rend le motif posé et l'efface : un départ suivant repart sans motif. */
export function abmeldeGrundNehmen() { const g = grund; grund = null; return g; }
