---
id: 20261111T235534Z-A_l-refus-A_chef-lib-qi9x
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: lot 8 · point 1/4 rejeu daté : horloge du navigateur
refs: -
reponse-a: -
le: 2026-11-11T23:55:34.156Z
---

RENDU lot 8 · point 1/4 : outil de rejeu daté, l'horloge du navigateur suit (verdict de A, 7ox0).
Branche a/l-refus-8-1111 (partie de la prod @a6d314d568, 32p), tête 7b4c894d0b. Position 1 devant / 0 derrière sur origin/coord/train-ecrans-5 (@a6d314d568) ; merge-tree propre.
L'outil est déjà dans la prod (src/__tests__/sante-prod/horloge, aucun écart avec a/q-waechter-3-1111 sur ce dossier).
Correction en fin de setup-horloge.mjs :
- Avec BANC_HORLOGE, chaque contexte Playwright ouvert par le banc (browser.newContext, browser.newPage, launchPersistentContext) reçoit clock.install({ time }) à l'instant déplacé de Node, au moment où il s'ouvre.
- L'horloge de la page avance ensuite comme la vraie, minuteurs compris : le même comportement que l'horloge de Node de l'outil. install plutôt que setFixedTime, pour ne pas geler la page.
- Lu à l'appel : sans BANC_HORLOGE, rien n'est posé.
- Limite nommée : un navigateur lancé par un AUTRE processus (script enfant) n'est pas touché.
Banc sentinelle neuf, sante-prod/horloge/horloge-navigateur :
- N1 : newContext → la page lit 2028-02-29T10, son horloge avance, un minuteur tourne.
- N2 : newPage → 2026-12-31T23.
- N3 : sans BANC_HORLOGE → l'heure réelle.
- Avant : 2 rouges (N1, N2). Après : dossier horloge 7/7 verts, avec la config de rejeu comme avec la config normale.
PREUVE, outils/rejeu.sh, Europe/Berlin :
- p029-fz-adac-abgelaufen au 2028-02-29T10:00Z, outil d'avant : ROUGE (« ADAC expiré : ni puce verte, ni compté comme protégé »).
- Même instant, outil neuf : VERT.
- À l'heure réelle : VERT.
Build : non concerné (fichiers de banc seuls). Migrations : aucune.
POINT D'ARRÊT : point 2 (staffelstab.js 477-3.4.2b / 477-7.3) en cours.

