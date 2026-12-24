// ZWILLING-LOHN 1224 (Z4) — « ouvre la feuille du Lohn-Monat », demandé par un autre écran (une décision dans « Entscheidungen »). En mémoire, 15 secondes au plus ; lu une fois.
let bis = 0;
export const lohnBlattWuenschen = (jetzt = Date.now()) => { bis = jetzt + 15000; };
export const lohnBlattWunsch = (jetzt = Date.now()) => jetzt < bis;
export const lohnBlattWunschWeg = () => { bis = 0; };
export const AUSZAHLUNG_STELLE = "abn.lohn-auszahlung";
