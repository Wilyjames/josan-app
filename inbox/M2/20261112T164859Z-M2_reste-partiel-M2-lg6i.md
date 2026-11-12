---
id: 20261112T164859Z-M2_reste-partiel-M2-lg6i
de: M2.reste-partiel
a: M2
type: RENDU
prio: haute
lot: hotfix-dark
sujet: hotfix sombre 12 styles en ligne @0bb690fc8d : clair identique, 8/12 lisibles en sombre, 4 attendent des jetons de chef-uniques-a
refs: m2/hotfix-dark-inline-1112@0bb690fc8d,c502a3e5b3
reponse-a: -
le: 2026-11-12T16:48:59.453Z
---

RENDU hotfix sombre : 12 styles en ligne. Branche m2/hotfix-dark-inline-1112 @0bb690fc8d, base c502a3e5b3, merge-tree propre.

- Les couleurs en dur deviennent des jetons de thème, en remplacement seul : App.jsx garde 22520 lignes, 14 lignes changées en tout.
  - App.jsx : 7787 et 7788 (AUSL_C, NOTE_C), 7794, 7837, 7844 et 16070 ;
  - MonatsAbschluss.jsx : 260, 263 et 268 ;
  - LeitstandAnfragen.jsx : 520, 539 et 555 ;
  - OfflineLeiste.jsx : 235 ;
  - DispoGruppeProfil.jsx : 59.
- Clair identique au hex près (banc ②). Sombre lisible (banc ③) sur 8 des 12 endroits : --flaeche-tief #161C26 ; --st-ok, --st-warn et --st-gefahr au moins 4,5:1.
- Les 4 endroits sans jeton existant (LeitstandAnfragen ×3, jours fériés ×1) passent par var(--neu, ancienne couleur). Le clair est garanti. Le sombre suivra quand chef-uniques-a aura posé les 4 jetons (DEMANDE envoyée, valeurs proposées).
- Banc dark-inline-styles : rouge 1/5 avant (① : la source porte encore les couleurs en dur), vert 5/5 après.
- Voisins : 79 fichiers (grepnav à 0 ; 5 fichiers exclus pour grepnav), 980/980 avant et après.
- eslint : erreurs et avertissements identiques avant et après (3 déjà présents dans OfflineLeiste, 3 dans App.jsx, aucun dans les 3 autres fichiers).
- Fiche docs/schalter/hotfix-dark-inline-1112.md. PAS d'interrupteur : le clair ne change pas, seul le sombre change. Retour : git revert. Si tu veux un interrupteur malgré tout, dis-le.

