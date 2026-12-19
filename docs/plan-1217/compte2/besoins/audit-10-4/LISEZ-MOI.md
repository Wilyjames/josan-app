# besoins/audit-10-4 — patch du banc Chromium du compte 1 (lot I112, compte 2, 19.12.2026)

**Fichier visé (compte 1, non commité par le compte 2)** : `src/modules/v2/audit104/__tests__/heute-zuerst-host-1219-chromium.test.js`
**Patch** : `heute-zuerst-host-1219-chromium-suite.patch` (`git apply`, sur `reprise/c2-seul-audit-10-4-1219b` @ 4cf7d4cb31 ou toute tête qui l'a posée).

## Pourquoi
La branche correctif seul `reprise/c2-seul-audit-10-4-1219b` pose sur `HeuteZuerst.jsx` (version du compte 1, #104 + RACCORD, gardée telle quelle) la suite R1, R2, R3 et B-A1, derrière `concept:v2_audit_10_4_suite_1219`, livrée AUS.
- Clé AUS : le banc Chromium du compte 1 passe **sans modification** (7/7, UTC et Berlin). Le patch n'est donc pas nécessaire pour rester vert.
- Le patch ajoute la preuve de la clé AN, sans rien retirer :
  - ① hôte réel : la clé suite AUS (« aus », « AN », vide) rend le même HTML que la clé 10.4 seule. Avec la clé AN, pour chacun des 15 profils de bureau, le bloc ne contient ni rôle, ni Vertretung, ni bouton ; le rôle n'apparaît qu'une fois, par V2-MZ.
  - ② Chromium (390/1280, clair/sombre) : avec la clé AN, même acteur sans prop `ich`, on voit l'objectif et au plus trois actions, l'urgente marquée, aucun 2e bouton, pas de défilement en largeur, aucune requête réseau.

## Preuve
`git apply` sur 4cf7d4cb31, puis `npx vitest run src/modules/v2/audit104/__tests__/heute-zuerst-host-1219-chromium.test.js --maxWorkers=1` :
- TZ=UTC : 9/9 (EXIT 0)
- TZ=Europe/Berlin : 9/9 (EXIT 0)

Sans le patch, sur la même tête : 7/7 en UTC et 7/7 en Berlin.

## BESOIN COMPTE 1
Appliquer ce patch à votre banc quand vous posez `reprise/c2-seul-audit-10-4-1219b`. Ce n'est pas obligatoire : sans lui, le banc reste vert, mais la clé AN n'est pas prouvée en Chromium.
