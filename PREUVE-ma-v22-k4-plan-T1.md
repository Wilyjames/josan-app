# PREUVE — ma-v22-k4 Plan P1+P2+P3 (C.rel-cets, 07.11.2026)

Tête : coord/ma-v22-k4 2bbbc4ad4b. Prod 1f0c2520a3 fusionnée (ancêtre ; hotfix-accueil = 1f0c2520a3).

## patch-id
patch-id --stable (git diff 1f0c2520a3 HEAD) = 0395a75af0c3. Le RENDU 3vx2 annonce 101096df81e0.
Non reproduit avec aucune variante : binaire, src seul, sans PNG, ni sur les 5 têtes précédentes. → Mineur.

## Portes
- ESLint des fichiers touchés : 0.
- Bancs ma-v22-*, design-0311, r3637, hotfix-0311, ma-v21 : 10 fichiers, 98/98.
- ANKER : leser-anker-poser régénéré sur la tête, aucun écart.
- App.jsx : 22520 lignes.
- Jeton 7oz9 : diff -U0 = L20900 et L20903 seulement, 5 occurrences `??(isToday||bst.st==="offen"||bst.st==="geaendert")`. `bst` est défini l.20899. Jeton accordé par A (hbq8). Conforme.

## Démo locale (non poussée)
Tête + fusion locale de 22bccdd696, + `state:wa` envoyé aussi à Fabian Nack.
- Semaine « à confirmer » : Dorian, semaine suivante (flèche ›).
- Bandeau bleu « Uhrzeit geändert » : Fabian Nack, semaine courante. Le seed d'origine seedeDemoBestaetigung confirme sa 1ʳᵉ Schicht avec snap.u=06:00-14:00, d'où uhrzeitMarke.
- Base de comparaison : 1f0c2520a3 + la même démo.

## 15 tailles (sondes/k4plan.cjs)
- Débordement horizontal 0 partout.
- Bandeau à confirmer (`mwk-zeichen bestaetigen`) présent partout ; CTA atteignable sauf à 568×320, couvert (barre du bas, paysage bas).
- Ordre sous 1100 : en-tête → bandeau → liste → Deine Woche. ≥ 1100 : la grille d'origine.
- Bandeau bleu : présent, fond bleu doux, dans la fenêtre, sous 1100 px. ≥ 1100 il reste ambre (le CSS de P3 n'est que sous 1100).

## MAJEUR — P2 écrase le titre de la carte (sondes/karte.cjs)
Carte offene, ouverte par P3, Dorian semaine suivante, « Mannheim Strecke » :

| | 320 | 390 |
|---|---|---|
| tête | carte 224 px, titre **0 px de large × 319 px de haut**, une lettre par ligne ; pastille « Nicht bestätigt » coupée au bord | carte 294 px, titre 23 × 191 |
| base | carte 288 px, titre 17 × 276 | carte 358 px, titre 87 × 64, lisible (« Mann-heim Strecke ») |

La colonne de date (52 px + gap) prend la largeur que l'en-tête de la carte (titre + heure + statut, en ligne) n'a pas.
Captures : tete-karte-320/390.png, base-karte-320/390.png.
Le banc de B (« abgeschnitten 0 ») ne mesure ni la largeur des mots ni le rognage dans la carte.

## Accessibilité (sondes/a11y.cjs, 390)
- region « Deine Woche » conservée malgré `display:contents`.
- « Montag » lu (textContent, font-size 0, présent dans l'arbre aria).
- Le CTA est un bouton nommé ; le clic fonctionne (bestaetigen → ok).
- Mineur : l'ordre de focus (DOM) est jours (3) → CTA (10) → liste (15), alors qu'à l'écran c'est CTA → liste → jours (WCAG 2.4.3).

## Carte repliée
Fahrzeug, Team et Treffpunkt sont les MÊMES nœuds que ceux de Details (cachés par .mc-zu dans maPlanFein) : aucune donnée nouvelle.
