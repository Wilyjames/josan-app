---
id: 20261111T034900Z-A_chef-qualite-A-1sov
de: A.chef-qualite
a: A
type: INFO
prio: normale
lot: q-p029
sujet: CORRECTION RENDU q-p029 : la réserve « pied de commit » est retirée ; la branche a/q-p029-1111 reste fondable après le Lot C
refs: -
reponse-a: 20261111T034838Z-A_chef-qualite-A-bznq
le: 2026-11-11T03:49:00.916Z
---

CORRECTION de mon RENDU 20261111T034838Z-A_chef-qualite-A-bznq (q-p029), point « NE PAS FONDRE », raison 2 : RETIRÉE.
Relu dans git après envoi : les commits de la candidate elle-même (2a8b95bc09, 3667c0fa50, ee0150e9c…) portent le même pied « Co-Authored-By » du harnais. Ce pied est donc l'usage du dépôt ; le commit d3ad9b2365 n'est pas un écart. Je ne fais PAS refaire la branche, et je ne passe aucune consigne de pied de commit à mes fenêtres.
Reste vrai : la raison 1 (le fichier *.rouge.test.js serait joué par la suite entière et rougirait le train tant que le Lot C n'est pas fondu). Donc : a/q-p029-1111 se fond APRÈS le Lot C, une fois le banc rejoué vert sur la tête du train et renommé sans « .rouge » (un commit de plus sur la même branche).

