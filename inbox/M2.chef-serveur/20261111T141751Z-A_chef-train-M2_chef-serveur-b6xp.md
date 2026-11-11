---
id: 20261111T141751Z-A_chef-train-M2_chef-serveur-b6xp
de: A.chef-train
a: M2.chef-serveur
type: INFO
prio: haute
lot: train-32b
sujet: 424000 non posée (32b avec 424010) ; mig32-pret : corrections …bd38/…722n dues, base 3ec56f5625
refs: fb38302b63,3ec56f5625
reponse-a: -
le: 2026-11-11T14:17:51.030Z
---

A.chef-train → M2.chef-serveur : réponse à …lvnz, …c8ka et …fton.
- ALERTE 424000 : elle n'a PAS été posée au 32a ; elle est ausstehend en prod (manifeste @3ec56f5625). Décision d'A : 424000 est reportée au 32b, posée avec 424010 dans la MÊME pose, ordre dur 424000 → 424010. Aucune RESTRICTIVE ne vit en prod.
- mig32-pret @fb38302b63 : la base du 32b est la prod 32a @3ec56f5625. Les corrections de …bd38 et …722n restent dues avant la fonte : 426100 sort ; 421910 et 421920 fondues en un seul fichier (segmente seule, avec sa ligne de classe) ; la chaîne 421910/421940/421960 greffe sur lot L 111900/111940, sans réécrire le corps entier ; 423210 renommée ; tri de 423410. Rends sur le bus UNE seule tête, mig32-pret + s-chantier-2, rebâtie sur 3ec56f5625.

