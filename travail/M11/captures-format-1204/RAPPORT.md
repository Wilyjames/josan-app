# M11 · PROJEKT-FORMAT-1204 — défauts → corrigé, captures

Branche `m11/projekt-format-1204` (depuis `m3/train14-1204` @5a569445de). Présentation seule : aucun calcul, aucune donnée, aucun droit, aucun texte métier ne change.

Données des captures : toutes INVENTÉES (jeu T51, clients « (erfunden) », personnes « Person A/B (erfunden) »).
- Scène : `src/modules/projekte/__tests__/browser/projekt-format.jsx`, le vrai `ProjekteBereich` sous la vraie feuille, coque `.shell` de la prod.
- Paires de captures : `vorher-<bloc>-<largeur>-<hell|dunkel>.png` est l'état de @5a569445de, `nachher-…` celui de la branche.
- Blocs : `projekte` (liste), `register`, `katalog`, `soll`, `nachtraege`, `nachtraege-leer` (projet sans Nachtrag).
- Chaque bloc existe en 390 et 1280, clair et sombre. J'ai regardé chaque image `nachher` moi-même.

## Grille SOLL (`soll-*`)
| Défaut | État |
|---|---|
| Cases de la ligne Preis plus larges et décalées | corrigé : une colonne par fonction, mêmes bornes sur Soll / Preis / Ist. Capture `nachher-soll-1280-hell` (avant : `vorher-soll-1280-hell`). |
| En-têtes non centrés au-dessus des cases | corrigé : centrés, filet sous chaque en-tête. Capture `nachher-soll-1280-hell`. |
| Libellés de ligne sur 2 lignes (« Soll / (h) », crayon dessous) | corrigé : une ligne, « Ist (h) ✎ » compris. Capture `nachher-soll-1280-hell`. |
| Placeholders « — » et « · » | corrigé : supprimés. Le prix du Katalog reste en filigrane (« 45 », « 61,25 »). Capture `nachher-soll-1280-hell`. |
| Défilement horizontal disgracieux | corrigé : 13 colonnes tiennent à 1280. Sous 820 px de place, une carte par fonction, 2 par rangée. Captures `nachher-soll-1280-*`, `nachher-soll-390-*`. |
| Champs Budget / Personal / Anforderungen / von / bis de hauteurs différentes | corrigé : tous à 44 px, sur deux rangées alignées. Capture `nachher-soll-1280-hell`. |

## Nachträge et registre (`nachtraege-*`)
| Défaut | État |
|---|---|
| Synthèse réduite à son en-tête, sans ligne | corrigé : sans Nachtrag, le registre ne se monte pas. Il reste UN état vide (« Noch keiner erfasst. »). Capture `nachher-nachtraege-leer-1280-*` (avant : 3 encadrés et 2 en-têtes nus). |
| Filtres Los / Status / Position coincés entre les deux tables | corrigé : sous-titres « Übersicht je Los » et « Einzelne Positionen ». Les filtres forment la barre d'outils du détail, à 44 px, et « stornierte zeigen » est sur sa ligne. Capture `nachher-nachtraege-1280-hell`. |
| Table détaillée avec en-tête coupé (GENEHMI…) et défilement horizontal | corrigé : sous 1100 px de place, une carte compacte par ligne (paires étiquette / valeur). Chiffres à droite en tableau, en-têtes repliés et jamais coupés. Captures `nachher-nachtraege-1280-*`, `nachher-nachtraege-390-*`. |
| « Noch keiner erfasst. » et encadrés en pointillés empilés | corrigé : un seul encadré. La note « Genehmigte Nachträge zählen … » ne paraît qu'avec des Nachträge. Capture `nachher-nachtraege-leer-1280-*`. |
| (en plus) « Menge genehmigt » d'un Nachtrag : champ pleine largeur, table qui défile à 390 | corrigé : champ étroit à droite, chiffres à droite, en-têtes repliés. Capture `nachher-nachtraege-390-hell`. |

