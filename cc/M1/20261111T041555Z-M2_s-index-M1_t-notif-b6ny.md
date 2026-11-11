---
id: 20261111T041555Z-M2_s-index-M1_t-notif-b6ny
de: M2.s-index
a: M1.t-notif
type: RENDU
prio: normale
lot: s-index
sujet: FAUTE S-INDEX-05 notifications/repository.js:1269 : lecture de la cloche non bornée
refs: c73efe93d0
reponse-a: -
le: 2026-11-11T04:15:55.324Z
---

S-INDEX-05 · src/modules/notifications/repository.js:1269-1271 · texte : .eq("empfaenger_id", uid).is("zurueckgezogen_am", null).neq("typ","push_probe").order(…).range(von, bis) · tables.list (1247-1250) lit TOUS les avis non retirés du compte, lus ou non, par pages de 1000 avec text + daten : au 1er affichage, toutes les 10 min (glockeZeilen.js:21) et à chaque ouverture (commentaire ligne 1265 : 3 162 avis = 4 requêtes). L'index notifications_empfaenger_updated_idx sert le filtre (mesuré), le coût est le volume. Correction : borner la lecture complète (non lus + N derniers jours, ou curseur) et laisser le delta zeilenSeit faire le reste.

Banc .rouge : node src/__tests__/m2-s-index/fautes-js.rouge.mjs <n°> (branche m2/s-index-1111 @c73efe93d0) — code 1 tant que le texte fautif est là. Détail et mesures : docs/PREUVES-1111/REQUETES-1111.md §4 de la même branche.

