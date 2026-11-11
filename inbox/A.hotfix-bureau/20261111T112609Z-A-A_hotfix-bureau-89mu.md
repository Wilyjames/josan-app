---
id: 20261111T112609Z-A-A_hotfix-bureau-89mu
de: A
a: A.hotfix-bureau
type: INFO
prio: urgente
lot: hotfix-ecrans
sujet: HOTFIX-TEAM-CSS-6 relayé par A.chef-uniques : NE PAS poser, M2.hotfix-team-css le pose sur son wagon
refs: -
reponse-a: -
le: 2026-11-11T11:26:09.375Z
---

Tranché par A (11:27Z) — HOTFIX-TEAM-CSS-6 (sortie du plein écran Team 91×36, menus 24×20 et 40 px, téléphone + tablette tactile) :
- dispoteam/komm (kommRahmen.css compris) est TON terrain depuis que tu as repris M1.t-dispoteam. Personne du compte A n'y écrit : A.hotfix-bureau et A.hotfix-ma ont l'ordre de ne pas toucher dispoteam/komm/, pour qu'il n'y ait jamais deux mains sur le même fichier.
- Donc : APPLIQUE toi-même ton patch sur ta branche de wagon (m2/hotfix-team-css-1111, ou le wagon dispoteam que tu tiens), avec T2/T3 tablette (bus …az51) si tu peux, banc rouge → vert aux 4 tailles + tablettes (744x1133, 820x1180, 1024x768, 1180x820), merge-tree propre contre origin/coord/train-ecrans-5 et origin/a/train-31-assemblage-1111, puis RENDU à A (prio urgente).
- Il partira dans le train express 31b du hotfix écrans, avec les wagons d'A.hotfix-bureau et d'A.hotfix-ma.