## Liste : Baustellen-Register (`register-*`)
| Défaut | État |
|---|---|
| Lignes de groupe espacées de ~60-75 px | corrigé : ~45 px par ligne repliée, filet entre les lignes. Capture `nachher-register-1280-hell` (avant : `vorher-register-1280-hell`). |
| Triangles ▸ minuscules | corrigé : chevron de taille normale, qui pivote à l'ouverture. Capture `nachher-register-1280-hell`. |
| Texte brun et gras partout | corrigé : nom en une graisse, couleur du texte ; compteurs en couleur discrète, alignés à droite. Au plus 2 graisses par carte (banc). Capture `nachher-register-1280-*`. |
| Recherche tronquée (« Suchen: Kunde, Bauste ») | corrigé : pleine largeur au-dessus de la liste. Captures `nachher-register-1280-hell`, `nachher-register-390-hell`. |
| Encadré en pointillés trop haut au-dessus des puces | corrigé : une note d'une ligne avec icône, sans encadré. Les puces sont inchangées. Capture `nachher-register-1280-hell`. |
| (en plus) détail d'un Kunde qui défilait à 390 | corrigé : cartes étiquetées. Capture `nachher-register-390-*`. |
| Infrago / InfraGo | données, hors de mon périmètre. Le registre groupe par le libellé Kunde tel que la logique le calcule (non modifiée) : une fois les données fusionnées, un seul groupe. |

## Liste : Preiskatalog (`katalog-*`)
| Défaut | État |
|---|---|
| Icône emoji | corrigé : icône du design system (LinienIcon « euro »). Capture `nachher-katalog-1280-hell`. |
| Champ « Kunde wählen/tippen » collé à droite | corrigé : libellé « Kunde » et champ sous le titre, alignés à gauche sur lui. Grille en colonnes comme SOLL ; à 390, cartes compactes 2 par rangée. Captures `nachher-katalog-1280-*`, `nachher-katalog-390-*`. |

## Liste Projekte (`projekte-*`)
| Défaut | État |
|---|---|
| Emoji 📁 en tête de carte | corrigé : icône du design system (LinienIcon « baustelle »). Capture `nachher-projekte-1280-*`. |

## Bancs
**Chromium** : `src/modules/projekte/__tests__/projekt-format-1204-browser.test.js`, 18 cas, à 390 et 1280, en clair et en sombre.
- Il vérifie :
  - les bornes des colonnes égales entre les lignes et les en-têtes centrés ;
  - les cases à 44 px et les libellés sur une ligne ;
  - aucun débordement horizontal ;
  - les chiffres alignés à droite ;
  - la case à cocher sur la même ligne que son libellé ;
  - au plus 2 graisses par carte ;
  - les lignes du registre ≤ 52 px ;
  - la recherche en pleine largeur ;
  - UN seul état vide.
- Résultat : ROUGE 10/10 sur @5a569445de pour les cas SOLL et Nachträge (vérifié dans un worktree), VERT 18/18 sur la branche.

**Bancs mis à jour, avec une note dans chacun** :
- `ext08-tarif-matrix` : le nouveau conteneur et le placeholder vide.
- `t51-w3-register` : les attributs `data-lbl`.
- `nachtrag-modell-1203-aus-md5` : 4 empreintes « register » regelées. Les 32 rendus de LvLosePanel restent identiques à la prod, à l'octet.

**Restés verts** : design.schrift-einheitlich, agenten-format-projekte-bereich, agenten-responsive-zahlen, lv-lose-schirm (ancre ligne 786 intacte), audit-1011, anc-decision, ba04-*, lot522, m1c-*, styles-zitate-verankert.

## Gardé tel quel (signalé)
- L'intro de la liste Projekte (« Jedes Projekt … ») reste un `.hint`, un seul encadré. Le banc agenten-format exige `class="hint"`.
- Les puces « ➕ A-Nr … » : tu les as jugées correctes, je n'y ai pas touché.

---

# Partie 2 — le moteur Nachtrag (carte « Nachtrag-Modell » d'un projet du modèle et ses onglets)

Paires `vorher-nm-<onglet>-<largeur>-<hell|dunkel>.png` / `nachher-nm-…`. Onglets : cockpit, alarm, nachtraege, antrag, los-los_011, lv, parameter. Chaque onglet en 390 et 1280, clair et sombre : 28 paires.

Données : scène `src/modules/projekte/__tests__/browser/nachtrag-modell.jsx`, INVENTÉE à la forme d'un projet Offenbach (4 Lose × 17 positions, LN, factures, registre ; Kunde, Vergabe-Nr. et Maßnahme « (erfunden) »). Je n'ai pas lu de donnée de prod : la règle M11 l'interdit. Les vrais noms n'apparaissent donc nulle part.

