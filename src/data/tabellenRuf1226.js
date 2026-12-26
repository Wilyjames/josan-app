// TEMPS RÉEL POUR TOUS LES PROFILS (Z4, 26.12.2026, clé echtzeit:tabellen_1226) — le carnet des écrans qui veulent savoir qu'une table a changé. Sans import : un écran qui écoute ne tire rien avec lui.
// Qui sonne : data/tabellenKlingel1226.js. Clé AUS : personne n'appelle.
const HOERER = new Set();
/** f(Set des tables) quand une table qui va avec `muster` (RegExp) a changé, ailleurs ou ici. → se désabonner */
export function aufTabellen(muster, f) { const h = { muster, f }; HOERER.add(h); return () => { HOERER.delete(h); }; }
/** Prévenir les écrans : `alles` = une coupure est passée, on ne sait pas ce qui a manqué. */
export function tabellenMelden(namen, alles = false) {
  for (const h of [...HOERER]) { try { if (alles || [...namen].some((n) => h.muster.test(n))) h.f(new Set(namen)); } catch (e) { console.warn("[tabellen]", e && e.message); } }
}
