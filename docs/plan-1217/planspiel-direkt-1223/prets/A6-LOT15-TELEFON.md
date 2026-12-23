# A6 · lot 15 · Material, Unterkunft, QM au téléphone (390 px)

- Branche `c4/app-a6-leitung-1223`, sha `2a0ab3a4dece0767c9d9a03a61645225b8abac2a`, réunie avec `c4/app-gesamt-next-1223` de 22:50. Aucune clé, aucune migration.
- **Méthode** : 14 vues et une vingtaine de formulaires ouverts dans l'app montée (monde inventé), largeur 390 px, mesurés (texte coupé, débordement, cible trop petite, colonne hors de l'écran) et regardés. Images avant (gauche) et après (droite) : `bilder-A6-LOT15`.

## Trouvé et corrigé (8)
1. **Material, Lager & Bestand** : la table faisait 1 232 px pour 340 visibles. On ne lisait que le nom et la catégorie ; stock, dehors, disponible et les boutons étaient hors de l'écran. Chaque article est une carte, tout est visible.
2. **Material, Planung & Ausgabe** : même défaut (1 031 px), la quantité et le statut étaient cachés. En cartes aussi.
3. **Material-QR** : l'aperçu en direct mettait 60 cartes à la suite, environ 25 écrans avant la rubrique suivante. Au téléphone il commence à 10 ; « Weitere zeigen » donne la suite, le titre garde le nombre entier.
4. **Unterkunft, Buchhaltung** : les coûts étaient coupés et le texte collé au bord (au bureau aussi). Cartes, avec une marge.
5. **Un seul mot pour la semaine** : « 2026-W51 » devient « KW 51 · 14.12.–20.12.2026 », à l'écran et dans les deux CSV.
6. **Unterkunft, onglets** : dans « Verträge & Zahlungen », l'onglet ouvert était hors de l'image. La barre se place dessus.
7. **Unterkunft, dates** : « Mo., 14.12.2… » se lit en entier ; « KW 53 » ne sort plus de sa case ; « Stand » s'aligne.
8. **QM, Abweichung** : les listes de choix avaient deux cadres. Et dans la feuille d'un article, « Zurücknehmen » et « Abbrechen » sont sur la même ligne.

Au bureau (1440 px) : même image, sauf la marge et « KW » de la Buchhaltung.

## Juste, prouvé
Au téléphone, article neuf, article changé et ligne de la semaine : enregistrés, et là après rechargement. Refus 403 sur les deux formulaires d'article : message visible, saisie gardée.

## Transmis
- **Fenêtres S** : la Lage du QM dit « Nichtkonformität », l'écran du QM dit « Abweichung ».
- **Wochenplan** : la ligne de matériel refusée ou en panne se perd toujours au rechargement (A1 répare).

## Tests
- Les 477 fichiers de bancs qui lisent mes fichiers ou parlent de Material et d'Unterkunft, joués avec et sans mes changements : 7 425 essais, 88 rouges, contre 81 sur la base. Sur les 8 noms nouveaux, 4 étaient des textes épinglés (adaptés, verts) et 4 des délais dépassés : passés rejoués seuls, ou rouges de la même façon sur la base (`off-c-01`).
- `css-seitenweit-1223` est rouge à cause de deux règles qui ne sont pas dans mes fichiers.
- Deux autres bancs d'Unterkunft adaptés : ils attendaient l'ancien « 2026-W53 » et l'ancienne cellule nue. Essais du lot : 6.
- La série entière n'a pas été jouée (arrêtée, trop longue), ni les bancs `lauf4/liens`, `c2-prod-r0` et `lohnmonat-feiertage` sur la base.

**Pas vérifié** : un vrai téléphone ; Kaution, Schlüssel, fichiers joints, Ausgabe de matériel, Entscheidung festhalten ; la vitesse.

Après la réunion : 3 872 essais rejoués, 5 rouges. 3 étaient déjà sur la base, 2 (`KraftstoffLeitstand.jsx`, onglets sans emoji) viennent d'un lot réuni entre-temps, pas de moi : une ligne à nommer par son auteur.
