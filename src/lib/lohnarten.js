// 03.09.2026 (midi) — LES LOHNARTEN DE RETENUE, UNE SEULE VERITE, DANS LIB.
// 2000 = Abzuege (avances, carburant), 2001 = Rundung (l arrondi de l Auszahlung,
// Q49). Elles vivaient dans src/modules/lohn/logic.js et la sentinelle, qui est
// une bibliotheque, les importait a l envers des couches (lib -> modules). Ici,
// les deux les lisent au meme endroit et aucun cycle ne peut naitre.
export const ABZUG_LOHNARTEN = Object.freeze([2000, 2001]);
