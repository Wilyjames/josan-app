# Machbarkeit prüfen, redessin de la clause 311

Composant : `src/modules/projekte/components/MachbarkeitPanel.jsx`, dans la fiche d'un projet (Projekte & Nachträge). Bloc `REDESIGN-311 · MACHBARKEIT` en fin de `src/styles.js`. Mesuré au moteur (puppeteer) le 01.10.2026 sur la démonstration (`?dev=dispo`, premier projet de la liste), page rechargée à chaque largeur, deux mesures concordantes. Même monde avant et après : une Anfrage remplie par la recette (von demain, bis après-demain, 22:00-06:00, fonction 150 SA, matériel « ATWS: 1 » repris du projet) et la simulation lancée, dépliants ouverts avant de mesurer (douzième faute de l'étalon). Masque de la maison et de la fenêtre avant chaque cliché (15 noms et un prénom remplacés : la simulation nomme les personnes exclues).

## Ce que les chiffres disent

| Mesure | Avant | Après | Largeur |
| --- | --- | --- | --- |
| Cibles sous 44 px | 14 (champs de 43, boutons de 36 et 39, dépliants de 16) | 0 | 1440 |
| Boutons pleins | 2 (« Erneut prüfen », « Variante speichern ») | 1 (« Variante speichern ») | 1440 et 375 |
| Paragraphe d'aide permanent en tête | 1, sur deux lignes | 0 (derrière une ⓘ) | 1440 et 375 |
| Étiquettes de deux lignes qui décalaient la grille | 2 (alignement par le bas) | 0 (étiquettes courtes, phrase entière en infobulle) | 1440 |
| Défileurs internes | 2 horizontaux (le résultat, la Wirtschaft) | 0 | 375 |
| Cibles sous 44 px | 1 (dépliant de 16 px) | 0 | 375 |
| Hauteur du panneau | 1 596 px | 1 881 px | 1440 |
| Hauteur du panneau | 2 610 px | 3 049 px | 375 |
| Défilement horizontal de la page, débordements, pastilles fendues, mots coupés | 0 | 0 | 1440 et 375 |
| Ancres `data-anker` | 17 | 17 | 1440 et 375 |

Les hauteurs montent, et c'est voulu : au téléphone le tableau du résultat devient des cartes (une par point examiné, l'étiquette de colonne au-dessus de chaque valeur) au lieu d'un tableau qu'on faisait glisser de côté, et les dépliants « Ausgeschlossen » atteignent 44 px.

Le relevé « textes à la verticale » garde 1 à 1440 : c'est la cellule « Je Nacht » (522 px de large, la liste des nuits et des personnes exclues), une liste et pas une colonne comprimée ; le critère de l'étalon (moins de 60 % de la rangée et plus de six lignes) l'attrape à tort. L'avant en comptait un second, une étiquette de 175 px sur deux lignes, qui a disparu.

## Les changements

**Un seul geste plein à la fois.** Avant la simulation, « Machbarkeit prüfen » est le bouton principal ; dès qu'une simulation est là, il devient « Erneut prüfen » en bouton secondaire et « Variante speichern » porte le geste. Les deux boutons navy (`btn-dark`) deviennent les boutons de la charte, bornés à leur taille au bureau.

**Le formulaire en deux colonnes, étiquette au-dessus.** Baustelle et Uhrzeit, von et bis, la fonction (choix et nombre sur une ligne) et « + Funktion », puis les coûts. Les étiquettes longues gardent leur phrase entière en `title` et se réduisent à leur nom avec un exemple en placeholder (« Uhrzeit », « 22:00-06:00 » ; « Unterkunft €/Nacht », « aus dem Angebot »). Aucune phrase neuve : les clés existent dans les cinq langues.

**L'aide.** Le paragraphe « Simulation vor der Annahme eines Auftrags … » passe derrière une ⓘ à côté du titre. Les limites de la simulation (« Die Ruhezeit wird … ») restent à l'écran, parce qu'elles disent ce que le résultat ne voit pas, mais en petite liste et non en lignes de 16 px précédées d'un ⓘ en texte.

**Le double défilement.** Le cadre de la maison (`.table-scroll`) borne sa hauteur à 62 vh, 70 vh au téléphone : ma première version des cartes en a fait un défileur vertical de 899 px dans 568 (mesuré, faute 6 de l'étalon). Le cadre ne borne plus la hauteur dans ce panneau, et au téléphone il ne défile plus du tout.

## Ce que ces captures ne prouvent pas

La démonstration n'a pas de variante enregistrée : la liste « Gespeicherte Varianten » et son geste « Unter Bedingungen annehmen » n'apparaissent pas. Ils gardent leurs classes (`btn-dark`, `btn-ghost sm`) et ce bloc n'y touche pas.

Captures : `avant/` et `apres/`, `machbarkeit_<largeur>_<thème>.png`, 1440 et 375, clair et sombre.
