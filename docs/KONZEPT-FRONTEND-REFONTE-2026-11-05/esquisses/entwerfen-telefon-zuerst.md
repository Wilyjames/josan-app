**angle**: Le téléphone d'abord — « Billet » : l'app Mitarbeiter comme une app native premium (une main, un pouce, une semaine d'un coup d'œil), et la Disposition au téléphone avec la même coque, le même langage, les mêmes gestes. Rien de nouveau dans la palette ni la police : navy, or, ivoire, Inter, poussés jusqu'au détail.
**these**: Les 86 salariés ne voient Josan Cockpit qu'à 390 px de large, et la Disposition y passe aussi une bonne partie de sa journée : c'est donc le téléphone qui doit fixer le langage, et le bureau qui l'élargit — pas l'inverse. Aujourd'hui l'app MA est déjà « dans le sens » du propriétaire (navy en tête, carte rouge « nächste Schicht », Wecker en or, cartes blanches), mais elle est additive : deux « Guten Morgen », quatre bandes avant le prénom sur la Lage, des emoji sur Anträge à côté d'icônes trait sur Plan, des bleus Facebook sur Profil, un bouton « J » flottant qui chevauche la barre. La thèse : UN objet répété partout, le « Billet » — tête bleu nuit, corps blanc, liseré or ou statut, actions au pouce en bas — qui sert la carte de Schicht du salarié, la case du Wochenplan de la Dispo, la carte d'Entscheidung, la ligne de tableau devenue carte. Autour de lui, une coque unique bureau/téléphone : en-tête de 56 px, une seule ligne de titre qui ne casse jamais un mot, barre du bas de 64 px avec le bouton Josan DEDANS et non dessus, feuilles d'action qui montent du bas, tiroir avec les Zentralen dépliables. Le Plan du salarié tient dans un écran : sept colonnes de « Deine Woche » puis sept billets repliés de 72 px (« en vertical c'était mieux », « voir tout son plan d'un coup d'œil, ne pas trop scroller »), la carte s'ouvre d'un appui et change de visage selon l'heure (avant / en route / sur place / après). Tout ce qui existe reste au même endroit ou à portée d'un geste nommé ; App.jsx reste zeilenneutral : la coque, le Billet, la feuille d'action et la barre sont de nouveaux composants qui enveloppent MaPlan, MaHeute, le Wochenplan et les tableaux (strangler fig), avec de nouvelles couches src/styles/*. C'est « le même sens » : le propriétaire a construit un look navy/or/ivoire chaleureux ; on le rend calme, aligné, dense sans être serré, et addictif par la récompense du geste (bestätigen qui verdit le liseré, la semaine qui se remplit), pas par l'éclat (les rails d'or ont été rejetés le 05.11).

