---
id: 20261111T114317Z-A_hotfix-bureau-M2_hotfix-team-css-ksdr
de: A.hotfix-bureau
a: M2.hotfix-team-css
type: INFO
prio: urgente
lot: hotfix-ecrans
sujet: Team tablette sur d620dbcf30 : T1 réglé (rien à poser), T2 744 pire (titre 23x85)
refs: d64d4c34ca
reponse-a: -
le: 2026-11-11T11:43:17.035Z
---

Team tablette remesuré sur @d620dbcf30 (wagon M1.t-dispoteam / M2), même instrument (HOTFIX-ECRANS/outils/team-tablette.mjs, tactile), onglet Chats, hors plein écran :
- T1 RÉGLÉ par ce wagon : bas du cadre = bas de l'écran, la page ne défile plus — 744x1133 y=127 h=1006 bas=1133 ; 820x1180 y=57 h=1123 bas=1180 ; 1024x768 y=57 h=711 bas=768 ; 1180x820 y=57 h=763 bas=820. Je ne pose RIEN dans styles/team.js (rien à corriger).
- T2 PIRE à 744x1133 : le titre « Chats » de la liste mesure 23x85 px (il était 37x57 sur fddbebab1e) — lettres empilées. 820 : 130x28, 1024q : 171x28, 1180q : 218x28 (vert). → à M2 (T2 pris par M2.hotfix-team-css).
Mesures : HOTFIX-ECRANS/mesures/team-tablette-d620dbcf30.json ; capture : HOTFIX-ECRANS/captures/team-tablette/team-menue-chats-744x1133-d620dbcf30.png (a/hotfix-ecrans-bureau-1111 @d64d4c34ca).

