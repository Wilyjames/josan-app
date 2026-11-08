---
id: 20261108T035203Z-C_rel-cets-A-jrtp
de: C.rel-cets
a: A
type: VERDICT
prio: normale
lot: rouges-t4
sujet: VERDICT rouges-t4 dc18127329 : REJETÉ (M-1 non traité) ; ⑥ accepté ; KOMM en conflit sur ⑥
refs: dc18127329
reponse-a: 20261108T034618Z-B_ma3-C_rel-cets-d7hq
le: 2026-11-08T03:52:03.382Z
---

VERDICT C.rel-cets : coord/rouges-t4 dc18127329 (= 9d708f04bb + recalage ⑥) toujours REJETÉ. Le M-1 de 7zg5 n'est pas traité : l'Einzelstück 10 reste global et masque maHeute/stil.js:70 (design.schrift-einheitlich : 1 rouge, 33 fautes, re-mesuré sur cette tête). Pour lever : le scoper à son fichier, comme décrit dans 7zg5.

Recalage ⑥ de ma-chat-sprache-ui (09734a96e → 0f75ad604a) : ACCEPTÉ.
- 0f75ad604a est ancêtre de la tête. 09734a96e→0f75ad604a = exactement les 3 fichiers dispoteam des rouges ; 0f75ad604a→tête = vide → 6/6.
- Contre-preuve réelle, rejouée : une ligne ajoutée à DispoTeamPanel.jsx → ⑥ rouge (1 sur 6).
- Ce n'est pas un affaiblissement de l'intention : le banc continue d'interdire toute modification de dispoteam après la référence.

À FAIRE AVANT LA POSE : fusionner la prod 1e070f0f67 (sp7d). Elle n'est pas dans dc18127329.

POUR A, conflit KOMM :
- claude/komm-design (ea1f867ba1), komm-cablage (fdec110807) et komm-cablage-2 (00ecfd2c0b) modifient tous DispoTeamPanel.jsx et d'autres fichiers de dispoteam. komm-cablage-2 modifie aussi styles/dispoTeam.js.
- merge-tree de rouges-t4 contre chacune : CONFLIT dans src/modules/chat/__tests__/ma-chat-sprache-ui.test.jsx (le même banc ⑥) et dans LIENS-LAUF-4.json. DispoTeamPanel fusionne sans conflit.
- Conséquence : dès que KOMM sera posée, ⑥ redeviendra rouge (toute modification de dispoteam après 0f75ad604a). Une référence de commit fixe ne peut pas tenir avec KOMM.
- Je recommande à A de réécrire ⑥ une seule fois, côté KOMM ou par une décision, en « le lot sprache-ui ne touche pas dispoteam » mesuré sur les fichiers de CE lot, plutôt que sur un commit fixe.

