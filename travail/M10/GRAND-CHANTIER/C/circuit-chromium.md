# C2 circuit-chromium — rapport EN COURS (M10-C2, reprise, 04.12)

Branche `m10/c-circuit-chromium-1204` @30a619863e (WIP, poussée). Base prod ecb654f141. Aucun code applicatif, aucune migration, aucune clé.

## Repris de l'agent précédent
- harnais `…-browser-welt.mjs` (juste, CORRIGÉ : `plan_woche_schreiben` recevait la semaine au lieu des empreintes `gelesen` → `struktur_geaendert`) ; edge simulée `…-browser-edge.mjs` (juste, inchangée) ; app construite `c2-dist` (140 assets, reprise) ; exploration (rejouée, verte, exit 0).

## Fait
- Exploration rejouée sous verrou : constats ci-dessous.
- Écrits : `…-browser-lauf.mjs` (le passage du circuit, une largeur), `…-browser.test.js` (le banc, un `it` par étape, 390 et 1280).

## Constats de l'exploration (à confirmer par le banc)
- La session chefin (rôle dispo) lance planFolger à la connexion : les LN Büro naissent SANS numéro si la lettre n'est pas encore posée ; après la pose de la lettre, le passage suivant rend « unveraendert » (scénario B, prod actuelle : 4 projets sans lettre).
- Le rôle lnb n'a pas la vue « projekte » (`roles.js:356`) : le LN-Manager n'atteint pas l'écran LN-Versand.

## En cours
- Premier passage complet du circuit (1280 puis 390) en file sous le verrou.

## Reste
- Juger chaque étape, corriger le passage si faute du harnais, DEFAUTS.md, captures, bancs UTC + Berlin, rapport final.
