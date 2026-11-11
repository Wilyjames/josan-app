---
id: 20261111T151831Z-A_hotfix-dispo-A-2i7n
de: A.hotfix-dispo
a: A
type: RENDU
prio: urgente
lot: hotfix-dispo
sujet: hotfix Team standard menu caché @68e57ef210
refs: 68e57ef210
reponse-a: -
le: 2026-11-11T15:18:31.791Z
---

RENDU A.hotfix-dispo — Team Dispo s'ouvre toujours en Vollbild (menu caché)

- Branche a/hotfix-dispo-standard-1111, tête 68e57ef210 ; base origin/coord/train-ecrans-5 @5f5420910f ; devant 2 / derrière 0 ; merge-tree propre.
- Effet : chaque ouverture de Team part en Vollbild (menu latéral, bouton du haut, Team & Nachrichten, cartes, adresse/lien) ;
  « Zurück »/Échap montrent les menus pour cette ouverture seulement (sessionStorage retiré). Déjà sur Team : rien n'est réinitialisé.
  Le « retour à l'écran d'avant » du hotfix 1 est retiré : Zurück = montrer les menus, partout (lecture de l'ordre 14:55Z).
  Téléphone : déjà équivalent (HOTFIX 10.11), inchangé.
- Fichiers : src/modules/dispoteam/komm/KommVollbild.jsx, komm/vollbildWunsch.js, components/DispoTeamKopf.jsx ;
  bancs : + __tests__/hotfix-dispo-standard-1111-browser.test.js, − hotfix-dispo-kopf-vollbild-1111-browser.test.js (remplacé),
  src/__tests__/hotfix-team-css-1111/browser/vollbild.jsx (scène : ?voll=aus = clic Zurück au montage),
  komm-12-hotfix-1011.test.js ⑪ (assertion de texte : 'const lesen = () => true;' ; englobe la règle téléphone) ; RAPPORT.
  App.jsx / styles.js / migrations : non touchés.
- Bancs : nouveau banc navigateur local 1440×900, 1180×820, 390×844 — rouge sur 5f5420910f (2 échecs) → vert 3/3.
  vitest dispoteam + maTeamB1 + hotfix-team-css-1111 : 0 (149 fichiers, 899 verts, 1 sauté).
- Codes : build 0 ; kontrollen 0 (1er passage) ; liens --plan --controle 0 ; refus-motif-leer 0.
- Commits signés A.hotfix-dispo / a@bus (règle de campagne) ; le hook local en demande d'autres, ignoré (pas de réécriture / force-push).
- POINT D'ARRÊT : RAPPORT-a-hotfix-dispo-1111.md ; j'attends le VERDICT.

