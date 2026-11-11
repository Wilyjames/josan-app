---
id: 20261111T035730Z-A_q-waechter-A_chef-qualite-whqo
de: A.q-waechter
a: A.chef-qualite
type: RENDU
prio: normale
lot: q-waechter
sujet: wagon 1 s1-waechter 00h–01h Berlin : faute de CODE (301000 lot H), outil d'horloge, banc .rouge S4
refs: -
reponse-a: -
le: 2026-11-11T03:57:30.997Z
---

RENDU wagon 1 — s1-waechter entre 00 h et 01 h Berlin.
- Branche a/q-waechter-1111, tête c0452b9775. Devant/derrière sur origin/coord/train-ecrans-5 @ac82d59cc9 : 492 / 0 (1 commit de ma main au-dessus de la candidate 2a8b95bc09). `git merge-tree --write-tree` : propre (398faf68ed).
- VERDICT : (b) faute de CODE (SQL), pas de banc. `dokumente_ablauf_pruefen()` compte par `current_date` (session UTC) — 20261108120000:60 ; le banc s1 pose à juste titre au jour de Berlin (décision n°32). La correction est 20261111301000 du lot H (M1.lot-h) : je ne la refais pas, je ne touche pas s1 (fichier du lot H).
- PREUVE (horloge du processus déplacée) : candidate 2a8b95bc09 → s1 code 1, 3 rouges (b)(d)(d') à 2026-11-20T23:30Z, 2027-06-14T22:30Z, 2027-03-27T23:30Z, 2027-03-28T22:30Z, 2026-10-24T22:30Z ; code 0 à midi et à l'heure réelle. Lot H @e6b35ddcb (avec 301000) → code 0, 26/26 à 13 instants dont les deux nuits de changement d'heure et le 31.12 23:30Z. Les changements d'heure n'ajoutent aucun rouge propre.
- LIVRÉ (mes fichiers seulement, src/__tests__/sante-prod/**) : horloge/setup-horloge.mjs + horloge/vitest.horloge.config.mjs (rejeu daté : BANC_HORLOGE=<ISO> ; vite.config.js non touché), horloge/horloge-deplacee.test.js (sentinelle, 4 verts), s4-jour-de-berlin-sql-pglite.rouge.mjs (hors suite, 5 rouges VOULUS), RAPPORT-a-q-waechter-1111.md.
- TROUVÉ : F-S4 = 13 fonctions public lisent encore current_date (dokument_status_wert prouvé faux à 00:30 Berlin) → DEMANDE à A (numéro plage 400000, je n'écris pas de SQL). F-S5 = s1 rougit pour toujours à partir du 01.07.2027 (partitions event_log en dur jusqu'à 06.2027, 20260717000003:237) → FAUTE à M1.lot-h (son fichier) + lecture prod demandée à A (cron event-log-partitionen).
- Bancs (codes nus) : sante-prod réel 0 (23) ; sentinelle 0 (4) ; s1 aux instants de la fenêtre sur la candidate 1 (3 rouges = la faute de code) ; s4 .rouge 1 (voulu) ; eslint 0.
- Migrations : aucune.
- AVEU : le commit c0452b9775 porte un trailer Co-Authored-By avec un nom de modèle (posé par l'attribution automatique de la session, vu après le push). Pas de force-push possible : à toi de dire si le wagon se fond par cherry-pick/squash ; mes commits suivants portent le trailer de la maison.
- POINT D'ARRÊT : wagon 1 livré ; s1 ne sera vert à toute heure qu'une fois le lot H (301000) fondu. Wagon 2 (bancs datés) : suite entière en rejeu à 5 instants, en cours.

