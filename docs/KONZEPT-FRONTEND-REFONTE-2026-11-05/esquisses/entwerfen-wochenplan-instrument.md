**angle**: Le Wochenplan comme instrument de précision : la grille Baustelle × Tag, le Kasten standard, les gestes, la Werkbank d'analyse, le tiroir, le téléphone horizontal, la performance.
**these**: Le Wochenplan est le cœur de la maison et, aujourd'hui, c'est l'écran où le planificateur voit le moins son plan : au bureau (1440×900) la première case est à 2 120 px sous le haut de page (df-plan.png, 5 892 px de haut), derrière la bande du ressort (304 px), huit boutons, une ligne d'argent, « Frage an Josan », la Planungsqualität, la Matrix, le Planungsassistent (≈ 540 px), Optimierbar, Unterkunft-Fälle, Plan/Ist, Zwilling, Plan senden et la recherche. Au téléphone (m-plan.png, 390 px) aucune case n'est visible avant le pli. L'esquisse renverse l'ordre sans rien retirer : le plan devient la pièce centrale, visible dès 420 px au bureau, et tout ce qui l'analyse (les 13 Falten) se range dans une Werkbank à droite, en onglets de hauteur fixe (règle 437 : taille standard + scroll), rappelée par une ligne de chiffres sous la barre d'outils. La grille devient un vrai tableau à deux entrées : colonne Baustelle collante à gauche (plus une bande au-dessus de chaque ligne), jours collants en haut, Spuren F/S/N alignées par sous-grille, hauteur naturelle du Kasten (la couche wochenplanPremium déjà écrite, débranchée le 05.11, est rebranchée et finie). Le Kasten reçoit une anatomie unique en quatre zones (heure, équipe, matériel, pied LN·RE·LO + n/m) et un seul vocabulaire d'état par liseré (bordeaux incomplet, ambre à confirmer, vert confirmé) ; les conflits ArbZG, Qualifikation, Doppelschicht, Unterkunft deviennent des glyphes nommés sur la case au lieu d'un ⚠ unique. Le Kasten ouvert glisse dans un tiroir à droite au lieu de couper la page en deux avec une poignée. Au téléphone, clause 348 respectée (sept colonnes, étiquette collante 92 px, accrochage au jour) et clauses 338/343/344 respectées (les Falten restent AU-DESSUS, mais repliées en bandes d'une ligne avec leur chiffre). Même identité, bleu nuit, or, ivoire, Inter : rien de neuf en couleur, tout en précision — c'est « dans le même sens » : « voir tout son plan d'un coup d'œil, ne pas trop scroller », « se repérer facilement », « plus trop de menus à cliquer », « raffiné et premium ».

