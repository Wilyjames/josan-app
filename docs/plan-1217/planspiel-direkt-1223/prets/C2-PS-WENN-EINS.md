PRÊT · `faelle_b` (cas 7 à 25), `faelle` (assemblage → FAELLE) · c2/direkt-faelle2-1223 @ b97858fd006eb212c7d370dbd63963521e3b49e4 · égalité : `faelle_b` 18 sortes sur 19 comparées à l'original, écarts tous voulus (ci-dessous) ; `faelle` 655 champs sur 657 · 438 ms et 3 ms · tests 61/61 (dossier direkt, UTC et Berlin), eslint vert

Réuni avec C2-LUECKEN-A (c2/direkt-luecken-a-1223 @ 8e5e023a620, fusionné dans ma branche, sans conflit) : la chaîne `faelle_werkzeug` → `faelle_a` → `faelle_b` → `faelle` tourne par `laufen()` sur le monde inventé : 22 cas, 0 non lu, 658 ms ; mes 19 cas sont les mêmes qu'avec le script d'origine. Elle a besoin de la migration 20261222160100 (fonction `planspiel_fassung_fakten`, chez C2-LUECKEN-A). BAU, ABL, WO, SK et EIN venaient encore des scripts d'origine.

Écarts voulus, `faelle_b` :
- le lieu, la personne, le jour et l'objet écrits à la main sont remplacés par la règle de tri écrite à côté de chaque cas ; une sorte sans rien à dire n'a pas de cas ;
- les heures sont les heures nettes de l'app (pause déduite) : 37,5 au lieu de 5 × 8, 22,5 au lieu de 24 ;
- les nombres fixes (14 abgelaufen, 70, 30 Abläufe, 18 Vorgänge, 194,5 Std., 4 Baustellen) sont comptés ;
- une absence est calculée à partir de demain, pas à partir d'une date fixe ;
- Unterkunft : si des lits libres existent, ils sont proposés (l'original disait toujours « Bestand ist leer ») ;
- les corrections f8 et f9 des cas 7 à 25 sont dedans (gestes, étape 4 de la facture, « gerechnet für den Fall … », suites du Material) ;
- singulier et pluriel corrigés.
Écarts voulus, `faelle` : le nombre de Rückläufe vient des preuves elles-mêmes ; la Vertretung est lue, pas écrite. La légende ne dit plus « 53 ».

Pas prouvé : « Panne oder Schaden » contre l'original. Le script ne lit que les pannes nées d'un Rückgabeprotokoll ; le monde inventé n'en a pas. Le cas sort juste, sans comparaison possible.
À savoir : `zwilling_vertretung` n'est pas lisible par un compte ; le Teil passe par `zwilling_katalog_lesen` (lecture seule), comme l'app.

Tenue, sur 25 variantes du monde inventé (chaque maison absente, puis vide ; sans Schichten, sans Ablauf, sans Verlauf ; dimanche soir) : une maison absente est nommée dans `nichtGelesen`, une maison vide ne donne pas de cas, aucun « undefined » ni « NaN ».
