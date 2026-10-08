# Wortlaut 474 · le téléphone en portrait, relevé avant et après

« C est quoi ca? L application n est pas responsive lorsque le  telephone est en mode vertical.. » (Wilfrid, 08.10.2026, 4 h 12, capture du Wochenplan KW 42 en production, sombre).

## Comment on a mesuré

Une seule session de Chrome headless (puppeteer-core, écluse CHROME de la maison), Vite local sur le port 5253, harnais `?dev=dispo` : chaque tuile de « Profil wählen » (son écran d arrivée, quinze tuiles), chaque entrée du menu (une fois par vue, 75 vues), puis `?dev=ma&mid=<le premier Mitarbeiter de demoData.js>` et ses sept onglets. Trois téléphones en portrait (360 x 740, 375 x 812, 412 x 915), clair et sombre : 90 écrans par largeur et par thème, 540 relevés. La sonde est `scripts/handbuch/responsive-474-messen.mjs` ; les chiffres bruts de l avant sont dans `avant/messung.json`. Aucune capture n entre dans ce dossier : les chiffres suffisent.

Ce que la sonde compte, dans le DOM seulement :

| Relevé | Définition |
|---|---|
| Défilement en largeur | scrollWidth de la racine supérieur à innerWidth |
| Débords | éléments visibles dont le bord droit dépasse l écran, hors d un défileur et hors d un élément fixe |
| Cibles sous 44 px | bouton, lien, liste, champ, onglet, résumé visibles de moins de 44 px de haut |
| Textes coupés | élément de texte dont scrollWidth dépasse clientWidth (coupé ou ellipsé) sans title qui le dise |
| Panneaux dépliés | .geld-banner.reihe et .pa2 visibles hors de la rangée des dépliants |
| Avant la grille | au Wochenplan, panneaux, bande Josan et Frage an Josan au-dessus de la grille |
| Aplats d or | geste dont le fond est un or plein (aplat ou dégradé d or) |

Note de méthode : à l avant, la sonde comptait aussi le titre pour lecteurs d écran des Stammdaten (`.kst-sr`, 1 px de large, rogné par dessein) comme texte coupé ; la sonde d après l écarte (largeur de 2 px ou moins). C est une coupe sur 23 à l avant.

## Le Wochenplan

| Mesure | 360 x 740 avant | 375 x 812 avant | 412 x 915 avant | Après, aux trois largeurs |
|---|---|---|---|---|
| Haut de la grille (barre des jours) | 2 716 px | 2 723 px | 2 604 px | 341 px |
| Écrans à faire défiler avant la grille | 3,7 | 3,4 | 2,8 | 0 (la barre des jours est dans le premier écran) |
| Blocs au-dessus de la grille | 11 | 11 | 11 | 0 |
| Panneaux de la Dispo dépliés | 8 | 8 | 8 | 0 (11 lignes repliées après la grille) |
| Cibles sous 44 px | 12 (le nom de chaque Baustelle, 18 px) | 12 | 12 | 0 |
| Geste doré plein | 1 (« Woche vorschlagen », pleine largeur) | 1 | 1 | 0 (dans le tiroir, à l encre) |
| Bouton « semaine suivante » | hors de l écran (bord droit 430 px) | hors de l écran | hors de l écran | dans l écran (bord droit 350 px à 360) |
| Hauteur de la page | 7 672 px | 7 037 px | 6 894 px | 6 460 px à 360 |

L ordre au téléphone, après : la barre de la semaine, la recherche (une ligne, le filtre de la grille), la grille et ce qui s ouvre sous elle (le Kasten), les gestes de la semaine (+ Baustelle, copier, imprimer, la pastille des confirmations), puis la rangée des dépliants, dans cet ordre : Josan denkt mit, Planungsqualität, Entfernungs-Matrix (avec « Entfernung korrigieren »), Planungsassistent, Reihenfolge der Vorschläge, Fahrten, Optimierbar, Unterkunft-Fälle, Plan / Ist, Zwilling, Kosten, Frage an Josan (la Saat en dernier, quand elle existe). Chaque ligne fait 48 px : titre en petite capitale, compte à droite (18, 33, 2 / 26, 3 811,90 € dans la démo), chevron. Ouvert, un panneau est borné à min(56vh, 480px) et défile à l intérieur, sans cadre ni titre double. Le Planungsassistent ouvre son tiroir du bas, où vit « Woche vorschlagen ». Au bureau, rien n a bougé.

## Tous les écrans, les sommes

| Largeur et thème | Écrans | Défilement en largeur | Débords | Cibles sous 44 px | Textes coupés | Panneaux dépliés | Avant la grille | Aplats d or |
|---|---|---|---|---|---|---|---|---|
| 360 clair, avant | 90 | 0 | 37 | 12 | 23 | 8 | 11 | 317 |
| 360 clair, après | 90 | 0 | 0 | 0 | 0 | 0 | 0 | 37 |
| 360 sombre, avant | 90 | 0 | 37 | 12 | 23 | 8 | 11 | 289 |
| 360 sombre, après | 90 | 0 | 0 | 0 | 0 | 0 | 0 | 53 |
| 375 clair, avant | 90 | 0 | 28 | 12 | 20 | 8 | 11 | 317 |
| 375 clair, après | 90 | 0 | 0 | 0 | 0 | 0 | 0 | 38 |
| 375 sombre, avant | 90 | 0 | 28 | 12 | 20 | 8 | 11 | 289 |
| 375 sombre, après | 90 | 0 | 0 | 0 | 0 | 0 | 0 | 54 |
| 412 clair, avant | 90 | 0 | 9 | 12 | 19 | 8 | 11 | 317 |
| 412 clair, après (23 premiers écrans) | 23 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| 412 sombre, avant | 90 | 0 | 9 | 12 | 19 | 8 | 11 | 289 |
| 412 sombre, après (23 premiers écrans) | 23 | 0 | 0 | 0 | 0 | 0 | 0 | 7 |