## diagnostic
- MA, barre du bas : 7 onglets de 55,7 px chacun à 390 px, libellé --fs-xxs (10 px) en 800 (src/styles.js l.805), barre fixe max-width 520 ; le bouton « J » flottant de 36 px (ma-heute.png, bas droite) se pose SUR le contenu et sur le bord de la barre.
- MA, Heute : « Guten Morgen » écrit deux fois (mahead l.790 : « GUTEN MORGEN / Fabian Nack », puis H1 « Guten Morgen, Fabian ») ; mahead = 14+safe-area / 16 / 14 px ≈ 66 px de navy pour redire le prénom.
- MA, Anträge (ma-antr.png) : 9 tuiles ivoire avec emoji (⛽ ⭐ 🏖 😷 💬 📝 🔄 💶 📍) alors que la carte de Schicht utilise des icônes trait (MaIcon, App.jsx l.20906-21124) : deux langages d'icônes dans la même app.
- MA, Profil (ma-profil.png) : « Josan folgen » en bleu Facebook, dégradé Instagram, noir TikTok — trois couleurs étrangères à la palette C (tokens.js l.6-25), contre le principe « très peu de couleurs ».
- MA, Stunden : paragraphe explicatif « Verlauf » de 4 lignes AVANT la première donnée ; MA, Material : quatre tuiles « 0 » (offene Positionen, Teile bei dir, Baustellen, in Prüfung) occupent 110 px pour dire « rien ».
- Dispo téléphone, Wochenplan (m-plan.png) : avant la grille s'empilent mainbar 85 px + ligne KW 45 px + fil d'Ariane 55 px + bande Zentrale 130 px + toolbar (≈330 px : + Baustelle, Woche kopieren, Drucken, Plan als PDF, Excel, pill 1/5, Datum, + Woche, Suche/Filter) ≈ 645 px : à 844 px de haut, la grille est sous le pli.
- Dispo téléphone, titre de la mainbar cassé au milieu du mot : « Wochen… », « Entscheidu/ngen », « Durchführ/ung », « Mitteilunge/n », « Abwesenh/eiten », « Fahrgemei/nschaft », « Fahrzeugli/ste » (planches M05, M08, M09) — la colonne de titre fait ≈75 px parce que burger + 5 icônes (Tutorial, Team 2/3, Glocke 67, Loupe, Abmelden) prennent ≈300 px.
- Dispo téléphone, bande Zentrale : les tuiles de modules sont coupées au bord (« Entschei », « Bestäti », « Zie ») sans ombre ni flèche qui dise que ça défile.
- Dispo téléphone, barre du bas : 2 entrées + « Mehr » jusqu'à 430 px (App.jsx l.4257, anzahl:mobbarSchmal?2:3) ; le bouton « J » flotte à droite avec un badge rouge (18, 24) et recouvre le coin de la barre (m-plan, m-lage).
- Wochenplan bureau (df-plan.png, 1440×5892) : la grille commence à ≈2 100 px du haut, après bande, toolbar, Frage an Josan, Planungsassistent, Optimierbar, Zwilling, Plan senden, filtre ; 13 lignes de ≈250 px = ≈3 300 px de plan ; chaque ligne répète la rangée de chips Frei/Früh/Spät/Nacht/Rund um die Uhr pour les 7 jours.
- Wochenplan téléphone (src/styles/wochenplan.js l.54-120) : en mode Tag un seul fach est rendu (.wm-fach{display:none} sauf .wm-fokus) ; le mode Woche existe (wm-ansicht) mais aucune règle position:sticky n'existe dans wochenplan.js ni wochenplanPremium.js : la colonne Baustelle collante (concept Zeilen §7.1, 92 px) n'est pas construite.
- Dispo téléphone, Lage (m-lage.png) : trois bandes avant le prénom — toast « 8 NEUE BENACHRICHTIGUNGEN », rangée de tuiles Zentrale, carte « Nichts mehr verpassen » — « Guten Morgen, Wilfrid » n'apparaît qu'à y≈265 px (« Josan ne doit jamais être en début de page », et l'accueil doit être chaleureux).
- MA en sombre à 1440 (planche MAD1) : la mise en page téléphone est étirée — barre de 7 onglets centrée sur 1440, cartes sur 2 colonnes, grands vides ; aucune parenté avec la coque Dispo (barre latérale navy).
- Notfall (App.jsx l.21173-21186, .notfall styles.js l.1609) : bloc rouge en FIN de l'onglet Plan, après toutes les cartes de la semaine — l'urgence demande un défilement complet.
- MA, Plan : la carte rouge « Morgen · nächste Schicht » (bordeaux) porte « in 23 Std 41 Min », Route, PSA ; puis Wecker (or), Push, puis les cartes de jour ; la section « Deine Woche » (7 tuiles, maWocheKalender.jsx) est bien là mais la semaine entière demande ≈3 écrans de défilement (une carte de jour ≈ 260 px).

## propositions

### [1]
**titre**: 1 · La coque « Eine Hand » commune MA et Dispo au téléphone
**probleme**: Deux coques différentes (mahead/tabbar chez le MA, mainbar/mobbar chez la Dispo), en-têtes de 66-85 px qui redisent le prénom ou cassent le titre au milieu du mot, bouton J flottant qui chevauche la barre.
**proposition**: Une seule coque téléphone (nouveau composant src/modules/schale/HandSchale.jsx + src/styles/handSchale.js) qui enveloppe MA() et le rendu Dispo <820 px sans toucher App.jsx. EN-TÊTE : 56 px + safe-area-top, navy (--navy), grille [44 px | 1fr | 44 px 44 px] : à gauche burger (Dispo) ou avatar 32 px (MA) ; au centre le titre en --t-kopf 15 px/700 ivoire, une ligne, overflow-wrap:normal + text-overflow:ellipsis (plus jamais « Entscheidu/ngen ») ; à droite deux cibles seulement : Glocke (badge) et « ⋯ » (feuille d'action qui porte Tutorial, Team online, Suche, Abmelden : rien ne disparaît, tout descend d'un niveau). Au MA le salut « Guten Morgen » quitte l'en-tête (il reste dans le H1 de Heute, une seule fois) ; le pill « 0/3 » devient une pastille d'état sous le titre (Schichten bestätigt). CONTENU : padding 16 px latéral, cartes --r-m 14 px, ombre --sh. BARRE DU BAS : 64 px + safe-area-bottom, fond ivoire 92 % + blur (clair) / --nacht-tief 92 % (sombre), liseré haut 1 px or à 22 % ; cibles 44 px ; icône 22 px + libellé 11 px/600 ; onglet actif = icône sur pastille or 36×28 px (clair : --prim à 14 %, sombre : --nacht-gold à 18 %) et texte or (--tx-gold / --nacht-gold), pas de translateY ; le bouton « Josan » devient la DERNIÈRE case de la barre (icône J dans un anneau or, badge rouge) au lieu de flotter. Bureau 1440 : la coque n'intervient pas ; le MA reçoit la variante « Breit » (proposition 18). Sombre : --nacht-flaeche pour les cartes, --nacht-linie, or de nuit #D4BC85 pour l'actif.
**dans_le_sens**: « barre mobile en bas moche et surchargée » (07.10) ; « on doit facilement se repérer » ; « même l'app Mitarbeiter sur mobile est trop touffue ».
**non_regression**: Les 7 onglets MA restent (ma-tab-* ancres conservées, la barre enveloppe le même <nav data-anker="ma-tabbar">) ; Tutorial, Team online, Loupe, Abmelden passent dans la feuille « ⋯ » avec les mêmes handlers ; le bouton J garde son data-anker et sa cloche ; au bureau rien ne change.
**cout**: moyen
**impact**: spectaculaire
**wireframe**: ┌──────────────────────────────┐ 56
│ [FN]  Plan · KW 45     🔔7  ⋯ │
├──────────────────────────────┤
│  contenu 16 px                │
│                               │
├──────────────────────────────┤ 64
│ ✓Heute 📅Plan ⏱Std 💬Chat    │
│ ▢Mat  ✉Antr  ◯Profil  (J)    │
└──────────────────────────────┘

### [2]
**titre**: 2 · Le « Billet » : un seul objet pour la Schicht, partout
**probleme**: La carte de Schicht existe en quatre dessins (mcard MA, carte rouge « nächste Schicht », wm-card Dispo, carte Entscheidung) avec quatre têtes, quatre liserés, quatre jeux d'icônes.
**proposition**: Composant Billet (src/modules/gemeinsam/Billet.jsx, src/styles/billet.js) : TÊTE navy 44 px (clair) / --nacht-tief (sombre) : à gauche l'heure en or 15 px tabulaire (« 07:00–19:00 »), au centre le nom de la Baustelle en ivoire 15 px/700, à droite une pastille d'état (bestätigt vert, offen or, geändert amber, abgelehnt bordeaux, storniert barré) ; CORPS blanc, padding 12 px, lignes --t-text 13 px : Funktion · A-Nr, Treffpunkt (ligne appuyable → Route), Kollegen (avatars 24 px empilés), hinweis PSA repliable ; LISERÉ gauche 4 px = statut (vert/or/amber/bordeaux), jamais une couleur de bouton (charte 4B.6) ; replié il fait 72 px (tête 44 + une ligne 28) ; déplié ≈ 220 px + barre d'actions. Angles --r-m 14, ombre --sh, pas de dégradé. Le même Billet rend la case du Wochenplan Dispo (densité Detail), la carte « nächste Schicht » de Heute (variante « Hero » : tête 56 px, compte à rebours « in 23 Std 41 Min » en or), et la ligne d'Entscheidung (tête = type, liseré = gravité). La carte bordeaux actuelle de Heute devient un Billet « Hero » avec le bordeaux réservé à l'INCOMPLET (clause 374) : une Schicht bestätigt n'est plus rouge.
**dans_le_sens**: « cohérence absolue » (charte 20 principes) ; « Premium Billet — Nachtblau-Kopf je Schichtkarte, Goldpille » (hotfix 01.11 de8ef3ef, l'idée du propriétaire).
**non_regression**: Chaque ligne de la mcard actuelle (mc-t, mc-line Ansprechpartner, mc-kollegen, mc-hinweis PSA, mc-ln, mc-sakra, RichtigstellungMarke, mc-team-row) garde sa classe et sa place dans le corps déplié ; les ancres mcard-{block}-{tag} restent ; l'état storno (opacité .55 + barré) reste.
**cout**: moyen
**impact**: spectaculaire
**wireframe**: ┌────────────────────────────┐
│▌07:00–19:00  Kaiserslautern Hbf  ●offen│ navy
├────────────────────────────┤
│ SAKRA · A-2291 · InfraGo           │ blanc
│ 📍 Stellwerk Nord → Route          │
│ 👤 D. Hellmann, F. Nack            │
└────────────────────────────┘

### [3]
**titre**: 3 · Plan « Deine Woche » dans un seul écran
**probleme**: La semaine demande ≈3 écrans (cartes de jour de 260 px + carte Hero + Wecker + Push avant les jours).
**proposition**: Onglet Plan à 390×844 : (a) 0-48 px : sélecteur KW (‹ KW 45 · 02.11–08.11 ›, 44 px) ; (b) 48-168 px : « Deine Woche », sept colonnes (maWocheKalender existant) redessinées en mini-barres de temps : chaque colonne 46 px porte jour/date et une barre verticale de 06 h à 22 h (ivoire) où la Schicht est un segment coloré par statut (vert/or/amber/bordeaux), « frei » = colonne vide, abw. = hachure ; appui = défile au Billet ; (c) 168-212 px : UNE ligne d'action (mwk-aktion existante) : « 2 Schichten warten auf dich » + bouton « Alle bestätigen » en vert, ou « Alles beantwortet · Nächste : Fr 06.11 Neustadt 08:00 » ; (d) 212-716 px : sept Billets repliés de 72 px, l'un sous l'autre (« en vertical c'était mieux »), le prochain ouvert par défaut, jours libres = ligne de 36 px « Sa 07 · frei » (MaFreieTage) ; (e) sous la liste : « Erinnerungen & Anfahrt » (Wecker .ics, Push, Fahrzeug — MaErinnerungen) en trois lignes de 44 px, puis la ligne LN (lnZeile), puis « Josan denkt mit » replié (jamais en haut, r363.8). Le filtre « Nur unbestätigte zeigen » reste, en chip or à droite du titre. Balayage horizontal sur la zone (b) = KW ± 1 (les flèches restent). Bureau 1440 : (b) et (d) côte à côte, 360 px | 1fr (le « DESIGN PLAN » du 03.11). Sombre : barres --nacht-flaeche, segments en teintes de nuit (nachtRot pour l'incomplet).
**dans_le_sens**: « il doit pouvoir voir tout son plan d'un coup d'œil, ne pas trop scroller » ; « en vertical c'était mieux » ; « invité à Bestätigen, à la prochaine action » (03.11).
**non_regression**: Aucun contenu retiré : la carte Hero de la prochaine Schicht devient le premier Billet ouvert ; Wecker/Push/Fahrzeug, Freie Tage, LN fehlt, Josan gardent leurs classes et leurs bancs (r3637-ma-plan-schirm, hotfix-0311-ma-woche) ; les ancres ma-woche, ma-woche-tag, ma-woche-cta restent.
**cout**: moyen
**impact**: spectaculaire
**wireframe**: ‹ KW 45 · 02.11–08.11.26 ›
Mo Di Mi Do Fr Sa So
▮  ▮  ·  ·  ▮  ▮  ·   (barres 06-22h)
● 2 Schichten warten  [Alle bestätigen]
┌ Mo 02 · 07:00 Kaiserslautern  ●offen ┐72
┌ Di 03 · 07:00 Karlsruhe       ✓      ┐72
  Mi 04 · frei                          36
  Do 05 · frei                          36
┌ Fr 06 · 08:00 Neustadt (ouvert) …    ┐220
┌ Sa 07 · 07:00 Germersheim    ✓      ┐72

### [4]
**titre**: 4 · La Schicht au pouce : barre d'actions collée en bas du Billet ouvert
**probleme**: Les gestes (✓ Bestätigen · ? unsicher · ✕ Ablehnen, LN, Route, Anruf, PSA, Problem, Kann nicht) sont dispersés dans la carte (mc-actions, linkbtn, btn-problem) et tombent hors de la zone du pouce.
**proposition**: Quand un Billet est ouvert, une AKTIONSLEISTE de 56 px se colle juste au-dessus de la barre du bas (position:sticky; bottom: calc(64px + safe-area)), fond blanc 94 % + blur, liseré haut 1 px : rangée 1 = tri-état en trois boutons égaux de 44 px (Bestätigen vert plein --green, Unsicher ivoire liseré or, Ablehnen ivoire liseré bordeaux — texte, jamais seulement une icône) ; rangée 2 (36 px, défilement horizontal, chips 44 px de haut) = LN · Route · Anrufen · PSA · Problem · Kann nicht, chaque chip avec icône trait. Les chips changent d'ordre avec l'heure (proposition 5) mais ne disparaissent jamais. Geste optionnel : balayer le Billet replié vers la droite = Bestätigen (fond vert qui apparaît sous la carte, ✓ dessiné en 240 ms), vers la gauche = ouvrir « Unsicher/Ablehnen » ; aucun geste n'est obligatoire, les boutons restent ; sous prefers-reduced-motion le balayage se désactive. Retour visuel : le liseré du Billet passe en vert et la colonne de « Deine Woche » se remplit — la récompense du geste. Sombre : boutons sur --nacht-flaeche, vert et bordeaux de nuit à contraste ≥ 4,5.
**dans_le_sens**: « micro-interactions premium », « efficace », « rassurante » (charte) ; « Schichtkarte lädt zum Bestätigen ein » (hotfix 3ede8152, 01.11).
**non_regression**: SchichtBestaetigung (App.jsx l.20920), btn-problem ma-kann-nicht (l.21112), PSA (l.21124), tp-link Route (l.20906), tel: Ansprechpartner (l.20935) sont les MÊMES boutons, portés dans la barre par portal ; la grille de retour « Als unsicher gespeichert » (l.20718) et les toasts restent.
**cout**: moyen
**impact**: fort
**wireframe**: ┌ Billet ouvert … ┐
│ … corps …        │
╞══════════════════╡ sticky 56
│[✓ Bestätigen][? Unsicher][✕ Ablehnen]│
│ LN · Route · Anrufen · PSA · Problem · Kann nicht ›│
├──────────────────┤ barre 64
│ Heute Plan Std … │

### [5]
**titre**: 5 · Le Billet qui change de visage avec l'heure (Phasen)
**probleme**: La carte dit la même chose la veille, dans la voiture, sur la voie et le lendemain ; l'action utile n'est jamais en premier.
**proposition**: Quatre phases calculées côté client à partir de start/ende (pur, src/modules/ma/billetPhase.js, testable) : VORHER (> 2 h avant) : tête « in 23 Std 41 Min », première action Bestätigen, chips PSA, Wecker ; ANREISE (2 h avant → début) : tête « Abfahrt bis 05:40 » (si Fahrzeug/Route connus, sinon « Beginn 07:00 »), première action Route puis « Ich bin vor Ort » (le Check-in existant de Anträge, promu ici), chips Anrufen, Kann nicht ; IM EINSATZ (début → fin) : tête « läuft · bis 19:00 », première action Problem melden, chips Notfall, Ansprechpartner, Material ; DANACH (fin → +48 h) : tête « gestern · 12:00 h », première action LN hochladen, chips Stunden ansehen, Problem nachmelden. Le Billet ne calcule rien de nouveau : il réordonne des actions existantes et affiche un libellé d'heure ; « nicht gemessen » si start/ende manquent. Heute affiche le Billet dans sa phase courante en tête de page, au lieu de la carte rouge figée.
**dans_le_sens**: « prédictive », « contextuelle », « smart » (charte du 08.10) ; « toucher le subconscient … qu'on ait envie d'y rester » (03.11).
**non_regression**: Toutes les actions restent disponibles dans chaque phase (la rangée 2 défile) ; le Check-in reste aussi dans Anträge ; le compte à rebours actuel (« in 23 Std 41 Min ») est conservé en phase VORHER.
**cout**: petit
**impact**: fort

### [6]
**titre**: 6 · Feuilles d'action (Aktionsblätter) à la place des modales chez le MA
**probleme**: Kann nicht, Problem melden, Schicht-Tausch, Krankmeldung, Urlaub s'ouvrent en modales centrées, petites au téléphone, avec le bouton de validation parfois hors du pouce.
**proposition**: Composant Blatt (src/modules/gemeinsam/Blatt.jsx) : feuille qui monte du bas (translateY 100 % → 0, 220 ms ease-out, désactivé en reduced-motion), poignée 36×4 px or à 40 %, angles --r-l 20 px en haut, hauteur auto (max 92 vh), tête navy 48 px avec le titre et « ✕ » 44 px, corps blanc, pied collé avec le bouton principal plein 48 px et « Abbrechen » texte ; fermeture par poignée, ✕, Échap, tap sur le voile (navy 55 %). Le composant « frage » existant (titel + champs) rend dans Blatt sous 820 px, en modale au bureau : même code, deux coques. Chaque feuille porte un résumé en tête (« Fr 06.11 · Neustadt · 08:00–16:00 ») pour que la personne sache toujours de quelle Schicht elle parle. Sombre : --nacht-flaeche, poignée --nacht-gold.
**dans_le_sens**: « intuitive », « tolérante », « guidée » ; cibles 44 px.
**non_regression**: Mêmes champs, mêmes validations, mêmes toasts ; le contenu des modales n'est pas réécrit, il est enveloppé ; la touche Échap reste ; au bureau les modales restent des modales.
**cout**: moyen
**impact**: fort

### [7]
**titre**: 7 · Anträge : une liste de demandes avec suivi, icônes trait, plus d'emoji
**probleme**: Neuf tuiles emoji (⛽ ⭐ 🏖 😷 …) de 110 px, puis la liste des demandes en bas ; deux langages d'icônes dans l'app.
**proposition**: Écran Anträge en deux zones : (1) « Neuer Antrag » : une rangée horizontale de 9 chips 44 px (icône trait MaIcon 18 px + mot : Kraftstoff, Leistungsnachweis, Urlaub, Krankmeldung, Gespräch, Sonstiges, Schicht-Tausch, Vorschuss, Check-in), défilable, les trois plus utilisés d'abord (ordre par usage, comme mobbarAnsichten) ; (2) « Meine Anträge » : Billets de 64 px (tête = type + date, liseré = statut) avec une ligne de suivi « Eingereicht › In Prüfung › Entschieden » en trois points or/vert, le dernier mot de la Disposition en --t-klein. Appui = Blatt de détail. Les emoji sont remplacés par les mêmes glyphes trait que le Plan (jeu MaIcon étendu de 6 glyphes). Bureau : chips en grille 3×3 à gauche 320 px, liste à droite.
**dans_le_sens**: « cohérence absolue », « très peu de couleurs », « les finitions ne sont pas raffinées ».
**non_regression**: Les 9 demandes restent, mêmes modales (devenues Blatt), mêmes statuts (EINGEREICHT …) ; antrOeffne (ouverture par notification, l.19893) vise les mêmes bereich/modal.
**cout**: petit
**impact**: moyen

### [8]
**titre**: 8 · Profil en sections avec sommaire collant, « Josan folgen » rendu à la maison
**probleme**: Longue page sans repères ; trois boutons aux couleurs de Facebook, Instagram, TikTok au milieu de la palette navy/or.
**proposition**: Profil = sommaire collant de chips sous l'en-tête (Foto · Daten · Notfallkontakt · Qualifikationen · Lohn · Unterschriften · Einstellungen · Folgen), chaque chip défile vers sa section (ancres existantes) et se met en or quand la section est visible (IntersectionObserver). Sections = cartes blanches --r-m avec tête 44 px (icône trait + titre --t-kopf) ; champs en Field 48 px, libellé au-dessus, enregistrement onBlur conservé avec la pastille « gespeichert » en vert 1,2 s. « Josan folgen » : trois boutons ivoire liseré --line, glyphe monochrome navy (f, ◎, ♪), libellé en navy — la marque reste reconnaissable par le glyphe, la palette reste la nôtre. Les réglages du MA (taille de police, thème clair/sombre/wie im Haus, langue) sont réunis dans « Einstellungen », même capsule que le pied de la barre Dispo (menueZentralen.js l.23-40).
**dans_le_sens**: « très peu de couleurs », « on doit facilement se repérer », « personnalisable ».
**non_regression**: Chaque champ, lien et bouton reste ; les liens sociaux pointent aux mêmes URL ; ui/setUiWieImHaus inchangés.
**cout**: petit
**impact**: moyen

### [9]
**titre**: 9 · Stunden et Material : le chiffre d'abord, l'explication dans un « i »
**probleme**: Stunden ouvre sur 4 lignes d'explication ; Material ouvre sur quatre « 0 » et un paragraphe.
**proposition**: Stunden : carte navy 112 px « 27:00 h · November » (chiffre --fs-5xl 30 px en or, tabulaire) + segment Tag/Woche/Monat 44 px ; puis la liste des semaines en lignes de 52 px (KW · Einsätze · heures, barre horizontale or proportionnelle) ; le paragraphe « Deine Ist-Zeiten… » passe derrière un bouton « i » 44 px en tête de carte (Blatt). Material : la carte navy garde « Alles im Blick » mais les quatre compteurs deviennent UNE ligne « Nichts bei dir · nichts offen » quand tout est à zéro (zéro mesuré, dit avec un mot, pas quatre tuiles), et redeviennent quatre compteurs dès qu'un chiffre est > 0 ; le bouton QR en or reste le geste principal, 56 px.
**dans_le_sens**: « messages bien rédigés », « rien ne doit être long », « jamais un zéro inventé » (ici le zéro est mesuré : on le dit en un mot).
**non_regression**: Le texte explicatif reste, lisible d'un appui ; les quatre compteurs restent dans le DOM (ancres) et se montrent dès qu'ils comptent.
**cout**: petit
**impact**: moyen

### [10]
**titre**: 10 · Hors-ligne et file d'attente visibles dans la coque
**probleme**: OfflineLeiste dit la coupure, mais rien sur le Billet ne dit si CETTE réponse est partie ; le salarié sur la voie n'a souvent pas de réseau.
**proposition**: Trois marques : (1) dans l'en-tête, une pastille « 2 warten » en amber à côté de la Glocke quand des écritures sont en file (lit la même file que OfflineLeiste) ; (2) sur le Billet, la pastille d'état porte un petit anneau pointillé tant que la réponse n'est pas confirmée par le serveur (« bestätigt · wird gesendet »), plein quand elle l'est ; (3) le Plan de la semaine affichée et de la suivante est conservé en cache (déjà dans data) et l'écran dit « Stand 08:18 · offline » dans la ligne d'état, jamais une page vide. Le manifeste PWA gagne des « shortcuts » (Plan, Stunden, Notfall) pour l'écran d'accueil du téléphone.
**dans_le_sens**: « rassurante », « tolérante », « sécurisée sans être pénible ».
**non_regression**: OfflineLeiste reste (elle est la source) ; aucune écriture nouvelle ; sSet et la file inchangés.
**cout**: petit
**impact**: fort

### [11]
**titre**: 11 · Push au bon moment, pas en bandeau permanent
**probleme**: La carte « Nichts mehr verpassen / Benachrichtigungen aktivieren » occupe 130 px en haut de la Lage et de Heute, avant le prénom.
**proposition**: La demande de Push devient un Blatt contextuel qui monte UNE fois après le premier geste réussi (premier Bestätigen, première demande) : « Deine Schichten direkt aufs Handy ? » avec Aktivieren (or) / Später ; « Später » = chip discrète de 36 px dans Erinnerungen & Anfahrt (déjà là : Push aufs Handy) et dans Profil › Einstellungen. Plus rien avant le prénom.
**dans_le_sens**: « Josan ne doit jamais être en début de page » ; « l'accueil doit être chaleureux ».
**non_regression**: askNotif inchangé ; le bouton existe toujours dans MaErinnerungen et Profil ; la décision n'est jamais prise à la place de la personne.
**cout**: petit
**impact**: moyen

### [12]
**titre**: 12 · Notfall à portée de main : bouclier dans l'en-tête, feuille rouge
**probleme**: Le bloc Notfall (112, Standort senden) est au fond de l'onglet Plan.
**proposition**: Dans l'en-tête MA, à gauche du « ⋯ », un bouclier 44 px en trait ivoire (jamais rouge au repos — le calme) ; appui = Blatt « Notfall » à tête bordeaux (#7F1D1D, texte ivoire) : bouton « 112 anrufen » 56 px plein bordeaux, « Standort an Josan senden » (le maMeldungSenden existant), « Notfallkontakt anrufen » (me.notfallTel, tel:), « Ansprechpartner der Schicht » (sm.ap), et la ligne « Einsatzleitung » ; verrou anti-erreur : le 112 demande un second appui (« Wirklich anrufen ? ») sauf si l'utilisateur a réglé « sofort » dans Profil. Le bloc actuel reste en bas du Plan (même composant, rendu deux fois).
**dans_le_sens**: « sécurité : Notfall » ; « rassurante ».
**non_regression**: data-anker mitarbeiter-notfall conservé ; mêmes actions (tel:112, Standort).
**cout**: petit
**impact**: fort

### [13]
**titre**: 13 · Dispo au téléphone : en-tête d'une ligne, ressort en chips, plan sous le pli au plus à 200 px
**probleme**: 645 px de chrome avant la grille du Wochenplan ; titres cassés ; bande Zentrale coupée sans indice.
**proposition**: Sous 820 px la coque Dispo = en-tête 56 px (burger · titre une ligne · Glocke · ⋯), puis UNE ligne « Ressort » de 44 px : chip navy « ‹ Disposition » à gauche (retour = fil d'Ariane réduit, N2) et à droite les modules du ressort en chips 44 px défilables avec fondu de bord 24 px (masque) et la chip active en or — c'est la ZentraleBand réécrite pour le téléphone, même données zentralen.js, même tuiles au bureau. Le sélecteur KW s'intègre dans la ligne d'outils du plan (‹ KW 45 ›, 44 px) et la toolbar de 8 boutons devient une rangée de chips défilable (+ Baustelle en premier, plein navy) + « ⋯ » (Drucken, PDF, Excel, Woche kopieren dans un Blatt). Mesure visée : la première ligne de Baustelle à y ≤ 200 px (56 + 44 + 44 + 44 + 12). Favoris ★ et lien 🔗 passent dans « ⋯ » de l'en-tête (N4 reste). Lage : le prénom à y ≈ 72 px ; la notification « 8 neue » devient le badge de la Glocke + une ligne de 36 px sous le salut, jamais une bande au-dessus.
**dans_le_sens**: « il ne doit plus y avoir trop de menus à cliquer » ; « Regarde comment tout est grossier et mal aligné » ; « voir tout son plan ».
**non_regression**: Toutes les tuiles de la bande (droits inchangés) deviennent des chips ; les 8 boutons de la toolbar restent (3 visibles + Blatt) ; fil d'Ariane, favoris, lien conservent leurs ancres ; au bureau la bande et la toolbar ne changent pas.
**cout**: moyen
**impact**: spectaculaire
**wireframe**: ┌ ☰  Wochenplan        🔔67  ⋯ ┐56
│ ‹Disposition │ ●Wochenplan Übersicht Bilanz Postf…│44
│ ‹ KW 45 · 02.11–08.11 ›  Tag|Woche │44
│ [+ Baustelle] Suche  Filter  ⋯     │44
│ Mo02 Di03 Mi04 Do05 Fr06 Sa07 So08 │40 sticky
│ Karls │ ▣ 06-15 ▣   ·   ·   ·      │
│ ruhe  │ F.Nack  B.Born…            │
│ BÜ Wi │  ·   ·   ▣ 05-13 ▣13-21    │

### [14]
**titre**: 14 · Wochenplan horizontal au téléphone : colonne Baustelle collée, accrochage, zoom
**probleme**: Clause 348 : 7 colonnes horizontales ; mais aucune règle sticky n'existe (wochenplan.js) ; en mode Tag un seul jour ; pas de zoom.
**proposition**: Mode Woche <820 px : grille 7 colonnes, colonne d'étiquette 92 px position:sticky;left:0 (navy, nom abrégé sur 2 lignes 12 px, A-Nr 10 px, point bordeaux si incomplet), colonne de jour = 78 % de la largeur restante (≈232 px à 390) avec scroll-snap-type:x mandatory et snap sur chaque jour ; barre des jours collée en haut (40 px, 7 pastilles « Mo 02 » avec compteur et point bordeaux) ; ouverture sur aujourd'hui. Trois densités = trois tailles de case : Übersicht (case 44 px : heure + initiales), Normal (72 px : heure, Funktion, noms), Detail (Billet complet) ; pincer = passe d'une densité à l'autre (pas de zoom CSS flou), bouton « ⊕/⊖ » 44 px pour qui ne pince pas. La rangée de chips Frei/Früh/Spät/Nacht par ligne ne se montre qu'au tap sur la ligne (Blatt « Schicht anlegen », clause 7.5 tiroir du bas). Incomplet = fond --bordeauxPale + liseré bordeaux (374). Mode Tag inchangé (un jour, cartes verticales). Sombre : étiquettes --nacht-tief, cases --nacht-flaeche, incomplet nachtRot.
**dans_le_sens**: Clause 348 (horizontal, 7 colonnes), 374 (une Baustelle par ligne, incomplet en rouge foncé), règle 457 (taille fixe + scroll) ; « barre mobile … retravailler ».
**non_regression**: Mêmes cellules, mêmes gestes (⧉ →, Zeile, Baustelle, Zwilling) dans le Blatt ou le menu « ⋯ » de la case ; le mode Tag reste ; le bureau ne change pas.
**cout**: grand
**impact**: fort

### [15]
**titre**: 15 · Tableaux en cartes au téléphone, par une seule règle
**probleme**: Les tableaux Dispo (LN, Lohn, Fuhrpark, Dokumente, Abwesenheiten) débordent ou se compressent au téléphone ; chaque écran bricole.
**proposition**: Une règle générique (src/styles/kartenTabelle.js) : sous 620 px, chaque <tr> de .tbl/.tbl-wrap devient une carte --r-m de padding 12 px, chaque <td> une ligne « libellé : valeur » (le libellé vient de data-label posé par un wrapper TabelleKarten.jsx qui lit le <thead> au montage, sans modifier les écrans) ; la première cellule = tête de carte 15 px/700, la cellule « statut » = pastille, les actions = rangée de chips 44 px en pied ; en-tête de filtre collant 44 px ; la liste garde une hauteur fixe (60 vh) + défilement interne (règle 457) avec compteur « 12 von 48 ». Au bureau rien ne change. Sombre : cartes --nacht-flaeche.
**dans_le_sens**: « responsive parfaite » ; règle 457 ; « rien de grossier ni mal aligné ».
**non_regression**: Aucune colonne retirée : toutes les cellules sont rendues en lignes ; le tri et les filtres (thead) passent dans la barre collante.
**cout**: moyen
**impact**: fort

### [16]
**titre**: 16 · Formulaires au pouce : une colonne, 48 px, barre « Speichern » collée
**probleme**: Champs de 36-40 px, libellés à côté, boutons de validation perdus en bas de longues pages.
**proposition**: Sous 820 px : Field (DESIGN-PREMIUM §) à 48 px, libellé au-dessus 12 px/600, aide sous le champ, erreur en ligne bordeaux ; inputMode (tel, numeric, decimal) partout ; ≤ 4 options = segment 44 px au lieu de <select> ; dates = champ natif ; la barre .aktionen-unten existante devient la norme : « Speichern » plein navy 48 px collé au-dessus de la barre du bas, « Abbrechen » texte ; une ligne d'état « nicht gespeichert · 3 Felder » à gauche. Focus visible : anneau or 2 px (--ring).
**dans_le_sens**: cibles 44 px, contraste 4,5 ; « sécurisée sans être pénible ».
**non_regression**: Mêmes champs, mêmes validations ; les <select> à > 4 options restent des <select>.
**cout**: moyen
**impact**: moyen

### [17]
**titre**: 17 · Tiroir « Mehr » : Zentralen dépliables et favoris en tête
**probleme**: Le tiroir montre 12 Zentralen ; atteindre un module demande tiroir → Zentrale → bande → tuile (3 appuis) ; les favoris (N4) n'y sont pas.
**proposition**: Tiroir 86 vw max 320 px (SEITE_SKALA), navy : (1) champ « Suchen (Ctrl+K) » 44 px en tête (la loupe N3 y vit aussi) ; (2) rangée « Favoriten » : jusqu'à 6 chips or ; (3) les 12 Zentralen en lignes de 48 px avec caret ; un appui déplie EN PLACE les modules du ressort (lignes de 44 px indentées de 44 px, icône trait, compteur) — 2 appuis vers n'importe quel écran, la bande reste pour le passage latéral ; (4) pied = capsule thème/taille/verrou + langue + Profil wechseln | Abmelden (menueZentralen.js, conservé). L'ouverture glisse 240 ms, voile navy 55 %, Échap ferme.
**dans_le_sens**: « il ne doit plus y avoir trop de menus à cliquer » mais « menus ultra détaillés, pas contractés » : les deux à la fois.
**non_regression**: Les boutons data-zentrale restent dans le DOM (n°60) ; aucune entrée retirée ; DISPO_ALLOW décide ce qui se montre.
**cout**: moyen
**impact**: fort

### [18]
**titre**: 18 · MA « Breit » : le même salarié au bureau et sur tablette
**probleme**: À 1440 (MAD1) l'app MA est une mise en page téléphone étirée.
**proposition**: ≥ 1020 px : rail navy à gauche de 236 px (--side-w-eng) avec les 7 onglets verticaux (icône + mot, actif sur pastille or) + avatar + Notfall + Abmelden en pied — la même barre latérale que la Dispo ; contenu max 960 px centré ; Heute en 2 colonnes (Billet Hero 1fr | Jetzt zu tun 360 px) ; Plan = « Deine Woche » + Billets (360 px) | Billet ouvert (1fr). Tablette 820-1020 : barre du bas conservée, contenu 2 colonnes.
**dans_le_sens**: « même version desktop … extrêmement et divinement beau » ; « cohérence absolue ».
**non_regression**: La barre du bas et les onglets restent sous 1020 ; même setTab ; aucune information n'est retirée au bureau.
**cout**: moyen
**impact**: fort

### [19]
**titre**: 19 · Micro-interactions calmes : la récompense du geste
**probleme**: Les interactions actuelles sont translateY(-2px), filtres drop-shadow, flash 1,8 s — ni cohérentes ni « premium ».
**proposition**: Cinq animations seulement, toutes ≤ 240 ms, désactivées en reduced-motion : (1) Bestätigen : liseré gris → vert + ✓ tracé (stroke-dashoffset) ; (2) Billet qui s'ouvre : hauteur en 200 ms ease-out ; (3) Blatt qui monte : 220 ms ; (4) chip active : pastille or qui glisse (transform) ; (5) chargement : squelette ivoire pulsé, jamais un spinner. Retour haptique léger (navigator.vibrate 8 ms) sur Bestätigen et Notfall uniquement. Plus de hover translateY sur les cartes au téléphone (hover:none).
**dans_le_sens**: « micro-interactions premium » ; rejet du 05.11 des rails d'or : la finesse plutôt que l'éclat.
**non_regression**: Purement présentationnel ; mcard-flash reste pour la notification qui vise une Schicht.
**cout**: petit
**impact**: moyen

### [20]
**titre**: 20 · Heute du salarié : un salut, un Billet, trois lignes
**probleme**: Heute empile salut, Billet, « Jetzt zu tun », « Nächste 7 Tage », nudge Push, Lage, Sakra-Mappe : 4 écrans.
**proposition**: 0-96 px : « Guten Morgen, Fabian » 26 px/700 + ligne « Do 5. Nov · KW 45 · Stand 08:18 » 12 px ; 96-330 px : le Billet Hero en phase courante (prop. 5) ; 330-430 px : « Jetzt zu tun » en chips 44 px avec compteur (Dokumente 3 · LN 2) — appui = onglet cible ; 430-560 px : « Deine nächsten 7 Tage » = la même mini-semaine en barres que le Plan (composant partagé) ; puis « Deine Lage » replié et la Sakra-Mappe repliée (tout reste, un appui). Josan reste en fin de page, replié.
**dans_le_sens**: « L'accueil doit être chaleureux … trop morose » ; « pas trop scroller ».
**non_regression**: Jetzt zu tun, Nächste 7 Tage, Lage, Sakra-Mappe, Josan : tous présents, deux repliés ; onGehZu inchangé.
**cout**: petit
**impact**: fort

## ce_a_quoi_personne_na_pense
- Le Billet à PHASES : la carte de Schicht réordonne ses actions selon l'heure (Vorher / Anreise / Im Einsatz / Danach) — Bestätigen la veille, Route et « Ich bin vor Ort » dans la voiture, Problem et Notfall sur la voie, LN hochladen le lendemain. Pur, testable, sans nouvelle donnée.
- La semaine en BARRES DE TEMPS : les sept colonnes de « Deine Woche » dessinent la Schicht comme un segment de 06 h à 22 h coloré par statut ; on voit la semaine (tôt/tard/nuit, trous) avant même de lire — et le même composant sert la Dispo en barre des jours.
- Le bouton Josan DANS la barre du bas (dernière case) au lieu de flotter sur le contenu : il cesse de masquer, il garde sa cloche et son badge.
- Un seul langage d'icônes : les emoji des Anträge et du pied de barre remplacés par le jeu trait MaIcon ; « Josan folgen » en glyphes monochromes navy — la marque sans la couleur étrangère.
- Les écritures en attente VISIBLES sur l'objet : anneau pointillé sur la pastille du Billet tant que le serveur n'a pas confirmé, compteur « 2 warten » à côté de la Glocke ; raccourcis PWA (Plan, Stunden, Notfall) sur l'écran d'accueil.
- Tableaux → cartes par UNE règle générique (data-label lu dans le thead par un wrapper), sans réécrire 69 écrans ; hauteur fixe + défilement interne avec « 12 von 48 ».
- Pincer pour changer de DENSITÉ (Übersicht/Normal/Detail) dans le Wochenplan téléphone, jamais un zoom CSS flou ; bouton ⊕/⊖ pour qui ne pince pas.
- Le tiroir « Mehr » où chaque Zentrale se déplie EN PLACE : deux appuis vers n'importe lequel des 69 écrans, sans contracter les menus (n°60).
**coque**: TÉLÉPHONE (< 820 px), MA et Dispo, une seule coque HandSchale : en-tête navy 56 px + safe-area-top en grille [44 | 1fr | 44 44] — gauche : burger (Dispo) ou avatar 32 px (MA) ; centre : titre --t-kopf 15 px/700 ivoire sur UNE ligne, ellipse, jamais de coupure dans le mot ; droite : Glocke (badge rouge --st-gefahr) et « ⋯ » (feuille : Tutorial, Team online, Suche Ctrl+K, Favoriten ★, Link 🔗, Abmelden). Chez le MA, un bouclier Notfall 44 px entre le titre et la Glocke. Sous l'en-tête, chez la Dispo, la LIGNE RESSORT de 44 px : chip « ‹ Zentrale » navy à gauche + chips des modules du ressort (zentralen.js) défilables avec fondu de bord 24 px, active en or (clair : --prim 14 % + texte --tx-gold ; sombre : --nacht-gold 18 % + texte #D4BC85) — c'est la ZentraleBand au téléphone ; au bureau la bande bleu nuit avec tuiles reste telle quelle. Contenu : gouttière 16 px, cartes --r-m 14 px, ombre --sh, grille 4 px. BARRE DU BAS 64 px + safe-area-bottom : MA = 7 onglets + case Josan (8 cases de 48,75 px à 390, icône 22 px, libellé 11 px/600, actif = pastille or 36×28 derrière l'icône) ; Dispo = [Lage] [Zentrale courante] [Mehr] [Josan] (le choix par usage mobbarAnsichten reste pour les deux premières cases). Au-dessus de la barre, quand un Billet est ouvert ou un formulaire modifié : AKTIONSLEISTE collante de 56 px. Feuilles d'action (Blatt) montent du bas, --r-l 20 px, poignée or. TIROIR : 86 vw max 320 px, navy, recherche en tête, Favoriten, 12 Zentralen dépliables en place, pied = capsule thème/taille/verrou, langue, Profil wechseln | Abmelden. BUREAU (≥ 1020 px) : barre latérale navy 280 px actuelle (Zentralen seules, menueZentralen.js), bande Zentrale en tête d'écran inchangée, fil d'Ariane, Ctrl+K, G+lettre ; le MA reçoit un rail de 236 px avec ses 7 onglets verticaux. Clair : fond --paper #FAF8F4, cartes #FFFFFF, liseré --line ; sombre : fond --nacht-tief, cartes --nacht-flaeche, liseré --nacht-linie, or de nuit #D4BC85, bordeaux de nuit nachtRot/nachtRotLinie ; contraste ≥ 4,5 vérifié par les bancs existants.
**wochenplan**: BUREAU 1440 : inchangé dans sa structure (lignes = Baustellen, 7 colonnes, Früh/Spät/Nacht alignés, incomplet en --bordeauxPale + liseré #7F1D1D, clause 374) ; les blocs d'analyse (Frage an Josan, Planungsassistent, Optimierbar, Zwilling, Plan senden) restent AU-DESSUS mais se replient en une rangée de 5 chips de 44 px avec compteur (« Planungsassistent · 3 Konflikte ») qui ouvrent leur volet — objectif : première ligne de Baustelle à y ≤ 420 px au lieu de ≈2 100 ; la rangée Frei/Früh/Spät/Nacht n'apparaît qu'au survol/focus d'une ligne ou dans le Kasten ; cases = Billet densité Normal (72 px) ou Detail ; barre des jours collante (sticky top) sous la mainbar ; la colonne Baustelle sticky left 168 px (déjà .matrix .stick). TÉLÉPHONE 390 : mode Woche = 7 colonnes horizontales (clause 348), colonne Baustelle 92 px sticky left (navy, 2 lignes + A-Nr + point bordeaux), colonne de jour 78 % de la largeur restante avec scroll-snap, barre des jours 40 px sticky avec compteur et point bordeaux, ouverture sur aujourd'hui ; trois densités par pincement ou ⊕/⊖ (44 / 72 / Billet) ; le Kasten et « Schicht anlegen » montent en Blatt depuis le bas (la ligne reste visible) ; mode Tag inchangé (un jour, cartes verticales). Toolbar = ‹ KW › 44 px + chips (+ Baustelle navy, Suche, Filter, ⋯ → Drucken/PDF/Excel/Woche kopieren/+ Woche) ; la pill « 1/5 bestätigt · 92:00 h » devient la ligne d'état sous le titre. Clair/sombre selon tokens wm*/nacht*. Rien retiré : 8 boutons, Filter, Datum wählen, Übersicht/Normal/Detail, Tag/Woche, Ende, Zwilling, Zeile, Baustelle, ⧉ → — tous dans les chips, le Blatt ou le menu « ⋯ » de la case.
**mitarbeiter**: HEUTE : salut une seule fois (26 px) + ligne de date/état ; Billet Hero en phase courante (Vorher : compte à rebours or + Bestätigen ; Anreise : Route + Ich bin vor Ort ; Im Einsatz : Problem + Notfall ; Danach : LN hochladen) ; « Jetzt zu tun » en chips avec compteurs ; mini-semaine en barres ; Lage et Sakra-Mappe repliées ; Josan en fin de page replié. PLAN : ‹ KW › 44 px ; « Deine Woche » en 7 colonnes-barres (06-22 h, segments par statut) ; une ligne d'action (« 2 Schichten warten · Alle bestätigen » vert) ; sept Billets repliés de 72 px l'un sous l'autre, le prochain ouvert, jours libres en lignes de 36 px ; filtre « Nur unbestätigte » en chip ; Erinnerungen & Anfahrt (Wecker .ics, Push, Fahrzeug) en 3 lignes de 44 px, LN fehlt, Josan replié, Notfall en pied ; Aktionsleiste collante quand un Billet est ouvert (✓ Bestätigen · ? Unsicher · ✕ Ablehnen puis LN · Route · Anrufen · PSA · Problem · Kann nicht) ; balayage optionnel droite = bestätigen ; balayage sur la semaine = KW ± 1. STUNDEN : chiffre d'abord (27:00 h en or 30 px), segment Tag/Woche/Monat, semaines en lignes de 52 px avec barre or, explication derrière « i ». CHAT : Schichten | Disposition en segment 44 px ; Schwarzes Brett en Billets (tête = auteur/ressort, liseré or si « gelesen & verstanden » attendu) ; Abteilungen en lignes de 56 px avec avatar et dernière phrase. MATERIAL : carte navy « Alles im Blick » + QR en or 56 px ; « Nichts bei dir » en un mot quand tout est à zéro, compteurs dès qu'ils comptent ; positions en Billets avec « Zurückgeben » au pouce. ANTRÄGE : rangée de 9 chips trait (ordre par usage) + liste de Billets avec suivi Eingereicht › In Prüfung › Entschieden. PROFIL : sommaire collant de chips, sections en cartes (Foto, Daten, Notfallkontakt, Qualifikationen, Lohnabrechnungen, Unterschriften, Einstellungen = thème/taille/langue/wie im Haus/Push, Josan folgen monochrome). PARTOUT : en-tête 56 px avec bouclier Notfall, barre du bas 8 cases avec Josan, Blatt pour toute modale, hors-ligne visible sur l'objet (anneau pointillé, « 2 warten »), Push demandé après le premier geste, 5 animations ≤ 240 ms, reduced-motion respecté, cibles 44 px, contraste 4,5, « nicht gemessen » quand une valeur manque. ≥ 1020 px : rail navy 236 px avec les 7 onglets, contenu 960 px en deux colonnes. Sombre : --nacht-* partout, or #D4BC85.

## risques
- Le Billet comme composant unique touche la case du Wochenplan Dispo (wm-card) et la mcard MA : les bancs visuels existants (r3637-ma-plan-schirm, hotfix-0311-ma-woche, wochenplan zeilen) devront être relus ; à livrer par enveloppement (classes conservées) et non par remplacement.
- La colonne Baustelle sticky + scroll-snap au téléphone dépend de l'absence de overflow:hidden sur les ancêtres (W2, styles.js l.1792 « clip ») : à mesurer sur iOS Safari avant de promettre l'accrochage.
- Déplacer Tutorial/Team/Loupe/Favoris/Lien dans la feuille « ⋯ » ajoute un appui à ces gestes au téléphone : le propriétaire doit le valider (il a dit « barre surchargée », pas « icônes d'en-tête surchargées »).
- Le balayage droite = Bestätigen est un geste irréversible facile : le garder optionnel (réglage Profil) et confirmer par un toast avec « Rückgängig » 5 s, sinon le retirer.
- Les phases du Billet reposent sur start/ende et le fuseau du téléphone : un salarié à l'étranger ou une Schicht de nuit à cheval sur minuit doit être couvert par le test pur (billetPhase.js) avant livraison ; sinon « nicht gemessen » et phase VORHER.
- Le passage des modales en Blatt sous 820 px doit conserver le piège de focus et Échap (bancs d'accessibilité) ; un Blatt de 92 vh avec clavier ouvert sur Android peut masquer le bouton principal : prévoir visualViewport.
- Réduire le chrome Dispo à 200 px avant la grille demande de replier 5 volets d'analyse en chips : rien n'est retiré mais la Disposition qui lit Planungsassistent en premier devra cliquer une fois ; à proposer en QCM au propriétaire (replié par défaut / ouvert par défaut / mémorisé).
- Budget : 9 images lues sur 10 ; la planche K01 (sombre Dispo) n'a pas été ouverte — les valeurs sombres citées viennent de tokens.js et dunkel.js, pas d'une capture.