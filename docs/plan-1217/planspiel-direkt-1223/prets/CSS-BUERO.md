# CSS-BUERO · écrans du bureau, 768 à 1906

## PRÊT, lots 1 et 2 : `c4/app-css-buero-1223` @ 77d5d5af2f2
Base : `c4/app-css-socle-1223` @ 7614daafc8d (contient `reprise/c2-h96-tete-1223` @ 3ad4ba9ac80). **À réunir après CSS-SOCLE.**
Aucune migration, aucune clé, aucune donnée, aucun code d'écran : 8 feuilles, 119 lignes ajoutées, rien d'enlevé.

**Lot 1, visible (sans clé : défauts certains)**
1. Wochenplan : les noms se lisent en entier. À 1440 on lisait « Linus Tan… », « Dario … ». Les cartes gardent toutes la même taille (204 de haut au lieu de 176 à 1440).
2. Projektierung : « Zur Schicht » était hors de l'écran à 768 ; la liste des dossiers tient à 1440 ; à 1024 elle glisse, ses boutons restent visibles.
3. Stammdaten : « Bearbeiten » n'est plus coupé.
4. Digitaler Zwilling, 1440 : « Entscheidungen » tient dans sa tuile.
5. Fuhrpark : « Verbunden », « Bearbeiten » et « Löschen » sur une ligne. Projekte : cartes décollées.

**Lot 2, visible (sans clé)**
1. Anträge : « Genehmigen » faisait 306 de haut et l'aperçu s'écrivait une lettre par ligne. L'aperçu a sa ligne sous les boutons.
2. Durchführung, Präsenz-Kontrolle : à 768 les heures étaient coupées (« 07:0 ») et l'état passait sous les boutons. Tout se lit ; au-dessus de 1200, titres et lignes sont sur les mêmes colonnes.
3. Lage : le bandeau va jusqu'au bord ; la place du bouton J n'est plus réservée deux fois.
4. Koordination, Meine Aufgaben : cartes et notes décollées, le lieu et son repère sur une ligne.

**Images avant et après** (`inventaire/css-1223/`) : `buero-wochenplan-1440`, `buero-stammdaten-1440`, `buero-zwilling-1440`, `buero-projektierung-768`, `buero-antraege-1440`, `buero-praesenz-768` (`-avant-apres.jpg`), et `buero-projektierung-liste-1440-apres.jpg` (deux dossiers inventés, posés à la main dans la page).

**Tests joués** : 190 fichiers voisins, 3536 verts, 1 rouge faute d'adresses (`r355-css-kommentare-build`) ; rejoué avec des adresses factices : vert. eslint propre sur les feuilles touchées.
**Pas joués** : la suite entière ; 34 bancs de navigateur de ma liste, que le dépôt tient hors suite (`serveur-ausschluss-1219.json`) ; Safari ; un vrai écran.
**Regardé** : dix écrans, clair à 768 et 1440 ; en sombre, seulement Wochenplan, Zwilling, Projektierung, Anträge, Lage, Koordination et Durchführung, chacun à une largeur au moins. Détail : `inventaire/CSS-BUERO.md`.

**Erreur de ma part, réparée** : la première image `buero-stammdaten-1440` (commit précédent du bus) montrait trois prénoms des comptes de démonstration de l'app. Elle est remplacée. L'ancienne reste dans l'historique du bus : je ne réécris pas l'historique. À savoir pour toutes les fenêtres : l'écran Stammdaten du banc montre ces comptes ; ne pas publier cette partie.
