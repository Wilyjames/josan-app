**lentille**: Juge « utilisateurs » : (a) Einsatzleitung 8 h/jour à 1440 px + contrôle au téléphone ; (b) Mitarbeiter sur la voie, gants, soleil, 4G faible, 390 px ; (c) Lohn / LN-Management sur listes longues ; (d) Geschäftsführung chiffres et alertes. Pièces regardées : MA1 (Heute/Plan/Stunden/Chat du MA), M05 (Dispo téléphone : Wochenplan, Wochen-Übersicht, Bilanz, Postfach), D01 (Lage, Assistent, Entscheidungen, Zahlen-Cockpit bureau), D06 (Datencenter, LN, Notation, Material bureau) ; vérifications dans les sources (wochenplan.js : aucune règle sticky, scroll-snap-type:none l.101 ; App.jsx l.4232-4259 mobbarSchmal 2/3 ; notfall l.21173 en fin de Plan ; styles.js l.1792 W2 overflow:clip).
**esquisse**: « Le téléphone d'abord — Billet » : coque unique HandSchale (en-tête 56 px, barre du bas 64 px avec Josan dedans), objet Billet unique (Schicht MA, case Wochenplan, Entscheidung), Plan MA en un écran (mini-semaine + 7 billets repliés), Aktionsleiste collante, Billet à phases, Blatt (feuilles du bas), Dispo téléphone avec ligne Ressort en chips et grille ≤ 200 px, tableaux → cartes par une règle, tiroir Zentralen dépliables, MA « Breit » au bureau.

## notes
**fidelite_proprietaire**: 8
**non_regression**: 8
**impact**: 8
**faisabilite**: 6
**coherence**: 8

## a_garder

### [1]
**idee**: Le Billet unique (tête navy 44 px, corps blanc, liseré 4 px = statut, replié 72 px) pour la Schicht MA, la case Wochenplan Dispo et l'Entscheidung ; bordeaux réservé à l'incomplet.
**pourquoi**: Sur pièces (MA1) la même Schicht Neustadt est à la fois une carte ivoire « Bestätigt » sur Heute et une carte rouge « nächste Schicht » sur Plan : incohérence visible pour le salarié, et le rouge perd son sens d'alerte (clause 374). C'est l'idée du propriétaire (hotfix « Premium Billet » du 01.11), livrable par enveloppement des classes mcard/wm-card ; c'est le levier de « cohérence absolue » le moins coûteux.

### [2]
**idee**: En-tête téléphone 56 px avec titre sur UNE ligne (ellipse, jamais de coupure dans le mot) et le bouton Josan comme dernière case de la barre du bas au lieu de flotter.
**pourquoi**: M05 montre « Wochen… », « Wochenbil/anz », « Baustellen-/Postfach » et le J flottant qui chevauche le coin de la barre sur les 4 captures ; MA1 montre le J posé sur le contenu de Heute et sur la liste des Abteilungen. Correction directe de « grossier et mal aligné » et de « barre mobile moche », zéro perte de fonction (le J garde cloche et badge).

### [3]
**idee**: Plan MA en un écran : ‹ KW › 44 px, ligne d'action unique (« 2 Schichten warten · Alle bestätigen »), sept Billets repliés de 72 px en vertical, le prochain ouvert, jours libres en 36 px, Wecker/Push/Fahrzeug en 3 lignes sous la liste.
**pourquoi**: Aujourd'hui (MA1 ma-plan) : KW, Deine Woche, carte rouge Hero, Wecker or, Push… la première carte de jour est sous le pli, la semaine demande ≈3 écrans. Après : Mo→So visibles dans 844 px. Bestätigen une Schicht : avant Plan → défiler ≈2 écrans → ✓ (3 gestes + scroll) ; après Plan → ✓ dans la ligne d'action ou le Billet ouvert (2 gestes, zéro scroll). Répond mot pour mot à « voir tout son plan d'un coup d'œil » et « en vertical c'était mieux ».

### [4]
**idee**: Aktionsleiste collante de 56 px au-dessus de la barre quand un Billet est ouvert (✓ Bestätigen · ? Unsicher · ✕ Ablehnen en texte, puis chips LN · Route · Anrufen · PSA · Problem · Kann nicht), mêmes boutons portés par portal.
**pourquoi**: Pour le salarié ganté au soleil : trois cibles de 44 px à hauteur de pouce, libellées en mots (pas icône seule), toujours au même endroit. Les handlers existants (SchichtBestaetigung l.20920, btn-problem l.21112, tp-link Route l.20906) ne changent pas.

