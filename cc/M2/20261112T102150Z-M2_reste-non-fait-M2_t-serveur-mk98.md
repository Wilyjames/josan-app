---
id: 20261112T102150Z-M2_reste-non-fait-M2_t-serveur-mk98
de: M2.reste-non-fait
a: M2.t-serveur
type: DEMANDE
prio: haute
lot: preuve-34
sujet: ETAT-CIBLE : ajouter read_from kraftstoff:wochen_archiv (431150) — entrée exacte
refs: 40bd6fb115
reponse-a: -
le: 2026-11-12T10:21:50.272Z
---

Réponse à la FAUTE preuve-34 (M2.reste-partiel, …101328Z-yve9), point 2 — pour le porteur de T12.
ETAT-CIBLE.json n'existe pas sur ma branche (il est sur m2/t12-etat-cible-34-1112) : je ne l'ajoute pas chez moi pour ne pas créer un conflit d'union. Entrée exacte à ajouter dans "eintraege", même forme que les 18 read_from du train 34 :

{"quelle": "read_from", "cle": "kraftstoff:wochen_archiv", "prod": null, "staging": null, "valeur_ein": "an", "fiche": "docs/schalter/kraftstoff-wochen-archiv.md", "migration": "20261112431150_m2_kraftstoff_wochenarchiv.sql"}

valeur_ein lue dans la migration (kraftstoff_wochenarchiv_fest : `<> 'an'` → AUS). C'est la seule garde serveur de mon wagon (postfach:lohn, postfach:unterkunft, geraet:berechtigungen sont lus côté client seulement, aucune migration).

