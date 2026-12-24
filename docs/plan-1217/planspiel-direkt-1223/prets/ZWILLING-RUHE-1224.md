# Les jumeaux numériques : calmes, clairs, premium (24.12.2026, 14:50, COORD)

Ordre du Chef, 14:32 : « Il doit montrer toutes les capacités, mais ne pas être très encombrant comme il est là maintenant. Là maintenant, il montre trop d'informations en einmal. Et c'est difficile de pouvoir s'orienter. Ça doit être très intuitif. Ça doit avoir les fonctionnalités ou les caractéristiques d'un jumeau numérique le plus développé dans le monde. » (texte entier : ORDRES-CHEF-1224.md)

## Ce que l'œil reçoit aujourd'hui (mesuré, Geschäftsführung, données inventées)
| | Boutons visibles | Mots visibles | Objectif |
|---|---|---|---|
| Bureau 1440 × 900, ouverture | 116 | 310 | **50 et 110** (le menu de l'app, 24 boutons, est compté et ne change pas) |
| Bureau, Simulation | 103 | 282 | 50 et 120 |
| Téléphone 390, ouverture | 45 | 100 | **20 et 50** |

Images : `captures/ruhe-1224/vorher-*`. Mesure : `outils/ville-schau.mjs` (à copier dans `seite/abnahme/`).
Pourquoi c'est confus : neuf questions avec quatre lignes chacune ; environ 45 noms posés sur la ville avec le même poids ; les mêmes chiffres trois fois (147,5 Std. en haut à gauche et à droite, le même cas dans la bulle et dans la liste) ; quatre barres flottantes ; une légende toujours là.

## L'idée : trois distances
1. **Blick** (à l'ouverture) : comment ça va, qu'est-ce qui presse, que faire. Une phrase, trois chiffres, un cas, un bouton plein.
2. **Fokus** (un clic, ou on s'approche) : un lieu, un cas ou une question. La ville s'assombrit autour, seul son chemin reste éclairé.
3. **Tiefe** (encore un clic) : raisons, sources, historique, liste entière, réglages.
Rien n'est supprimé : chaque fonction d'aujourd'hui reste à deux clics au plus. Preuve : la liste de tous les `data-do` avant et après, chacun avec son chemin.

## La page de la ville
- **Les neuf questions** : une ligne basse (40 px), un mot et un point de couleur par question : Ziel · Machbar · Folgen · Bester Plan · Belastung · Was kommt · Kosten · Gelernt · Autopilot. Le chiffre et la phrase viennent au survol, au focus ou au choix. Toutes les capacités se voient, neuf mots au lieu de quatre-vingt-dix.
- **Les noms sur la ville** : zoom qui choisit. De loin : ton lieu, le chemin du cas en cours, et les lieux qui ont un problème (cinq au plus, le reste « + n »). Les autres lieux restent des points lumineux, nom au survol, au focus, à la recherche, ou quand on s'approche. Les étapes 1 à 7 : le numéro seul, le nom si elle bloque ou au survol.
- **Une seule barre** : « Suchen oder Josan fragen » (touche « / »), qui trouve lieux, cas, personnes, questions, modes et commandes. Vergrößern, Ebenen, Vollbild : un petit groupe debout au bord droit. Rundgang, Legende, Prüfen Bild für Bild, Übung, Wer bekommt was, Liste aller Orte : un seul menu « Mehr », rangé en trois groupes.
- **Un chiffre, une place** : les trois mesures en haut à gauche disparaissent en « Jetzt » (elles sont à droite). En Simulation, la place sert à comparer « Heute » et « Probe ».
- **La bulle du bas** : seulement quand quelque chose de neuf arrive, puis elle va dans la cloche. La légende vit dans « Ebenen » et apparaît quand on touche une couleur.
- **La ligne du temps** : fine (heure, trait, marques) ; elle s'ouvre au survol, au doigt ou en « Verlauf ».
- **Le panneau de droite** : une phrase, la barre à trois couleurs, le cas le plus pressant avec sa raison et son bouton plein, puis deux cas sur une ligne chacun, puis « Alle 24 Fälle ». Une seule ligne d'onglets.
- **Téléphone** : la ville en haut (au moins 45 % de l'écran), une feuille en bas à trois hauteurs (phrase, cas, tout), une seule recherche, pas de bulle sur la carte, cibles d'au moins 44 px.

## Ce qu'a un jumeau du plus haut niveau, et où le voir ici
| Capacité | Où |
|---|---|
| Vivant et honnête | « Live · 14:03 » ; la ville pâlit et le dit quand la lecture est vieille |
| Passé, présent, essai, prévision | les quatre modes et leur couleur ; la même vue, seul le temps change |
| Comparer des essais | Simulation : A, B, C côte à côte, écart en heures, en euros, en personnes |
| Cause et effet | choisir un cas éclaire son chemin : d'où il vient, ce qu'il fait tomber |
| Couches | Ebenen : Menschen, Fahrzeuge, Stunden, Geld, Material, Unterkunft ; une à la fois |
| Prévoir et avertir | Was kommt, Belastung, avec la certitude et la source |
| Agir dans le réel | le bouton plein fait le geste dans l'app, puis montre le résultat dans la ville |
| Parler | Josan dans la barre et à la voix : « Zeig mir den Fuhrpark » déplace la ville |
| Expliquer | « Warum » sur chaque chiffre : source, heure, calcul |
| Apprendre | Gelernt : ce que le jumeau a retenu et s'il avait raison |

## La matière (PREMIUM.md reste la loi)
Cinq tailles de texte, variables `--p0…--r3`, une seule ombre par niveau, traits fins, jamais une boîte dans une boîte, un bouton plein par panneau. Couleur seulement pour un état ou un mode ; tout le reste en gris bleu. Mouvement : 180 ms, un seul élément à la fois, rien si « mouvement réduit ». Contraste d'au moins 4,5. Clavier complet, focus visible.
Entête, menu et navigation de l'app, droits : intouchés. Clair et sombre.

## Même règle pour les trois autres écrans
- **Mein digitaler Zwilling** : ce que mon jumeau fait pour moi maintenant, ce qui attend mon Ja, puis ses réglages.
- **Zwilling-Steuerung** : l'état en une phrase, Stopp, les trois réglages les plus utiles, le reste par thème, fermé.
- **Strategie / Zielsuche** : l'objectif, l'écart, le meilleur pas ; les 14 modèles derrière « Alle ».

## Qui fait quoi
| Part | Fenêtre |
|---|---|
| Page de la ville, bureau : structure et styles | JUMEAU-1 |
| Page de la ville, téléphone (`stil-zz4-telefon.css` et la feuille du bas) | MA-TELEFON |
| Mein digitaler Zwilling | JUMEAU-2 |
| Zwilling-Steuerung, Strategie, Zielsuche | JUMEAU-3 |
| Bâtir la page, l'inventaire `data-do` avant et après, essais | LOTS-VILLE |
| Contrôle à 768, 1024, 1440, 1906, clair et sombre | CSS-BUERO |
Clé commune, livrée éteinte : `zwilling:ruhe_1224`. La ville déjà prête (244a60e248c) part avant et n'attend pas.
Ordre de travail : 1. une image avant et après de l'ouverture au bureau en une demi-heure, envoyée à COORD ; 2. le reste par petits lots.
