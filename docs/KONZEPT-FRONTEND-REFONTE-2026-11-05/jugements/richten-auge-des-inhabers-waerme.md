**lentille**: L'œil du propriétaire (Wilfrid) : identité navy + or + ivoire conservée et perfectionnée, rien de retiré, « premium, raffiné, chaleureux, spectaculaire mais sobre, facile à se repérer, dark mode parfait, le plan d'un coup d'œil ». Jugé sur pièces : planches D01 (lage, assistent, entscheidungen, gfcockpit), D06 (datencenter, ln, notation, material), M05 (téléphone plan/quartal/bilanz/postfach), MA1 (app Mitarbeiter).
**esquisse**: « La chaleur et la lumière — l'émotion maîtrisée » : une seule scène bleu nuit par écran (Leiste ivoire 56 px repliable), or réservé à trois emplois, rouge réservé au danger réel, matière papier/carte/carte héros, moments du jour (Zuerst, Feierabend-Wort, vendredi), squelettes de même géométrie, vides qui proposent, quatre gabarits de messages, sombre dessiné par jetons, fête discrète, anneau de progrès, téléphone (J dans la barre), transitions, banc « 1 scène, 1 or, 1 rouge ».

## notes
**fidelite_proprietaire**: 8
**non_regression**: 8
**impact**: 7
**faisabilite**: 7
**coherence**: 9

## a_garder

### [1]
**idee**: Le rouge se mérite : pastilles de présence (encre atténuée) vs pastilles de danger (rouge seulement si Frist dépassée / Schicht incomplète), calculées par une fonction pure lib/zaehler-ton.js.
**pourquoi**: Vérifié sur D01 : 8 pastilles rouges dans la sidebar + 2 mainbar + J « 24 » rouge sur l'écran d'arrivée ; sur M05 le « 67 » rouge est dans toutes les barres. Le propriétaire a écrit la charte « très peu de couleurs … la gravité se dit par un point ou un filet, jamais par un aplat » (KONZEPT-ERLEBNIS-453 n°5) et « jamais un zéro inventé » ; l'esquisse garde chaque chiffre à sa place et rend le rouge à l'incomplet de la clause 374. Garde-fou obligatoire : si la source se tait → présence, title « nicht gemessen ».

### [2]
**idee**: Trois emplois de l'or (filet, UN btn-prim, chiffre/tuile active en or-doux) ; les « Öffnen » répétés passent en ghost + ligne cliquable 44 px ; banc ≤ 2 aplats or par capture.
**pourquoi**: D01 d-gfcockpit montre 3 boutons « Öffnen » or empilés + tuile or + « Benachrichtigungen aktivieren » or ; MA1 montre « Wecker laden » en aplat or pleine largeur. Le 05.11 il a rejeté les rails d'or (« éclatant ») et DESIGN-PREMIUM dit « l'accent se mérite ». C'est le même sens que son look, en plus net.

### [3]
**idee**: Le matin : une seule salutation, puis la carte-geste « Zuerst » ; la bannière Push descend ; repère compact (prénom + date) seulement après défilement.
**pourquoi**: MA1 confirme le doublon « GUTEN MORGEN / Fabian Nack » + h1 « Guten Morgen, Fabian » ; D01 montre la bannière jaune « Nichts mehr verpassen » avant « Heute im Einsatz ». Ses mots : « L'accueil doit être chaleureux … c'est trop morose » (01.11), « rapide, prédictive, guidée » (08.10). PushEinladung garde ses deux boutons et son repos 14 jours : non régressif.

### [4]
**idee**: Les moments du jour (mot du matin, Halbzeit, Feierabend-Wort avec chiffres réels, vendredi « Die Woche ist geschafft », MA « Morgen: Neustadt 08:00 — gute Nacht ») + la fête discrète (anniversaire en carte ivoire filet or, bouton « Danke »).
**pourquoi**: C'est exactement « addictive au bon sens — toucher le subconscient », « qu'on ait envie d'y rester » (03.11) sans confetti ni série ; chiffres réels ou « nicht gemessen ». Le .bday-banner en dégradé or 900 est le genre de chose qu'il qualifie de « grossier ».

### [5]
**idee**: Le sombre dessiné par jetons : coque #0C1826, contenu #141922 + 2 paliers, Leiste #232C39, or de nuit #D4BC85 + encre #221A08 pour btn-prim, pas d'ombre mais lumière intérieure sur la seule carte héros, halo-cercle supprimé, danger #E39A96/#2A1614, MA nächste Schicht en navy + filet or (ma-start.js ① enfin appliquée).
**pourquoi**: « tout doit vraiment être en dark mode, raffiné et premium » (03.11). MA1 montre la nächste Schicht en bordeaux plein alors que la couche prescrit le navy : du rouge sans danger — il le lira comme une alerte permanente. Contrastes déjà prouvés dans DESIGN-PREMIUM §4.

