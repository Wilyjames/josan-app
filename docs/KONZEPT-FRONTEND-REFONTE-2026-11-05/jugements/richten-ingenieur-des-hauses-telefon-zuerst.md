**lentille**: Ingénieur de la maison — faisabilité réelle dans App.jsx (22 520 l.), styles.js + 30 couches, 4 332 fichiers de tests, ancres data-anker, droits roles.js, Zentralen, strangler fig PLAN-V2 §4.1 ; vérifications par grep + planches MA1, M05, D01, D06.
**esquisse**: « Le téléphone d'abord — Billet » : coque HandSchale commune MA/Dispo < 820 px, objet Billet unique (Schicht MA, case Wochenplan, Entscheidung) à phases horaires, Plan MA en un écran (barres 06-22 h + 7 billets de 72 px), Aktionsleiste collante, feuilles Blatt, barre du bas avec le bouton Josan dedans, Dispo téléphone en-tête d'une ligne + ressort en chips, Wochenplan horizontal sticky/snap, tableaux→cartes, tiroir Zentralen dépliables, MA « Breit » au bureau, 5 micro-animations.

## notes
**fidelite_proprietaire**: 8
**non_regression**: 6
**impact**: 8
**faisabilite**: 6
**coherence**: 8

## a_garder

### [1]
**idee**: Le Billet comme objet unique de la Schicht côté MA (mcard + carte « nächste Schicht » + Entscheidung), avec ses quatre phases horaires (Vorher/Anreise/Im Einsatz/Danach) calculées dans un module pur src/modules/ma/billetPhase.js.
**pourquoi**: C'est l'idée du propriétaire (hotfix 01.11 « Nachtblau-Kopf je Schichtkarte, Goldpille ») poussée au bout ; .mcard (styles.js l.837/1324) et MaIcon/MaErinnerungen/MaFreieTage vivent déjà dans src/modules/ma/maPlanSchirm.jsx, donc l'enveloppement est réel et App.jsx reste zeilenneutral. Les phases ne touchent aucune donnée : réordonnancement d'actions existantes + libellé ; testable à 100 % hors DOM (fuseau, nuit à cheval sur minuit). Le bordeaux réservé à l'INCOMPLET (clause 374) corrige une incohérence visible sur MA1 (une Schicht bestätigt affichée en rouge).

### [2]
**idee**: Barre du bas MA/Dispo de 64 px avec le bouton Josan comme DERNIÈRE case, plus de bouton flottant.
**pourquoi**: Vérifié : JosanKnopf est monté en flottant (App.jsx l.20076 côté MA avec rolltWeg, l.6155 côté Dispo) et sur M05/MA1 il recouvre le coin de la barre et son badge. Le mettre dans la barre est un lot petit (JosanKnopf.jsx + .tabbar l.804-806 + mobbar) qui garde data-anker, badge et cloche ; c'est la réponse directe à « barre mobile en bas moche et surchargée ».

### [3]
**idee**: Plan MA en un écran : ‹ KW › 44 px, « Deine Woche » en colonnes-barres 06-22 h colorées par statut, une ligne d'action, sept Billets repliés de 72 px l'un sous l'autre, jours libres en 36 px, Erinnerungen/LN/Josan/Notfall ensuite.
**pourquoi**: MaWocheKalender.jsx et mwk-aktion existent (import l.376) ; la planche MA1 montre que la semaine actuelle demande ≈3 écrans (carte bordeaux 200 px + Wecker or 70 px + cartes de 260 px). Répond mot pour mot à « voir tout son plan d'un coup d'œil » et « en vertical c'était mieux » ; l'ordre respecte r363.8 (Josan jamais en haut). Lot MA isolé (maWocheKalender.jsx + maPlanSchirm.jsx + src/styles/maWoche.js).

### [4]
**idee**: Aktionsleiste collante de 56 px au-dessus de la barre quand un Billet est ouvert (tri-état en texte + chips LN/Route/Anrufen/PSA/Problem/Kann nicht), SANS le balayage.
**pourquoi**: SchichtBestaetigung est déjà un composant séparé (src/modules/bestaetigung/components/SchichtBestaetigung.jsx), donc le porter dans une barre est un rendu alternatif, pas une réécriture. Le motif existe déjà côté Dispo (.aktionen-unten position:sticky;bottom:0, styles.js l.9836) : on généralise un pattern de la maison. Condition : rendu EN PLACE dans la carte (sticky) et non par portal, pour que les bancs qui cherchent les boutons dans .mcard ne rougissent pas.

