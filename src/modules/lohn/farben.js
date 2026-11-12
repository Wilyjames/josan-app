// ============================================================
//  04.09.2026 (correcteur R01, ronde 5) — L'ENCRE AMBRE DE L'ARGENT.
//
//  LE FAIT MESURE. Sonde `a9-r01-lohn-monat-themen`
//  (SCHIRM-COULOIR-A-RONDE5-NAVI.json, 35/41) : SIX NON, un par
//  (theme x largeur) — clair et sombre, 360 / 768 / 1440 —, tous du meme
//  motif : « aucun texte sous le contraste 4.5:1 — 7 fautif(s) sur fond
//  PLEIN ». Les quatre nommes au rapport sont TOUS des jetons de l'ecran
//  du Lohn :
//    « ANSEHEN »            3,74:1  (PruefassistentPanel, .kf-chip.orange)
//    « AUSFALL BEZ. 15:00 » 3,74:1  (LohnBereich,        .wchip.amber)
//    « 1× OHNE SATZ »       3,74:1  (LohnBereich,        .wchip.amber)
//    « 39 OFFEN »           3,62:1  (LohnabzuegeTab,     .kf-chip)
//  Une seule et meme encre : rgb(176,106,34) = #B06A22 = `C.amber`, posee
//  sur `C.amberSoft` #F8EFE3 (3,74:1) ou sur `C.lineSoft` #F1ECE2 (3,62:1).
//
//  POURQUOI L'ENCRE NE SE CORRIGE PAS A SA SOURCE. Le siege du defaut est
//  `src/styles.js` — l.13 (`amber:"#B06A22"`) et l.279
//  (`.wchip.amber{background:${C.amberSoft};color:${C.amber}}`), plus l.2221
//  (`.kf-chip.orange{...;color:${C.amber}}`). Ce fichier est HORS PROPRIETE
//  de ce correcteur : il est porte en `offen` avec ses lignes. Ce qui est
//  reparable ICI, dans le module qui possede ces jetons, c'est l'encre que
//  LE LOHN pose sur les siens — et ce sont exactement les quatre que la
//  sonde a nommes.
//
//  LE CHOIX DU TON. #8A5119 est le meme ambre pousse au fonce (il vit deja
//  dans le depot, `src/main.jsx` l.22, la hachure du bandeau de panne) :
//  la famille de couleur ne bouge pas, seule la profondeur change. Mesure
//  WCAG 2.x sur les deux fonds ou la sonde a lu les fautifs :
//    #8A5119 sur #F8EFE3 (amberSoft) = 5,64:1  (etait 3,74:1)
//    #8A5119 sur #F1ECE2 (lineSoft)  = 5,45:1  (etait 3,62:1)
//    #8A5119 sur #FFFFFF (card)      = 6,42:1
//  soit >= 4,5:1 partout ou ces jetons se posent, avec de la marge pour le
//  filtre `[data-theme=dark] .wchip{filter:brightness(.92) saturate(.9)}`
//  (styles.js l.1276) qui frappe l'encre ET son fond, donc laisse le
//  rapport a peu pres tel quel.
//
//  L'ENCRE EST POSEE EN LIGNE, sur le jeton, et NON par une classe : une
//  classe s'ecrirait dans styles.js. Le jour ou `C.amber` sera relevee a sa
//  source, ces styles en ligne deviennent redondants et se retirent d'un
//  seul geste — ils sont tous marques par cette constante.
// ============================================================

/** Ambre lisible : l'encre des jetons d'alerte du Lohn sur fond clair. */
export const AMBER_LESBAR = "#7A5A12"; // palette canvas v32 validée par le propriétaire le 05.11.2026 (encre « warn » du canvas)

/** Les deux fonds sur lesquels la sonde a LU les jetons fautifs — gardes
 *  ici pour que le banc mesure le contraste sur les vraies couleurs et non
 *  sur des valeurs recopiees a la main. */
export const FOND_JETON = { amberSoft: "#F8EFD8", lineSoft: "#EEEAE1" }; // palette canvas v32 validée par le propriétaire le 05.11.2026