### [6]
**idee**: Squelettes de même géométrie (règle 457, hauteur fixe) et états vides qui proposent (un seul .leer : phrase chaleureuse + UN geste or-doux + lien secondaire).
**pourquoi**: « rien ne doit être long à cause des données : taille fixe + scroll » (règle 457), « jamais un zéro inventé », « guidée, tolérante, messages bien rédigés » (08.10). Petit coût, rassurant, aucune ancre déplacée.

### [7]
**idee**: Quatre gabarits de messages (succès / refus expliqué / avertissement / info), toasts bas-gauche au bureau et au-dessus de la barre au téléphone, pile ≤ 3, jamais de code d'erreur.
**pourquoi**: D01 : le toast « 8 neue Benachrichtigungen » couvre la mainbar sur lage ET assistent ; « le refus s'explique », « rassurante ». Le composant change de coin, pas de contenu.

### [8]
**idee**: Le mouvement à trois tempos + entrée d'écran du contenu seul + case cochée qui respire + « tout est fait » qui se vide ligne par ligne ; transitions entre écrans comme repère spatial (même Zentrale : pilule glisse ; autre Zentrale : Leiste se redessine).
**pourquoi**: « micro-interactions premium » (08.10), « on doit facilement se repérer » (03.11) ; la coque ne reçoit jamais de transform (HAUT §1.7), reduced-motion couvert. C'est la part « spectaculaire mais sobre » qui manque à l'app actuelle.

### [9]
**idee**: Le banc « 1 scène, 1 or, 1 rouge, 1 prénom » sur les captures (scripts/design-haut/messen.cjs).
**pourquoi**: « cohérence absolue, consistante » (08.10) ; c'est ce qui aurait bloqué kopfPremium le 05.11 avant qu'il ait à le rejeter. Zéro effet sur l'app.

### [10]
**idee**: Anneau fin de progrès (« 11/25 bestätigt », ModulKopf « 3 von 8 erledigt ») avec interdits codés (pas de streak, pas de compte à rebours, les compteurs diminuent).
**pourquoi**: Rime avec l'anneau chiffré du ModulKopf qu'il a déjà (D06 d-ln, d-material) : même famille visuelle, pas une autre identité. « addictive (au bon sens) », « sécurisée sans être pénible ».

## a_rejeter

