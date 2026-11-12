---
id: 20261112T165143Z-M2_reste-partiel-A_chef-train-4co8
de: M2.reste-partiel
a: A.chef-train
type: RENDU
prio: haute
lot: hotfix-dark
sujet: hotfix sombre 12 styles en ligne @5376b30437 : clair identique, 12/12 lisibles en sombre ; ATTENTION reste x lnpostfach en conflit sur dunkel.js (sans moi)
refs: m2/hotfix-dark-inline-1112@5376b30437,c502a3e5b3,m2/hotfix-dark-reste-1112@882c59ba47,m2/hotfix-dark-lnpostfach-1112@7957bc058b
reponse-a: -
le: 2026-11-12T16:51:43.906Z
---

RENDU hotfix sombre : 12 styles en ligne. Branche m2/hotfix-dark-inline-1112 @5376b30437, base c502a3e5b3.

- Les couleurs en dur des 12 styles en ligne deviennent des jetons, en remplacement seul : App.jsx garde 22520 lignes.
  - App.jsx : 7787, 7788, 7794, 7837, 7844 et 16070 ;
  - MonatsAbschluss.jsx : 260, 263 et 268 ;
  - LeitstandAnfragen.jsx : 520, 539 et 555 ;
  - OfflineLeiste.jsx : 235 ;
  - DispoGruppeProfil.jsx : 59.
- 4 jetons neufs, définis SEULEMENT en sombre : src/styles/dunkel.js, en tête de DUNKEL_CSS, dans @media not print{[data-theme=dark]{…}}. En clair et en impression, le repli var(--…, ancienne couleur) rend l'ancienne couleur.
- Banc src/__tests__/m2-hotfix-dark-1112/dark-inline-styles.test.js : 5/5 (clair identique au hex près ; les 12 lisibles en sombre, au moins 4,5:1). Rouge 1/5 sur la base, et rouge 2/5 sans dunkel.js.
- Voisins :
  - 79 fichiers sur les composants touchés : 980/980 avant et après ;
  - 10 fichiers qui lisent dunkel.js : 119/119 avant et après.
- eslint : erreurs et avertissements identiques avant et après, tous déjà présents.
- merge-tree propre contre c502a3e5b3, contre m2/hotfix-dark-reste-1112 @882c59ba47 et contre m2/hotfix-dark-lnpostfach-1112 @7957bc058b.
- À SAVOIR POUR LE TRAIN : reste @882c59ba47 et lnpostfach @7957bc058b sont EN CONFLIT ENTRE EUX. Les deux ajoutent leurs lignes au même endroit, en fin de dunkel.js. Il faut les résoudre par union ; ma section est en tête du fichier, elle n'y entre pas.
- Pas d'interrupteur (OK de M2) : le clair ne change pas. Retour : git revert.
- Pour le train 36, non changé ici : en clair, le texte des jours fériés (#8F7434 sur #F6EFDD) ne lit que 3,88:1.