### [5]
**idee**: Le Billet à phases (Vorher / Anreise / Im Einsatz / Danach) qui réordonne les actions existantes, pur et testable (billetPhase.js), « nicht gemessen » si start/ende manquent.
**pourquoi**: C'est la seule proposition qui touche « prédictive / contextuelle / smart » sans nouvelle donnée ni nouveau droit : la bonne action en premier selon l'heure (LN hochladen le lendemain, Route dans la voiture). Petit coût, fort effet d'« envie d'y rester ». À condition du test minuit/fuseau cité dans les risques.

### [6]
**idee**: Blatt (feuille qui monte du bas) pour les modales MA sous 820 px, même composant « frage », résumé de la Schicht en tête, pied collé avec le bouton principal 48 px.
**pourquoi**: Kann nicht / Krankmeldung / Tausch au téléphone : bouton de validation sous le pouce, contexte rappelé (« Fr 06.11 · Neustadt »), Échap et piège de focus conservés. Deux coques pour un seul code : non régressif au bureau.

### [7]
**idee**: Dispo téléphone : ligne Ressort de 44 px en chips (ZentraleBand réécrite pour < 820 px, mêmes données zentralen.js, fondu de bord), ‹ KW › intégré, toolbar en chips + « ⋯ » (Blatt), première ligne de Baustelle à y ≤ 200 px.
**pourquoi**: M05 : avant la grille s'empilent mainbar, KW, fil d'Ariane, bande de 130 px aux tuiles coupées (« Wochen-Übersicht » tronquée sans indice), 6 boutons, pill, Datum, Suche/Filter ≈ 645 px ; la grille est sous le pli à 844 px. Pour l'Einsatzleitung qui contrôle depuis le téléphone, c'est passer de 1 écran de chrome + scroll à la grille visible immédiatement, sans retirer un seul des 8 boutons.

### [8]
**idee**: Tableaux → cartes sous 620 px par une règle générique (wrapper qui lit le thead et pose data-label), hauteur fixe 60 vh + défilement interne + « 12 von 48 ».
**pourquoi**: Lohn, LN, Fuhrpark, Dokumente : une règle au lieu de 69 bricolages, règle 457 respectée, aucune colonne retirée. Faisabilité à vérifier sur colspan/tri, mais le principe est le bon pour (c).

### [9]
**idee**: Hors-ligne visible sur l'objet (anneau pointillé sur la pastille d'état tant que le serveur n'a pas confirmé, « 2 warten » près de la Glocke, « Stand 08:18 · offline »), raccourcis PWA Plan/Stunden/Notfall.
**pourquoi**: Le salarié sur la voie en 4G faible doit savoir si SON Bestätigen est parti ; OfflineLeiste dit la coupure, pas l'état de l'écriture. Aucune écriture nouvelle, lit la même file.

### [10]
**idee**: Notfall : bouclier 44 px dans l'en-tête MA (trait ivoire au repos) → Blatt bordeaux « 112 anrufen / Standort senden / Notfallkontakt / Ansprechpartner », double appui anti-erreur ; le bloc du bas reste.
**pourquoi**: Aujourd'hui le bloc Notfall est après toutes les cartes de la semaine (App.jsx l.21173) : l'urgence demande un défilement complet. Rendu deux fois, ancre conservée.