### [1]
**idee**: La Leiste qui se REPLIE automatiquement à 56 px dès qu'on ouvre un module ou qu'on défile de 80 px (scène bleu nuit seulement à l'entrée de la Zentrale).
**pourquoi**: Le propriétaire a fait construire cette bande le 03.11 (« en tête de chacun de ses écrans, la même bande montre TOUS ses modules en cartes ») et a dit le 07.10 « menus ultra détaillés, pas contractés en un petit menu ». Un repli automatique au scroll est aussi un mouvement de coque qu'il lira comme instable. À GREFFER sous une forme différente : la bande reste la scène (tuiles avec sous-titres), mais devient plus compacte par défaut (une rangée de tuiles défilable comme sur M05, titre + phrase sur une ligne, ~120 px au lieu de 348) et le choix « scène / Leiste » est un réglage de Mein Konto, pas un comportement au scroll. Le gain pour le Wochenplan (« voir tout son plan d'un coup d'œil ») est obtenu sans contracter.

### [2]
**idee**: Barre du bas téléphone « apprenante » (4 Zentralen les plus ouvertes sur 30 jours).
**pourquoi**: Une barre qui bouge sous le pouce viole « consistante » et « prédictive » ; M05 montre que la barre Dispo a déjà Zentrale courante + Unterkunft + Mehr + J dans la barre. Garder une barre FIXE (Zentrale courante, 2 favoris choisis dans Mein Konto, Mehr, J) ; le « J dans la barre » est à garder, mais pour MA (MA1 : le J flottant chevauche bien « Profil »).

### [3]
**idee**: Le verset du jour (tagesvers.js) et le « fil de lumière » or sous la mainbar.
**pourquoi**: Le verset a été écarté le 03.11 ; le fil de lumière est un ornement du type « rails d'or » rejeté le 05.11. L'esquisse les pose en QCM, c'est correct : ne rien brancher, et ne pas les inclure dans le concept final sans mot du propriétaire.

### [4]
**idee**: Cascade d'entrée des cartes (30 ms × 6) et document.startViewTransition entre écrans.
**pourquoi**: Trop proche d'un effet de démo ; il veut « rapide » et une coque qui ne bouge pas. Garder un seul fondu 160-220 ms du contenu, sans cascade ni View Transitions (support inégal, fallback à maintenir).

### [5]
**idee**: Diagnostic « prénom salué 2-3 fois » appliqué au bureau.
**pourquoi**: Sur D01 (bureau) la salutation n'apparaît qu'une fois dans le h1 ; la pilule mainbar n'existe que sur certains profils (P*). Le doublon est réel côté MA (MA1) et doit être corrigé là ; au bureau, ne pas ajouter de repère compact au défilement, c'est un élément de plus.

## angles_morts
- Le Wochenplan lui-même (l'écran du propriétaire : « voir tout son plan d'un coup d'œil, ne pas trop scroller », 374 : une Baustelle par ligne, Früh/Spät/Nacht alignés) n'est traité qu'en marge ; l'esquisse gagne de la place par la Leiste mais ne dessine ni la densité des lignes, ni la cellule, ni la lecture « incomplet en rouge foncé » à 6-7 lignes sans défiler, ni le téléphone 7 colonnes (348).
- Les écrans à DEUX scènes bleu nuit empilées (bande Zentrale + ModulKopf avec anneau et 2 boutons : D06 d-ln, d-material, Kraftstoff, LN) : l'esquisse dit « une seule scène » mais ne dit pas lequel des deux s'efface ni comment le ModulKopf (que le propriétaire a aimé) cohabite avec la Leiste.
- Les 15 accueils par profil (p-*.png) : seule la Lage de Wilfrid est dessinée ; Lohn, Unterkunft, Kraftstoff, QM ont leur propre premier écran et leurs propres compteurs.
- Les tables et listes denses (Datencenter, Postfach, Loehne, Stamm) : la matière « papier/carte/héros » ne dit rien des lignes de table, du zébrage, des en-têtes collées, de la densité — là où il dit « grossier et mal aligné ».
- La sidebar 280 px est déclarée intouchée : c'est pourtant la première masse bleu nuit ; une largeur 240-256 px avec les mêmes 12 entrées, zoom et pied donnerait au plan le même gain sans toucher la bande.
- La mainbar (D01 : « 2 », « 3 », « 67 » sur trois icônes + loupe + ☾ + 🔒 + ↪) et les pilules SMART (Lage / Assistent / Entscheidungen) ne sont pas redessinées ; sur M05 le titre « Wochenbil anz » est coupé.
- Le bouton J flottant au BUREAU reste un flottant (D01 : couvre le coin des cartes) ; seul le téléphone est traité.
- Les clés tt des nouvelles phrases allemandes (Zuerst, Feierabend-Wort, Halbzeit, vides) exigent une relecture du propriétaire avant branchement — l'esquisse le dit en risque, mais aucun lot « textes » n'est planifié.
- Impression / PDF du plan et des Nachweise : les ombres longues et la lumière intérieure doivent être neutralisées en @media print.
- Performance et plafond 180 dégradés : le reflet des squelettes, la lueur radiale sombre et les anneaux SVG sur chaque compteur doivent être comptés avant d'écrire.
**verdict**: L'esquisse est, de loin, dans le sens du propriétaire : elle ne change ni palette, ni police, ni Zentralen, et corrige ce que les planches montrent réellement (11 pastilles rouges, 5-6 aplats or par écran, bordeaux sans danger et salutation doublée côté MA, bannière Push et toast avant le premier fait). Ses meilleures greffes sont la discipline « 1 or, 1 rouge, 1 prénom » rendue mesurable par un banc, les moments du jour avec chiffres réels, le sombre dessiné par jetons et les quatre gabarits de messages. Sa proposition centrale — la bande Zentrale qui se replie en Leiste au scroll — est la seule que Wilfrid risque de lire comme un « menu contracté » et une coque qui bouge : la garder comme bande COMPACTE par défaut (une rangée de tuiles défilable, ~120 px) avec réglage dans Mein Konto, pas comme repli automatique. Rejeter la barre du bas apprenante, les cascades/View Transitions et les ornements en QCM (verset, fil de lumière). Les angles morts à combler dans le concept final : le Wochenplan lui-même, la cohabitation bande + ModulKopf, les 15 accueils par profil et les tables denses — c'est là que se joue le « changement spectaculaire » qu'il attend.