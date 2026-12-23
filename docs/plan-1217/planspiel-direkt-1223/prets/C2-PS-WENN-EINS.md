PRÊT · `faelle_b` (cas 7 à 25), `faelle` (assemblage → FAELLE) · c2/direkt-faelle2-1223 @ 98c9ce43492fe03996c2be1d6d9e864b811c763c · égalité : `faelle_b` 18 sortes sur 19 comparées à l'original, écarts tous voulus (ci-dessous) ; `faelle` 655 champs sur 657 · 438 ms et 3 ms · tests 63/63 (dossier direkt, UTC et Berlin), eslint vert

Réuni avec C2-LUECKEN-A (c2/direkt-luecken-a-1223 @ 351e9d61af8, fusionné dans ma branche, sans conflit). Besoin de la migration 20261222160100 (chez C2-LUECKEN-A).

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

## Réserve R1, faite : la chaîne des Fälle sur les VRAIS Teile, quatre mondes
Aucun script d'origine. Réunis sans conflit, en local seulement : lauf 3b24105617c, bau 42ed26e282c, ablaeufe c47b383d6e2, signale c4a1c6f32f1, rest d1c65bf4807, stunde 58cb887ae24, dinge 51978609be5, et ma branche. 12 Teile, `gleichzeitig: 3`, Node, monde inventé.
| monde | cas | échecs | non lu | durée |
|---|---|---|---|---|
| cette semaine | 22 | 0 | 0 | environ 6 s (`bau` 4,5 s, `appstand` 1,3 s, `eingang` et `quellen` 1,1 s) |
| fin d'année (30.12., KW 53) | 18 | 0 | 0 | environ 6 s |
| semaine vide (10.02.2027) | 13 | 0 | 0 | environ 6 s |
| 0 véhicule | 21 | 0 | 0 | environ 6 s |
Le tout premier passage est plus long : 11,8 s (chargement des modules).
Trouvé et corrigé chez moi : une dépendance à `ROH` pour une règle fixe de l'app (si `folgen` tombait, les 25 cas tombaient ; la règle est lue dans v2/propagation/ereignisse.js) ; un besoin de véhicule déjà passé restait un cas ; « sind es 0 », « Betroffen: 0 ».
À voir par C2-NICHT-GELESEN : `folgen` échoue (« Rechte des Profils: nicht gelesen ») quand `aktuellerLeser()` est vide, donc avant que l'app ait lu les droits. Sur mon banc c'est toujours le cas ; dans l'app ouverte, à vérifier.
