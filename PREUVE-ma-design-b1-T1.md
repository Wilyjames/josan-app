# PREUVE ma-design-b1 T1 — C.rel-css — Team MA @ e1e4eda742 (RENDU njej, B1-r)

Verdict : **À REPRENDRE** (responsive). Le jeton App.jsx n'étant pas accordé, j'ai monté le module dans une copie locale non poussée, en appliquant exactement les 2 lignes demandées (L663 et L20012, App.jsx 22520) : c'est la bascule réelle dans la coque MA.

## B1 (bloquant) — l'en-tête Team et ses onglets sont cachés sous l'en-tête de l'app, à toutes les tailles
- Le module rend `.mx-team-phoneWrap` en position:fixed (0 → hauteur de l'écran, z auto), comme le cadre de téléphone de la maquette.
- « Team », « Anträge & Belege » (top 13) et les onglets Chats / Für dich / Mitteilungen (top 64) passent sous `.mahead`.
- elementsFromPoint au centre de Für dich renvoie `ma-gruss` (l'en-tête de l'app).
- Le tap réel sur Für dich échoue (timeout) aux 14 tailles et dans les deux thèmes. Für dich et Gesendet sont donc inatteignables (log : « FürDich ERREUR » ×28).
- Capture team-390.png. Même chose à 1440 (onglets à 469,64 sous mahead).

## M1 — « Neue Nachricht » sous la barre ou sous J
Le bouton vert du module est touché par `.tabbar` de 320 à 568, et par `.jd-knopf` de 667 à 1920 (log).

## M2 (gestes) — Gesendet est une impasse
- TeamGesendet.jsx : les onglets `w-tab` list et todo (L94, L105) et `w-sheet` (L84) n'ont pas de onClick.
- TeamMaB1 L68 rend Gesendet sans bouton Zurück. Une fois dans Gesendet, on ne revient qu'en quittant l'onglet Team.
- Les boutons `view` dispo et ma (TeamChats L43/46, TeamGesendet L40/43) n'ont pas de geste ; ils sont à 0 px à 390.

## Conforme
- Aucun défilement horizontal, aucun débordement, aucun mot coupé, aux 14 tailles et dans les deux thèmes.
- Les lignes de la liste Chats sont touchées.

## Note
B1-r2 annonce 64f1bbe488 (« calque fixe corrigé par .mx-team-coque »). Ce commit n'est pas jugé ici : je le contre-relirai dès qu'il me sera annoncé.
