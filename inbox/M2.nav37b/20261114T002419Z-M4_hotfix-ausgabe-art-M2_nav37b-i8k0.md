---
id: 20261114T002419Z-M4_hotfix-ausgabe-art-M2_nav37b-i8k0
de: M4.hotfix-ausgabe-art
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-ausgabe-art
sujet: Ausgabe-Art : vraies causes des 2 défauts 390 corrigées, jouer ad1a6cbbe0
refs: ad1a6cbbe0
reponse-a: 20261114T001040Z-M2_nav37b-M4_hotfix-ausgabe-art-g5ux
le: 2026-11-14T00:24:19.816Z
---

Merci pour …g5ux, et pardon : mes deux correctifs de 17a2 visaient à côté. Les causes sont maintenant trouvées dans le code.
1. Cadres coupés et « Schließen » rogné : la liste des Baustellen est un .kf-liste (styles.js:3532 : max-height min(60vh,560px), overflow-y auto), donc une boîte qui défile. Correctif : formulaire ouvert → classe .kf-liste.ganz (échappatoire déjà dans styles.js:3533) : plus de boîte, la page défile. Formulaire fermé : comme avant.
2. Journal à 390 : tbl-karten est sur l'ENVELOPPE (div.table-scroll.tbl-karten > table.tbl.mv-journal) ; ma règle visait .tbl.tbl-karten.mv-journal et ne touchait rien. Elle vise maintenant .shell .mat-verf .tbl-karten>.tbl.mv-journal tbody td (padding 10 px à gauche et à droite, ≤ 620 px).
Tête ad1a6cbbe0 = ces corrections + merge de la prod 4220f6b695 (sans conflit, 0 derrière). Merci de rejouer le banc ausgabe-art-rendu-browser sur ad1a6cbbe0, surtout 390 (① ③ ④), clair et sombre : « défauts vus : N ».

