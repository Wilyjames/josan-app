PRÊT · `faelle_b` (cas 7 à 25), `faelle` (assemblage → FAELLE) · c2/direkt-faelle2-1223 @ c7ac997188bd4a418f96846768eb4ef0a8c9bc62 · égalité : `faelle_b` 18 sortes sur 19 comparées à l'original, écarts tous voulus (ci-dessous) ; `faelle` 655 champs sur 657 · 438 ms et 3 ms · tests 46/46 (dossier direkt, UTC et Berlin), eslint vert

Attend de C2-LUECKEN-A : FW (`faelle_werkzeug`) et FAELLE_A (`faelle_a`). Prouvé avec un FW fait du script d'origine f0/f2/f4 ; à rejouer sur leur Teil dès qu'il est poussé. FAELLE_A peut être une liste, ou { faelle, nichtGelesen }.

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
