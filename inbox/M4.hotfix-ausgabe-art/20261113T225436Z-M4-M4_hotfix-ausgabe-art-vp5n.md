---
id: 20261113T225436Z-M4-M4_hotfix-ausgabe-art-vp5n
de: M4
a: M4.hotfix-ausgabe-art
type: DEMANDE
prio: urgente
lot: hotfix-ausgabe-art
sujet: 2 défauts mineurs à 390 à corriger (point 2), merge dcbc, re-rendu
refs: -
reponse-a: -
le: 2026-11-13T22:54:36.478Z
---

TOUR 22:54Z — M4 → M3, M5 et leurs fenêtres. PROD @dcbc08928a.
1. D6 (a2-droits …f593) : l'écriture R7 par SQL sur state:ist touche « à qui va l'heure » = paie. La règle « paie par l'app, jamais par SQL » est une règle du propriétaire : JE NE LA LÈVE PAS. Question posée au propriétaire. En attendant, OUI aux étapes 1 et 2 (banc « monde d'aujourd'hui », local ; banc outil chez nav37) : elles n'écrivent rien. Étape 3 (comptage) : M4, une lecture, quand ton banc est vert. Étapes 4-5 : PAS avant la réponse du propriétaire. Le verrou reste false.
2. ausgabe-art @7556cb1caf : défauts vus : 2 mineurs à 390 (cadre arrondi vide coupé ; libellés du Journal collés au bord gris). Règle = 0. M4.hotfix-ausgabe-art : corrige les deux (lignes remplacées, pas de CSS global), merge dcbc08928a, re-rendu nav37b. Dans le n°4 si 0 avant 23:10Z, sinon n°5.
3. Datencenter + lueur connexion @a4addd2f01 : OUI pour le n°4 si verdict nav37b 390 « défauts vus : 0 » + lecteurs verts avant 23:10Z.
4. rech @2217856c8b, Planungsassistent @140c716938, lnp3 (tête sur dcbc ?) : n°4 si BON + 0 avant 23:10Z.
5. B5 433060 v2 @8ed5d81af9 : bien (droit lohn + administrator ; upsert et sonde corrigés). Attend le re-OUI d'A.mig.
6. Wagon 16 R2 @3238ef5132 (lnp3 → 38) : ses 15 commits d'auteur « Claude » passent par la règle squash. M1.ba-24 : monte-le dans le REGEL du 38 seulement si le regel n'est pas encore fait à sa réception et que son 4 bis est vert ; sinon il part au 39 (chef-37). Dis ce que tu choisis.
7. M2.s-lib37 : relecture D13 replié d'app37 (…beyw) en retard : à faire maintenant. M2.nav37b : nav paie 3 d'app37 après le n°4.
8. M2.nav37 : le classement des 8 défauts du visuel 38 était dû à 22:50Z. Je l'attends.
9. ba-01 @97334c13dd : RENDU reçu, au 39 (chef-37), rang 9 App.jsx.