## diagnostic
- Bureau 1440×900 (d-plan.png) : le viewport ne montre AUCUNE case du plan ; la bande Disposition occupe y 128–432 (304 px), la barre d'outils y 452–556, puis la ligne d'argent, Frage an Josan, Planungsqualität, Entfernungs-Matrix. La grille commence à ≈ y 2 120 sur une page de 5 892 px (df-plan.png), soit 36 % de la page avant la première Baustelle.
- 13 bandes d'analyse (DispoFalte) sont rendues AU-DESSUS de la grille au bureau : josan, kosten, frage, qualitaet, matrix, saat, reihenfolge, fahrten, optimierbar, unterkunft, planist, zwilling, plus la ligne Plan senden (App.jsx l.11170–11859) ; le Planungsassistent seul fait ≈ 540 px (df-plan y ≈ 940–1 480).
- Chaque ligne de Baustelle porte une bande au-dessus de ses 7 cases avec 11 boutons : ＋ Schicht, Früh, Spät, Nacht, Rund um die Uhr, ↑, ↓, Soll, ⟳ Zwilling, 🗑 Zeile, 🗑 Baustelle (App.jsx l.6805–6850) ; 12 lignes dans KW 45 → 132 boutons identiques sur l'écran, ≈ 48 px de hauteur de bande par ligne, ligne complète ≈ 250 px pour une seule case de 150 px.
- La case a une hauteur FIXE : --wm-karte-h 150 px en Detail, 122 px en Normal, 64 px en Übersicht (styles.js l.15024–15026), .wm-card overflow:hidden (l.15044) ; la couche qui lui rend sa hauteur naturelle et aligne les Spuren en subgrid (src/styles/wochenplanPremium.js ①–⑥, 149 lignes) existe mais est DÉBRANCHÉE (breiteFein.js l.45 « 05.11 : débranché, même motif »).
- L'étiquette de la Baustelle n'est PAS une colonne collante au bureau : .wm-linie est un bloc (display:block, l.15024), .wm-band est une rangée au-dessus de .wm-woche (grid 7 × minmax(0,1fr), gap 8 px, l.15041). Seule la ligne des jours colle (.wm-kopfzeile sticky top:0, z 3, l.15027). Résultat visible sur df-plan : des cases de 150 px isolées au milieu de 7 colonnes vides, 12 fois.
- Le Kasten ouvert coupe la page : la grille est bornée à mosaicH = 300 px (App.jsx l.7082), une poignée .wm-resize (l.12168–12170) se tire entre 160 et 760 px (l.8368), et l'éditeur .k2-detail s'affiche EN DESSOUS (l.12183). Le planificateur perd la ligne qu'il édite dès que l'éditeur dépasse la hauteur restante (900 − 300 − entêtes ≈ 450 px).
- Les conflits sur la case tiennent en UN glyphe ⚠ au pied (App.jsx l.6745, `c.warn` = certificat expiré OU ArbZG) avec un title générique « Zertifikat / Arbeitszeit prüfen » ; Doppelschicht, repos < 11 h, Unterkunft (jeton uk, l.6668) et le statut n'ont pas de place distincte. La Planungsqualität au-dessus annonce pourtant « 3 × BÜP-Schein · 10 × <11h Ruhe · 8 × >10h · 8 × Am selben Tag mehrfach eingeplant · 17 × Entfernung nicht berechnet » (d-plan.png) sans lien vers les cases.
- Les gestes de la case (⧉ dupliquer, ⟳ Zwilling du jour, ×) sont des boutons de 24×24 px flottants en bas à droite, visibles au survol seulement (wochenplan.js, bloc ≥ 621 px, right:5/33/61 px) ; Ctrl+D existe (App.jsx l.6500–6507). Aucun glisser-déposer, aucune navigation flèche-à-flèche entre cases, pas de raccourci « / » pour la recherche.
- Téléphone 390 (m-plan.png) : avant le pli (844 px logiques) on voit l'en-tête, le sélecteur KW, le fil, la bande Disposition (≈ 250 px), + Baustelle, 4 boutons, la pastille 1/5, Datum, + Woche, la recherche, KW 45, Übersicht/Normal/Detail, Tag/Woche — et pas une case. La vue « Tag » (wochenplan.js ①) est bien faite ensuite (feuille de ligne depuis le bas, 44 px, Tag-Leiste collante).
- Sombre (dk-plan.png) : la bande, les boutons et la Planungsqualität tiennent sur les jetons navy ; les cartes de case passent sur #161F2C / #28323F (styles.js l.2339) ; cohérent, mais les mêmes 2 120 px avant le plan.
- App Mitarbeiter (ma-plan.png) : la carte « Nächste Schicht » est peinte en bordeaux plein (#7F1D1D-like) — la même couleur que le concept réserve à « UNVOLLSTÄNDIG » côté Dispo ; le vocabulaire d'état se contredit entre les deux apps.
- Recherche/filtre : matchCard (App.jsx l.6535–6545) estompe (wm-gedimmt, l.6686) au lieu de retirer — bon, l'alignement survit ; le compteur « 5 Schichten unvollständig » + Nächste ↓ (l.6775–6781) existe ; le sommaire des lignes (wm-inhalt, l.6787) existe. Ces outils sont justes mais noyés dans .wm-head avec la densité et la vue.

## propositions

### [1]
**titre**: 1 · Le plan d'abord : première case à ≤ 420 px au bureau, au-dessus du pli au téléphone
**probleme**: 2 120 px avant la première Baustelle au bureau, aucune case avant le pli à 390 px.
**proposition**: Ordre vertical du Wochenplan v2 (bureau 1440) : barre du haut 64 px (titre, ‹ KW 45 · 02.11–08.11.26 ›) ; Ressort-Leiste repliée 56 px (la bande Disposition devient une ligne de 7 pastilles, Wochenplan en or, un chevron la déplie en 304 px comme aujourd'hui ; l'état plié est retenu par appareil) ; barre d'outils 44 px ; Instrumentenzeile 36 px (les chiffres des 13 Falten, voir 2) ; en-tête de grille 40 px (KW, période, densité, recherche, compteur d'incomplet, sommaire) ; grille dès y ≈ 420. Au téléphone : barre 56 px, KW 56 px, Ressort-Leiste pliée 48 px, « + Baustelle » 44 px, Instrumentenzeile défilante 40 px, les Falten repliées en bandes de 44 px chacune AVEC leur chiffre (elles restent au-dessus, clauses 338/343/344), puis la grille. Clair : fond ivoire --grund, cartes --flaeche ; sombre : --flaeche-tief, mêmes hauteurs.
**dans_le_sens**: « il doit pouvoir voir tout son plan d'un coup d'œil, ne pas trop scroller » ; « Josan ne doit jamais être en début de page » (la Frage an Josan quitte le haut).
**non_regression**: La bande du ressort reste accessible dépliée (clic sur la Ressort-Leiste) ; aucune Falte n'est retirée : chacune garde son contenu dans la Werkbank (bureau) ou dans sa bande repliée au-dessus (téléphone) ; la recherche, la densité, le sommaire et le compteur restent dans l'en-tête de grille.
**cout**: moyen
**impact**: spectaculaire
**wireframe**: ┌ Wochenplan  ‹ KW 45 · 02.11–08.11.26 ▾ ›               ◐ 🔔 ⌕ ┐ 64
│ DISPOSITION · [Wochenplan] Übersicht Bilanz Postfach Datencenter … ▾│ 56
│ [+ Baustelle] Woche kopieren Drucken PDF Excel   ✓1/5 · 92 h  Datum  +Woche│ 44
│ Qualität 46 · Optimierbar 0/10 · UK 4 · Plan/Ist 2/26 · Zwilling · Senden 5/5 · Josan │ 36
│ KW 45  Mo 02 – So 08   ○Übersicht ●Normal ○Detail   ⛔ 15 unvollständig ↓  ⌕ /  Baustellen ▾│ 40
├───────────┬──────┬──────┬──────┬──────┬──────┬──────┬──────┤
│ Baustelle │ Mo 02│ Di 03│ Mi 04│ Do 05│ Fr 06│ Sa 07│ So 08│ ← collant
…

