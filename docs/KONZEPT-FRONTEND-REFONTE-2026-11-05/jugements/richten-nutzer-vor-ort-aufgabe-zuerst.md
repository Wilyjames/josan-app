**lentille**: Les utilisateurs : (a) Einsatzleitung 8 h/jour à 1440 px + contrôle au téléphone ; (b) Mitarbeiter sur chantier, gants, soleil, 4G faible, 390 px ; (c) Lohn / LN-Management sur listes longues ; (d) Geschäftsführung chiffres et alertes. Mesure : gestes par tâche fréquente avant/après, lisibilité, erreurs évitées, apprentissage, accessibilité (44 px, contraste, clavier), hors-ligne. Vérifié sur pièces : D01 (lage, assistent, entscheidungen, gfcockpit), D06 (datencenter, ln, notation, material), M05 (m-plan, m-quartal, m-bilanz, m-postfach), MA1 (ma-heute, ma-plan, ma-stunden, ma-chat) ; les références de code citées par l'esquisse existent (startTag.js dispoErledigen l.110-137, kompass.js ABSCHLUSS_BEDINGUNG l.73 / KOMPASS_SCHWERPUNKT l.148 / AUFSCHUB_ART l.243, zentralen.js EIGENER_KOPF l.225, ZentraleBand data-kompakt l.29, useMinutenTakt).
**esquisse**: « La tâche d'abord » — /tmp/claude-0/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/scratchpad/agents/rapport-entwerfen-aufgabe-zuerst.json (22 propositions P1-P22, diagnostic chiffré sur captures, coque, wochenplan, mitarbeiter, risques). Thèse : un objet pur « Arbeitsvorrat » cité par cinq surfaces, une carte « Nächster Schritt » en tête de la Lage avec le geste de la règle armé dans la ligne, le « Stapel » au téléphone, le rythme Morgen-Brief · Arbeit · Feierabend, une feuille Später/Ablehnen unique, la bande de Zentrale repliée en rail au défilement, le Wochenplan avec sa grille au premier écran.

## notes
**fidelite_proprietaire**: 8
**non_regression**: 8
**impact**: 9
**faisabilite**: 6
**coherence**: 9

## a_garder

### [1]
**idee**: P1 Arbeitsvorrat : un objet pur calculé par tic de minute, cité par salutation, portes, barre latérale, cloche, J et Koordination ; Zähler-Bank qui rougit dès que deux surfaces impriment deux nombres pour un fait
**pourquoi**: Vérifié sur D01 : d-lage montre bien 5 / 14+2+12+2+3 / 24 / 55 / 67 / 8 pour « combien m'attend », et D06 montre LN à 9 (menu) contre 4·16·2·0/16 (module). Pour le planificateur et la GF c'est LA cause du « on ne se repère pas » ; une source unique + un banc automatisé rend la cohérence vérifiable au lieu de promise. Les quatre sources ad hoc de dispoErledigen restent comme Herkunft : rien ne disparaît.

### [2]
**idee**: P2 + P8 carte « Nächster Schritt » en tête de la Lage avec geste armé, « Fertig, wenn », Frist, « Danach » (2 lignes), et portes devenues lignes de 56 px qui mènent à la LIGNE (ancre + id) et non à l'écran
**pourquoi**: Tâche « rappeler Timon non confirmé » : aujourd'hui Lage → porte (1) → Bestätigungen 2 671 px, recherche visuelle → Erinnern (2) → confirmer (3) ; après : [Erinnern] dans la ligne (1) → Übernehmen (2), zéro défilement. Sur d-lage la première carte de travail est à 48 % de l'écran derrière l'invitation push : descendre celle-ci sous « Deine Aufgaben » est une évidence pour les 15 profils (p-*). La carte respecte 453 #1/#8/#10 et « Josan jamais en tête ».

### [3]
**idee**: P3 REGEL_GESTE : table pure règle → geste, feuille de confirmation en UNE étape préremplie, écriture par la porte existante du module, « sans handler pas de bouton »
**pourquoi**: Kraftstoff « Freigeben 24,80 € » : aujourd'hui menu Kraftstoff (1) → Bereich (2) → ligne (3) → Freigeben (4) → confirmer (5) ; après : cloche ou porte [Freigeben 24,80 €] (1) → Übernehmen (2). La feuille obligatoire évite l'exécution par mégarde (gants, pouce), la préremplie évite la ressaisie, le passage par la porte du module évite tout nouveau chemin de droits. À greffer avec la condition : montant ou argent → jamais validé par Entrée seule, clic explicite sur « Übernehmen ».

