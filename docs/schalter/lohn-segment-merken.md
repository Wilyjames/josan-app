# Interrupteur `read_from["lohn:segment_merken"]` — P1 P32 (train 41, couloir LE-a, 14.11.2026)

Code : `src/modules/lohn/lohnSegmentMerken.js` (neuf), `LohnBereich.jsx` (l. 22 import, l. 2643 — remplacées ; l'état `useState(nurSuivi ? "buero" : "monat")` reste mot pour mot : épingles los-r1b-c3 et w3f tenues).
Banc : `src/__tests__/t41-le-a/p32-segment-merken.test.js`. Source : fix/k3-sperre-failclosed c69bffb399 (Audit Business 16-K4).
Aucune migration. Mémoire : localStorage `v2:lohn_seg` de l'appareil (try/catch).

## Ce que c'est
Le Lohn rouvrait toujours sur « Lohn-Monat » : qui travaille dans « Büro » recliquait à chaque visite.

## AUS (défaut)
Le défaut d'avant : « monat » (« buero » pour le profil Suivi). Rien n'est écrit dans le navigateur.

## EIN
Le dernier segment cliqué (monat, verlauf, nachweis, buero, abzuege, azk, klaerung, konditionen) est repris à la visite suivante, sur CET appareil. « postfach » ne se retient pas (bouton sous interrupteur). Le segment retenu s'applique au premier rendu ; l'écriture se fait dans un effet (jamais pendant le rendu) ; un lien qui nomme un onglet (tabZiel) l'ouvre, et ce segment devient le dernier vu. Mémoire indisponible → le défaut.

## Qui perd quoi
Personne.

## Basculer
`… value || '{"lohn:segment_merken":"an"}'::jsonb …` ; retour : `value - 'lohn:segment_merken'`.
