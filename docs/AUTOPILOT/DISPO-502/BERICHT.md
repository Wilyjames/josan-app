# Wortlaut 502 : au téléphone, les panneaux de la Dispo du Wochenplan vont en haut

Mesuré le 08.10.2026, branche w502-dispo-oben, Vite local sur le port 5264, harnais `?dev=dispo`, première tuile de profil qui porte le Wochenplan (Geschäftsführer, démo KW 41), Chrome headless par `scripts/handbuch/dispo-502-messen.mjs`, facteur 3, clair et sombre. Les chiffres sont dans `messung.json`, les captures à côté.

## L'ordre de le propriétaire

« Qui t a demander de mettre ceci en bas du plannung  dans la version mobile? Ca doit etre en haut du tel » (08.10.2026, 10 h 45, deux captures du téléphone). Les clauses 338, 344 et 348 le disaient déjà. Le lot 474 avait rangé au téléphone : Nur-Lesen, recherche, grille, gestes de la semaine, rangée des dépliants.

## L'ordre retenu au téléphone en portrait

Nur-Lesen (quand il y en a un), les gestes de la semaine, la rangée des dépliants (repliés, une ligne de 48 px chacun, la bande « Josan denkt mit » dedans), la recherche et ses filtres (collés à la grille qu'ils filtrent), la grille et ce qui s'ouvre sous elle. Le bureau ne bouge pas. Source unique : `src/lib/planung/dispoReihenfolge.js`.

## La hauteur du haut de la grille (barre des jours, `.wm`), en px de page

| Fenêtre | Avant 474 | Après 474 | Après 502 | En écrans (502) |
|---|---|---|---|---|
| 375 x 812 | 2 723 px | 341 px | 1 203 px | 1,48 |
| 412 x 915 | 2 604 px | 341 px | 1 111 px | 1,21 |

Les valeurs « avant 474 » et « après 474 » viennent de `docs/AUTOPILOT/RESPONSIVE-474/RELEVE.md`. Clair et sombre donnent les mêmes hauteurs.

Ce qui vit au-dessus de la grille à 375 x 812 : la tête de l'app et la barre de la semaine (collantes), le fil d'Ariane, les gestes de la semaine (+ Baustelle, Woche kopieren, Drucken, Plan als PDF, Excel, le compte des confirmations, la date et + Woche) jusqu'à 539 px, puis la rangée des dépliants, 11 lignes en démo (Josan denkt mit, Planungsqualität, Entfernungs-Matrix, Planungsassistent, Reihenfolge, Fahrten, Optimierbar, Unterkunft-Fälle, Plan / Ist, Kosten, Frage an Josan), 530 px, aucune ouverte, puis les filtres à 1 081 px.

## Décision (456)

La clause 502 veut la grille dans le premier écran et demi, les dépliants repliés. Mesuré : 1,48 écran à 375 x 812, 1,21 à 412 x 915. C'est dans la borne. La ligne reste donc à 48 px (la cible du pouce de la maison, clauses 443 et 444) et il n'y a pas de geste « Zum Plan ». Motif : une rangée de 40 px gagnerait 88 px sur onze lignes en rognant la cible du pouce sous 44 px, et un raccourci vers la grille ferait sauter ce que le propriétaire veut voir en premier. Si une semaine réelle porte les treize lignes (Zwilling et Saat en plus), la rangée fait 626 px et la grille arrive vers 1 300 px à 375 x 812, un écran et six dixièmes : encore un seul défilement du pouce. Ce qui pèse le plus au-dessus de la grille n'est pas la rangée mais les gestes de la semaine (390 px) ; les replier serait un autre lot, que le propriétaire n'a pas demandé.

## Ce qui suit l'ordre

Le banc `src/__tests__/wortlaut-474-portrait.test.js` (test ①) lit le nouvel ordre. Le registre P5 `src/diagnose/schirme-nach-abbildung.json` (écran `telefon-hochformat-474`, recette `hoch474-wochenplan-reihe`) et son écrivain `scripts/v10/register-schirme-p5.mjs` décrivent la rangée avant la grille. La sonde `scripts/handbuch/responsive-474-messen.mjs` ne compte plus la rangée repliée comme un panneau « avant la grille ». `styles.js` n'a pas bougé : la règle de 48 px reste celle du bloc 474.