### [4]
**idee**: P22 Wochenplan : rail « Analyse » replié et mémorisé, « Frage an Josan » dans la bande du bas, grille ≤ 620 px du haut, un seul or = prochain pas du plan, points de la file sur chaque Kasten
**pourquoi**: Le planificateur vit 8 h dans cet écran et sa grille commence aujourd'hui à 2,4 écrans (df-plan) ; sur m-plan (M05) la grille n'est même pas visible au premier écran, cinq boutons égaux et la bande prennent tout. Rien n'est retiré, 374/348 sont tenues à la lettre, 556 enfin respectée. C'est le gain le plus mesurable de toute l'esquisse (2 137 px → ≤ 620 px, zéro clic).

### [5]
**idee**: P15 Mitarbeiter « Jetzt zu tun (5) » complet, rouge en premier, un seul or [Hochladen], « Willkommen » différé après le premier devoir, « Deine Anträge » sur le premier écran
**pourquoi**: MA1 ma-heute : « Jetzt zu tun 2 » ne porte que Dokumente 3 et LN 2 ; le cadre rouge « LN fehlt » est à 4 écrans. Pour le Mitarbeiter au soleil, un seul bouton or pleine largeur en haut est la seule chose lisible ; LN hochladen passe de « défiler 4 écrans ou Anträge → tuile » à 1 tap. Les sept onglets ne bougent pas, l'anneau 0/3 reste.

### [6]
**idee**: P7 SpaeterBlatt : une seule feuille motivée pour Später · Vertagen · Erinnerung · Frist verlegen, 4 raisons de maison en pastilles, retour visible « Zurück : der Sachverhalt hat sich geändert »
**pourquoi**: « Le refus s'explique » devient un motif obligatoire en un geste (pastille) au lieu d'un champ vide ; un seul composant à apprendre pour quatre libellés existants ; coût petit, les données (aufschuebe, AUFSCHUB_ART, abdruck) sont déjà là.

### [7]
**idee**: P11 Entscheidungen en table dense à hauteur fixe + défilement intérieur, ligne 56 px, dépliage sur place, clavier J/K/Entrée/O/S, groupes par règle collés
**pourquoi**: D01 d-entscheidungen : une carte de 330 px avec cinq boutons égaux et un tableau encadré dans la carte ; 19 faits = 6 300 px. Pour la Lohn/LN-Management c'est le seul endroit de l'esquisse qui traite une liste longue sérieusement ; à étendre comme patron aux listes Lohn, Löhne, LN Zuordnung (règle 457).

### [8]
**idee**: P4 zone unique de toast (bas-centre, marge droite 88 px, un à la fois) + ligne d'arrivée dockée sous la cloche avec geste inline ; panneau cloche à deux onglets Zu erledigen / Infos
**pourquoi**: D01 : la carte d'arrivée chevauche « Link kopieren » sur quatre vues ; le toast couvrait le J (mesuré). Séparer devoirs et infos répond à « 67 » rouge qui compte « Wörterbuch angenommen » comme un devoir. Condition : le chiffre rouge reste pour kritisch non accusé, l'infobulle montre les deux nombres, une étape de Tutorial l'explique.

### [9]
**idee**: P9 + P14 barre latérale/tiroir : bordeaux seulement si un fait « rot », pilule encre sinon, point or sur la Zentrale du prochain pas ; groupe « JETZT » (≤ 3) dans le tiroir téléphone
**pourquoi**: M05 et D01 : 8 des 12 Zentralen en bordeaux, 21 et 1 au même poids ; pour la GF qui veut les alertes, la couleur redevient un signal. Mêmes chiffres, mêmes entrées, n°60 intact, barre du bas inchangée.

### [10]
**idee**: P12 + P17 : l'anneau du ModulKopf = chiffre de la pastille, KPI avec définition, « Nicht gemessen » en ligne fantôme repliée
**pourquoi**: D06 d-ln : anneau « 0 % Tage komplett », tuiles 4·16·2·0/16, pastille 9 : le LN-Management ne peut pas dire lequel est « son » chiffre. Une définition au survol (« ohne RE = Rechnung fehlt — zählt nicht in der Pastille ») coûte peu et évite les mauvaises priorités ; « nicht gemessen » reste honnête sans coûter un tiers d'écran.