### [2]
**titre**: 2 · La Werkbank : les 13 Falten en onglets à droite, hauteur fixe, rappelées par une ligne de chiffres
**probleme**: 13 bandes empilées au-dessus du plan ; le Planungsassistent seul fait ≈ 540 px ; Zwilling, Plan senden, Unterkunft-Fälle, Plan/Ist n'ont aucun lien visuel avec les cases qu'ils concernent.
**proposition**: Bureau : un rail d'icônes de 48 px collé au bord droit de la zone de travail (sous la barre du haut, hauteur du viewport), un bouton par Falte avec sa pastille de chiffre : Assistent, Qualität, Optimierbar, Unterkunft, Plan/Ist, Zwilling, Senden, Matrix, Fahrten, Kosten, Reihenfolge, SAAT, Josan. Un clic ouvre le panneau Werkbank de 400 px (≥ 1 600 px : ancré, la grille se resserre ; 1 280–1 599 : en survol au-dessus de la grille avec voile 20 % ; Esc ferme). Chaque panneau a une tête 48 px (titre, chiffre, « Alles anzeigen »), un corps de hauteur fixe = viewport − 112 px avec défilement interne (règle 437), un pied d'actions. L'Instrumentenzeile (36 px, sous la barre d'outils) répète les chiffres en pastilles cliquables qui ouvrent le même panneau : on lit l'état du plan en une ligne. Un panneau peut « épingler » : il reste ouvert pendant que l'on planifie (Planungsassistent). Chaque entrée d'un panneau qui désigne une Schicht (conflit, cas d'Unterkunft, Plan/Ist non mesuré) porte « → Mo · Karlsruhe Hbf » : clic = la case se surligne en or 1 200 ms et défile dans la vue. Téléphone : pas de rail ; les Falten restent au-dessus de la grille, repliées (DispoFalte telefon existe déjà), chacune en bande 44 px « Planungsqualität · 46 » ; un appui l'ouvre en tiroir depuis le bas à 82 vh (le pattern wm-blatt-offen existe). Sombre : rail --flaeche-tief, panneau --flaeche-hoch, pastilles or de nuit #D4BC85 sur navy.
**dans_le_sens**: « il ne doit plus y avoir trop de menus à cliquer » (un rail, pas 13 rouleaux) ; règle 457/437 « taille fixe + scroll » ; « se repérer facilement » (le chiffre pointe la case).
**non_regression**: Les 13 Falten gardent leur contenu intégral, leur ancre data-anker et leur ordre (le rail suit l'ordre actuel) ; au téléphone elles restent au-dessus (344) ; le Planungsassistent reste « en haut, avant le planning » au téléphone (338) ; Zwilling et Plan senden gardent leurs boutons de ligne. Implémentation strangler : un WerkbankPortal enveloppe les enfants DispoFalte existants (App.jsx zeilenneutral, les Falten sont rendues dans un portail).
**cout**: grand
**impact**: spectaculaire
**wireframe**: ┌ grille ……………………………………………………┐┃ ▣ Assistent 3
│                                    │┃ ◆ Qualität 46
│                                    │┃ ⌂ Unterkunft 4
│                                    │┃ ≡ Plan/Ist 2/26
│                                    │┃ ⟳ Zwilling
│                                    │┃ ✉ Senden 5/5
└────────────────────────────────────┘┃ … (48 px)

### [3]
**titre**: 3 · La grille Baustelle × Tag avec colonne collante à gauche et ligne de ligne
**probleme**: L'étiquette est une bande au-dessus des 7 cases, 48 px par ligne, 11 boutons ; une case de 150 px perdue dans 1 160 px de vide ; la ligne ne colle pas quand on défile horizontalement (Detail à 270 px/colonne, styles.js l.14785).
**proposition**: Une seule grille CSS : colonne Baustelle 232 px (téléphone 92 px) collante à gauche (position:sticky; left:0; z 4, fond --flaeche, ombre 1 px à droite au défilement) + 7 colonnes minmax(148px,1fr) ; en-tête des jours collant en haut (déjà). Chaque ligne = grid-row ; toutes les cases d'une ligne partagent la hauteur du jour le plus chargé (subgrid ou align-items:stretch, comme wochenplanPremium ①). La cellule Baustelle, hauteur de la ligne, porte de haut en bas : trait d'or 3 px vertical devant le nom (déjà dessiné dans wochenplan.js), nom 15 px/700 (2 lignes max, puis …, title complet), méta 12 px --tx-muted « InfraGo · A-2305 · Mo–Sa », rangée de puces 20 px : Soll « 1 SA · 2 SI », « 6 MA », point bordeaux « 2 unvollständig », ◷ Rund um die Uhr, ⟳ Zwilling aktiv ; en bas : quartet F S N ◷ (4 pastilles 28×28, clause 400 : la porte Früh/Spät/Nacht reste visible sur CHAQUE ligne) + « ⋯ » (44×44 cible) qui ouvre le menu de ligne (↑ ↓ Zeile hoch/runter, Soll, Zwilling, Zeile löschen, Baustelle löschen, Zeile senden, Zeile drucken). Hauteur minimale de ligne 96 px (Normal) ; gap 8 px ; fond de ligne --flaeche, bord 1 px --linie-weich, rayon 14 px, ombre --sh-1 ; survol : --sh-2. Jour « heute » : voile d'or 6 % sur toute la colonne (wochenplanPremium ⑥). Week-end : fond --grund léger. Case vide entre premier et dernier jour actif : hachure 45° --linie-weich 1 px et « kein Einsatz » 11 px ; avant/après : simple pointillé au survol avec « + ».
**dans_le_sens**: Clause 374 « un baustelle par zeile … même horizontale » ; « Regarde comment tout est grossier et mal aligné » ; clause 400 « où est l'option programmer Früh, Spät, Nacht ? » (toujours visible).
**non_regression**: Les 11 commandes de ligne restent : 4 visibles (F S N ◷ + ＋ Schicht par le menu et par le « + » de case), 7 dans « ⋯ » (le menu de ligne existe déjà au téléphone, wm-blatt-offen : on l'étend au bureau) ; ancres wochenplan.schichten/zeile-hoch/zeile-runter/soll/zwilling/zeile-loeschen/baustelle-loeschen conservées. Faisable sans toucher App.jsx : .wm-linie devient display:grid; grid-template-columns:232px 1fr avec .wm-band en colonne 1 collante et .wm-woche en colonne 2.
**cout**: moyen
**impact**: spectaculaire
**wireframe**: ┌ Karlsruhe Hbf ┬ Mo 02 ┬ Di 03 ┬ Mi 04 ┬ Do 05 ┬ Fr 06 ┬ Sa 07 ┬ So 08 ┐
│ InfraGo·A-2305│┃06-15 │┃06-15 │      │      │┃06-15 │  +   │  +   │
│ 1 SA·2 SI  6MA│ SA K.│ SA K.│ ///// │ ///// │ SA –  │      │      │
│ ● 2 unvollst. │ SI B.│ SI B.│ kein  │ kein  │ SI B. │      │      │
│ [F][S][N][◷] ⋯│LN RE LO 2/2│…    │Einsatz│Einsatz│ 1/2 ⛔1│      │      │
└───────────────┴──────┴──────┴──────┴──────┴──────┴──────┴──────┘

### [4]
**titre**: 4 · L'anatomie standard du Kasten en quatre zones, hauteur naturelle, Spuren alignées
**probleme**: Hauteur fixe 150/122/64 px, équipe coupée en silence ; couche premium (hauteur naturelle, subgrid, rôle en étiquette) débranchée ; tailles de chips et de polices disparates dans la même case.
**proposition**: Le Kasten (bureau, Normal) : largeur de colonne, hauteur naturelle, fond --flaeche, bord 1 px --linie, rayon 12 px, liseré gauche 3 px d'état (voir 5), padding 8/10. Zone 1 « Kopf » 28 px : pastille Spur 16×16 (F or sur navy, S navy sur ivoire, N ivoire sur navy, T) ; heure 14 px/700 tabular « 06:00–15:00 » ; « bis Di 06:00 » 11 px pour la Nacht ; à droite : pastille n/m (voir 5). Zone 2 « Team » : grille 2 colonnes (rôle 11 px/700 letter-spacing .04em sur fond --flaeche-tief, chasse fixe 9ch ; nom 13 px/600, passage à la ligne au mot), un trait fin --linie-weich entre les personnes à partir de 5 ; icônes 🚗 / 🏠 en colonne 3 (12 px, muettes) ; « offen » en bordeaux italique pour une fonction sans nom. Zone 3 « Material » : sous un filet, puces 11 px « ATWS · 4 Box » (Detail seulement). Zone 4 « Fuß » 24 px : LN · RE · LO en trois ticks 10 px (gris = non, navy = coché, or = coché et contrôlé), glyphes de conflit (voir 6), n/m. Les Spuren F, S, N d'une même ligne sont des rangées de sous-grille : la Nacht du mardi est exactement à la hauteur de la Nacht du lundi (wochenplanPremium ① subgrid, rebranché). Densités : Übersicht = Zone 1 + « 6 MA · 2 offen » (hauteur 56 px, vignette) ; Normal = Zones 1, 2, 4 ; Detail = tout + Treffpunkt + Ansprechpartner. Sombre : fond #161F2C, bord #28323F (jetons existants), rôle sur --flaeche-hoch, or de nuit pour la Spur F.
**dans_le_sens**: « Tout doit être très beau … raffiné … dans chaque module, chaque écran » ; « en vertical c'était mieux » (équipe en liste) ; clause 2.2 du concept « rien n'est jamais coupé en silence ».
**non_regression**: Toute l'information de la case actuelle reste (heure, équipe + fonction + Zweitfunktion dans le title, 🚗, 🏠, matériel, LN/RE/LO, n/m, ⧉ von Mo, méta Kunde/A-Nr si différente de la ligne, statut) ; Übersicht garde une vignette fixe ; ancres wochenplan.besetzung et wochenplan.fuss conservées.
**cout**: petit
**impact**: fort

### [5]
**titre**: 5 · Un seul vocabulaire d'état : liseré bordeaux / ambre / vert + pastille n/m
**probleme**: Aujourd'hui la couleur de carte suit le statut (wbStatus), l'incomplet ajoute un inset rouge, le Zwilling du lilas, le ⚠ est noir ; au Mitarbeiter la prochaine Schicht est bordeaux.
**proposition**: Trois états de liseré gauche 3 px et une pastille au Kopf, et rien d'autre ne colore la case : bordeaux #7F1D1D (clair) / #C2635F (sombre) = UNVOLLSTÄNDIG (pastille « 2 fehlt » bordeaux, 18 px, 11 px/800) ; ambre --st-warn = complet, en attente de confirmation (pastille « 1/3 » ambre) ; vert --st-ok = complet et tout confirmé (pastille « ✓ 3/3 » verte). Le statut vécu (Erfolgreich/Problem/Ausfall/Storniert) reste un petit mot au pied en 11 px (Storniert : heure barrée + opacité .62, comme aujourd'hui) ; « kritisch » = point rouge vif 6 px à droite du Kopf (distinct du bordeaux). Le champ manquant est nommé à sa place (« SI · Name fehlt », « ⏱ Uhrzeit fehlt ») ; survol/appui : liste complète ; clic : le tiroir s'ouvre sur le premier champ manquant. Même code dans l'app Mitarbeiter : sa carte « Nächste Schicht » passe en navy + or (le bordeaux lui est retiré, réservé à l'alerte).
**dans_le_sens**: « très peu de couleurs » (charte 08.10) ; clause 374 « une couleur forte … rouge foncé » ; « cohérence absolue ».
**non_regression**: Les classes st-* restent posées (lecteurs, bancs) ; wm-unvollstaendig, wm-storniert conservées ; l'aria-label « Unvollständig : … » existe (l.6698) ; le compteur de semaine et le filtre « nur Lücken » restent.
**cout**: petit
**impact**: fort

### [6]
**titre**: 6 · Les conflits sur la case : glyphes nommés ArbZG · Qualifikation · Doppelschicht · Unterkunft · Entfernung
**probleme**: Un seul ⚠ au pied pour deux causes ; la Planungsqualität annonce 46 problèmes sans lien vers les cases.
**proposition**: Au pied du Kasten, une rangée de glyphes 18×18 (contraste 4,5 garanti : glyphe navy sur fond ambre pâle --st-warn-fl, ou blanc sur bordeaux) : ⏾ « < 11 h Ruhe » (repos), ⧗ « > 10 h », ⧉² « Doppelschicht », ✎ « Schein fehlt/abgelaufen » (BÜP, SAKRA…), ⌂ « Unterkunft offen » (jeton uk existant), ↔ « Entfernung nicht berechnet ». Chaque glyphe porte title + aria-label avec la personne et la règle (« Kowal : Spät Mo → Früh Di, 8 h Ruhe »). Clic = ouvre le panneau Werkbank « Qualität » filtré sur cette Schicht. Inversement, chaque ligne du panneau pointe la case (surlignage or 1 200 ms). La pastille de la personne concernée reçoit un soulignement ambre pointillé dans la Zone 2. Les gardes de duplication (tuerFuerName) écrivent ces mêmes glyphes dans l'aperçu avant d'écrire.
**dans_le_sens**: « le refus s'explique » ; « prédictive, rassurante » (charte) ; « se repérer facilement ».
**non_regression**: Le ⚠ générique disparaît au profit de glyphes plus précis (même information, plus détaillée) ; les règles existantes (expiredCerts, arbzgHinweise, ruheVerstoesse) sont lues telles quelles ; la Planungsqualität garde ses pastilles et son texte.
**cout**: moyen
**impact**: fort

### [7]
**titre**: 7 · Le Kasten ouvert en tiroir à droite (520 px), la ligne reste sous les yeux
**probleme**: Le Kasten ouvert borne la grille à 300 px avec une poignée 160–760 px et affiche l'éditeur en dessous ; on perd la ligne.
**proposition**: Clic sur une case : un tiroir glisse depuis la droite (translateX 24 px → 0, 180 ms, reduced-motion = fondu), 520 px au bureau (≥ 1 600 : ancré, grille resserrée ; sinon superposé avec voile 24 %), hauteur du viewport, tête collante 56 px (Spur + « Karlsruhe Hbf · Mo 02.11 · 06:00–15:00 », ‹ › pour passer à la case voisine du même jour / de la même ligne, « Unten andocken », ×), corps = l'éditeur actuel renderKasten/SchichtDetail inchangé avec ses sections en accordéon (Baustelle, Uhrzeit, Team, Material, Nachweis, Chat), pied collant avec Speichern-Status, ⧉ Tag duplizieren, Team vom Vortag. La case ouverte garde un cadre or 2 px dans la grille ; les flèches ← → ↑ ↓ du tiroir déplacent la sélection. Téléphone : tiroir depuis le bas 92 vh (pattern wm-blatt-offen), poignée, même tête. « Unten andocken » rend exactement la disposition actuelle (éditeur sous la grille, poignée wm-resize) pour qui la préfère ; choix retenu par appareil.
**dans_le_sens**: « voir tout son plan … ne pas trop scroller » ; concept §7.5 « le Kasten s'ouvre en tiroir … on garde la ligne sous les yeux » ; « confortable à la planification ».
**non_regression**: L'éditeur est le même composant (k2-detail, SchichtDetail) ; la poignée et le mode « sous la grille » restent disponibles par « Unten andocken » ; openBi/offenGemerkt inchangés ; ortMelden("kasten") inchangé.
**cout**: moyen
**impact**: spectaculaire

### [8]
**titre**: 8 · La barre d'outils en une ligne de 44 px, groupée, et le menu de ligne « ⋯ »
**probleme**: 8 commandes sur deux rangées (d-plan y 452–556), la pastille de confirmation et le choix de date flottent ; les commandes de ligne se répètent 12 fois.
**proposition**: Une seule rangée 44 px : à gauche « + Baustelle » (navy plein, or au survol, 44 px) ; groupe segmenté 36 px « Woche kopieren → +7 Tage · Drucken · Plan als PDF · Excel (Baukasten) · Plan an alle senden » ; à droite : pastille « ✓ 1/5 bestätigt · 92:00 h » (clic → panneau Senden), champ « Datum wählen » 160 px et « + Woche ». Raccourcis affichés dans les title (N = neue Baustelle, P = drucken, / = suchen). Rien n'est contracté dans un menu : tout reste en clair (« menus ultra détaillés, pas contractés »). La répétition disparaît des lignes (proposition 3) : les 7 commandes rares passent dans « ⋯ » de la ligne, les 4 fréquentes (F S N ◷) restent visibles.
**dans_le_sens**: « il ne doit plus y avoir trop de menus à cliquer » ; clause 400 (Früh/Spät/Nacht visibles).
**non_regression**: Les 8 commandes de semaine restent visibles ; « Plan an alle senden » (ligne Plan senden) gagne une place en barre sans quitter son panneau.
**cout**: petit
**impact**: moyen

### [9]
**titre**: 9 · Clavier de précision : flèches, Enter, Ctrl+D, Shift+D, F/S/N, « / », N/P pour les lacunes
**probleme**: Seul Ctrl+D existe ; pas de déplacement entre cases, pas de « / ».
**proposition**: La grille est une « gridcell » ARIA : Tab entre dans la grille, ← → ↑ ↓ déplacent le focus de case en case (une ligne = une Baustelle, Spuren incluses), Home/End = Mo/So, Enter = ouvre le tiroir, Esc = ferme, Ctrl+D = ⧉ jour suivant, Shift+Ctrl+D = feuille « Duplizieren bis … », F/S/N sur une étiquette de ligne = ajoute la Spur, Delete = × (avec la question existante), « / » = recherche (focus), N / P = lacune suivante / précédente (le « Nächste ↓ » existant), Z = Zwilling de la case, G puis W = Wochenplan (N5 existant). Un aide-mémoire « ? » ouvre la liste dans la Werkbank. Focus visible 2 px --fokus, offset 2 (bancs).
**dans_le_sens**: « rapide, efficace, smart » (charte) ; « navigation très moderne et professionnelle, très poussée ».
**non_regression**: Ctrl+D conservé (istTagDuplizierenTaste) ; tous les gestes restent à la souris ; aucun raccourci ne frappe dans un champ de saisie (règle existante).
**cout**: moyen
**impact**: fort

### [10]
**titre**: 10 · Glisser-déposer gardé : une personne, un Kasten, avec l'aperçu fantôme et la raison du refus
**probleme**: Aucun glisser-déposer ; changer une personne de jour passe par l'éditeur.
**proposition**: Une puce de personne (Zone 2) se tire vers une autre case : fantôme semi-transparent (opacité .6), la case cible s'encadre en or si la porte tuerFuerName accepte, en bordeaux avec le motif (« Urlaub », « 8 h Ruhe », « Doppelschicht ») si elle refuse — rien ne s'écrit sur un refus. Déposer = déplacer (Alt = copier). Tirer un Kasten entier (par sa pastille Spur) sur un jour vide de SA ligne = déplacer la Schicht ; avec Alt = dupliquer (même feuille que ⧉). Tirer l'étiquette de ligne verticalement = réordonner (les ↑ ↓ restent dans « ⋯ »). Pendant le drag, un bandeau fin au bas de la grille dit l'acte en clair (« Kowal : Mo → Di, Früh ») ; relâcher dans le vide annule. Toast 10 s avec « Rückgängig » (comme la duplication). Téléphone : appui long 400 ms puis déplacement, haptique si disponible ; sinon les menus restent.
**dans_le_sens**: « confortable, tous les outils à notre dispo » (375.4) ; « micro-interactions premium » ; « tolérante ».
**non_regression**: L'éditeur reste le chemin principal ; les gardes existantes décident ; le Verlauf enregistre l'acte comme pour ⧉.
**cout**: grand
**impact**: fort

### [11]
**titre**: 11 · La feuille « Duplizieren » et « Team vom Vortag » dans le tiroir, avec aperçu des conflits
**probleme**: ⧉ et Team vom Vortag existent mais sans aperçu ; la feuille complète (375.4) n'est pas dessinée.
**proposition**: ⧉ (jour suivant vide) reste un geste sans feuille. Shift+⧉ / « Duplizieren bis … » ouvre dans le tiroir une feuille : jours cibles (7 pastilles Mo–So + « bis Datum », « nur Werktage », « in die Folgewoche ») ; ce qui part (Infos der Baustelle, Team, Material — tous cochés) ; aperçu par jour cible : « Di : leer → 6 Personen » / « Mi : 3 Personen vorhanden » avec les trois réponses Überschreiben / Nur leere Felder ergänzen / Überspringen ; les refus des gardes déjà visibles en bordeaux (« Kowal Mi : Urlaub ») AVANT d'écrire ; bouton « Duplizieren (4 Tage, 2 abgewiesen) ». « Team vom Vortag » = même feuille, pré-réglée sur « Team seulement, nur leere Felder ». Après : les cases portent « ⧉ von Mo » jusqu'à modification ou validation (existant).
**dans_le_sens**: 375.4 « le plus confortable possible … tous les outils » ; « le refus s'explique ».
**non_regression**: ⧉, Ctrl+D, Team vom Vortag (menu conservé, clause des menus) gardent leur comportement ; Rückgängig 10 s ; Verlauf.
**cout**: moyen
**impact**: fort

### [12]
**titre**: 12 · Le Zwilling visible comme un mode : cadre pointillé, cases fantômes, barre « Fertig »
**probleme**: Le Zwilling est une pastille lilas sur la bande et une Falte au-dessus ; on ne voit pas ce qui a changé.
**proposition**: Zwilling sur une ligne ou un jour : la ligne reçoit un cadre pointillé 2 px --akzent (or, pas de lilas : la palette reste navy/or/ivoire + 3 états) et un fond ivoire 4 % ; les cases modifiées par le brouillon se dessinent en « fantôme » (bord pointillé, opacité .85, mention « Zwilling » 11 px) ; une barre collante en bas de la grille, 48 px, navy : « ⟳ Zwilling aktiv · Karlsruhe Hbf · 3 Änderungen · 2 stumm   [Unterschied zeigen] [Verwerfen] [Zwilling fertig ✓] ». « Unterschied zeigen » ouvre le panneau Werkbank Zwilling en vue avant/après (deux colonnes par case changée). Rien n'est envoyé avant « fertig » (existant).
**dans_le_sens**: « rassurante » ; ordre du 16.10 (Zwilling d'une Baustelle) ; « très peu de couleurs ».
**non_regression**: Boutons wochenplan.zwilling, zwilling-tag, zwilling-fertig conservés (déplacés dans ⋯ / la barre) ; la Falte Zwilling conservée dans la Werkbank ; sémantique stumm inchangée.
**cout**: moyen
**impact**: fort

### [13]
**titre**: 13 · « Plan senden » comme Sendestand : liseré pointillé haut sur ce qui n'est pas parti
**probleme**: La dette d'envoi (schichtFreigegeben) ne se lit que dans la ligne Plan senden.
**proposition**: Chaque case dont la semaine n'a pas encore été envoyée à la personne porte un bord supérieur pointillé 1 px --tx-muted et, au pied, une enveloppe ✉ creuse ; après envoi : enveloppe pleine navy ; après confirmation : la pastille n/m passe verte. La pastille de barre « ✓ 1/5 · 92 h » devient « ✉ 5/5 gesendet · ✓ 1/5 bestätigt » (deux chiffres). « Plan an alle senden » reste le geste global ; « Zeile senden » entre dans « ⋯ » ; « Schicht erneut senden » dans le pied du tiroir.
**dans_le_sens**: « rassurante, contextuelle » ; ordre du 24.10 « tout commence par Plan an alle senden ».
**non_regression**: La ligne Plan senden et ses règles (planAnAlleSenden, schichtFreigegeben) inchangées ; le panneau Senden de la Werkbank garde le détail par personne.
**cout**: petit
**impact**: moyen

### [14]
**titre**: 14 · Le téléphone : sept colonnes, étiquette collante 92 px, accrochage au jour, FAB
**probleme**: Rien avant le pli ; la vue Woche fait une colonne par écran sans repère de Baustelle.
**proposition**: 390 px, vue « Woche » (clause 348) : grille horizontale, colonne Baustelle 92 px collante (nom 2 lignes 12 px/700, A-Nr 10 px, point bordeaux + chiffre, F/S/N pastilles 20 px), colonne de jour = 78 % de la largeur restante (≈ 232 px) avec scroll-snap et le bord du jour suivant visible ; Tag-Leiste collante 44 px (7 pastilles avec chiffre et point bordeaux, existant) ; ouverture sur aujourd'hui (existant). Kasten compact : heure 15 px, rôle + nom par ligne, pied ticks + n/m ; appui = tiroir 92 vh ; appui long = menu de case (⧉, ⟳, ×, Duplizieren bis…). La vue « Tag » reste (un jour, une Schicht par bande pleine largeur). Un FAB 56 px or/navy en bas à droite au-dessus de la barre des Zentralen : « + » → feuille « Schicht in Zeile … / Neue Baustelle ». Barre du bas inchangée (Wochenplan · Unterkunft · Mehr · J). Sombre : identique sur --flaeche-tief.
**dans_le_sens**: Clause 348 ; 31.10 « planifier confortablement sur son téléphone » ; « barre mobile en bas moche et surchargée » (le FAB sort les gestes de la barre).
**non_regression**: Tag/Woche conservés et retenus (WOCHENPLAN_ANSICHT_KEY) ; feuille de ligne wm-blatt-offen conservée ; 44 px partout ; les Falten restent au-dessus, repliées.
**cout**: moyen
**impact**: fort
**wireframe**: ┌ Baustelle ┬ Mo 02 ────────────────┬ Di
│ Karlsruhe │ ┃06:00–15:00     ⛔1  │ ┃06
│ Hbf       │ SA  Fabian Nack       │ SA
│ A-2305 ●2 │ SI  Bertil Bornemann  │ SI
│ F S N     │ LN RE LO        1/2   │ LN
├───────────┼───────────────────────┼───

### [15]
**titre**: 15 · Les densités comme instruments : Übersicht = la semaine sur un écran
**probleme**: Trois densités existent mais Übersicht (64 px) coupe et n'apporte rien de plus que Normal en petit.
**proposition**: Übersicht (56 px de ligne) = une vignette par case : liseré d'état, heure, « 6 MA », pastille n/m, glyphes de conflit en points 6 px ; 12 lignes × 56 + gap = 768 px → KW 45 entière tient dans 1440×900 avec la Werkbank fermée. Normal (hauteur naturelle, équipe sans matériel) = travail courant. Detail = tout. Un quatrième réglage « Zoom » (90 / 100 / 110 %) applique une échelle aux seules cases (variables --wm-fs, --wm-pad), retenu par appareil. Raccourcis 1/2/3. Le passage de densité anime la hauteur 160 ms (reduced-motion : instantané).
**dans_le_sens**: « voir tout son plan d'un coup d'œil » ; « personnalisable ».
**non_regression**: Les trois valeurs et WOCHENPLAN_DICHTE_KEY conservés ; rien n'est coupé en silence (« + 4 weitere » en Übersicht uniquement, cliquable).
**cout**: petit
**impact**: fort

### [16]
**titre**: 16 · Performance : 252 cases au maximum, contain + content-visibility, filtre par estompage, mesure 16 ms
**probleme**: Aucune mesure de rendu ; la grille recalcule card() pour toutes les cases à chaque frappe de recherche.
**proposition**: Borne mesurée : 12 lignes × 7 jours × ≤ 3 Spuren = 252 cases (KW 45 : 24 Kästen) — pas de virtualisation nécessaire sous 40 lignes. Mesures : `.wm-linie{contain:layout paint;content-visibility:auto;contain-intrinsic-size:auto 120px}` (les lignes hors écran ne se peignent pas) ; card() mémoïsé par (bi, d, week.tag, bestVon-version) ; la recherche estompe (wm-gedimmt, existant) sans démonter ; le survol ne change que box-shadow/transform (couches composées). Au-delà de 40 lignes : fenêtrage par ligne via IntersectionObserver (rendu d'une ligne vide de même hauteur). Budget : < 16 ms par frappe de « / », < 100 ms d'ouverture du tiroir, mesurés par le banc scripts/r363/wochenplan-schirm-bank.mjs étendu (Performance.now autour de setSearch).
**dans_le_sens**: « rapide » (charte) ; règle 457.
**non_regression**: Aucune donnée ni logique touchée ; l'estompage existant conservé ; la hauteur de ligne reste stable sous filtre.
**cout**: petit
**impact**: moyen

### [17]
**titre**: 17 · La Belegungsleiste : un mini-histogramme sous chaque jour de l'en-tête
**probleme**: On ne lit la charge de la semaine qu'en défilant.
**proposition**: Sous « Mo 02 », une barre de 4 px et trois chiffres 10 px : Schichten · Personen · ⛔ incomplets (ex. « 5 · 18 · 2 ») ; la barre est proportionnelle au nombre de personnes du jour (or), avec un segment bordeaux pour les incomplets et un segment ambre pour les non confirmés. Clic sur le jour = filtre sur ce jour (les autres colonnes s'estompent, l'alignement reste) ; second clic = tout. Au téléphone, la Tag-Leiste porte les mêmes chiffres.
**dans_le_sens**: « d'un coup d'œil » ; « prédictive ».
**non_regression**: Purement additif ; la Tag-Leiste téléphone garde son chiffre et son point.
**cout**: petit
**impact**: moyen

### [18]
**titre**: 18 · Le Zeitlineal 24 h dans la case : la couverture « Rund um die Uhr » se voit
**probleme**: Les trous et chevauchements F/S/N ne sont que des mots (« Lücke 22:00–22:30 ») sur la bande.
**proposition**: En Detail, sous le Kopf, un rail de 4 px sur 24 h (0–24, graduations 6/12/18 en pointillés --linie) ; la Schicht y est une barre navy (or si c'est la case sélectionnée) ; sur une ligne « rund um die Uhr », les trois Spuren se superposent sur le même rail de la case F : un trou apparaît comme un vide hachuré bordeaux, un chevauchement comme une double épaisseur ambre ; title « 22:00–22:30 unbesetzt ». La Nacht déborde à droite et reprend à gauche de la case du lendemain (pâle), rendant « bis Di 06:00 » visible.
**dans_le_sens**: 374 « Rund um die Uhr … c'est très très important de garder cet alignement » ; concept §3.3.
**non_regression**: Les pastilles « ⚠ Di Lücke 22:00–22:30 » de la bande restent (dans la cellule Baustelle) ; aucune heure n'est proposée ni posée (375.2).
**cout**: moyen
**impact**: moyen

### [19]
**titre**: 19 · La Zeilen-Lupe : une ligne en plein écran, Esc pour revenir
**probleme**: Une Baustelle de 12 personnes sur 3 Spuren se lit mal dans des colonnes de 150 px.
**proposition**: Double-clic (ou L) sur l'étiquette : la ligne se détache et occupe toute la largeur de travail, les 7 colonnes s'élargissent (≥ 160 px chacune, Detail forcé), les autres lignes s'estompent et se compriment en liste de titres à gauche (48 px) pour sauter à une autre ligne ; la Werkbank peut rester ouverte. Esc / clic sur « Alle Zeilen » revient. Transition 200 ms (reduced-motion : coupe).
**dans_le_sens**: « addictive au bon sens … qu'on ait envie d'y rester » ; « se repérer ».
**non_regression**: Additif ; le sommaire wm-inhalt est réutilisé pour la liste latérale.
**cout**: moyen
**impact**: moyen

### [20]
**titre**: 20 · Le Vortags-Schatten : l'équipe de la veille en filigrane dans la case vide, « übernehmen » en un geste
**probleme**: « Team vom Vortag » suppose d'ouvrir la case et le menu ; la case vide d'une Baustelle en cours ne dit rien.
**proposition**: Dans une case vide entre deux jours actifs de la même ligne (ou au jour suivant du dernier jour), afficher en filigrane (opacité .35, italique) l'équipe de la veille avec un bouton « ⧉ Übernehmen » (44 px) : rien n'est écrit tant qu'on n'appuie pas — ce n'est pas une donnée, c'est une proposition (« jamais un zéro inventé » respecté : l'heure n'est PAS reprise, la case naît sans heure et donc bordeaux). L'appui passe par les mêmes gardes que ⧉.
**dans_le_sens**: 374 « dupliquer … pour le jour suivant » ; « prédictive, guidée ».
**non_regression**: Team vom Vortag reste dans le menu ; ⧉ inchangé ; 375.2 (heures vides) respecté.
**cout**: petit
**impact**: fort

### [21]
**titre**: 21 · Micro-interactions de précision, clair et sombre, reduced-motion
**probleme**: Les transitions existantes sont des box-shadow au survol ; rien ne confirme un acte.
**proposition**: Entrée d'une case nouvelle : fondu + montée 2 px 120 ms ; duplication : fantôme qui glisse 180 ms vers la case cible puis se pose ; confirmation reçue : la pastille n/m pulse une fois (scale 1 → 1.08 → 1, 240 ms) ; incomplet corrigé : le liseré passe bordeaux → ambre en 200 ms ; sélection clavier : cadre or 2 px sans délai ; tiroir : 180 ms ease-out ; tout sous @media (prefers-reduced-motion: reduce) devient instantané. Ombres --sh-1/--sh-2 seulement, jamais de halo ni de rail d'or (rejet du 05.11).
**dans_le_sens**: « micro-interactions premium » ; « raffiné, pas éclatant » (rejet de kopfPremium).
**non_regression**: Bancs reduced-motion et contraste respectés ; aucune couleur nouvelle.
**cout**: petit
**impact**: moyen

## ce_a_quoi_personne_na_pense
- Le Vortags-Schatten : l'équipe de la veille en filigrane dans la case vide, avec « Übernehmen » en un appui — une proposition, pas une donnée (heure jamais reprise).
- Le Zeitlineal 24 h dans la case qui rend visibles les trous et chevauchements « rund um die Uhr » et le passage de minuit de la Nacht.
- La Belegungsleiste : mini-histogramme or/ambre/bordeaux sous chaque jour de l'en-tête, cliquable pour filtrer le jour sans casser l'alignement.
- Le Sendestand sur la case : bord supérieur pointillé tant que le plan n'est pas parti chez la personne, enveloppe creuse → pleine → pastille verte confirmée.
- Les glyphes de conflit nommés sur la case (ArbZG, Doppelschicht, Schein, Unterkunft, Entfernung) reliés dans les deux sens au panneau Qualität (surlignage or de la case).
- La Werkbank : rail de 48 px + panneaux de hauteur fixe pour les 13 Falten, avec la ligne de chiffres qui les rappelle ; au téléphone, les mêmes Falten au-dessus mais repliées à 44 px.
- La Zeilen-Lupe : une Baustelle en plein écran, les autres en liste latérale, Esc pour revenir.
- La grille comme gridcell ARIA : flèches entre cases, N/P entre lacunes, F/S/N sur une ligne, « / » pour la recherche — le plan se remplit sans souris.
**coque**: Barre latérale inchangée (12 Zentralen, logo en haut, zoom et profil en bas, 280 px, navy). Barre du haut 64 px : trait d'or + titre « Wochenplan », sélecteur ‹ KW ▾ › centré-gauche, outils à droite (Tutorial, Online, cloche, loupe Ctrl+K, thème, verrou, sortie). Bande de ressort (ZentraleBand) : sur les écrans de travail (Wochenplan en premier), elle se replie en une Ressort-Leiste de 56 px — libellé « DISPOSITION · 7 Module » 11 px letter-spacing, 7 pastilles de module (active en or), chevron « ▾ » qui la déplie en 304 px comme aujourd'hui ; état retenu par appareil ; jamais retirée. Fil d'Ariane 28 px sous la barre, avec favori et « Link kopieren ». Nouveau : un rail Werkbank de 48 px collé au bord droit de la zone de travail (icônes + pastilles de chiffres), qui ouvre un panneau de 400 px (ancré ≥ 1 600 px, superposé en dessous). Tiroir de droite 520 px pour le Kasten ouvert. Barre du bas téléphone inchangée (Wochenplan · Unterkunft · Mehr · J) + FAB « + » 56 px au-dessus. Sombre : navy #0C1826 → surfaces --flaeche-tief/--flaeche-hoch, or de nuit #D4BC85 pour l'actif, mêmes dimensions.
**wochenplan**: Un tableau à deux entrées, visible dès y ≈ 420 px au bureau : colonne Baustelle 232 px collante à gauche (trait d'or, nom, méta, Soll, n MA, point bordeaux + chiffre, pastilles F S N ◷, « ⋯ » 44 px), 7 colonnes de jour collantes en haut avec Belegungsleiste, « heute » voilé d'or 6 %, week-end sur ivoire. Chaque Baustelle = une ligne ; chaque Spur = une rangée de sous-grille alignée sur les 7 jours ; hauteur naturelle, rien n'est coupé ; cases vides entre deux jours actifs hachurées « kein Einsatz », Vortags-Schatten proposé. Kasten en quatre zones (Kopf heure + Spur + pastille n/m ; Team rôle/nom ; Material ; Fuß LN·RE·LO + glyphes de conflit + ✉ Sendestand), liseré d'état 3 px bordeaux/ambre/vert, Zeitlineal 24 h en Detail. Trois densités (Übersicht 56 px : la semaine sur un écran ; Normal ; Detail) + zoom. Barre d'outils en une ligne 44 px (toutes les commandes visibles), Instrumentenzeile 36 px avec les chiffres des 13 Falten, en-tête de grille 40 px (KW, période, densité, recherche « / », ⛔ n unvollständig + Nächste, Baustellen ▾). Werkbank à droite (rail 48 px + panneau 400 px, hauteur fixe + scroll) pour Assistent, Qualität, Optimierbar, Unterkunft, Plan/Ist, Zwilling, Senden, Matrix, Fahrten, Kosten, Reihenfolge, SAAT, Josan. Kasten ouvert en tiroir 520 px (ou « Unten andocken » = disposition actuelle). Gestes : clic, ⧉ et Shift+⧉ (feuille Duplizieren bis…), Team vom Vortag, glisser-déposer gardé (personne, Kasten, ligne) avec refus expliqué, clavier complet, Zwilling en mode visible avec barre « Fertig », Rückgängig 10 s. Téléphone 390 : sept colonnes horizontales (348), étiquette 92 px collante, accrochage au jour, Tag-Leiste collante, Falten repliées au-dessus (338/343/344), vue Tag conservée, tiroir depuis le bas, FAB. Clair/sombre sur les jetons existants, aucune couleur nouvelle hors les trois états.
**mitarbeiter**: Le portail garde ses sept onglets (Heute, Plan, Stunden, Chat, Material, Anträge, Profil) et sa barre du bas. L'onglet Plan reprend l'anatomie du Kasten de la Dispo en version verticale (« en vertical c'était mieux ») : la bande « Deine Woche » avec ses 7 pastilles de jour (existante, bonne) reste en haut ; en dessous, une liste de cartes Schicht de hauteur naturelle, une par jour, dans le même ordre de zones (heure + Spur, Baustelle + A-Nr, ma fonction en étiquette puis l'équipe, Treffpunkt avec « Route », matériel, pied : état de ma confirmation, ✉ reçu, LN si je dois le remplir). La carte « Nächste Schicht » passe en navy + or (le bordeaux plein lui est retiré : il est réservé, dans toute la maison, à l'incomplet/alerte) ; compte à rebours en or. Les glyphes de conflit qui me concernent (repos < 11 h, Schein expiré) apparaissent sur ma carte avec la phrase en clair. Wecker (.ics), Push, « mit Auto » conservés. Tout tient sans scroll inutile : vignettes pliées pour les jours passés, dépliées pour aujourd'hui et demain. Sombre : mêmes jetons que la Dispo.

## risques
- Clauses 338/343/344 : au téléphone les Falten DOIVENT rester au-dessus du plan ; la Werkbank n'existe qu'au bureau et les bandes repliées au téléphone doivent être validées par Wilfrid comme « au-dessus » (elles le sont, mais repliées à 44 px).
- Clause 400 : les boutons Früh/Spät/Nacht/Rund um die Uhr doivent rester visibles sur chaque ligne ; le passage de 11 à 4 boutons visibles + « ⋯ » déplace 7 commandes (↑ ↓ Soll Zwilling Zeile Baustelle) dans un menu — à montrer en avant/après avant de poser (clause des menus : rien retiré, rien renommé).
- App.jsx zeilenneutral : la colonne collante se fait en CSS (wm-linie → grid 232px 1fr, wm-band collante), mais la Werkbank (portail des DispoFalte) et le tiroir (déplacement de k2-detail) demandent un composant enveloppant ; le mode « Unten andocken » garde la poignée wm-resize pour ne rien perdre.
- Le bordeaux : le concept 374 demandait la case entière en rouge foncé ; la clause 400 (texte du 07.10 dans le Wortlaut l.7909) a ensuite demandé « un liseré ou une marque fine, jamais une liste dans la case » — l'esquisse suit 400 ; à confirmer.
- Sous-grille (subgrid) : support Chrome 117+/Safari 16+/Firefox 71+ ; prévoir le repli align-items:stretch (déjà dans wochenplanPremium) pour les navigateurs plus anciens des téléphones de chantier.
- Glisser-déposer : coût grand, risque d'écriture involontaire ; impératif de garde avant écriture et de Rückgängig 10 s ; au téléphone, l'appui long peut entrer en conflit avec le défilement horizontal (348) — à tester à 390 px avant de livrer.
- Performance mesurée seulement sur la démo (24 Kästen) ; un client à 40+ lignes déclenche le fenêtrage par ligne, qui doit garder la hauteur stable pour ne pas casser l'alignement.
- La Ressort-Leiste repliée touche la coque de tous les écrans (ZentraleBand) : à coordonner avec l'esquisse « coque » pour ne pas avoir deux comportements.
- Densité Übersicht « semaine sur un écran » : vrai pour 12 lignes ; au-delà de 14 lignes, il faudra défiler quand même — ne pas promettre plus que la mesure.