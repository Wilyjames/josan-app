**lentille**: Les utilisateurs : planificateur Einsatzleitung (1440 px, 8 h/jour + contrôle téléphone), Mitarbeiter au chantier (390 px, gants, 4G), Lohn/LN-Management (listes longues), Geschäftsführung (chiffres, alertes). Compte de gestes, lisibilité, erreurs évitées, accessibilité, hors-ligne ; vérifié sur pièces (D01, D06, M05, MA1) et dans le code (wochenplanPremium.js, DispoFalten.jsx, breiteFein.js, App.jsx mosaicH/wm-resize).
**esquisse**: « Le Wochenplan comme instrument de précision » : plan d'abord (grille à ≤ 420 px), Werkbank à droite pour les 13 Falten, grille Baustelle × Tag à colonne collante, Kasten en 4 zones à hauteur naturelle, liseré d'état bordeaux/ambre/vert, glyphes de conflit, tiroir 520 px, clavier complet, glisser-déposer gardé, téléphone 7 colonnes + FAB, performance mesurée.

## notes
**fidelite_proprietaire**: 8
**non_regression**: 6
**impact**: 9
**faisabilite**: 6
**coherence**: 8

## a_garder

### [1]
**idee**: 1 · Le plan d'abord : grille visible dès ≈ 420 px au bureau, Ressort-Leiste repliée à 56 px (dépliable, état retenu), Instrumentenzeile de chiffres.
**pourquoi**: C'est la correction la plus rentable de toute la refonte. Tâche « ouvrir le Wochenplan et voir la première Baustelle » : aujourd'hui ≈ 2 100 px de défilement (3–4 molettes) avant la 1re case, 0 case au pli téléphone (M05 confirme : + Baustelle, 4 boutons, pastille, Datum, recherche, KW, densité, Tag/Woche — rien du plan) ; après : 0 défilement. Répond mot pour mot à « voir tout son plan d'un coup d'œil, ne pas trop scroller ». Le pliage de la bande touche la coque de tous les écrans : à poser dans le concept « coque », pas seulement ici.

### [2]
**idee**: 3 · La colonne Baustelle collante (232 px bureau / 92 px téléphone) et la ligne comme grid-row, F S N ◷ toujours visibles sur chaque ligne.
**pourquoi**: Faisable en CSS pur (.wm-linie → grid 232px 1fr), zeilenneutral ; supprime l'effet « case de 150 px perdue dans 1 160 px de vide » et les 132 boutons répétés ; clause 400 respectée. Pour le planificateur qui défile en Detail (270 px/colonne), le nom de la Baustelle ne disparaît plus : moins d'erreurs d'affectation sur la mauvaise ligne.

### [3]
**idee**: 4 · Le Kasten en quatre zones à hauteur naturelle, Spuren alignées en sous-grille (rebrancher wochenplanPremium ①–⑥ avec repli align-items:stretch).
**pourquoi**: La couche existe (149 lignes, jetons seuls, aucun markup), débranchée le 05.11 uniquement par « même motif » que kopfPremium : elle n'a pas été rejetée pour elle-même. Hauteur naturelle = plus d'équipe coupée en silence (clause 2.2 du concept) ; rôle en étiquette à chasse fixe = lisible au soleil et en sombre. Coût petit, impact fort, c'est la greffe prioritaire.

### [4]
**idee**: 5 · Un seul vocabulaire d'état : liseré 3 px bordeaux / ambre / vert + pastille n/m, et le même code dans l'app Mitarbeiter.
**pourquoi**: MA1 le prouve : la carte « Nächste Schicht » du Mitarbeiter est peinte en bordeaux plein alors que, côté Dispo, le bordeaux veut dire « il manque quelqu'un ». Un Mitarbeiter qui passe à la Dispo (Teamleiter) lit la même couleur dans deux sens. Trois états, aucune couleur nouvelle : conforme à « très peu de couleurs » et « cohérence absolue ». Condition : garder les classes st-* et wm-unvollstaendig.