## a_rejeter

### [1]
**idee**: P13 balayage gauche/droite sur la carte Stapel (Später / Öffnen)
**pourquoi**: Avec des gants, au soleil, sur un téléphone en 4G faible, un balayage est un geste non découvrable, non annulable et en concurrence avec le défilement horizontal du Wochenplan (348) et le retour-arrière iOS ; le propriétaire demande « intuitive, tolérante ». Garder la carte, le compteur « 1 / 24 », les boutons 44 px et le « › » ; aucun balayage.

### [2]
**idee**: P6 bouton « Tag abschließen » qui écrit une ligne de Verlauf
**pourquoi**: Invariant « données/serveur intouchés » : c'est une écriture nouvelle d'un type nouveau, sans porte de module existante ; elle crée un rituel facultatif que personne ne tiendra et un faux signal pour la GF (« 7/2/3 » dépendra de qui a cliqué). Garder le Feierabend CALCULÉ (erledigt · vertagt · morgen) en lecture seule, « nicht gemessen » si le Verlauf n'est pas lu.

### [3]
**idee**: P20 raccourcis Alt+J / Alt+K pour le pas-à-pas
**pourquoi**: Alt+lettre entre en conflit avec les menus des navigateurs (Firefox, Edge) et le lecteur d'écran ; la maison a déjà un schéma G+lettre (N5) et « / » dans le Wochenplan. Garder « Aufgabe 1/24 ‹ › » dans le fil d'Ariane et le groupe « Nächste Schritte » dans Ctrl+K ; brancher le pas-à-pas sur le schéma existant (par ex. G puis N / G puis P) ou J/K hors champ comme P11.

### [4]
**idee**: P16 « Entrée accepte le Vorschlag » généralisé à toute feuille
**pourquoi**: Pour un montant (Kraftstoff 24,80 €), une période de LN ou une affectation, Entrée depuis un champ prérempli valide une proposition sans l'avoir lue ; c'est l'erreur fréquente que la Lohn paie ensuite. Garder le champ `.feld-vorschlag` et son étiquette Herkunft, mais l'acceptation est toujours un clic/tap sur « Übernehmen » quand la feuille touche de l'argent, une date de paie ou une affectation de personne.

### [5]
**idee**: P21 repli de la bande de Zentrale en rail dès le premier défilement, sur tous les écrans
**pourquoi**: Le propriétaire a construit cette bande le 03.11 ; un repli automatique au scroll avec redéploiement par « ⌄ » produit un saut de 250 px de contenu sous la souris (layout shift) et sera vécu comme « la bande a disparu ». À garder seulement sous forme stable : le rail compact de 56 px devient collé (sticky) et la bande pleine reste en haut de page sans animation de repli — on y revient en remontant, pas en cliquant ; aucune bascule pendant le défilement.

### [6]
**idee**: P18 déléguer avec point « online » et 3 suggestions, bloc Team-online replié dans un popover ailleurs
**pourquoi**: Pas rejeté sur le fond mais à retirer du lot fondateur : il dépend d'une présence temps réel et d'une notification nouvelle portant un geste inline ; sans règle de rappel à la Frist et sans verrou « déjà übernommen par Annie », deux planificateurs traiteront le même fait. À reprendre après P1/P3, avec un état « Übernommen von … » visible sur la ligne.

