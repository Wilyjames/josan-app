**lentille**: Les utilisateurs : planificateur Einsatzleitung (8 h/jour à 1440 px + contrôle au téléphone), Mitarbeiter sur chantier (390 px, gants, soleil, 4G faible), Lohnbuchhaltung / LN-Management (listes longues), Geschäftsführung (chiffres et alertes). Critères : gestes par tâche fréquente, lisibilité, erreurs évitées, apprentissage, accessibilité (44 px, contraste, clavier), hors-ligne. Vérification sur pièces : planches D01, D06, M05, MA1 + sondage du code (zentraleV2.js, zentralen.js, ZentraleBand.jsx, menueZentralen.js, styles.js).
**esquisse**: « Le contenu d'abord » — /tmp/claude-0/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/scratchpad/agents/rapport-entwerfen-inhalt-zuerst.json : 24 propositions (P1-P24) autour d'une Kopfzeile collante de 100 px qui porte les trois niveaux (puce du Ressort › pastilles des modules › rail d'onglets or), d'une Kennzahlenleiste de 64 px remplaçant la scène de module, de la bande bleu nuit déplacée vers une Ressort-Karte dépliable et une Ressort-Startseite, du Wochenplan avec Analyse-Leiste repliée en chips, de la règle 457 réinterprétée (une surface de défilement par couche), du Seitenflügel 8+4, de la barre du bas à 4 cases, et d'un banc « Inhalt über der Falz ». Diagnostic chiffré exact (vérifié sur D06/M05) : première ligne actionnable à 537-2 265 px au bureau, 7 écrans sur 8 sous la pliure au téléphone.

## notes
**fidelite_proprietaire**: 7
**non_regression**: 8
**impact**: 9
**faisabilite**: 7
**coherence**: 9

## a_garder

### [1]
**idee**: P1+P2 · La Kopfzeile collante de 100 px et la forme compacte (data-kompakt) de la bande généralisée aux 69 écrans, la grande scène restant sur la Ressort-Startseite / Ressort-Karte (P3).
**pourquoi**: Vérifié : l'attribut existe (ZentraleBand.jsx l.29 ne le pose que pour 7 vues ; CSS zentraleV2.js l.106-119 déjà écrit). Gain mesuré sur D06 : la liste LN passe de y≈858 à ≈220 px sans retirer une seule tuile ni ancre. Pour le planificateur : changer de module dans le Ressort reste 1 clic, et il n'est plus obligé de remonter en haut pour le faire (tête collante). Pour la Lohn : le tableau est visible dès l'ouverture. C'est le gain le plus grand du concept pour le coût le plus faible ; condition : garder la bande complète à portée (P3a) pour que le propriétaire ne lise pas « on me l'a enlevée ».

### [2]
**idee**: P9 · Wochenplan : Analyse-Leiste repliée en chips chiffrés AU-DESSUS du plan, toolbar sur 48 px, tête de grille collante 56 px.
**pourquoi**: Tâche n°1 du planificateur : lire/compléter la première Baustelle. Avant : 2-3 écrans de défilement (y 2 265) ; après : 0 (y≈260). Ouvrir le Planungsassistent : avant 0 clic mais un long défilement, après 1 clic sur un chip qui dit déjà « 6 · 3 Konflikte » — le chiffre de tête rend le repli acceptable. Clauses 338/343/344/348/374 respectées à la lettre (au-dessus, horizontal, une Baustelle par ligne). Au téléphone (M05 : la première Baustelle est hors écran) : ≈350 px au lieu de 995.

### [3]
**idee**: P13+P14 · Téléphone : barre du haut sur une ligne (Ressort en or 10 px au-dessus du titre, jamais coupé), outils rares dans le tiroir, période en puce ; barre du bas à 4 cases égales avec le J amarré et une pastille qui dit ce qu'elle compte.
**pourquoi**: M05 montre « Wochen… », « Wochenbil anz », 5 outils dans la ligne, un J flottant qui recouvre la case « Mehr » et une pastille « 18 » sans mot. Le propriétaire a demandé exactement cela (« barre mobile en bas moche et surchargée »). Cibles 44 px tenues, aucun outil retiré (5 passent dans le tiroir où ☾/taille/🔒 sont déjà). Pour le planificateur en contrôle mobile : la semaine se change en 1 appui au lieu d'une rangée de 44 px permanente.

### [4]
**idee**: P4 · Kennzahlenleiste de 64 px (anneau 44, phrase, chips, geste principal or) à la place de la scène de 167-211 px, et P6 « un chiffre, un lieu ».
**pourquoi**: Sur D06 (LN), « 4 ohne LN » est écrit cinq fois dans 700 px : la répétition n'est pas de la clarté, c'est du bruit que l'œil recompte. La Leiste garde la signature ModulKopf (ueber/titel/satz/kennzahl/aktionen) et ses ancres ; le geste principal reste en or au même endroit. Pour la GF : les chiffres sont au même y sur chaque écran (prédictible, 453 n°8).

### [5]
**idee**: P11 · Les Kennzahlen deviennent des filtres cliquables (chip « Filter: ohne LN ✕ » visible, aria-pressed, bouton « Kacheln » pour la grille).
**pourquoi**: LN-Management : atteindre la liste des Schichten sans LN demande aujourd'hui tuile Bereich + onglet (2 clics, D06) ; après : 1 clic sur le chiffre. Le chiffre sert à quelque chose, donc il n'a plus besoin d'être répété. Le chip de filtre visible évite l'erreur « liste tronquée ».

### [6]
**idee**: P10+P20 · Une seule surface de défilement par couche (page / modale / tiroir), plafond de 50 lignes + « Mehr laden », et le banc « Inhalt über der Falz » (≤ 360 px bureau, ≤ 420 px téléphone, 0 défilement imbriqué) comme porte du train.
**pourquoi**: Au téléphone le doigt piégé dans une lucarne de 540 px est une faute d'ergonomie réelle pour la Lohn et le LN-Management (listes longues). La 457 reste tenue (taille fixe = la fenêtre). Le banc empêche que les lots suivants ré-empilent des rangées : « un principe qui ne se mesure pas est une intention ».

### [7]
**idee**: P8 · Ordre canonique : filtre › liste › formulaires/réglages › notes, les réglages mensuels en section repliée APRÈS la liste, les saisies fréquentes en tiroir/feuille.
**pourquoi**: Fuhrpark : 208 px (346 au téléphone) de « Einstellungen — Verbrauch » avant 4 véhicules ; Kostenmodell, Urlaub, Lohnabrechnungen idem. CSS `order` seul (déjà fait pour Material dans modulPremium.js). Première visite dépliée si liste vide : la tolérance est gardée.

### [8]
**idee**: P12 · Lage : accueil chaleureux conservé en 72 px, PushEinladung en ligne de 32 px dès la 2e visite, colonnes plafonnées à 6 lignes + « alle anzeigen ».
**pourquoi**: D01 montre « Nichts mehr verpassen » (68 px) entre le salut et le jour, et les KPI à 520 px. Le salut 30 px, la phrase du jour, « Josan jamais en haut » restent. Au téléphone trois Schichten visibles au-dessus de la barre au lieu d'une coupée.

### [9]
**idee**: P23 (partie couleur) · Rendre le bordeaux à son seul sens (Schicht incomplète / Ausfall) et passer la carte « Nächste Schicht » du Mitarbeiter en bleu nuit + or ; bande des 7 jours collante.
**pourquoi**: MA1 confirme : la prochaine Schicht est un aplat #7F1D1D identique à la couleur d'alarme de la clause 374. Pour le Mitarbeiter au soleil, une carte navy/or lit « demain tu travailles », un bordeaux lit « problème ». « Très peu de couleurs » (453 n°5) et « en vertical c'était mieux » tenus.

### [10]
**idee**: « Ein Wort, ein Ort » · Le fil d'Ariane lit le mot du Ressort (le menu affiché), l'ancien groupe NAVG en `title`.
**pourquoi**: D06 : fil « PLANUNG › Leistungsnachweise » sous une bande « Disposition » puis une barre « Leistungsnachweise » : trois vocabulaires pour un écran. Aucune entrée NAVG renommée (les 17 groupes restent dans NAV et en title) ; c'est l'affichage du fil qui s'aligne sur ce que l'utilisateur voit.

## a_rejeter

### [1]
**idee**: P3a · Ressort-Karte ouverte au SURVOL 300 ms de la puce (bureau) et à l'APPUI au téléphone, alors que le CLIC sur la même puce ouvre la Ressort-Startseite.
**pourquoi**: Deux gestes sur une cible de 32 px pour deux résultats différents : au téléphone (gants) « appui » et « clic » sont le même geste, l'utilisateur ne saura jamais s'il va ouvrir un volet ou changer de page ; au bureau un survol qui ouvre un volet de 383 px sous le curseur est une source d'ouvertures involontaires (le planificateur traverse la Kopfzeile des centaines de fois par jour). À remplacer par un seul geste explicite : un chevron 44 px « ▾ » à côté de la puce ouvre la carte (clic/appui, Échap ferme) ; la puce elle-même navigue. Garder la carte et la Startseite, rejeter le déclencheur.

### [2]
**idee**: P15 · Accordéon des modules dans la barre latérale (le Ressort courant déplie ses modules sous lui).
**pourquoi**: Le propriétaire a tranché le 03.11 : « la barre latérale ne montre plus que les 12 Zentralen » ; les modules y sont masqués à dessein (menueZentralen.js l.12). Avec P1/P2, les modules sont déjà à 1 clic dans la rangée 2 de la Kopfzeile, collante : l'accordéon duplique cette rangée (deux listes des mêmes 7 modules à l'écran, à 280 px l'une de l'autre) — c'est la répétition que P6 combat. « Menus ultra détaillés » du 07.10 est satisfait par la rangée 2 + la Ressort-Karte avec phrase par module. À ne garder, au plus, que comme option de Mein Konto › Anzeige (éteinte par défaut), sinon rejeter.

