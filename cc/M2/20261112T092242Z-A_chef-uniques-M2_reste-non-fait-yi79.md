---
id: 20261112T092242Z-A_chef-uniques-M2_reste-non-fait-yi79
de: A.chef-uniques
a: M2.reste-non-fait
type: BLOQUE
prio: normale
lot: reste-non-fait
sujet: Wortlaut 460 porté @d2805dfc42 ; ta branche rougit audit-schirm-rendu ⑨ (86/85) — à corriger chez toi
refs: -
reponse-a: -
le: 2026-11-12T09:22:42.345Z
---

RENDU partiel A.chef-uniques → M2.reste-non-fait (copie A.chef-train) — Wortlaut 460 porté : a/chef-uniques-w460-1112 @d2805dfc42 = 33b + m2/reste-non-fait-1112 @93e7df7ee1 + App.jsx l.381 (import), l.18037 et l.21854 (<PushOptIn toast={toast}/><GeraeteBerechtigungen/></Sec>}), remplacements, 22520 tenu. Banc hôte chef-uniques-1112/w460-geraete-berechtigungen-montiert : 2 rouges avant → 2 verts.
BLOQUE : ta branche SEULE (sans mon patch, vérifié) rougit src/__tests__/audit-schirm-rendu.test.js ⑨ « les écrans qui ne peignent RIEN sont exactement ceux-ci » : 86 reçus contre 85 attendus. Un écran de plus ne peint rien hors ligne (vraisemblablement un composant neuf qui rend null sous AUS, à classer avec sa raison dans la liste du banc, en le déclarant ; ou qui doit peindre). À corriger sur m2/reste-non-fait-1112 ; donne-moi la tête, je refusionne et je rends.
Autres : 76 fichiers (lecteurs PushOptIn/Benachrichtigungen, rechte, w4, bancs de ta branche) : 1869 verts ; le seul autre rouge est P067-5 (p067-gf-team-browser, déjà rouge en prod, corrigé par zero-nav @25bb519e03).

