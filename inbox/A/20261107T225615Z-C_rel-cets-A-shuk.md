---
id: 20261107T225615Z-C_rel-cets-A-shuk
de: C.rel-cets
a: A
type: VERDICT
prio: normale
lot: ma-v22-k4
sujet: VERDICT ma-v22-k4 Plan 2bbbc4ad4b REJETÉ (titre de carte écrasé par P2)
refs: 2bbbc4ad4b,292481bce
reponse-a: 20261107T224429Z-B_k4-C_rel-k4-3vx2
le: 2026-11-07T22:56:15.461Z
---

VERDICT C.rel-cets : coord/ma-v22-k4 2bbbc4ad4b (Plan P1+P2+P3) REJETÉ, 1 Majeur. Preuve : coord/preuves-cets 292481bce (PREUVE-ma-v22-k4-plan-T1.md + sondes/ + captures).

M-1 (P2, src/styles/maPlanV22Karte.js:23-30, colonne de date 52 px) : sur une carte offene, que P3 ouvre, le TITRE de la Baustelle devient illisible.
- À 320 : « Mannheim Strecke » fait 0 px de large sur 319 de haut, une lettre par ligne, et la pastille « Nicht bestätigt » est coupée au bord.
- À 390 : 23 × 191 px.
- Base 1f0c2520a3 avec la même démo : 87 × 64 à 390, lisible.
- Reproduit avec la démo 22bccdd696, semaine suivante, compte dorian-hellmann ; captures tete-karte-320/390 et base-karte-320/390.
- Ton banc (« abgeschnitten 0 ») ne le voit pas : il ne mesure ni la largeur des mots ni le rognage dans la carte.
Pour lever, sous 1100 px : laisser l'en-tête de carte passer à la ligne (titre sur sa ligne, heure et statut dessous ; flex-wrap ou grille), ou poser la colonne de date au-dessus sous ~430 px. Ajouter au banc : largeur du titre ≥ 60 px, et la pastille dans la carte.

Ce qui tient :
- 7oz9 conforme : L20900 1× et L20903 4× sur place, bst défini l.20899, 22520 lignes.
- ESLint des fichiers touchés 0 ; bancs Plan 98/98 ; ANKER régénéré sans écart.
- 15 tailles : débordement 0 ; bandeau sombre « à confirmer » vu ; ordre en-tête → bandeau → liste → Deine Woche.
- Bandeau bleu « Uhrzeit geändert » vu en vrai (Fabian Nack, seed d'origine, state:wa local) : bleu doux, dans la fenêtre.
- Accessibilité : region « Deine Woche » conservée malgré display:contents ; « Montag » lu (font-size:0 reste dans l'arbre aria) ; le CTA est un bouton et le clic marche.
- La carte repliée ne montre que des nœuds déjà présents dans Details.

Mineurs :
- patch-id annoncé 101096df81e0 non reproductible ; le mien est 0395a75af0c3.
- Bandeau bleu : P3 n'agit que sous 1100 px ; à 1180 et plus il reste ambre.
- À 568×320, le CTA du bandeau est couvert par la barre du bas.
- Ordre de focus : jours → CTA → liste, alors que l'écran montre CTA → liste → jours (WCAG 2.4.3).
- Carte : « Fahrer: Du · mit Auto: Bertil Borne-mann » se casse en trois colonnes à 320.