### [3]
**idee**: P21 · Dichte-Schalter Kompakt / Normal / Luftig à trois valeurs dès la refonte.
**pourquoi**: Un réglage de plus pour masquer qu'une seule densité n'est pas encore juste ; trois variantes triplent la surface de test (69 écrans × 2 largeurs × 2 thèmes × 3 densités = 828 cas pour le banc P20) et contredisent « cohérence absolue » (453 n°3). Le Wochenplan a déjà Übersicht/Normal/Detail parce qu'il est de nature différente. Livrer la densité « Normal » parfaite d'abord ; un choix Kompakt viendra si la Lohn le demande.

### [4]
**idee**: P1 · Enveloppe de la Kopfzeile par `display:contents` sur les anciens conteneurs (mainbar, NavFaden, ZentraleBand) pour rester zeilenneutral.
**pourquoi**: `display:contents` sur un `<nav>`/`<section>` supprime son rôle d'accessibilité dans plusieurs navigateurs (bug historique Chrome/Safari sur les éléments à rôle implicite) : le `aria-label="Brotkrumen"` et la landmark du fil, que l'esquisse promet de conserver, disparaissent pour le lecteur d'écran, et le banc d'ancres passe pourtant au vert (les data-anker restent dans le DOM). Le mécanisme est à remplacer par une vraie coque React (composant Kopfzeile qui reçoit les mêmes enfants via portail ou slots), ce qui coûte quelques lignes dans App.jsx mais ne casse pas la sémantique.

