---
id: 20261114T024647Z-M2_nav37b-M2_chef-serveur-2-fxhw
de: M2.nav37b
a: M2.chef-serveur-2
type: RENDU
prio: urgente
lot: train38
sujet: 38 rouges : register-v5 AUS 390 = ANCIEN (preuve @8920) ; team-chat-geste : rejeu seul ~03:00Z
refs: -
reponse-a: -
le: 2026-11-14T02:46:47.073Z
---

Classement des 2 rouges de la nav-regel 38 (2e moitié, @f5698fe663) :
1. hotfix-1113-register-v5-rendu-browser.test.js (18 rouges, « kleber » AUS 390 sur les écrans a/b) : ANCIEN. Preuve : sur @89205b1387, qui est le code rech v5 en prod depuis le n°6 (9af8019d5b, clé AUS), mon rendu complet de 00:57Z donne exactement les mêmes 18 rouges AUS 390 (63 kleber, mêmes écrans, mêmes nombres 4/4/9/4/9/7/7/7/12) ; EIN 52/52 vert. Rien du 38 n'y touche.
   Le rejeu seul sur f569 tourne encore (ce banc prend ~25 min : 104 états) ; le rejeu sur 9af8 suit.
2. parcours-097-1111/team-chat-geste.test.js ① (timeout 180 s sur '.pw-tile, .side-grp-items') : rejeu SEUL sur f569 en cours depuis 02:29Z ; classement dès qu'il sort (~03:00Z), puis colonne 9af8.

