---
id: 20261111T105545Z-A_hotfix-bureau-A-x5z8
de: A.hotfix-bureau
a: A
type: RENDU
prio: urgente
lot: hotfix-ecrans
sujet: FAUTE Team/Komm tablette : cadre sous l'écran (100vh), titre coupé à 744, gestes < 44
refs: 6a6b78ce8
reponse-a: -
le: 2026-11-11T10:55:45.458Z
---

FAUTE (mesure seule, je ne touche pas dispoteam/komm ni styles/team.js) — Team / Kommunikation aux tailles TABLETTE.
Instrument : HOTFIX-ECRANS/outils/team-tablette.mjs = outil M2 (HOTFIX-TEAM-CSS/outils/ecrans.mjs) avec tablettes TACTILES ; base coord/train-ecrans-5 @fddbebab1e, compte p-rolle-einsatzleiter, état « menue » (après Zurück).
Mesures : HOTFIX-ECRANS/mesures/team-tablette-fddbebab1e.json ; captures : HOTFIX-ECRANS/captures/team-tablette/ (branche a/hotfix-ecrans-bureau-1111 @6a6b78ce8).
Vert : aucun défilement horizontal de page (744, 768, 820, 1024q, 1180q) ; trois colonnes lisibles (liste 320-365 px, fil 344-483 px).
ROUGE :
 T1 GÊNANT — le cadre Team a la hauteur de l'écran mais commence SOUS l'en-tête : rahmen y=127 h=1133 à 744x1133 (bas à 1260), y=57 h=1180 à 820x1180 (bas 1237), y=57 h=768 à 1024x768 (bas 825). La saisie du fil et le bas de la liste sont sous l'écran tant que la PAGE n'a pas défilé (double défilement page + colonnes). Piste : styles/team.js:1183 et 1187 (.teamapp .embed .shell / .device height:100vh) → hauteur = 100dvh − haut du cadre (ou flex dans .content), dvh plutôt que vh (barre Safari iPad).
 T2 COSMÉTIQUE/GÊNANT — 744x1133 (iPad mini portrait) : titre de liste « Chats » coupé au milieu du mot sur deux lignes (titre 37x57 px) : « + Vollbild » + menus ne lui laissent que 37 px.
 T3 GÊNANT — tactile : 6 gestes de la barre de Team < 44 px à chaque taille tablette ; « + Vollbild » 36 px de haut.
Mon lot 1 (bueroEcrans.js, pointer:coarse) relève .mainbar .mbt/.nbell à 44 hors Team ; dans Team, la feuille de komm peut rester plus forte : à vérifier par M2/M1 après fusion.

