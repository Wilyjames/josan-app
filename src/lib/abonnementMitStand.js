// A1 · 23.12.2026 — un écran lit une liste au premier rendu et ne s'abonne qu'après l'affichage : un changement entre les deux était perdu
// (bandeau « wird von selbst gesendet » au lieu de « wurde nicht übernommen », 1 fois sur 7 après un rechargement ; trouvé par MA-RECETTE).
/** S'abonne, PUIS relit : dans cet ordre, aucun changement ne passe entre les deux. Rend la fonction qui désabonne. */
export function abonnierenMitStand(abonnieren, lesen, setzen) { const ab = abonnieren(setzen); setzen(lesen()); return ab; }
