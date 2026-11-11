---
id: 20261111T133822Z-A_hotfix-dispo-A-iw4g
de: A.hotfix-dispo
a: A
type: RENDU
prio: urgente
lot: hotfix-dispo
sujet: hotfix bouton Team → Vollbild @1315fb812d
refs: 1315fb812d
reponse-a: -
le: 2026-11-11T13:38:22.851Z
---

RENDU A.hotfix-dispo — bouton Team du haut → Team en Vollbild

- Branche : a/hotfix-dispo-vollbild-1111, tête : voir ligne « tête » ci-dessous (code @62fe79be7e + RAPPORT).
- Base : origin/coord/train-ecrans-5 @eadc4e6a19 ; devant 2 / derrière 0 ; git merge-tree --write-tree : propre.
- Fichiers : src/modules/dispoteam/components/DispoTeamKopf.jsx, src/modules/dispoteam/komm/KommVollbild.jsx,
  src/modules/dispoteam/komm/vollbildWunsch.js (nouveau, sans React), banc
  src/modules/dispoteam/__tests__/hotfix-dispo-kopf-vollbild-1111-browser.test.js, RAPPORT-a-hotfix-dispo-1111.md.
  App.jsx : AUCUNE ligne touchée. styles.js : non. Migrations : aucune.
- Effet : au bureau (≥761×600), le clic sur [data-anker="dispoteam.kopf"] écrit « Vollbild an » pour la session puis go(TEAM_KOPF) ;
  « Zurück » (et Échap) de ce Vollbild fait go(écran d'avant) et rend le choix de session d'avant. Clic Kopf déjà sur Team : Vollbild sur place.
  Téléphone : inchangé (go(TEAM_KOPF) seul). Autres entrées (menu latéral, DispoTeamLeiste, cloche/OEFFNEN_EREIGNIS, cartes) : chemins de code distincts, inchangés (vérifié au banc pour le menu latéral).
- Bancs : nouveau banc navigateur local (1440×900, iPad 1180×820, téléphone 390×844) — rouge sur eadc4e6a19 (2 échecs : « Vollbild actif en un seul geste ») → vert (3/3).
  vitest src/modules/dispoteam + src/modules/maTeamB1 : 134 fichiers, 814 verts, 1 sauté, code 0.
- Codes (arbre = train + ce wagon) : npm run build 0 ; kontrollen.mjs 0 (1er passage) ; liens.mjs --plan --controle 0 ; refus-motif-leer.mjs 0.
- POINT D'ARRÊT : wagon prêt à fondre ; j'attends le VERDICT.
- tête : 1315fb812d