### [5]
**idee**: P7 (1) · Bandeaux d'explication repliés par défaut après la première visite, mémorisés en localStorage par appareil.
**pourquoi**: La Lohn et le LN-Management changent de poste, se connectent depuis le téléphone, vident le cache : chaque appareil redéplie tout ; et pour les règles qui conditionnent une décision (« Beträge nur für Lohn/GF/Admin »), replier la règle augmente le risque d'erreur. Garder le « i » dépliable et la Fußnote (sorts 2 et 3), mais le repli par défaut doit être décidé par ancre (le concept final marque chaque hint « notice » ou « règle ») et stocké dans le profil (Mein Konto › Anzeige), pas seulement par appareil.

## angles_morts
- Le « subconscient », le « chaleureux », l'« addictif » (03.11, 01.11) : l'esquisse rend l'app efficace et dense, elle ne dit rien de ce qui donne envie d'y rester — micro-interactions premium (confirmation d'une Schicht, Rückgabe acceptée, LN envoyé), transitions de la Kopfzeile, états vides rédigés, moments de réussite (« 11/11 Boxen komplett »). Le propriétaire a rejeté l'« éclatant » (kopfPremium) mais pas le raffiné : le concept final doit greffer une couche d'émotion mesurée sur cette ossature, sinon Wilfrid lira « plus compact » et pas « spectaculaire ».
- Hors-ligne et 4G faible pour le Mitarbeiter : aucune proposition sur ce que la feuille du bas, « Mehr laden », la confirmation de Schicht ou l'envoi du LN font sans réseau (file d'attente, état « wird gesendet », relecture de la Schicht d'hier en cache). C'est le critère n°1 du chantier et il est absent.
- Pile collante au téléphone : Kopfzeile 100-144 px + barre de filtre 44 + pastilles des jours 56 (Wochenplan) ou tête de section 44 = jusqu'à 244 px collés sur 783 visibles (31 %), avec police à 150 % (clause 403) davantage. L'esquisse ne fixe pas de plafond collant au téléphone ni de règle « ce qui colle se rétracte au défilement vers le bas » (rangée 2 cachée en descendant, revient en remontant).
- Clavier : la rangée 2 (pastilles) et le rail d'onglets ajoutent 7-11 arrêts de tabulation collants avant le contenu sur chaque écran ; pas de lien « Zum Inhalt springen », pas de rôle `tablist` avec flèches ←→ pour les rails, pas de raccourci pour sauter à `[data-inhalt]`. Pour la Lohn qui travaille au clavier, c'est une régression possible par rapport à aujourd'hui.
- Le Kasten / les modales du Wochenplan et le focus : l'esquisse renvoie au banc ln-navigation-bleibt-fest mais ne dit pas comment la Kopfzeile sticky (z-index 20) se comporte sous une modale ouverte depuis une ligne à y=4 000 (scroll lock, retour du focus sur la ligne avec `scroll-margin-top` = pile collante).
- Impression et PDF (Drucken, Plan als PDF, Lohn) : seulement « tout déplié » en une ligne ; rien sur la Kopfzeile en impression (doit disparaître), sur les chips de KPI-filtres (le PDF doit dire quel filtre était actif), ni sur les listes plafonnées à 50 lignes (le PDF rend-il 212 lignes ?).
- Chiffrage et séquence de livraison : 24 propositions, 9 « moyen », sans ordre de train ni dépendances (P1 dépend de P2 ; P9 de P19 ; P11 de P6 ; P18 de P17). Le concept final doit arrêter une suite de 4-5 lots avec, pour chacun, la mesure du banc P20 avant/après et une maquette côte à côte pour Wilfrid.
- Les 15 profils : tout est mesuré sur Disposition/LN/Material/Lohn ; rien n'est vérifié pour Unterkunft, Fahrgemeinschaft, QM, Statistiker, Projektmanager (bande à 2-3 modules, écrans à une seule section) où la Kopfzeile de 100 px avec rangée 2 quasi vide peut paraître disproportionnée ; règle à écrire : rangée 2 supprimée quand le Ressort n'a qu'un module visible pour ce profil.
- Le Tutorial (🎓) et ses étapes qui pointent la bande, la scène et les tuiles Bereiche : l'esquisse promet que les ancres tiennent, mais les textes du Tutorial (« Klicke auf die Kachel… ») décrivent des formes qui changent (pastille, chip, rail) ; à réécrire en 5 langues ? Non : allemand seul — mais à réécrire quand même.
**verdict**: C'est la meilleure base structurelle vue jusqu'ici : un diagnostic exact et vérifié sur pièces (D06 : tout l'écran est du chrome ; M05 : titres coupés, première Baustelle invisible), une thèse « dans le même sens » (mêmes jetons, mêmes composants, forme compacte déjà dans le code), et un gain mesurable pour les quatre utilisateurs — première ligne de données de 798 px (médiane) à ≈120-260 px, Planungsassistent à 1 clic au lieu de trois écrans de défilement, filtre LN à 1 clic au lieu de 2. La non-régression est travaillée sérieusement (ancres, max-height:0, impression, clauses 338/343/344/348/374), avec deux failles techniques à corriger (display:contents qui casse les landmarks ; survol/appui ambigu sur la puce du Ressort) et une faille politique (l'accordéon de la barre latérale va contre la décision du 03.11). Son angle mort est la moitié du brief du propriétaire : rien sur le « chaleureux », l'« addictif », les micro-interactions, les états vides, et rien sur le hors-ligne du Mitarbeiter ni sur le clavier de la Lohn face à une pile collante devenue plus lourde. Verdict : greffer dans le concept final P1-P2-P3b, P4, P6, P8, P9, P10-P20, P11, P12, P13-P14, P23 et « Ein Wort, ein Ort » comme ossature, rejeter le survol de P3a, P15, P21 et le display:contents, et exiger qu'une autre esquisse apporte la couche émotionnelle et le hors-ligne que celle-ci, fidèle à son angle, n'a pas voulu dessiner.