## angles_morts
- HORS-LIGNE ET 4G FAIBLE : les gestes inline (Lage, cloche, bande, Stapel) n'ont aucune histoire hors ligne — que devient « Übernehmen » sans réseau ? Le portail Mitarbeiter a déjà la bande « Unterwegs · Mit Netz · Jetzt übertragen » (file d'envoi) ; l'esquisse ne la réutilise ni pour le Dispo au téléphone ni pour le Hochladen du LN en zone blanche. Chaque feuille doit dire « wird gesendet, sobald Netz da ist » et la ligne garder un état « ausstehend ».
- RAFRAÎCHISSEMENT APRÈS GESTE : le vorrat est calculé « une fois par minute » ; après [Erinnern] le chiffre 14 resterait 14 jusqu'à 59 s — pour l'utilisateur, le geste a échoué. Il faut une mise à jour optimiste immédiate (fait marqué « in Arbeit ») puis le recalcul au tic, sinon P1 détruit la confiance qu'il veut créer.
- FINITIONS VISUELLES : le propriétaire dit « tout est grossier et mal aligné », « vraiment haut de gamme dans chaque écran », « dark mode raffiné » ; l'esquisse ne propose ni grille d'alignement, ni échelle typographique, ni rythme d'espacement, ni rendu sombre concret — elle règle le QUOI (la tâche) et laisse le COMMENT CELA SE VOIT à une autre lentille. À greffer obligatoirement avec une esquisse « finitions ».
- LISTES LONGUES HORS ENTSCHEIDUNGEN : pour la Lohn (lohn, lohnmonat, loehne), le LN (Zuordnung, Klassisch), Datencenter (28 documents, D06), la règle 457 est citée comme principe mais aucune table n'est dessinée (colonnes figées, tri, en-tête collé, clavier, sélection multiple, virtualisation). La lentille (c) reçoit presque rien.
- CONCURRENCE ENTRE PLANIFICATEURS : Annie, Thierry, Medard voient le même « Nächster Schritt 1 von 24 » ; qui le prend ? Sans « Übernommen von Thierry · 08:12 » sur la ligne et dans le vorrat, deux personnes rappellent Timon deux fois. Le Kompass a uebernahmeAufgabe ; l'esquisse ne l'affiche pas.
- ACCESSIBILITÉ DES ÉTATS DYNAMIQUES : okrow vert de 10 min, ligne d'arrivée 9 s, pas-à-pas ‹ › — rien sur aria-live, sur le retour du focus après fermeture d'une feuille (bottom sheet/popover), ni sur l'ordre de tabulation d'une ligne avec geste sombre + « ··· ». Le banc focus/44 px est cité, pas conçu.
- APPRENTISSAGE ET CHANGEMENT DE SENS : trois chiffres changent de sens le même jour (cloche = devoirs, Punkte = file, anneau = pastille) ; l'esquisse promet « une étape de Tutorial » sans la dessiner ni prévoir un mode de transition (ancien compte visible en infobulle pendant 2 semaines).
- PROFILS SANS SCHWERPUNKT : Statistiker, Projektmanager, QM, Material, Fuhrpark — la carte « Nächster Schritt » suppose que KOMPASS_SCHWERPUNKT et au moins une règle existent pour chacun des 15 profils ; sinon la Lage de ces profils ouvre sur une carte vide ou « nicht gemessen ». À vérifier profil par profil (p-*.png) avant de généraliser.
- RECHERCHE DE LA TÂCHE PAR LA LOUPE : « erinn… » filtre les tâches — mais au téléphone la loupe n'a pas de clavier physique ; rien sur la dictée (le micro existe dans « Frage an Josan »).
**verdict**: L'esquisse est la plus solide sur le fond que l'on puisse attendre pour cette app : son diagnostic est mesuré sur les captures (sept chiffres pour « combien m'attend », travail à 48 % de l'écran, grille du plan à 2,4 écrans, LN fehlt à 4 écrans chez le Mitarbeiter) et chaque proposition cite une pièce de code qui existe réellement. Pour le planificateur et le Mitarbeiter, elle divise par deux à trois les gestes des tâches fréquentes (rappel : 3 clics + 2 671 px → 2 clics ; Kraftstoff : 5 → 2 ; LN hochladen : 4 écrans → 1 tap) sans retirer un écran, un menu ni un droit, et elle respecte les mots du propriétaire (556, 374, 348, « jamais un zéro inventé », « le refus s'explique », or mat sans halo). Ses faiblesses sont d'exécution et d'angle : le balayage au téléphone, l'écriture « Tag abschließen », Alt+lettre et l'acceptation par Entrée doivent sauter ; le repli de la bande doit devenir un rail collé sans animation ; le hors-ligne, le rafraîchissement immédiat après geste et la concurrence entre planificateurs ne sont pas traités. Surtout, elle ne répond pas à la moitié « tout doit être très beau, raffiné, dark mode premium » ni aux listes longues de la Lohn : c'est l'ossature fonctionnelle du concept final, pas sa peau. Greffer P1, P2+P8, P3, P22, P15, P7, P11, P4, P9/P14, P12/P17 comme colonne vertébrale, et la marier à une esquisse « finitions et listes » avant de la montrer au propriétaire sur deux écrans (Lage et Wochenplan), comme elle le propose elle-même.