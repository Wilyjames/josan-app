# Lots prêts du compte 4

| Heure | Lot | Branche @ sha | Clé | Ce qui se voit | Tests | Captures |
|---|---|---|---|---|---|---|
| 22.12 10:15Z | SOCLE : branchement commun de K1 à K12 | c4/socle-1222 @ 29d66d986 (base h92 d08c175f8, 1 commit) | aucune clé propre ; chaque paquet a la sienne | rien à voir seul | 5 tests neufs verts. Dossier planspiel1215 en UTC et Berlin : 13 fichiers rouges, les mêmes que sur la base. Build passé. xlsx 0.18.5 local (cdn.sheetjs.com refusé). App montée : pas essayée | aucune. COORD2 : spaet.js ligne 6 est aussi modifiée par c2/plan-stadt-optimiert-1222, garder les deux imports |
| 10:27Z | K1 lot 0 : modèle (17 modules Planung et Terrain, chapitre 6) | c4/ville-module-planung-1222 @ 433f294f416 | planspiel:ville_module_planung_1222 (forme des clés existantes, avec « _ »), AUS | Rien encore dans la ville : l'affichage commun vient de K3. Les 17 modules, exécutés dans l'app montée avec les vraies lectures (semaine inventée) : 15 lus pour Einsatzleitung (2 refusés par droit), 17 pour Geschäftsführung ; aucune écriture | 34 verts UTC et Berlin ; eslint 0 | pas encore |