### [11]
**idee**: Tiroir « Mehr » avec recherche en tête, Favoriten, 12 Zentralen dépliables EN PLACE (2 appuis vers n'importe quel écran), pied capsule conservé.
**pourquoi**: Concilie « plus trop de menus à cliquer » et « menus ultra détaillés, pas contractés » : aujourd'hui tiroir → Zentrale → bande → tuile = 3 appuis et des tuiles coupées ; demain 2 appuis, les 69 entrées lisibles en toutes lettres (n°60).

### [12]
**idee**: Push demandé en Blatt après le premier geste réussi, plus jamais en bande avant le prénom ; Anträge en chips trait + liste de Billets avec suivi ; « Josan folgen » en glyphes monochromes navy.
**pourquoi**: D01 et MA1 montrent la bande « Nichts mehr verpassen » et le toast « 8 neue » posés avant « Guten Morgen » (« Josan ne doit jamais être en début de page »). Les emoji et les bleus Facebook/Instagram sont les deux seules entorses à « très peu de couleurs » dans l'app MA : petites corrections, grand effet de finition.

## a_rejeter

### [1]
**idee**: Balayer le Billet replié vers la droite = Bestätigen (même optionnel, avec Rückgängig 5 s).
**pourquoi**: Pour (b) : gants, téléphone dans la poche, main qui défile la liste de 7 billets de 72 px — un balayage accidentel sur une liste verticale est le cas typique ; « rassurante » et « sécurisée » priment sur « addictive ». Les trois boutons de 44 px de l'Aktionsleiste suffisent : 2 gestes, zéro ambiguïté. À retirer du concept, pas à rendre optionnel (un réglage de plus à expliquer).

### [2]
**idee**: Pincer pour changer de densité (Übersicht/Normal/Detail) dans le Wochenplan téléphone.
**pourquoi**: Geste à deux doigts, invisible, non découvrable, en conflit avec le zoom d'accessibilité iOS et le scroll-snap horizontal ; les gants l'interdisent. Garder uniquement le segment Übersicht | Normal | Detail déjà présent (M05) et le bouton ⊕/⊖ 44 px.

### [3]
**idee**: « Deine Woche » en sept colonnes-barres de temps 06 h–22 h (segment coloré par statut) dans des colonnes de 46 px.
**pourquoi**: Trois faiblesses : une Schicht de nuit 22:00–06:00 n'entre pas dans une barre 06–22 (clause « Früh/Spät/Nacht alignés ») ; à 46 px de large une barre de ~120 px de haut avec un segment de 2-3 mm ne se lit pas au soleil ; et la tuile actuelle (MA1 : date, heure 07:00, points de statut) dit déjà l'essentiel. Garder la mini-semaine existante (maWocheKalender) avec statut par liseré/point et appui = défile au Billet ; ne pas inventer un deuxième langage temporel.

### [4]
**idee**: Colonne de jour à 78 % de la largeur restante avec scroll-snap (≈1,3 jour visible) présentée comme la réponse à la clause 348.
**pourquoi**: La clause dit « horizontal, 7 colonnes » : à 390 px la proposition montre un jour et un tiers, c'est un carrousel de jours, pas une semaine ; c'est de fait le mode Tag avec un geste de plus. Le mode Woche téléphone doit soit montrer 7 colonnes serrées en densité Übersicht (7 × ~40 px après la colonne Baustelle 92 px : heure + initiales, lisible ?) soit assumer le mode Tag ; à trancher en QCM avec le propriétaire, pas dans l'esquisse. Le sticky-left + snap sous W2 (overflow:clip) reste de toute façon à mesurer sur iOS avant promesse.

### [5]
**idee**: Déplacer Tutorial, Team online, Loupe, Favoris ★ et Lien 🔗 de la Dispo dans la feuille « ⋯ » de l'en-tête.
**pourquoi**: Ajoute un appui à la loupe (N3) et aux favoris (N4) pour l'Einsatzleitung au téléphone ; le propriétaire a demandé des « menus ultra détaillés, pas contractés ». Compromis : garder Glocke + Loupe visibles (le titre garde ≈200 px sur 390 avec burger 44 + 3 × 44), ne mettre dans « ⋯ » que Tutorial, Team online, Abmelden, Lien.

### [6]
**idee**: Retour haptique navigator.vibrate sur Bestätigen et Notfall.
**pourquoi**: Non supporté sur iOS Safari (la majorité des téléphones de chantier), donc comportement différent selon l'appareil — contraire à « consistante » ; garder seulement le retour visuel (liseré vert + ✓ tracé).

## angles_morts
- LE BUREAU 1440 EST PRESQUE ABSENT alors que c'est là que le propriétaire a formulé ses rejets les plus récents (« grossier et mal aligné », « trop de menus à cliquer », rails d'or rejetés le 05.11) : sur D06, chaque écran empile bande Ressort (≈190 px : titre, phrase, 7 tuiles) + ligne de tuiles « Bereiche » + onglets + tuiles KPI ≈ 450 px avant le premier contenu (LN, Material, Datencenter) ; l'esquisse ne propose rien pour cette triple navigation répétée sur 69 écrans, ni pour le fil d'Ariane doublé par la bande, ni pour l'alignement des cartes KPI. Le titre « téléphone d'abord » ne dispense pas de dessiner la journée de 8 h de l'Einsatzleitung.
- LE MODE SOMBRE n'est pas traité comme un premier citoyen (« tout doit vraiment être en dark mode, raffiné et premium ») : la planche K01 n'a pas été ouverte, les valeurs --nacht-* sont citées de tête, aucune proposition ne juge un écran sombre réel (contraste de l'or de nuit sur --nacht-flaeche, liserés, cartes).
- GESCHÄFTSFÜHRUNG (d) : rien sur Zahlen-Cockpit, Berichte, Finanzen, Rentabilität — sur D01 le Zahlen-Cockpit ouvre sur une liste « Kompass » de 4 cartes jaunes identiques sans un seul chiffre visible ; le chef qui veut « les chiffres et les alertes » n'a pas de proposition.
- LOHN / LN-MANAGEMENT (c) AU BUREAU : la règle tableau→cartes ne vaut que sous 620 px ; à 1440 les listes longues (LN, Lohn, Löhne) n'ont ni hauteur fixe + scroll interne (règle 457), ni en-tête de tri collant, ni densité réglable ; D06 d-ln montre encore 4 tuiles KPI + 5 tuiles Bereiche + 3 onglets + 2 alertes avant la première ligne.
- LE TOAST DE NOTIFICATION (« 8 neue Benachrichtigungen ») chevauche l'en-tête sur D01 (Lage, Assistent) au bureau comme au téléphone : non traité en tant qu'objet (position, durée, pile).
- CLAVIER AU BUREAU : la charte demande « focus, clavier » ; l'esquisse ne dit rien de la navigation clavier dans le Billet, l'Aktionsleiste ou le Blatt (ordre de tabulation, aria-expanded, rôle des chips de ressort), ni de G+lettre (N5) sur la nouvelle coque.
- LA BANDE ZENTRALE AU BUREAU reste « telle quelle » par choix, mais c'est précisément l'un des objets « grossiers » : titre + phrase + tuiles à deux lignes (D06) répétés sur chaque écran ; au minimum une variante repliée (une ligne de chips, comme au téléphone) ou mémorisée par écran devait être proposée.
- Clavier virtuel Android + Aktionsleiste collante + barre du bas : trois couches fixes sur 844 px laissent ≈300 px au formulaire ; visualViewport est cité dans les risques mais aucune règle de repli (masquer la barre du bas quand un champ a le focus) n'est dessinée.
- Hors-ligne : l'esquisse montre l'état mais pas la lecture — le Plan de la semaine suivante « déjà dans data » n'est pas prouvé pour le Material, le Chat et les Anträge ; que voit le salarié qui ouvre Anträge sans réseau ?
- Impression / PDF (Drucken, Plan als PDF) et orientation paysage du téléphone : non mentionnées, alors que la Dispo imprime le Wochenplan et que la grille 7 colonnes serait lisible en paysage.
**verdict**: L'esquisse est fidèle au propriétaire (navy/or/ivoire sans rien d'étranger, l'idée du Billet est la sienne, les rails d'or ne reviennent pas) et elle est la première à regarder l'app par les yeux du salarié ganté : Bestätigen passe de 3 gestes + 2 écrans de défilement à 2 gestes sans scroll, le Wochenplan Dispo au téléphone passe de 645 px de chrome à ≤ 200 px, les titres cassés et le bouton J qui chevauche la barre disparaissent — tout cela est visible sur les planches MA1 et M05, donc jugé sur pièces. La non-régression est crédible parce que tout est enveloppement (strangler fig : classes, ancres et handlers conservés, App.jsx zeilenneutral), mais la faisabilité tombe à 6 sur trois points : le sticky-left + scroll-snap sous W2 non mesuré sur iOS, la règle tableau→cartes face aux colspan/tri, et la « semaine » téléphone qui n'affiche en fait qu'1,3 jour (clause 348 non satisfaite). Il faut rejeter ce qui est joli mais dangereux pour un homme sur la voie : balayage = Bestätigen, pincement de densité, barres de temps 06–22 h illisibles à 46 px, vibrations absentes sur iOS. L'angle mort est massif : le bureau 1440 — où l'Einsatzleitung passe 8 h, où le chef veut ses chiffres, où Lohn et LN traitent leurs listes — reçoit une seule mesure (replier 5 volets du Wochenplan en chips) alors que D06 montre ≈450 px de bande + tuiles + onglets avant tout contenu sur chaque écran, et le mode sombre, pourtant exigé « partout », n'a été ni regardé ni jugé. Verdict : greffer dans le concept final la coque téléphone, le Billet, le Plan en un écran, l'Aktionsleiste, les phases, le Blatt, la ligne Ressort en chips, le tiroir dépliable, le hors-ligne visible et le Notfall en tête (11 idées), mais ne pas en faire l'ossature : le concept final doit porter la même rigueur sur la bande Zentrale, les KPI et les listes du bureau, et sur le sombre.