### [5]
**idee**: 6 · Les conflits nommés sur la case (⏾ Ruhe, ⧗ > 10 h, ⧉² Doppelschicht, ✎ Schein, ⌂ Unterkunft, ↔ Entfernung) reliés dans les deux sens au panneau Qualität.
**pourquoi**: D01 (Entscheidungen) et la Planungsqualität annoncent « 3 × BÜP-Schein · 10 × < 11 h Ruhe … » sans lien vers les cases : aujourd'hui, résoudre un conflit = lire la liste, chercher la ligne, deviner le jour (3–5 gestes, risque d'erreur) ; après = clic sur la ligne du panneau → case surlignée (1 geste). « Le refus s'explique ». À condition de garder un ⚠ de secours en Übersicht (point 6 px) pour que l'information ne disparaisse pas en vignette.

### [6]
**idee**: 7 · Le Kasten ouvert en tiroir droit 520 px, avec « Unten andocken » qui rend exactement la disposition actuelle (mosaicH 300 + poignée wm-resize).
**pourquoi**: Vérifié : App.jsx l.7082 borne la grille à 300 px et affiche l'éditeur dessous ; sur 900 px de hauteur il reste ≈ 450 px pour l'éditeur, la ligne éditée sort de l'écran. Le tiroir garde la ligne sous les yeux, et ‹ › pour passer à la case voisine supprime le cycle fermer-défiler-cliquer (3 gestes → 1). Le mode « andocken » protège la non-régression et l'habitude de Wilfrid.

