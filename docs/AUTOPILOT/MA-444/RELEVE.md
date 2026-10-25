# Wortlaut 444 et 447 · le compte Mitarbeiter, relevé avant et après

Mesuré le 08.10.2026 entre 0 h et 1 h, une seule session de Chrome headless (puppeteer-core), Vite local sur le port 5227, compte de démonstration `?dev=ma&mid=<un Mitarbeiter de demoData.js dont le premier démarrage est fait>`, langue de ce compte : le turc. Deux largeurs (375 x 812 et 1280 x 900), deux thèmes (clair et sombre, posés par `data-theme` sur la racine comme le fait le bouton « Hell / Dunkel »), sept onglets (Heute, Plan, Stunden, Chat, Material, Anträge, Profil) : 28 vues. Les chiffres bruts sont dans `mess-avant.json` et `mess-apres.json` ; les clichés après sont les `apres-*.png` de ce dossier (Heute, Plan, Anträge, Profil, et Material sur un second compte qui porte du matériel).

## Ce que la sonde compte

Pour chaque élément visible sous `.maapp` : la taille de police calculée et la graisse des éléments qui portent du texte ; les couleurs de texte, de fond et de bord qui ne sont la valeur d aucun jeton lu sur `:root` (mesure approchée : les jetons du thème sombre ne sont pas tous lus, ce chiffre sert à comparer, pas à juger) ; au téléphone, les gestes (bouton, lien, champ, liste, résumé) de moins de 44 px de haut ; les débordements horizontaux ; les cadres (bord sur les quatre côtés, hors gestes et champs) posés dans un autre cadre ; les aplats (fond plein, ni transparent ni surface, de plus de 2 000 px²) ; les conteneurs de plus de 1,4 écran sans défilement interne.

## Les sommes sur les 28 vues

| Relevé | Avant | Après |
|---|---|---|
| Éléments de texte en graisse 650, 700, 750 ou 900 | 1 052 | 40 |
| dont graisse 900 | 494 | 0 |
| Gestes sous 44 px au téléphone | 48 | 0 |
| Cadres dans des cadres | 160 | 106 |
| Aplats | 321 | 105 |
| Couleurs hors jetons (occurrences, mesure approchée) | 2 213 | 1 819 |
| Débordements internes | 58 | 58 |
| Conteneurs longs sans défilement interne | 4 | 4 |

## Vue par vue, au téléphone, thème clair

| Vue | Graisses avant | Graisses après | Cadres dans cadres | Aplats | Gestes sous 44 px |
|---|---|---|---|---|---|
| Heute | 400, 600, 700, 800, 900 | 400, 600, 800 | 14 → 1 | 13 → 0 | 0 → 0 |
| Plan | 400, 600, 700, 800, 900 (42 en 900) | 400, 600, 800 | 15 → 15 | 30 → 3 | 20 → 0 |
| Anträge | 400, 600, 650, 700, 800, 900 | 400, 600, 700 (1), 800 | 1 → 3 | 3 → 0 | 0 → 0 |
| Profil | 400, 600, 700, 800, 900 (56 en 900) | 400, 600, 700 (1), 800 | 12 → 6 | 19 → 6 | 6 → 0 |

Au bureau (1280, clair), Heute : cadres dans cadres 14 → 1, aplats 9 → 0, graisses 400, 600, 700, 750, 800, 900 → 400, 600, 800.

## Ce que disent les chiffres qui restent

Les gestes sous 44 px au bureau (10 à 74 par vue) sont les boutons d icône de la tête et les puces compactes : la règle du pouce vaut sous 621 px, et la FINITION garde au bureau ses hauteurs compactes. Les cadres dans des cadres qui restent sont des puces d état (wchip, bst-pill, kf-chip), qui portent désormais un liseré de 1 px au lieu d un aplat (la sonde les compte comme cadres), et des champs de formulaire du Profil (date, choix de police, bouton de fichier). Les aplats qui restent sont voulus : l alerte d urgence et son bouton d appel en rouge, l avertissement du Plan, les trois boutons des réseaux sociaux à leurs couleurs de marque, les pastilles claires sur le bandeau sombre de la prochaine Schicht. Les débordements internes sont la cloche et son badge dans la tête (le badge dépasse de son bouton par dessein), inchangés. Les quatre conteneurs longs sont la suite des sections du Profil, qui n est pas une liste de données. Les tailles de police n ont pas bougé : le compte suit l échelle de l app (au bureau la petite échelle descend à 9 et 10 px pour tous les profils), et la changer pour lui seul romprait l uniformité que 444 demande.

## Avant, ce que l œil voyait

Au téléphone, l onglet actif de la barre du bas sur un point lumineux qui la soulevait de 2 px ; les étiquettes en 800 ; sept onglets serrés. La Lage du jour posait ses trois horizons dans trois cadres dorés, eux-mêmes dans la carte, et ses sept dimensions dans sept pilules encadrées. Les heures de la Schicht, les points de la Mappe, les rappels et les pieds d actions sur des aplats beiges. Les titres de section en capitales lourdes sur un dégradé, soulignés d un trait d or. Dans Material, la carte de l objet dans la section, le code QR dans un cadre pointillé doré, le bouton gris plein « Rückgabe wird geprüft », l historique en cartes, ses icônes en pastilles colorées. Dans Profil, les boutons des réseaux à 39 px, les boutons de taille de police à 30 px. Au bureau, la Mappe du jour 24 px en retrait de la bande Josan et de la Lage.

## Après

Voir `docs/AUTOPILOT/MA-444/apres-*.png`, et le bloc « WORTLAUT 444 · LE COMPTE MITARBEITER » en fin de `src/styles.js`.
