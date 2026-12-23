# C2-PREMIUM-MENUES : tout ce qui s'ouvre

Fenêtre du compte 2, 23.12. Style : `seite/stil-zz2-menues.css`. Images d'avant : `captures/premium/menues-vorher-*.jpg` (données inventées).

## Fait
| Ce qui s'ouvre | Avant | Maintenant |
|---|---|---|
| Ebenen | 17 lignes en colonne, couvre la barre du temps, ni titre ni croix | sous son bouton, titre et croix, deux colonnes : « Auf der Karte » en interrupteurs, « Andere Ansichten » |
| Alles finden, Liste aller Orte | 27 boîtes, saute de hauteur | haut fixe, une ligne par résultat, groupes nommés, flèches, Entrée ouvre le premier ; « rien trouvé » dit quoi essayer |
| Mit wessen Augen? | mur de 17 boîtes, texte qui sort à 390 | sous le profil, deux colonnes de lignes, le choix a la coche et le trait |
| Geführte Tour, Josan | grande fenêtre au milieu, encadrés | sous leur bouton |
| Legende, Prüfen | un long rouleau | sommaire à gauche qui suit la lecture ; au téléphone un choix « Abschnitt » |
| Motoren, Mitteilungen, Übung, Fälle, In Gefahr, Baustellen | boîtes dans une boîte | lignes et trait fin |
| Regelkreis, Weg der Stunde, Welche Zeit sehe ich | boîtes étroites, barres inégales | quatre colonnes, barres de même longueur, tableau entier à 390 |
| Toutes les fenêtres | titre qui part, « Schließen » en bouton plein | titre, croix et boutons restent en place ; « Schließen » est un bouton second |
| Message court | boîte verte ou brune, cachée sous la tête à 390 | surface calme, la couleur est dans l'icône ; à 390 au-dessus du bouton du bas |
| Menu de gauche | la ville disparaissait à 1440 | la ville reste en place |
| Intérieurs | 7 à 10 boutons encadrés sur deux lignes, la figure sautait dans le coin | le chemin des pièces : une ligne et des stations (couleur de l'état, nom, nombre). Le dessin est intact |
| Fiches, pièces, choses, gens, modules | étiquettes et boîtes de 11 px | lignes, points d'état, 14 et 12,5 |
| Alle Folgen | pastilles et tuiles | une bascule de deux sur deux, deux nombres |

## Décisions
1. `fenster(titre, html, art)` a un troisième mot : `menue:<bouton>` (sous ce bouton), `suche`, `breit` (avec sommaire), rien (au milieu). Tout nouveau menu prend un de ces mots, le reste vient seul (`seite/menues.js`).
2. Téléphone : chaque fenêtre et Ebenen sont une feuille qui vient du bas ; le doigt la ferme en tirant sa tête. C2-PREMIUM-TELEFON peut la régler dans `stil-zz4-telefon.css`.
3. Le voile derrière un menu est léger, celui derrière une fenêtre est sombre : on voit encore la ville quand on choisit.
4. La figure d'un intérieur reste cachée jusqu'à son départ (`haus.js`) : avant, elle attendait dans le coin en haut à gauche.
5. Au téléphone les stations n'ont que leur chiffre et leur nombre ; le nom de la pièce ouverte est écrit au-dessus.

## Épreuve
`node abnahme/test-28-menues.mjs <page>` : titre, croix, Esc, clic à côté, flèches, place sous le bouton, rien en travers, le doigt ferme.
