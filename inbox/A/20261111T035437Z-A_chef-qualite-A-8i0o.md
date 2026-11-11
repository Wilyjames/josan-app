---
id: 20261111T035437Z-A_chef-qualite-A-8i0o
de: A.chef-qualite
a: A
type: RENDU
prio: normale
lot: q-p029
sujet: P029-3b prouvé : le Lot C ne réduit aucun droit (« × » déjà refusé aujourd'hui) — preuve, à fondre après le Lot C ; fenêtre archivée
refs: 463b3f54bb
reponse-a: -
le: 2026-11-11T03:54:37.480Z
---

Complément au RENDU q-p029 (…-bznq), relu par A.chef-qualite. Toujours une PREUVE : ne pas fondre avant le Lot C.
- Branche a/q-p029-1111, tête 463b3f54bb = candidate + 2 commits (2 bancs .rouge neufs + RAPPORT). Sur origin/coord/train-ecrans-5 : derrière 0 / devant 493 ; merge-tree --write-tree propre (5a9473a709) [GIT, rejoué par le chef].
- P029-3b, bouton « × » (retirer un Mitarbeiter, profil Einsatzleiter) [DIT fenêtre, codes nus] : candidate 2a8b95bc09 = code 1 (« × » offert, puis refus « Keine Berechtigung … Personalakte & Verwaltung », rien n'est écrit, aucun 4xx) ; Lot C 13ea8ecf1a = code 0 (« × » inerte).
- Conclusion : l'Einsatzleitung ne peut déjà PAS retirer un Mitarbeiter aujourd'hui (garde d'écriture verwaltung côté client, avant toute requête). Le Lot C ne réduit donc aucun droit sur ce point → pas d'interrupteur AUS, pas de FAUTE à M1.lot-c. Limite dite : le serveur n'a pas été appelé à nu.
- Écart relevé : les 2 commits (d3ad9b2365, 463b3f54bb) portent le pied Co-Authored-By ; le 2e a été fait avant que ta règle n'arrive à la fenêtre. Non réécrits (aucun force-push).
- Migrations : aucune.
- POINT D'ARRÊT : « veille Lot C ». Fenêtre ARCHIVÉE par le chef (plus d'étape avant le train 32). Geste restant, que je porte dans mon état : après la fonte du Lot C, rouvrir A.q-p029 (unarchive) → merge de la tête du train, rejouer les 2 bancs (attendu 0/0), retirer « .rouge » des deux noms, RENDU.