### [5]
**idee**: Blatt (feuille qui monte du bas) comme coque téléphone des modales MA, modale conservée au bureau.
**pourquoi**: Cibles 44 px, bouton principal au pouce, Échap + piège de focus à conserver. Faisable mais à condition de l'écrire comme une coque autour de setModal (il n'existe PAS de « composant frage » générique dans App.jsx — grep vide ; les modales MA sont rendues via setModal avec contenu ad hoc), donc un lot « M-Blatt » qui crée src/modules/gemeinsam/Blatt.jsx et le branche au rendu de modal existant sous 820 px, avec visualViewport pour le clavier Android.

### [6]
**idee**: Un seul langage d'icônes : ANTRAG_META sans emoji (jeu trait MaIcon étendu) et « Josan folgen » en glyphes monochromes navy sur liseré --line.
**pourquoi**: Vérifié : ANTRAG_META l.13147-13151 porte 🏖 💶 🔄 ; .soc-fb{background:#1877F2} styles.js l.2007 — trois couleurs hors palette C. La fonction ohneEmoji (maPlanLogik.js) existe déjà : la maison a commencé ce ménage. Coût petit, cohérence absolue, « très peu de couleurs ».

### [7]
**idee**: Dispo < 820 px : en-tête 56 px à titre sur UNE ligne (ellipse, jamais de coupure dans le mot) + ligne « Ressort » de 44 px en chips défilables avec fondu de bord (ZentraleBand téléphone, mêmes données zentralen.js) + toolbar Wochenplan en chips avec ⋯ ; cible : première Baustelle à y ≤ 200 px.
**pourquoi**: M05 le montre crûment : « Wochen… », « Wochenbil/anz », « Baustellen-/Postfach », puis ≈330 px de toolbar empilée (+ Baustelle, Woche kopieren, Drucken, PDF, Excel, pill, Datum, + Woche, Suche/Filter) — la grille est sous le pli. Les 8 boutons restent (3 visibles + Blatt), les tuiles de la bande deviennent des chips sans toucher aux droits (DISPO_ALLOW). La bande bureau (D01/D06) ne change pas.

### [8]
**idee**: Hors-ligne visible sur l'objet : pastille « n warten » dans l'en-tête (lit la Warteschlange d'OfflineLeiste), anneau pointillé sur la pastille du Billet tant que le serveur n'a pas confirmé, « Stand 08:18 · offline » dans la ligne d'état.
**pourquoi**: La source existe (OfflineLeiste.jsx : teilZaehlen, teilErneutSenden, Papierkorb der Warteschlange, S97 WarteschlangeFuss) ; aucune écriture nouvelle. Les shortcuts PWA sont DÉJÀ dans public/manifest.webmanifest (à vérifier/compléter, pas à créer). « Rassurante », « tolérante » : c'est précisément le subconscient qu'on touche sur la voie sans réseau.

### [9]
**idee**: Notfall à portée de main : bouclier 44 px dans l'en-tête MA, Blatt bordeaux avec 112 / Standort / Notfallkontakt / Ansprechpartner, bloc actuel conservé en pied du Plan.
**pourquoi**: Vérifié : <div className="notfall" data-anker="mitarbeiter-notfall"> est à l.21173, en fin d'onglet Plan — l'urgence demande un défilement complet. Même composant rendu deux fois, ancre conservée, verrou « Wirklich anrufen ? ». Lot petit, impact de sécurité fort.

### [10]
**idee**: Tiroir « Mehr » avec les 12 Zentralen dépliables EN PLACE (modules indentés), Favoriten en tête, recherche Ctrl+K en tête.
**pourquoi**: Tient les deux consignes contradictoires du propriétaire (« pas trop de menus à cliquer » / « menus ultra détaillés, pas contractés ») : deux appuis vers n'importe lequel des 69 écrans, boutons data-zentrale conservés (n°60), menueZentralen.js garde son pied. Lot isolé dans le tiroir.

## a_rejeter

### [1]
**idee**: Balayage droite = Bestätigen sur le Billet replié.
**pourquoi**: Geste irréversible et invisible sur une action contractuelle (Schichtbestätigung) ; conflit avec le défilement horizontal de la semaine (prop. 3 : balayage = KW ± 1) sur la même zone. L'esquisse elle-même le classe en risque. Les boutons texte suffisent ; au mieux un réglage opt-in beaucoup plus tard.

### [2]
**idee**: Pincer pour changer de densité dans le Wochenplan téléphone.
**pourquoi**: Le pinch est capté par Safari iOS pour le zoom de page (sauf touch-action:none, qui tue le défilement) ; impossible à tester dans les bancs jsdom ; viole « tolérante ». Garder uniquement le bouton ⊕/⊖ 44 px et le segment Übersicht/Normal/Detail qui existe déjà (M05).

### [3]
**idee**: Le Billet comme remplacement de la case wm-card du Wochenplan Dispo (bureau et téléphone) dès la première vague.
**pourquoi**: wochenplan.js porte 16 règles wm-card, wochenplanPremium.js par-dessus, et les bancs « wochenplan zeilen » + clause 374 reposent dessus ; le Wochenplan Dispo est l'écran le plus sensible (13 lignes × 7 jours × chips). Le Billet doit d'abord vivre côté MA (mcard) ; la case Dispo n'adopte que la TÊTE navy/heure or par une classe additive, pas le composant.

### [4]
**idee**: Déplacer Tutorial, Team online, Loupe, Favoris ★ et Lien 🔗 derrière « ⋯ » dans l'en-tête Dispo téléphone.
**pourquoi**: Le propriétaire a critiqué la barre du bas, pas les icônes d'en-tête ; la Loupe est N3 et les favoris N4 (navigation « très poussée ») : un appui de plus sur deux gestes nommés est une régression de geste. Garder Glocke + Loupe dans l'en-tête ; ne reléguer que Tutorial, Team, Abmelden, Lien.

### [5]
**idee**: Replier par défaut les 5 volets d'analyse du Wochenplan bureau (Frage an Josan, Planungsassistent, Optimierbar, Zwilling, Plan senden) en chips.
**pourquoi**: Changement de comportement au bureau alors que l'angle est « téléphone d'abord » ; la Disposition lit le Planungsassistent en premier. Pas sans QCM au propriétaire (replié/ouvert/mémorisé) ; la barre des jours sticky, elle, est déjà prévue par W2 (styles.js l.1792 — le commentaire dit explicitement que « clip » a été posé POUR le sticky du Wochenplan).

### [6]
**idee**: Tableaux → cartes « par une seule règle, sans modifier les écrans » (wrapper qui lit le thead).
**pourquoi**: Faux tel quel : 31 occurrences className="tbl… dans App.jsx, chacune rendue inline ; un wrapper React doit être posé à chaque site (donc App.jsx touché 31 fois) ou être un effet DOM global qui pose data-label après montage (fragile, flash, casse les bancs qui lisent le DOM). À réécrire en lot par écran (LN, Lohn, Fuhrpark, Dokumente, Abwesenheiten) avec une couche kartenTabelle.js commune — l'idée reste, la promesse « zéro touche » non.

### [7]
**idee**: HandSchale « sans toucher App.jsx » pour la Dispo < 820 px.
**pourquoi**: La mainbar et la mobbar sont rendues inline dans la coque (App.jsx l.5219-6220, anzahl:mobbarSchmal?2:3 l.4258) : une seconde coque qui les enveloppe de l'extérieur produirait deux en-têtes ou devrait masquer l'existante en CSS (duplication de handlers, ancres dédoublées). Il faut assumer 2-3 points d'accroche dans App.jsx (rendu conditionnel de l'en-tête et de la barre), petits et numérotés — zeilenneutral n'est pas tenable à 100 % ici.

### [8]
**idee**: MA « Breit » ≥ 1020 px avec rail navy de 236 px en première vague.
**pourquoi**: Pas faux mais hors angle et hors urgence : 86 salariés sont au téléphone ; --side-w-eng existe (tokens.js l.50) mais la media query 1020 de styles.js l.908 pilote la coque Dispo, et le MA y entre par screen==='ma' avec viewAsMa/nurLesen (l.3150) : risque de collision avec le mode « Dispo regarde comme MA ». À reporter en lot 3.

## angles_morts
- viewAsMa / nurLesen (App.jsx l.3150, MA_ANSICHT_SPERRWORT) : la Disposition regarde l'app MA « comme » un salarié ; le Billet, l'Aktionsleiste et le Blatt doivent rendre l'état nurLesen (boutons sperrés) — l'esquisse n'en parle jamais.
- Performance : boot MA 14 s à froid mesuré et UN seul lazy() dans App.jsx ; ajouter HandSchale/Billet/Blatt/billetPhase au chunk MA sans lazy ni découpage (manualChunks absent de vite.config) aggrave le premier rendu — exiger import() paresseux pour Blatt et le Wochenplan téléphone, mesurer avant/après.
- Les ancres data-anker des recettes LAUF 4 sont cherchées par hiérarchie dans beaucoup de bancs (4 332 fichiers de tests, ex. src/__tests__/design-0311/ma-plan-design.test.jsx) : un portal qui sort les boutons de .mcard garde l'ancre mais change le parent — à proscrire, rendre sticky en place.
- Mode sombre : K01 n'a pas été ouvert ; dunkel.js et les jetons --nacht-* sont cités de mémoire. Les bancs de contraste 4,5 existants doivent tourner sur chaque nouvelle couche (handSchale.js, billet.js) en clair ET sombre avant la porte.
- Impression / no-print : la coque téléphone, l'Aktionsleiste et la barre doivent porter .no-print ; « Drucken » et « Plan als PDF » restent accessibles depuis le Blatt ⋯ mais le rendu imprimé du Wochenplan téléphone (colonnes sticky, snap) n'est pas pensé.
- Tablette 820-1020 px (tablet.js existe) : l'esquisse saute de < 820 à ≥ 1020 ; la coque Dispo y est déjà en --side-w-eng 236 — définir ce qu'il advient de la ligne Ressort et de la barre du bas dans cette bande.
- Le nudge Push « après le premier geste » exige un drapeau persistant (geraeteSpeicher) et une règle pour le Profil multi-appareils ; sans lui, le Blatt remonte à chaque appareil — à spécifier, sinon le propriétaire verra « encore une bande ».
- Droits par profil sur la barre du bas Dispo (15 profils, mobbarAnsichten par usage) : la case « Zentrale courante » n'a de sens que si la Zentrale est autorisée (DISPO_ALLOW) ; le cas Unterkunft/Kraftstoff à 2-3 Zentralen seulement n'est pas traité.
- Découpage en lots parallèles sur fichiers disjoints : l'esquisse ne propose aucun ordre ; proposition de l'ingénieur : L1 Billet+phases+Plan (src/modules/ma, src/styles/maWoche.js), L2 barre du bas+Josan+Notfall (JosanKnopf.jsx, styles.js tabbar, 2 accroches App.jsx), L3 Blatt+Anträge+Profil, L4 coque Dispo téléphone+ligne Ressort+toolbar chips (ZentraleBand.jsx, zentraleV2.js, 2 accroches App.jsx), L5 Wochenplan horizontal sticky/snap (wochenplan.js), L6 tiroir, L7 tableaux par écran — chaque lot avec ses bancs.
**verdict**: C'est l'esquisse la plus « dans le sens » du propriétaire que j'aie jugée : rien d'étranger à la palette, le Billet est son idée du 01.11 poussée au bout, et les quatre planches confirment chaque point du diagnostic (double salut, J flottant sur la barre, titres cassés « Wochenbil/anz », 330 px de toolbar avant la grille, Schicht bestätigt en rouge). La thèse « le téléphone fixe le langage » est juste pour 86 salariés et elle donne enfin une structure d'un écran au Plan MA. Mais plusieurs promesses de faisabilité sont fausses ou optimistes : App.jsx ne restera pas zeilenneutral pour la coque Dispo (mainbar/mobbar inline l.5219-6220), le « composant frage » n'existe pas, les tableaux→cartes « sans toucher les écrans » ne tiennent pas (31 sites), et le Billet ne doit pas remplacer wm-card du Wochenplan Dispo en première vague. À greffer dans le concept final : Billet à phases côté MA, barre du bas avec Josan dedans, Plan en un écran, Aktionsleiste sticky en place, Blatt, icônes uniques, en-tête Dispo d'une ligne + ressort en chips, hors-ligne visible, Notfall dans l'en-tête, tiroir dépliable ; à rejeter : balayage-bestätigen, pinch, relégation de Loupe/Favoris, repli par défaut des volets bureau sans QCM. Livrable en 7 lots disjoints (MA d'abord, Dispo téléphone ensuite, Wochenplan horizontal en dernier), chacun avec ses bancs clair/sombre, lazy pour ne pas alourdir le boot MA, et nurLesen/viewAsMa couvert dès le lot 1.