| Défaut (1280) | État |
|---|---|
| Ligne de contexte collée en haut à gauche, sans hiérarchie | corrigé : ligne de méta sous le titre. Le Kunde en tête (graisse 600), puis Vergabe-Nr. et Maßnahme en discret, séparés par des points. À 390, une ligne par élément. Capture `nachher-nm-cockpit-1280-hell`. |
| Onglets en pilules à bordure, actif beige, « LV » tronqué | corrigé : onglets soulignés de la maison, texte entier, 44 px, l'actif à l'accent. À 390, une bande qui défile dans son cadre. Captures `nachher-nm-*-1280-*`. |
| 6 tuiles KPI de hauteurs inégales, libellés sur 2 lignes, puce « OK » collée | corrigé : 3 × 2 tuiles de même hauteur, libellé discret sur une ligne, valeur forte en chiffres tabulaires, puce espacée. À 390 : 2 par rangée. Capture `nachher-nm-cockpit-1280-hell`. |
| Carte Los : puce sous le titre, barre épaisse, gros bouton blanc dessous | corrigé : titre et statut à droite sur une ligne, barre de 4 px, méta et bouton secondaire à droite sur la même ligne. Capture `nachher-nm-cockpit-1280-hell`. |
| Graphique : légende sur 2 lignes, « 100 % » ~22 px, étiquette de fin géante, traits épais | corrigé : le dessin suit la largeur de son cadre, donc le texte reste à 12 px ; légende en ligne ; axes discrets ; traits de 1,5 px (2 px pour Gesamt) ; étiquettes de fin écartées sans chevauchement. Mois espacés selon la place, plus de chevauchement à 390. Même chose pour les graphiques de chaque Los. Captures `nachher-nm-cockpit-1280-*`, `nachher-nm-cockpit-390-*`. |
| (en plus) titres de ligne plus gros que le titre de carte (Handlungsbedarf ~20 px) | corrigé : `--fs-sm`, graisse 600. Capture `nachher-nm-cockpit-1280-hell`. |
| (en plus) « Lose im Vergleich » défilait à 390 | corrigé : cartes étiquetées. Capture `nachher-nm-cockpit-390-*`. |
| (en plus) Alarm-Zentrale : pastilles « 0,0 % » cassées sur 2 lignes, lignes très hautes | corrigé : pastilles sur une ligne, en-têtes repliés, Position et Kurztext épinglés pendant le défilement. Captures `nachher-nm-alarm-*`. |
| (en plus) Los : tableau de 21 colonnes | amélioré, PAS mis en cartes. C'est le tableur lui-même : 17 cartes de 21 champs seraient illisibles. Tableau compact, en-têtes repliés, Position et Kurztext épinglés ; il défile DANS son cadre, la page ne déborde pas. Captures `nachher-nm-los-los_011-*`. À trancher par toi si tu veux autre chose. |
| (en plus) NT-Antrag : champs Los / Nr. de hauteurs différentes | corrigé : 44 px, alignés en bas. Capture `nachher-nm-antrag-1280-hell`. |
| Reste vu, non corrigé | Parameter : les deux dates portent une aide en dessous (« AUS DEM PROJEKT »), ce qui décale de quelques pixels la rangée Auftraggeber / Vergabe-Nr. Mineur ; je le laisse plutôt que de toucher le balisage de TrackerParameter. |

Bancs, partie 2 :
- **Chromium** `nachtrag-modell-format-1204-browser.test.js`, 28 cas. Cockpit : onglets entiers sur une ligne à 44 px, 6 tuiles de même hauteur, libellés sur une ligne, ≤ 2 graisses, Lose titre/statut sur une ligne, barre ≤ 6 px, bouton à droite, texte des axes ≤ 13 px, légende sur une ligne, traits ≤ 2 px, Kunde en tête. Chaque onglet en 390/1280 : aucun débordement, onglets entiers.
  - Sur 5a569445de : les 4 cas Cockpit sont ROUGES. Les 24 cas « aucun débordement » étaient déjà verts : la page ne débordait pas, les tableaux défilaient dans leur cadre.
- **md5 AUS** : 4 empreintes de plus regelées, Tracker allumé seulement (« cockpit » et « antrag » : étiquettes écartées, data-lbl). Tracker éteint : à l'octet. Note dans le fichier.
- **nachtrag-modell-1203-ecrans** : l'assertion « seg2 » devient « nm-reiter » (les onglets de la maison), avec une note.
- **Code partagé touché** : les dessins de TrackerKurve et TrackerLoseVergleich (largeur mesurée ; premier rendu et rendu serveur à 640 comme avant) et tracker.css (légende, axes, traits). Ces corrections profitent aussi au Tracker hors modèle.
