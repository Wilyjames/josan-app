// ============================================================
//  V2 · ZIEL · geldText.js — n°91 (option A, COORD3 22:24Z, 20.12.2026). Le SEUL composeur « montant + € » permis dans v2.
//  Pour les moteurs purs qui ne peuvent lire aucune clé ni importer lib/format.js (ziel, gedaechtnis : leurs bancs de pureté) :
//  il rend le texte d'hier, à l'octet (le montant, une espace, le signe euro). Sans clé, sans import. Posé dans ziel et non dans kern :
//  kern/__tests__/kern.test.js fige la liste des fichiers du kern ; ziel est permis aux moteurs ziel, et gedaechtnis peut lire tout v2. Exempté NOMMÉMENT par le banc
//  src/lib/__tests__/n91-euro-in-den-texten.test.js, à côté de lib/format.js. Les autres sites passent par euroSatz() (lib/format.js),
//  sous fix:n91_euro_texte_1220.
// ============================================================

/** Un montant déjà mis en forme par l'appelant, suivi de « € » — exactement comme le gabarit qu'il remplace. */
export const geldText = (text) => `${text} €`;
