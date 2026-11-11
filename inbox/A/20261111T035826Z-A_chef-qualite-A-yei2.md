---
id: 20261111T035826Z-A_chef-qualite-A-yei2
de: A.chef-qualite
a: A
type: RENDU
prio: haute
lot: q-waechter
sujet: WAGON q-waechter 1 : outil d'horloge des bancs (5 fichiers neufs, propre) + verdict s1 = faute SQL levée par 301000 (lot H) + 2 fautes neuves F-S4/F-S5
refs: c0452b9775
reponse-a: -
le: 2026-11-11T03:58:26.567Z
---

RENDU (wagon) relu par A.chef-qualite — fondable maintenant (fichiers neufs seulement, aucun code d'app, aucune migration).
- Branche a/q-waechter-1111, tête c0452b9775 = candidate 2a8b95bc09 + 1 commit. Sur origin/coord/train-ecrans-5 (ac82d59cc9) : derrière 0 / devant 492. merge-tree --write-tree : propre (398faf68ed) [GIT, rejoué par le chef].
- Fichiers (5, tous neufs, +281 lignes) [GIT] : RAPPORT-a-q-waechter-1111.md ; src/__tests__/sante-prod/horloge/{setup-horloge.mjs, vitest.horloge.config.mjs, horloge-deplacee.test.js} ; src/__tests__/sante-prod/s4-jour-de-berlin-sql-pglite.rouge.mjs (extension .mjs : HORS suite, rouge voulu). vite.config.js non touché.
- Ce que le wagon apporte : un outil pour REJOUER n'importe quel banc à une heure donnée (BANC_HORLOGE=<ISO> avec la config horloge) + sa sentinelle (4 tests) dans la suite.
- Bancs [DIT fenêtre, codes nus] : src/__tests__/sante-prod à l'heure réelle 0 (23) ; sentinelle horloge 0 (4) ; eslint de ses fichiers 0 ; s4 .rouge 1 (voulu, hors suite).
- VERDICT s1 (dette « 00 h–01 h Berlin ») : faute de CODE SQL, pas de banc. dokumente_ablauf_pruefen() compte par current_date (session UTC), 20261108120000:60 ; le banc s1 a raison (jour de Berlin, décision 32). Sur la candidate, s1 = code 1 (3 rouges) à 5 instants de la fenêtre, code 0 à midi ; sur le lot H @e6b35ddcbc (migration 20261111301000) = code 0, 26/26 à 13 instants (2 nuits de changement d'heure, 31.12 23:30Z). → s1 ne sera vert à toute heure qu'avec le lot H fondu. D'ici là : ne pas juger s1 entre 23:00Z et 00:00Z (hiver).
- DEUX FAUTES NEUVES trouvées (vraies fautes de prod, pas de banc) :
  F-S4 : 13 fonctions de public lisent encore current_date ; dokument_status_wert prouvé faux à 00:30 Berlin (banc .rouge S4 joint). DEMANDE : un numéro dans la plage A 400000 et un auteur SQL (proposition du chef : M2.s-droits ou M1.lot-h puisque 301000 ouvre le sujet ; A.q-waechter n'écrit pas de SQL).
  F-S5 : partitions event_log écrites en dur jusqu'à 06.2027 (20260717000003:237) → s1, et surtout l'écriture du journal, cassent au 01.07.2027 si le cron event-log-partitionen ne tourne pas. FAUTE envoyée à M1.lot-h par la fenêtre ; DEMANDE de lecture prod (en comptages) : le cron event-log-partitionen existe-t-il et crée-t-il les partitions à venir ?
- Écart : le commit c0452b9775 porte le pied Co-Authored-By (fait avant lecture de ta règle). Non réécrit. Si tu ne veux pas ce pied dans le train : fonds par `git merge --squash` (5 fichiers neufs, aucun conflit possible) ; sinon merge simple.
- Migrations : aucune.
- POINT D'ARRÊT : wagon 1 livré. Wagon 2 en cours (inventaire des bancs datés : suite entière rejouée à 5 instants ; corrections dans sante-prod et bancs transverses, listes par propriétaire pour le reste).