La mesure d après à 412 x 915 a été arrêtée au vingt-troisième écran (ordre de la coordination : la suite complète de la chaîne 7 bis jouait). Les 23 écrans mesurés à 412 sont les premiers de l ordre du menu, Wochenplan compris ; les autres le sont à 360 et 375, où leurs chiffres sont à zéro.

La page ne défilait nulle part en largeur, avant comme après : la racine coupe ce qui dépasse. C est justement ce qui cachait le défaut le plus grave : le bouton de la semaine suivante était dehors, invisible et inatteignable, sur les neuf écrans qui portent la barre des semaines.

## Écran par écran, l avant (le maximum sur les six relevés de l écran)

| Écran | Débords | Cibles sous 44 px | Textes coupés | Panneaux dépliés | Aplats d or |
|---|---|---|---|---|---|
| Wochenplan (plan) | 4 | 12 | 1 | 8 | 1 |
| Wochenbilanz, Kraftstoff, Material, Leistungsnachweise, WhatsApp, Bestätigungen, Durchführung, Mitteilungen | 4 chacun (la barre des semaines) | 0 | 0, sauf Material 2 et Mitteilungen 1 | 0 | 0 à 10 |
| Lage (et l arrivée de chaque profil) | 0 | 0 | 0 | 0 | 26 (un « Öffnen » doré par tâche) |
| Zahlen-Cockpit | 0 | 0 | 0 | 0 | 29 (idem) |
| Kosten-Zuordnung | 0 | 0 | 9 (listes de choix) | 0 | 43 (un « ok » doré par ligne) |
| Unterkunft | 0 | 0 | 0 | 0 | 24 (un « Festhalten » doré par cas) |
| Kosten & Erlöse | 0 | 0 | 4 (dates) | 0 | 2 |
| Auto und Mitarbeiter | 0 | 0 | 4 (listes de choix) | 0 | 0 |
| Fahrgemeinschaft | 0 | 0 | 1 | 0 | 1 |
| Stammdaten | 0 | 0 | 1 (le titre pour lecteurs d écran, voir la note) | 0 | 1 |
| Onglet Plan du Mitarbeiter | 1 (la barre des semaines) | 0 | 0 | 0 | 1 |
| Les 61 autres écrans | 0 | 0 | 0 | 0 | 0 à 6 |

Après : zéro débord, zéro cible sous 44 px, zéro texte coupé sans title, zéro panneau déplié hors de la rangée, sur chaque écran mesuré.

## Ce qui a été corrigé, et où

| Défaut | Correction |
|---|---|
| Wochenplan : les panneaux de la Dispo avant la grille, en pleine hauteur | L ordre des blocs vient d une seule source (`src/lib/planung/dispoReihenfolge.js`), PlanEdit rend ses blocs par elle ; au téléphone la rangée `DispoFalten` (`src/modules/einsatzsteuerung/components/DispoFalten.jsx`) |
| La bande Josan denkt mit en tête du Wochenplan au téléphone | La coque la passe au Wochenplan, qui la range en premier dépliant |
| « Woche vorschlagen » doré plein, pleine largeur | Au téléphone, dans le tiroir, à l encre |
| La barre des semaines : plancher de 320 px, la flèche suivante dehors | Au téléphone, le choix prend la place libre et s ellipse ; la liste de choix dit sa valeur en title |
| Le nom de la Baustelle : 18 px de cible | 44 px au téléphone |
| Listes de choix ellipsées sans title (Kosten-Zuordnung, Auto und Mitarbeiter, Fahrgemeinschaft) | JosanWahl pose le title de sa valeur |
| Dates ellipsées sans title (Kosten & Erlöse, gestes de la semaine) | DatumFeld pose le title de sa date |
| Material : le nom d un engpass réduit à 59 px | Au téléphone la ligne se replie, le nom se lit en entier |
| Mitteilungen : l aperçu du dernier message coupé | Son title porte le message entier |
| Gestes répétés en aplat d or (Kompass, Unterkunft, Kosten-Zuordnung, envoi de Material) | Au téléphone, à l encre (la voix de la finition) |
| La cloche du Mitarbeiter traversée par la tête collante de la Zeiterfassung | La tête de l app passe au-dessus des têtes d écran collantes |

## Ce qui reste, nommé

Les aplats d or restants (37 à 54 par largeur et thème, sur 90 écrans) sont le geste principal unique d une page (Mein Konto, Profil, System-Health, Dokumentation, Stundenlöhne, Lohnabrechnungen, le scan de Material du Mitarbeiter, l export ics) et l onglet ou le filtre choisi (`.on`) : LA FINITION garde l or de la maison au geste principal, et un état choisi n est pas un geste. Le thème sombre en compte plus que le clair parce que le détecteur lit comme or des fonds crème du sombre ; la mesure est approchée pour ce relevé. Les quatre gestes « fp-einst-btn » des écrans du Fuhrpark (un par carte) restent dorés : à trancher avec le dessin du Fuhrpark.
