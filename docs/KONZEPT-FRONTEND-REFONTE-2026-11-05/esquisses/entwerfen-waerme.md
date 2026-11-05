**angle**: La chaleur et la lumière — l'émotion maîtrisée : où l'or vit, où le bleu nuit vit, où le rouge a le droit d'exister ; la matière, le mouvement, les moments du jour, les messages, le sombre dessiné.
**these**: La chaleur n'est pas une couleur de plus : c'est la répartition de la lumière. Aujourd'hui la page est éclairée partout pareil : une masse bleu nuit à gauche (280 px), une deuxième en tête de chaque écran (348 px sur 900, 39 % du viewport sur d-plan), onze pastilles rouges sur l'écran d'arrivée, six aplats d'or sur le Zahlen-Cockpit, et le prénom salué trois fois. Quand tout brille, rien n'est chaud ; quand tout est rouge, rien n'est urgent. L'esquisse ne change ni la palette ni la police ni les Zentralen : elle déplace la lumière. Une seule scène bleu nuit par écran (la coque, ou la scène d'entrée d'une Zentrale, jamais les deux à la même intensité) ; l'or réservé à trois emplois (le filet, UN geste principal, le chiffre héros) ; le rouge réservé au danger réel (la Schicht incomplète de la clause 374, la Frist dépassée) ; le reste en ivoire-papier et encre, avec des ombres longues et douces. La chaleur vient alors des moments (le matin et sa première tâche, le soir et son mot de fin, le vendredi, l'anniversaire), de la matière et du mouvement calme, pas d'un ornement — c'est exactement ce que le propriétaire a dit le 05.11 en rejetant les rails d'or et les soleils (« éclatant »), et le 03.11 en voulant « addictive au bon sens », « agréable, qu'on ait envie d'y rester », « très peu de couleurs ». Rien n'est retiré : chaque tuile, chaque compteur, chaque geste existe encore, mais à la bonne intensité et au bon endroit.

## diagnostic
- d-plan.png (1440×900) : la bande ZentraleBand bleu nuit occupe les lignes y=129 à 477, soit 348 px = 39 % du viewport avant la première donnée du Wochenplan ; .zentrale padding 20px 22px, radius 22 px (src/styles/modulPremium.js:84). À côté de la barre latérale navy de 280 px (--side-w, tokens.js), ce sont deux masses bleu nuit côte à côte sur chaque écran d'un ressort.
- d-lage.png : l'écran d'arrivée porte 11 pastilles rouges (8 dans la barre latérale : Unterkunft 3, Disposition 21, LN 8, Material 3, Kraftstoff 4, Kommunikation 12, Fuhrpark 1, Personal 2 ; 2 dans la mainbar ; 1 sur le bouton J flottant « 24 ») plus 2 points rouges « unbestätigt » : .side-nav .badge{background:C.red} (src/styles.js:274) puis var(--st-gefahr) (styles.js:11223). Le rouge est la couleur la plus fréquente de l'accueil, devant l'or.
- d-lage.png / p-*.png : le prénom est salué deux à trois fois sur le même écran : pilule « Guten Morgen, Wilfrid 🔒 » dans la mainbar (profils P01), h1 « Guten Morgen, Wilfrid » (sx-gruss clamp(28px,3.4vw,40px), src/styles/startseiteReal.js:44), titre « Lage » en mainbar-t (App.jsx:5524) et pilules SMART (Lage / Josan-Assistent / Entscheidungen) en tête — quatre repères pour dire « tu es à l'accueil ».
- ma-heute.png (390) : le bandeau MA dit « GUTEN MORGEN / Fabian Nack » (.ma-gruss 10 px, +.12em, styles.js:19556) et le h1 répète « Guten Morgen, Fabian » 48 px plus bas (doublon mesuré sur MA1 et MAD1).
- m-lage.png : la bannière « Nichts mehr verpassen » (src/modules/notifications/components/PushEinladung.jsx, repos 14 jours via localStorage) se place AVANT « Heute im Einsatz » et « Jetzt zu tun » ; sur 390 px elle mesure ~190 px et la première tâche du jour tombe sous le pli. Le toast « 8 neue Benachrichtigungen » est en plus collé sous la barre : deux interruptions avant le premier fait.
- d-gfcockpit.png : 6 aplats d'or plein dans le premier écran (4 boutons « Öffnen » empilés, la tuile active, le bouton « Benachrichtigungen aktivieren ») — contre la règle 1 de docs/DESIGN-PREMIUM.md (« l'accent se mérite ») ; m-gfcockpit : un « Öffnen » or pleine largeur par carte.
- d-fzliste.png : la bande Fuhrpark affiche ses 11 tuiles sur 3 rangées (~300 px) sur CHAQUE écran du ressort ; l'écran actif est marqué 4 fois (sidebar active, tuile or, titre mainbar, fil d'Ariane).
- dk-lage.png / dk-plan.png : le sombre est une inversion par classe (src/styles/dunkel.js : [data-theme=dark] .x{…} ligne à ligne) ; la bande Zentrale et la sidebar sont le même bleu nuit, le halo décoratif (cercle) subsiste, le bouton or plein #B0893C reste identique en sombre alors que le jeton --akzent sombre vaut #D4BC85.
- Mouvement : un seul tempo --tr 170 ms et --tr-slow 220 ms (styles.js:5616-5617) ; aucune transition entre écrans ; grep « skelett|skeleton » = 0 règle : pendant un chargement, une carte affiche vide ou zéro (contre « jamais un zéro inventé »).
- ma-plan.png : la « nächste Schicht » est une carte bordeaux pleine (#7F1D1D) alors que src/styles/ma-start.js ① prescrit « immer Nachtblau mit feinem Goldfaden » — la couche n'atteint pas cette carte : du rouge sans danger.
- ma-heute.png : le bouton J flottant chevauche la barre du bas (couvre l'onglet « Profil », 7 onglets + J sur 390 px) ; au bureau il couvre le coin des cartes (d-lage, d-quartal : « Lage öffnen » sous le J).
- .bday-banner : dégradé or à 3 arrêts, graisse 900 (styles.js:1468) : la seule fête de l'app est un bandeau criard ; .okrow vert sur greenSoft avec border-left 3 px (styles.js:6103) ; src/modules/smart/tagesvers.js (62 versets, feierabendWort) existe et n'est branché nulle part (non retenu le 03.11).

## propositions

### [1]
**titre**: Une seule scène par écran : la Leiste qui respire
**probleme**: Deux masses bleu nuit (sidebar 280 px + bande 348 px) sur chaque écran : 39 % du viewport avant la première donnée ; la lumière est partout donc nulle part.
**proposition**: La bande ZentraleBand devient une LEISTE ivoire (--flaeche, filet or 2 px à gauche, --sh-1) de 56 px : sourcil 11/600 « RESSORT · 7 MODULE », titre 17/700, puis les modules en pilules TEXTE (pas d'icône seule) sur une ligne défilable, active = or-doux (--akzent-weich) + texte --akzent-tx. La scène bleu nuit pleine (titre 26, phrase, tuiles avec sous-titres) ne s'ouvre que sur l'ÉCRAN D'ENTRÉE de la Zentrale (arrivée depuis la sidebar, Ctrl+K ou URL) et se replie en Leiste dès qu'on ouvre un module ou qu'on défile de 80 px (transition 200 ms, hauteur + opacité, jamais transform sur la coque). Un clic sur le titre de la Leiste ré-ouvre la scène. Téléphone 390 : Leiste 48 px collée sous la mainbar, pilules défilables, scène à l'entrée seulement. Sombre : Leiste --flaeche-hoch, filet or de nuit #D4BC85, scène d'entrée bleu nuit #13233A (shell2) distincte de la sidebar #0C1826.
**dans_le_sens**: « il ne doit plus y avoir trop de menus à cliquer » ; « on doit facilement se repérer » ; les Zentralen restent le principe d'organisation (03.11).
**non_regression**: Toutes les tuiles existent toujours (pilules texte + scène dépliable) ; sous-titres des modules visibles au survol (title) et dans la scène ; sidebar, fil d'Ariane, URL, favoris, G+lettre inchangés ; ancres data-anker de la bande conservées.
**cout**: moyen
**impact**: spectaculaire
**wireframe**: ┌ sidebar 280 ┐┌─ mainbar 56 ─────────────────────────────┐
│ navy        ││ Wochenplan · KW 45         ⌕ 🔔 ☾ Wilfrid │
│             │├─ Leiste 56 ──────────────────────────────┤
│             ││▌RESSORT · 7 MODULE  Disposition           │
│             ││ [Wochenplan] Übersicht Bilanz Postfach … │
│             │├──────────────────────────────────────────┤
│             ││ + Baustelle (or)  Woche kopieren  Drucken │
│             ││ ┌ Mo ┬ Di ┬ Mi ┬ Do ┬ Fr ┬ Sa ┬ So ┐      │

### [2]
**titre**: Le rouge se mérite : pastilles de présence, pastilles de danger
**probleme**: 11 pastilles rouges sur l'accueil (8 sidebar, 2 mainbar, 1 J) : le rouge annonce du travail ordinaire, donc il n'annonce plus rien.
**proposition**: Deux pastilles seulement. PRÉSENCE : chiffre 11/600 encre --tx-muted sur pilule --flaeche-tief, 18 px, même place (sidebar à droite du libellé, mainbar sur l'icône). DANGER : --st-gefahr sur --st-gefahr-fl uniquement si le compte contient au moins un élément « kritisch/überfällig » (la règle vit dans une fonction pure lib/zaehler-ton.js qui lit ce que les compteurs savent déjà : Frist < heute, Schicht incomplète). Le J flottant porte un chiffre en or de nuit sur navy. Sombre : présence --st-neutral sur #232D3A, danger --st-gefahr #E39A96 sur #2A1614 (contrastes 5,52 / 7,63 mesurés dans DESIGN-PREMIUM §4).
**dans_le_sens**: « très peu de couleurs », « rien ne crie », « le luxe vient de la sobriété » ; charte 4B.6 : le statut se lit dans sa pastille.
**non_regression**: Chaque compteur garde son chiffre, sa place et son title ; les totaux ne changent pas ; une pastille de danger reste rouge.
**cout**: petit
**impact**: fort

### [3]
**titre**: Le matin : une salutation, puis la première action
**probleme**: Le prénom est salué 2-3 fois ; la bannière Push (190 px au téléphone) et le toast passent avant la première tâche ; la Lage ne dit pas quoi faire d'abord.
**proposition**: Bureau 1440 : h1 « Guten Morgen, Wilfrid » 40/700 −0.02em, dessous la phrase existante en 15/400 (« Heute arbeiten 4 Leute auf 4 Baustellen. 5 Punkte warten auf dich. »), puis immédiatement la CARTE-GESTE « Zuerst » : la première ligne de « Jetzt erledigen » (verbe 17/700, sous-titre, chiffre 28/700 tabular, bouton or unique « Bestätigungen nachfassen »). La pilule « Guten Morgen, Wilfrid » de la mainbar disparaît au repos et n'apparaît (160 ms fondu) qu'après 120 px de défilement comme repère compact (prénom + date). La bannière Push descend en fin de page (ou en ligne discrète sous la cloche), mêmes deux boutons. Téléphone : h1 28, phrase, carte « Zuerst » dans le premier écran (mesure : premier geste visible sans défiler à 390×844). Sombre : carte « Zuerst » --flaeche-hoch avec lumière intérieure inset 0 1px 0 color-mix(--akzent 10 %).
**dans_le_sens**: « L'accueil doit être chaleureux … pas morose » (01.11) ; « addictive au bon sens » ; « rapide, prédictive, guidée » (charte 08.10).
**non_regression**: PushEinladung garde son composant, ses deux boutons et son repos 14 jours ; les deux cartes « Heute im Einsatz » et « Jetzt erledigen » restent entières sous la carte « Zuerst » ; les pilules SMART restent (dans la Leiste).
**cout**: moyen
**impact**: spectaculaire

### [4]
**titre**: Les moments du jour : matin, midi, soir, vendredi
**probleme**: Cinq salutations horaires existent (App.jsx:964) mais rien ne change ensuite : l'app ne sait ni commencer ni finir la journée.
**proposition**: Une fonction pure lib/smart/moment.js(date, faits) rend un « mot du moment » affiché sous la salutation en 15/400 --tx-body, jamais plus d'une phrase, toujours des chiffres réels ou « nicht gemessen » : <11 h « Dein Tag beginnt mit: Bestätigungen nachfassen (14). » ; 11-14 h « Halbzeit — 3 von 8 erledigt. » ; >17 h FEIERABEND-WORT : la Lage remplace la carte « Zuerst » par une okrow calme « Heute erledigt: 8 Aufgaben, 11 Nachweise, 2 Anträge. Guten Abend, Wilfrid. » avec un lien « Morgen zuerst: … » ; vendredi après la dernière Schicht : carte ivoire filet or « Die Woche ist geschafft » avec 3 chiffres (Schichten, Nachweise, Rückmeldungen) ; dimanche : « Nächste Woche: KW 46 · 5/5 Baustellen bestätigt ». MA « Heute » : même logique (« Morgen: Neustadt 08:00 — gute Nacht, Fabian. »). Sombre : okrow --st-ok-fl #16261A, texte #8FD19E.
**dans_le_sens**: « Rhythmus des Tages » (DESIGN-KONZEPT-HAUT §1.6) ; « qu'on ait envie d'y rester » ; « jamais un zéro inventé ».
**non_regression**: Rien n'est masqué : la carte « Jetzt erledigen » reste sous le mot du soir ; le mot est une ligne de plus, désactivable dans Mein Konto.
**cout**: petit
**impact**: fort

### [5]
**titre**: Trois emplois de l'or, pas un de plus
**probleme**: gfcockpit : 6 aplats d'or dans le premier écran ; plan : « + Baustelle » navy, « Benachrichtigungen » or, tuile or — l'œil ne sait plus quel est LE geste.
**proposition**: Par écran : (a) le FILET or 2 px (Leiste, bord gauche de la carte héros, soulignement de l'onglet actif, 1 px en sombre), (b) UN seul .btn-prim or plein (celui qui fait avancer l'écran : « + Baustelle », « Bestätigen », « Speichern »), (c) le CHIFFRE héros ou la tuile active en or-doux (--akzent-weich + --akzent-tx), jamais or plein. Les « Öffnen » répétés deviennent .btn-ghost avec chevron ; la ligne entière est cliquable (44 px). Les boutons or de la bannière Push et du tutoriel passent en --akzent-weich. Sombre : btn-prim = #D4BC85 avec encre #221A08 (jeton existant --akzent-tinte), or-doux = #26221A. Banc : ≤ 2 aplats or plein par capture.
**dans_le_sens**: « l'accent se mérite » (DESIGN-PREMIUM §1.1) ; « Eine klare nächste Handlung pro Schirm » (HAUT §1.2) ; rejet du 05.11 des rails d'or.
**non_regression**: Chaque bouton garde son libellé, sa place et son action ; seul son habit change ; le title des refus reste.
**cout**: petit
**impact**: fort

### [6]
**titre**: La matière : papier ivoire, ombres longues, lumière intérieure
**probleme**: Les cartes ont tantôt une haarlinie, tantôt --sh-2, tantôt un dégradé (uk-karte styles.js:5978) ; la hauteur ne dit pas le rôle.
**proposition**: Trois matières seulement. PAPIER : .app-bg ivoire #FAF8F4 plat (le dégradé actuel reste sous le plafond 180, sans ajout). CARTE : blanc, haarlinie color-mix(--tinte 8 %), r 16, aucune ombre. CARTE HÉROS (une par écran : « Zuerst », « Heute im Einsatz », la nächste Schicht MA, le ModulKopf) : --hg-sh-2 (0 1px 0 + 0 24px 48px −28px color-mix(--tinte 22 %)), r 20, filet or 2 px à gauche. Survol : l'ombre s'allonge (−24 px → −20 px, 170 ms), jamais de translation. Sombre : pas d'ombre, trois paliers de surface (#141922 / #1B222D / #232C39) et, sur la carte héros seule, une lumière intérieure inset 0 1px 0 color-mix(--akzent 8 %) ; le halo-cercle décoratif des bandes disparaît.
**dans_le_sens**: « Höhe entsteht durch lange, weiche Schatten, nicht durch Linien » (HAUT §1.1) ; « raffiné et premium ».
**non_regression**: Aucun contenu touché ; les classes existantes (.sec, .kpi, .mcard) gardent leurs règles, la coque neuve n'ajoute qu'une classe de rôle (.held) sur une carte par écran.
**cout**: moyen
**impact**: fort

### [7]
**titre**: La typographie de la coque : 400 / 500 / 600 / 700, capitales aux sourcils
**probleme**: La feuille porte --fw-text 600, --fw-stark 800, --fw-zahl 900 ; 107 Sec sur 114 sont en versales ; le texte courant est gras partout, donc rien ne pèse.
**proposition**: Dans la coque neuve (.huelle, enveloppe de la Leiste, des cartes héros, des moments, des messages) : corps 15/400 (lh 1,5), étiquette 13/500, bouton 14/600 −0.003em, titre 17-26/700 −0.02em, chiffre héros 40/700 −0.025em proportionnel (tabular-nums seulement en colonnes : heures, montants). Capitales uniquement pour les sourcils 11/600 +0.08em --tx-muted. Les tables et les modules gardent leurs graisses (zeilenneutral). Les six jetons --t-* restent la seule échelle ; la hiérarchie se fait par la graisse et l'espace, pas par la taille.
**dans_le_sens**: « Typografische Hierarchie statt Fettdruck » (HAUT §1.3) ; Inter conservée, aucune police neuve.
**non_regression**: Les tailles --fs-* et le zoom du pied de sidebar (100 %) continuent de tout faire grandir ; aucun libellé réécrit (pas de changement de tt).
**cout**: petit
**impact**: moyen

### [8]
**titre**: Le mouvement : trois tempos et quatre gestes
**probleme**: Un seul tempo (170/220 ms) ; aucune entrée d'écran ; le coché ne répond pas ; « tout est fait » apparaît sec.
**proposition**: Jetons : --tr-1 120 ms (hover, press), --tr-2 170 ms (chips, focus, pilules), --tr-3 220 ms (entrée, dépliage), courbe cubic-bezier(.2,.7,.3,1). ENTRÉE D'ÉCRAN : le contenu seul fond (opacité 0→1, 6 px de montée) en 220 ms, cartes en cascade 30 ms × 6 max ; la coque ne bouge jamais. LE GESTE QUI S'ENFONCE : :active scale(.985) + ombre retirée 120 ms sur .btn-prim/.held. LA CASE COCHÉE RESPIRE : scale 1→1.06→1 en 200 ms et le crochet se dessine (stroke-dashoffset 240 ms). « TOUT EST FAIT » : la liste se vide ligne par ligne (hauteur 170 ms) puis l'okrow apparaît en fondu 240 ms — pas de confetti. prefers-reduced-motion : tout à 0 sauf l'opacité 120 ms. Entre écrans d'une même Zentrale : document.startViewTransition si disponible (fallback fondu 160 ms).
**dans_le_sens**: « micro-interactions premium » (charte 08.10) ; « Mikro-Interaktionen … nie transform » sur les barres (HAUT §1.7) — ici transform uniquement sur le contenu.
**non_regression**: Aucun geste nouveau à apprendre ; les bancs reduced-motion existants restent verts (la garde globale styles.js:2059 couvre les nouveaux jetons).
**cout**: moyen
**impact**: fort

### [9]
**titre**: Des squelettes de la même géométrie, jamais un zéro
**probleme**: 0 règle de squelette : pendant le chargement, une carte montre vide ou « 0 » (contre « jamais un zéro inventé »).
**proposition**: Chaque carte de la Lage, chaque ModulKopf (anneau + 2 boutons) et chaque table a un squelette de HAUTEUR IDENTIQUE à son état plein (lignes 56 px, chiffre 40 px, règle 457 « taille fixe + scroll ») : blocs --flaeche-tief r 8, reflet qui traverse en 1,6 s (dégradé de 2 arrêts transparent/--flaeche, compte dans le plafond : 1 règle), texte alternatif « wird geladen » pour les lecteurs d'écran. Si une source se tait, la carte rend « nicht gemessen » avec son grund (lage-dim-nicht existe déjà, Lage.jsx:66). Sombre : --flaeche-tief #161C26 et reflet #232C39.
**dans_le_sens**: « jamais un zéro inventé (nicht gemessen) » ; règle 457 ; « rassurante ».
**non_regression**: Le squelette précède l'état existant et ne le remplace pas ; aucune ancre déplacée.
**cout**: petit
**impact**: moyen

### [10]
**titre**: Les états vides qui proposent
**probleme**: 15 variantes de vide (sm-leer, qmu-leer, kvb-leer …) ; certaines sont un tiret, d'autres une phrase technique.
**proposition**: Un seul .leer : icône trait 1,5 px 32 px --tx-muted, phrase 15/400 chaleureuse et factuelle (« Heute ist niemand eingeplant. » / « Keine offenen Vorschläge — alles ist entschieden. »), UN geste or-doux (« Woche planen », « Vorschlag anlegen ») et un lien secondaire (« Letzte Woche ansehen »). Fond --flaeche-tief, bord pointillé color-mix(--linie-stark), r 16, hauteur ≥ 120 px fixe. Le texte dit ce qu'on PEUT faire, jamais pourquoi la base est vide. Sombre : fond #161C26, pointillé #3A4656.
**dans_le_sens**: « guidée », « tolérante », « messages bien rédigés » (charte 08.10) ; HAUT §4.7.
**non_regression**: Chaque vide garde sa phrase (clé tt) ; on ajoute un geste, on ne retire rien.
**cout**: petit
**impact**: moyen

### [11]
**titre**: Les messages de la maison : quatre gabarits, un ton
**probleme**: Les toasts flottent en haut à droite et masquent la mainbar (d-lage, d-assistent) ; au téléphone ils se collent sous la barre ; un refus se lit parfois comme un code.
**proposition**: Quatre gabarits dans lib/ton.js : SUCCÈS court (« Gespeichert. », 3 s, okrow vert, 1 ligne) ; REFUS EXPLIQUÉ (« Noch nicht möglich: die Schicht hat keinen Nachweis. » + geste de sortie « Nachweis anfordern », 6 s ou fermé) ; AVERTISSEMENT (ambre, « Der Plan wird erst Freitag sichtbar. ») ; INFO (bleu pâle). Position : bureau bas-gauche au-dessus du bord (ne couvre ni la mainbar ni le J), téléphone au-dessus de la barre du bas ; pile max 3, le plus ancien part en fondu 160 ms. Jamais de code d'erreur à l'écran : il va dans Diagnose avec un lien « Details ». Le title d'un bouton désactivé dit la même phrase que le toast (règle 5 DESIGN-PREMIUM).
**dans_le_sens**: « le refus s'explique » ; « messages bien rédigés », « rassurante » (charte 08.10).
**non_regression**: Le composant .toasts (styles.js:171) change de coin, pas de contenu ; les textes existants restent, reformulés seulement par clé tt dans un lot séparé.
**cout**: petit
**impact**: moyen

### [12]
**titre**: Le thème sombre dessiné, pas inversé
**probleme**: dunkel.js corrige classe par classe ; en sombre la bande et la sidebar sont le même navy, l'or plein reste #B0893C, le halo-cercle subsiste.
**proposition**: Quatre décisions de dessin. 1) La coque garde #0C1826 ; le contenu vit sur #141922 et ses deux paliers : la Leiste en #232C39 sépare visiblement coque et contenu (séparation que le clair obtient par l'ivoire). 2) L'or devient de nuit : btn-prim #D4BC85 + encre #221A08, filets #D4BC85 à 60 %, or-doux #26221A ; jamais #B0893C sur sombre. 3) Pas d'ombre, mais une lumière intérieure sur la carte héros et une lueur radiale or 5 % en haut à gauche de la scène d'entrée (remplace le cercle). 4) Les pastilles de danger en #E39A96 sur #2A1614, présence en #9AA4B2 sur #232D3A ; le focus ring #D4BC85. MA sombre (MAD1) : nächste Schicht navy #13233A + filet or de nuit, bordeaux réservé à l'incomplet. Tout par jeton : une règle sert les deux thèmes.
**dans_le_sens**: « tout doit vraiment être en dark mode, raffiné et premium » (03.11) ; contrastes prouvés DESIGN-PREMIUM §4 (8,54 / 7,63).
**non_regression**: Le clair ne bouge pas d'un pixel (dunkel.js est conservé, la coque neuve ne cite que des jetons) ; le bouton ☾ et les deux thèmes restent.
**cout**: moyen
**impact**: fort

### [13]
**titre**: La fête discrète : anniversaire, fin de semaine
**probleme**: .bday-banner = dégradé or 3 arrêts, 900 : la seule célébration de l'app est un bandeau criard ; aucune clôture de semaine.
**proposition**: ANNIVERSAIRE (MA) : carte ivoire filet or, gâteau en trait, « Alles Gute zum Geburtstag, Fabian! » 17/700 + le texte existant 15/400, un bouton ghost « Danke » qui la ferme pour la journée ; apparition 240 ms. Côté Dispo, la ligne existante (App.jsx:6328) devient une ligne douce de la Lage « Heute hat Milan Geburtstag » avec un geste « Gratulieren » (ouvre Mitteilungen). FIN DE SEMAINE : vendredi après la dernière Schicht planifiée, carte « Die Woche ist geschafft » : 3 chiffres réels 28/700 (Schichten, Nachweise, Rückmeldungen) ou « nicht gemessen », une phrase, rien d'autre. Jamais de confetti, jamais de son.
**dans_le_sens**: « Belohnung für getane Arbeit — kein Konfetti » (HAUT §1.5) ; « chaleureux » ; « jamais un zéro inventé ».
**non_regression**: Le message d'anniversaire (App.jsx:19775) et le bandeau gardent leur texte ; seule la forme change ; la gratulation automatique dans la langue du MA demeure.
**cout**: petit
**impact**: moyen

### [14]
**titre**: Micro-récompenses sans manipulation : l'anneau qui se remplit
**probleme**: « 11/25 bestätigt » est une barre ; le ModulKopf a un anneau chiffré mais il montre l'ouvert, pas le progrès ; rien ne dit « fini ».
**proposition**: Partout où un compte a un total (bestätigt, Nachweise, Anträge), un ANNEAU fin 2 px 40 px (SVG stroke-dasharray, 240 ms) se remplit en or-doux ; à 100 % il devient or plein 2 px avec un crochet dessiné et le libellé passe à « Alles bestätigt ». Dans chaque ModulKopf : « 3 von 8 erledigt » (HAUT §4.5). Interdits codés : aucune série (« streak »), aucune notification « du bist nicht gekommen », aucun compte à rebours, aucun badge rouge pour attirer ; les compteurs diminuent, ils n'augmentent jamais pour pousser.
**dans_le_sens**: « addictive (au bon sens) — toucher le subconscient » (03.11) ; « sécurisée sans être pénible ».
**non_regression**: Les chiffres restent écrits à côté de l'anneau (le sx-meter devient anneau + texte) ; rien n'est caché.
**cout**: petit
**impact**: moyen

### [15]
**titre**: Le téléphone : repère compact, Leiste défilable, J dans la barre
**probleme**: m-lage : barre + toast + bannière + pilules avant le premier fait ; barre du bas « moche et surchargée » (07.10) ; le J flottant chevauche « Profil » (MA) et le contenu.
**proposition**: Mainbar 56 px : titre 17/700 à gauche, cloche + loupe + prénom en initiale 44 px ; la Leiste 48 px sous la mainbar (pilules texte défilables, filet or sous l'active). Barre du bas Dispo : 4 Zentralen + « Mehr » (tiroir complet) + le J comme 6e cible 44 px (fin du flottant) ; les 4 sont les plus ouvertes sur 30 jours, figées après choix manuel dans Mein Konto. Barre MA : 7 onglets conservés, étiquettes 10/600, J déplacé dans la mainbar droite (44 px). Bannière Push en fin de page. Toasts au-dessus de la barre. Cibles 44 px, contraste 4,5. Sombre identique par jetons.
**dans_le_sens**: « barre mobile en bas moche et surchargée » (07.10) ; « responsive parfaite » ; cibles 44 px.
**non_regression**: Les 12 Zentralen restent dans « Mehr »/tiroir ; les 7 onglets MA restent ; le J garde son badge et son ouverture ; clause 348 : le Wochenplan reste horizontal 7 colonnes.
**cout**: moyen
**impact**: fort

### [16]
**titre**: Les transitions entre écrans comme repère spatial
**probleme**: Aucune transition : on ne sait pas si l'on a changé de module ou de ressort ; « on doit facilement se repérer ».
**proposition**: Trois cas. Même Zentrale, autre module : la Leiste reste immobile, seule la pilule active glisse (filet or 170 ms) et le contenu fond (160 ms). Autre Zentrale : la Leiste se redessine (titre monte de 6 px en fondu 220 ms), le contenu fond. Retour (fil d'Ariane, Alt+←) : le contenu fond dans l'autre sens (−6 px). Le focus clavier est posé sur le h1 du nouvel écran (annonce lecteur d'écran). reduced-motion : opacité seule.
**dans_le_sens**: « on doit facilement se repérer » (03.11) ; « navigation très moderne et professionnelle » (07.10).
**non_regression**: URL (N1), fil d'Ariane (N2), Ctrl+K, favoris, raccourcis inchangés ; la transition est purement visuelle.
**cout**: petit
**impact**: moyen

### [17]
**titre**: Le banc de la lumière : « 1 scène, 1 or, 1 rouge »
**probleme**: Chaque session ré-ajoute de l'or ou du rouge (kopfPremium du 05.11) ; la sobriété n'est pas protégée.
**proposition**: Un banc sur les captures (scripts/design-haut/messen.cjs existe) : par écran et thème, compter les aplats or plein (≤ 2), les surfaces bleu nuit (≤ 2 : coque + scène d'entrée, sinon ≤ 1), les pastilles rouges (≤ nombre de dangers réels renvoyé par lib/zaehler-ton.js), les prénoms salués (= 1). Rouge, le banc nomme la capture et la règle fautive. C'est la règle de non-régression de l'esquisse.
**dans_le_sens**: « cohérence absolue », « consistante » (charte 08.10) ; la maison mesure avant d'écrire (DESIGN-PREMIUM §0).
**non_regression**: Aucun effet sur l'app ; un banc de plus.
**cout**: petit
**impact**: moyen

## ce_a_quoi_personne_na_pense
- La règle « 1 scène, 1 or, 1 rouge » comme banc chiffré sur les captures : la sobriété devient mesurable et protégée contre la prochaine couche « éclatante ».
- La Leiste qui respire : la bande Zentrale (348 px) reste une scène à l'ENTRÉE du ressort et se replie à 56 px dès qu'on travaille — sans retirer une tuile ; le repère reste, la place revient au travail (le Wochenplan regagne ~290 px).
- Pastilles de présence vs pastilles de danger : le même compteur change de ton selon ce qu'il contient (Frist dépassée, Schicht incomplète), calculé par une fonction pure ; le rouge redevient une information.
- Le Feierabend-Wort et la carte « Die Woche ist geschafft » avec les chiffres réels du jour / de la semaine : la journée a un début (la carte « Zuerst ») et une fin, sans confetti ni série.
- Les squelettes de même géométrie (règle 457) : le chargement ne montre jamais un zéro ni ne fait sauter la page.
- Le prénom salué une seule fois, puis un repère compact qui n'apparaît qu'au défilement : la chaleur sans la répétition.
- Le J quitte le flottant pour devenir une cible de la barre (téléphone) ou de la mainbar (MA) : plus de chevauchement, 44 px garantis.
- QCM pour le propriétaire — le verset du jour (tagesvers.js, 62 versets, non branché le 03.11) : A) non ; B) une ligne 12 px --tx-muted italique sous la salutation, désactivable dans Mein Konto ; C) seulement dans le Feierabend-Wort, le soir. Et le « fil de lumière du jour » : un filet or 2 px sous la mainbar qui avance de 05:00 à 18:00 (A : non ; B : oui, désactivable) — proposé, non retenu par défaut.
**coque**: Barre latérale : inchangée en géométrie (280 px bureau, 236 sous 1020 px, tiroir ≤ 320 px), bleu nuit #0C1826, logo, 12 Zentralen, Tutorial, pied (zoom, Standard, Profil wechseln, Abmelden) ; les compteurs deviennent des pastilles de présence (encre atténuée sur --flaeche-tief) et ne rougissent que sur danger réel ; l'entrée active porte un filet or 2 px à gauche et un fond color-mix(or 10 %). Mainbar 56 px : ivoire translucide (existant), titre de l'écran 17/700, outils à droite ; au repos aucun prénom ; après 120 px de défilement un repère compact « Wilfrid · Do 5. Nov » apparaît en fondu. Leiste de Zentrale 56 px (ivoire, filet or, sourcil + titre + pilules texte des modules) qui ne s'ouvre en scène bleu nuit (#13233A, tuiles avec sous-titres, 26/700) qu'à l'entrée du ressort et se replie ensuite ; un clic sur le titre la rouvre. Fil d'Ariane conservé sous la Leiste (11 px). Toasts bas-gauche, pile ≤ 3. Bouton J : bureau en bas à droite 44 px avec badge or de nuit (plus de rouge), téléphone dans la barre du bas. Barre du bas téléphone : 4 Zentralen apprises + Mehr + J, 56 px + safe-area, étiquettes 10/600 ; tiroir complet inchangé. Sombre : sidebar #0C1826, contenu #141922, Leiste #232C39, filets or de nuit #D4BC85 ; aucune ombre, lumière intérieure sur la seule carte héros.
**wochenplan**: La Leiste repliée rend ~290 px au plan : à 1440×900 les 7 colonnes (clause 348, horizontal aussi au téléphone) et 6-7 lignes de Baustellen tiennent sans défiler ; la barre d'actions garde tous ses boutons (« + Baustelle » seul en or plein ; Woche kopieren, Drucken, PDF, Excel en ghost ; « 1/5 bestätigt · 92:00 h » devient un anneau fin + texte). La colonne « heute » prend un fond --akzent-weich à 40 % et un filet or 2 px en tête ; une Baustelle par ligne, Früh/Spät/Nacht alignés (374) ; l'incomplet reste bordeaux #7F1D1D sur #FCEEEE — le SEUL rouge de l'écran, donc enfin visible ; survol de ligne 120 ms, cellule qui s'enfonce 120 ms au clic, cellule validée : crochet dessiné 240 ms. Hauteur fixe + scroll interne (457). Ligne « Frage an Josan » et « Planungsqualität » restent sous le plan, inchangées. Sombre : grille #1B222D, lignes #28323F, heute #26221A, incomplet #2A1416 / texte #F2B8B8 (jetons nacht* existants).
**mitarbeiter**: Bandeau navy 56 px : logo, « Donnerstag, 5. Nov · KW 45 » en sourcil 10/600 or de nuit, nom 15/600 ; la salutation ne vit plus qu'une fois, dans le h1 « Guten Morgen, Fabian » 28/700. Heute : carte héros « Nächste Schicht » navy #13233A + filet or (ma-start.js ① enfin appliquée ; bordeaux réservé à l'incomplet), puis « Jetzt zu tun » avec la première ligne en carte-geste, « Deine nächsten 7 Tage » en pilules 44 px ; le soir, « Morgen: Neustadt 08:00 — guten Abend, Fabian » en okrow calme ; anniversaire en carte ivoire filet or avec « Danke ». Plan : semaine 7 jours horizontaux conservée, cartes du jour en haarlinie + strich de statut, « Wecker laden » et « Push » en tuiles ghost (plus d'or plein répété). Stunden : carte navy 27:00 h conservée, anneau fin « geplant / geleistet ». Chat : Schwarzes Brett et « An eine Abteilung schreiben » inchangés, pastilles « 2 NEU » en présence (or-doux), danger seulement si une Frist est passée. Barre du bas : 7 onglets conservés, J déplacé dans le bandeau droit (44 px), plus de chevauchement. Squelettes à la même hauteur ; états vides qui proposent (« Diese Woche frei — dein Plan für KW 46 kommt Freitag. »). Sombre : bandeau #0C1826, cartes #1B222D, héros #13233A + lumière intérieure or 8 %, texte #E4EAF2.

## risques
- La Leiste repliée peut être lue comme un « menu contracté » (07.10 : « menus ultra détaillés, pas contractés ») : garder les pilules TEXTE visibles (pas un « 7 Module » muet), la scène complète à chaque entrée de ressort et un clic de ré-ouverture ; à valider sur maquette avec le propriétaire avant de coder.
- Le verset du jour et le fil de lumière restent des QCM : le verset a été écarté par la coordination le 03.11 ; ne rien brancher sans le mot du propriétaire.
- Les transitions d'écran via View Transitions API ne sont pas partout (Safari récent seulement) : fallback fondu 160 ms obligatoire ; la coque ne doit jamais recevoir de transform (règle HAUT §1.7, barres collées).
- Le reflet des squelettes et la lueur radiale de la scène sombre sont des dégradés : 2 règles de plus sous le plafond 180 de DESIGN-PREMIUM ; à compter avant d'écrire.
- La barre du bas « apprenante » (4 Zentralen les plus ouvertes) peut bouger sous le pouce : figer après 30 jours ou dès un choix manuel, et montrer toujours « Mehr » au même endroit.
- La pastille de danger dépend d'une fonction pure qui doit connaître les Fristen : si une source se tait, rester en présence (jamais inventer un danger ni le cacher : « nicht gemessen » dans le title).
- Le passage de 800/900 à 700 dans la coque ne touche pas les tables ; si une table hérite de .huelle, un banc de graisse doit le détecter (styles.js:19547 impose fw-stark sur des titres MA).
- La reformulation des toasts et des vides passe par des clés tt (allemand seul) : lot séparé, relu par le propriétaire, pas de phrase technique ni d'anglais.