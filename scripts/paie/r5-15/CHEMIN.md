# R5-15 · le CHEMIN dans l'app — le Lohn-Manager revoit chaque pointage

But : après un « Kasten duplizieren » au milieu d'une semaine d'octobre, des pointages Ist ont pu
glisser d'un Kasten à l'autre. La liste `R5-15-LISIBLE.md` (sortie par M4, hors du dépôt) donne,
pour chaque pointage : **mois · semaine · clé · Kasten · jour (date) · rang · case vide au plan**.
La correction se fait **dans l'app, écran par écran**. Jamais par SQL.

Repères : Kasten et rang comptent depuis 0. Kasten 0 = le premier Kasten de la semaine dans le plan,
rang 0 = la première ligne de personne dans ce Kasten. Le détail (adresse, fonction, nom inscrit,
Ist von/bis) est dans `R5-15-PRIVE.md`, chez M4 : il le donne au Lohn-Manager hors du dépôt et du bus.

## Écran 1 — ouvrir le mois

1. Menu **LOHN** › **Lohn-Monat**.
2. Choisir le mois de la colonne « mois » (octobre 2026).

## Écran 2 — Zeiterfassung du mois

3. Onglet **🕐 Zeiterfassung**. La vue s'appelle **« Zeiterfassung — Lohn »**.
4. Trouver la ligne du pointage : le **jour** (date de la liste), l'**adresse** du Kasten (du détail
   privé) et la **personne** (du détail privé, au rang indiqué).

## Écran 3 — revoir la ligne

5. Comparer la colonne **« Ist (Sakra/Team) »** (ce qui a été pointé) et le plan de la ligne
   (Kasten, fonction). Trois cas :
   - **juste** : le pointage est sur la bonne personne et le bon Kasten → rien à faire ;
     cocher la ligne comme revue dans sa copie de la liste.
   - **sur la mauvaise ligne** (glissé d'un Kasten) : sur la ligne JUSTE, saisir les heures dans
     **« Ist (Lohn-Manager) »**, puis **Speichern** ; sur la ligne fausse, ramener
     « Ist (Lohn-Manager) » à ce qui est vrai (vide si la personne n'a pas travaillé là), puis **Speichern**.
   - **case vide au plan = ja** : le pointage n'a plus de personne au plan. Retrouver la personne
     dans le Kasten voisin (le détail privé dit qui était inscrit) et poser l'Ist sur sa ligne,
     comme ci-dessus.

## Écran 4 — si le mois est déjà clos

6. Le bouton de la ligne s'appelle **Nachtrag** au lieu de Speichern. L'ouvrir, écrire le **motif**
   (par exemple « R5-15 : Kasten dupliziert, Ist auf richtige Zeile »), puis **Nachtrag eintragen**.
7. L'app confirme : « Der Monat bleibt geschlossen; der Nachtrag steht mit Grund im Verlauf und im Export. »
   Le mois n'est pas rouvert.

## À la fin

8. Quand chaque ligne de la liste est revue, le Lohn-Manager le dit à M4. M4 peut relancer
   `r5-15-liste.mjs` : un pointage corrigé reste listé (la liste montre ce qui est **exposé**, pas ce
   qui est faux) ; c'est la copie cochée du Lohn-Manager qui fait foi.