### [7]
**idee**: 9 · Grille ARIA gridcell : flèches, Enter, Esc, N/P pour les lacunes, « / » recherche, F/S/N sur une ligne, « ? » aide-mémoire.
**pourquoi**: Tâche « compléter les 15 Schichten unvollständig de KW 45 » : aujourd'hui ≈ 15 × (Nächste ↓ + clic + défiler jusqu'à l'éditeur + retour) ; après : N, Enter, saisir, Esc, N… sans souris. C'est l'outil d'un planificateur 8 h/jour et il coûte peu (gestion de focus, rien d'écrit sans Enter). Accessibilité clavier gagnée par la même occasion.

### [8]
**idee**: 15 · Übersicht = la semaine sur un écran (56 px par ligne), zoom 90/100/110 retenu par appareil.
**pourquoi**: Mesure honnête : 12 lignes × 56 + gaps = 768 px, KW 45 tient en 1440×900 Werkbank fermée. Pour la Geschäftsführung et l'Einsatzleitung en contrôle du matin, c'est « d'un coup d'œil » littéralement. « + 4 weitere » cliquable empêche la coupe silencieuse.

### [9]
**idee**: 20 · Le Vortags-Schatten : équipe de la veille en filigrane dans la case vide, « ⧉ Übernehmen » 44 px, heure jamais reprise.
**pourquoi**: Geste le plus fréquent du planificateur (clause 374 « dupliquer pour le jour suivant ») ramené de 3 gestes (ouvrir case, menu, Team vom Vortag) à 1, sans rien écrire avant l'appui et sans zéro inventé (la case naît sans heure, donc bordeaux). Petit coût, grand confort, prédictif au sens de la charte.

### [10]
**idee**: 17 · La Belegungsleiste sous chaque jour (barre or/ambre/bordeaux + « 5 · 18 · 2 »), cliquable pour filtrer le jour par estompage.
**pourquoi**: Purement additif, donne à la GF et au planificateur la charge de la semaine sans défiler ; le filtre par estompage garde l'alignement (règle 374). Même chiffres repris dans la Tag-Leiste téléphone existante.

## a_rejeter

### [1]
**idee**: 10 · Le glisser-déposer gardé (personne, Kasten, ligne) avec appui long au téléphone.
**pourquoi**: Coût grand, bénéfice marginal une fois que 9 (clavier), 11 (feuille Duplizieren) et 20 (Vortags-Schatten) existent : changer une personne de jour passe déjà à 2 gestes par le tiroir. Risque d'écriture involontaire sur un écran de 8 h/jour, et au téléphone l'appui long 400 ms entre en conflit direct avec le défilement horizontal à 7 colonnes (clause 348) et avec les gants du chantier. À reporter dans une phase 2 explicitement facultative, jamais dans le concept de base.

### [2]
**idee**: 2 (partie) · « Josan » comme pastille dans l'Instrumentenzeile en haut de l'écran et dans le rail.
**pourquoi**: Wortlaut 556 (App.jsx l.6140, test wortlaut-556-josan-nie-oben) : « JOSAN NIE OBEN », la bande Josan est posée en fin de page sur tous les écrans. Une pastille « Josan » dans une ligne de 36 px sous la barre d'outils remet Josan en début de page. Garder Josan dans le rail (bord droit, pas « en haut ») mais le retirer de l'Instrumentenzeile ; « Frage an Josan » reste accessible via le rail ou en bas.

### [3]
**idee**: 8 · Le menu de ligne « ⋯ » qui range 7 commandes (↑ ↓ Soll Zwilling Zeile löschen Baustelle löschen Zeile senden).
**pourquoi**: Contredit « menus ultra détaillés, pas contractés en un petit menu » et la clause des menus (rien retiré, rien renommé — un déplacement derrière ⋯ est une contraction). wochenplanPremium ⑤ a déjà la bonne réponse, déjà écrite : ces commandes restent dans la cellule Baustelle, visibles au survol/focus de la ligne sur écran à pointeur, toujours visibles au toucher. Garder ⑤, pas ⋯ (ou ⋯ seulement comme doublon, jamais seul).

### [4]
**idee**: 19 · La Zeilen-Lupe (double-clic : une ligne en plein écran, les autres en liste à gauche).
**pourquoi**: Un quatrième mode de vue en plus d'Übersicht/Normal/Detail/zoom/tiroir/Werkbank : c'est un mode de trop, il complique l'apprentissage et le modèle mental (« où suis-je ? »). Le même besoin (une Baustelle de 12 personnes sur 3 Spuren) est couvert par la hauteur naturelle (4) + Detail + zoom 110 %. À garder au mieux comme idée de phase 2.

### [5]
**idee**: 2 (partie) · Panneau Werkbank en survol au-dessus de la grille avec voile 20 % entre 1 280 et 1 599 px.
**pourquoi**: Le bureau de référence est 1 440 px : la Werkbank serait presque toujours un voile modal sur la grille, donc on ne planifie pas avec le Planungsassistent ouvert, ce qui est le cas d'usage principal (« épingler »). Préférer, à 1 440, un panneau ancré de 360 px qui resserre les 7 colonnes à ≈ 110 px en Normal (hauteur naturelle, rôle au-dessus du nom comme à 1 280 px dans wochenplanPremium ②), et le survol seulement sous 1 280.

## angles_morts
- Position des Falten au téléphone : DispoFalten.jsx (Wortlaut 474, 08.10) dit explicitement « au téléphone en portrait, les panneaux passent APRÈS la grille, repliés » ; l'esquisse affirme que les clauses 338/343/344 les veulent AU-DESSUS et s'y conforme. Les deux textes se contredisent ; l'esquisse doit citer le Wortlaut le plus récent et trancher, sinon elle régresse 474 (ou 344) sans le savoir. M05 ne montre aucune Falte avant le pli, ce qui plaide pour 474.
- Lohnbuchhaltung et LN-Management (utilisateurs c) sont absents : la Werkbank (hauteur fixe + scroll, chiffres en pastilles, « → case ») est un patron qui devrait être généralisé aux listes longues (LN, Lohn, Postfach, D06), sinon le Wochenplan sera le seul écran « de précision » et le reste restera « grossier ». Le LN Kopf de D06 (anneau 0 %, 4 tuiles chiffres) ressemble déjà à une Instrumentenzeile : nommer le lien.
- Hors-ligne et 4G faible : aucune ligne sur ce qui se passe quand le tiroir enregistre sans réseau, ni sur le poids de la grille à hauteur naturelle au téléphone (content-visibility ne s'applique pas à une grille horizontale défilante en subgrid). Le Mitarbeiter sur chantier n'a pas de Speichern-Status hors-ligne décrit.
- Impression et PDF : « Plan als PDF » et « Drucken » existent ; la grille à colonne collante + sous-grille + Werkbank doit avoir une feuille @media print explicite (colonne Baustelle répétée, pas de rail, pas de tiroir). Non mentionné, et les clients reçoivent le plan imprimé.
- Lecteur d'écran : la grille ARIA gridcell est annoncée, mais pas la relation glyphe de conflit ↔ personne (aria-describedby sur la puce), ni l'annonce live (« Schicht Mo Karlsruhe gespeichert ») quand le tiroir enregistre ; les pulses et surlignages or 1 200 ms sont muets pour qui n'y voit pas.
- Multi-utilisateurs : deux planificateurs sur KW 45 en même temps ; le tiroir ouvert sur une case que l'autre modifie, le Zwilling d'un collègue, le « Rückgängig 10 s » après qu'un autre a écrit. Aucun mot sur le conflit d'édition, alors que 15 profils existent.
- Contraste réel du liseré ambre (--st-warn) sur ivoire et de l'or de nuit sur navy pour du TEXTE 10–11 px (ticks LN·RE·LO, « kein Einsatz », chiffres Belegungsleiste) : les tailles sous 12 px exigent 4,5:1 et l'or #B0893C sur ivoire ne l'atteint pas ; l'esquisse promet le contraste sans le mesurer sur ces petits corps.
- La charge visuelle totale par case en Detail : liseré + pastille n/m + ticks LN RE LO + jusqu'à 6 glyphes de conflit + ✉ Sendestand + « ⧉ von Mo » + statut vécu + Zeitlineal + kritisch : plus de 10 signaux dans 148 px de large. Il manque une règle de priorité (au plus 3 signaux visibles, le reste au survol) pour rester « très peu de couleurs » et « raffiné, pas éclatant ».
**verdict**: C'est l'esquisse la plus concrète et la plus fidèle au propriétaire de celles qui portent sur le Wochenplan : diagnostic vérifié sur pièces (2 100 px avant la première case, mosaicH 300, couche premium débranchée mais jamais rejetée), aucune couleur nouvelle, et des gains comptés qui tiennent (compléter 15 lacunes : de ≈ 60 gestes-souris avec défilement à N/Enter/Esc sans souris ; la Baustelle visible sans défiler). Les greffes prioritaires sont 1, 3, 4, 5, 6, 7, 9, 15, 20 et 17 — dont trois (4, colonne collante de 3, barre allégée de 8) sont déjà écrites dans wochenplanPremium.js et ne demandent qu'un rebranchement et une finition. Trois points doivent être corrigés avant adoption : la pastille « Josan » dans la ligne haute viole le Wortlaut 556 (Josan jamais en début de page), le menu « ⋯ » contracte sept commandes contre la clause des menus (wochenplanPremium ⑤ a la bonne réponse), et la position des Falten au téléphone contredit le texte du 08.10 (Wortlaut 474 : après la grille) — l'esquisse doit citer le dernier mot du propriétaire plutôt que d'affirmer « au-dessus ». Le glisser-déposer et la Zeilen-Lupe sont à reporter : coût grand ou mode de trop, bénéfice déjà couvert par le clavier, la feuille Duplizieren et le Vortags-Schatten. Faisabilité moyenne (6) parce que la Werkbank-portail et le tiroir demandent un composant enveloppant et une feuille d'impression, mais la stratégie strangler est juste et « Unten andocken » protège l'habitude actuelle ; verdict : à greffer largement, avec les trois corrections et une règle de priorité des signaux sur la case pour rester raffiné plutôt qu'encombré.