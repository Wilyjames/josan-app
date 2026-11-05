**dimension**: Wochenplan — la planification de la semaine (grille des lignes de Baustelle, bandes d'analyse, Kasten ouvert), bureau et téléphone
**resume**: FAIT MESURÉ : le Wochenplan est rendu par deux fonctions du monolithe src/legacy/App.jsx : WochenboardGrid (l. 6484–6933, 450 lignes, aucun useMemo/React.memo/useCallback) et PlanEdit (l. 6934–12342, dont le Kasten ouvert renderKasten l. 9885–11124 = 1 240 lignes, et le bloc des bandes d'analyse « dispo » l. 11164–11918 = 754 lignes). Le concept « une Baustelle par ligne » (docs/KONZEPT-WOCHENPLAN-ZEILEN-2026-10-06.md, clause 374) est implémenté dans sa quasi-totalité : lignes par Baustelle (zeilenOrdnen, lib/wochenplanZeilen.js), Spuren F/T/S/N alignées (lib/schichtSpuren.js), heure qui naît vide (addForDay l. 8350), complétude nommée en rouge/bordeaux (lib/schichtVollstaendig.js, 13 codes de manque), duplication d'un jour à 100 % avec feuille, modes, « bis … », Rückgängig (lib/tagDuplizieren.js + feuille l. ~12100), Sollbesetzung, couverture 24 h, ordre manuel ↑↓, Ctrl+D, trois densités, barre des jours téléphone, Kasten en tiroir. Deux écarts avec le concept : la colonne d'étiquette collée (§2.3) a été retirée sur ordre du propriétaire (Wortlaut 411, « la colonne baustelle n a pas sa place ») au profit d'un bandeau dans la ligne ; la hauteur libre des cases (§2.2) a été remplacée par une hauteur FIXE par densité avec défilement interne de l'équipe (Wortlaut 469, styles.js l. 20576–20588 : 150/122/64 px bureau, 176/148/88 px téléphone). La feuille « premium » du 05.11 (src/styles/wochenplanPremium.js, 149 lignes, 70 règles .wm-) qui levait cette hauteur fixe et allégeait la barre a été DÉBRANCHÉE le même jour (commit 60171c93 : « non retenus par le propriétaire, refonte front-end dédiée en cours — fichiers gardés ») ; son import survit dans breiteFein.js:45 sans être concaténé. Le CSS du Wochenplan est éclaté : 507 occurrences de .wm- dans styles.js réparties en 15 blocs écrits à des dates différentes (mosaïque 7 colonnes de 2025, V24 « Atelier », premium 05.09, Zeilen 07.10, finition 421–426, lot E/F, 469), plus 136 dans wochenplan.js (r363.6 téléphone) ; 21 classes .wm-* encore stylées n'apparaissent plus dans le JSX (wm-col, wm-ci, wm-add, wm-top, wm-name…), et 103 règles .wm- portent encore une couleur hexadécimale en dur contre 169 en jetons. Au-dessus de la première Schicht vivent, au bureau et dans l'ordre du document : la barre d'outils (7 commandes), jusqu'à 13 bandes d'analyse (Kosten, Frage an Josan, Planungsqualität, Entfernungs-Matrix, Planungsassistent borné à min(56vh,560px), Reihenfolge, Fahrten, Optimierbar, Unterkunft-Fälle, Plan/Ist, Zwilling, Plan senden, SAAT), la recherche, l'en-tête .wm-head (KW, plage, densité, compteur d'incomplets, sommaire des Baustellen, ↑ Anfang ↓ Ende), la ligne des jours puis le bandeau de la première ligne. Seule mesure existante : au téléphone, le haut de la grille est à 1 203 px de page à 375×812 (1,48 écran, docs/AUTOPILOT/DISPO-502/BERICHT.md:17) ; au bureau rien n'est mesuré (HYPOTHÈSE : au-delà d'un écran à 1440×900 dès qu'une semaine porte des Schichten). Au téléphone, deux vues : « Tag » (défaut, une colonne, l'en-tête des jours masqué, pas de défilement horizontal) et « Woche » (7 colonnes de calc(100vw − 72px) avec scroll-snap mandatory, soit ≈ 2 274 px de large à 390 px). LECTURE : la feuille r363.6 (wochenplan.js l. 60–63) pousse par CSS `order:1` la rangée des dépliants SOUS la grille au téléphone, ce qui contredit l'ordre de blocs TELEFON de lib/planung/dispoReihenfolge.js (dépliants avant la grille, Wortlaut 502/338/344) ; et la clé « plan-senden » n'est pas dans DISPO_FALTEN, donc son dépliant est rendu hors de la rangée. Chaque ligne de Baustelle au bureau porte 11 boutons dans son bandeau, chaque carte 3 (⧉ ⟳ ×, dont ⧉ et × au survol seulement), chaque case vide 1 (＋ au survol) ; une ligne de 5 Schichten offre ≈ 28 cibles. Il n'existe aucun drag & drop (0 occurrence de draggable/onDragStart/onDrop), aucune virtualisation (toutes les cartes de toutes les lignes sont rendues), et la recherche vit dans l'état de PlanEdit (l. 7040) : chaque frappe re-rend la grille et les 754 lignes de bandes (la bande Planungsqualität a dû être volontairement « veraltet » pour cette raison, l. 11227–11240). 39 ancres data-anker wochenplan.*, 20 kasten.*, 78 planung.* sont visées par 38 fichiers de bancs/sondes/Tutorial et doivent survivre à toute refonte.

## inventaire

### [1]
**element**: WochenboardGrid — la grille (états : nurLuecken, sprung, fokus, ansicht Tag|Woche en localStorage WOCHENPLAN_ANSICHT_KEY défaut « tag », menu (feuille ⋯), dichte uebersicht|normal|detail en localStorage WOCHENPLAN_DICHTE_KEY défaut « detail », gewaehlt pour Ctrl+D)
**ou**: src/legacy/App.jsx:6484-6500
**fait**: Composant non mémoïsé ; props : week, conf, bestVon, search, filters, maxH, qualis, arbzg, onOpen, onAddDay, onDelSchicht, onTagAktivieren, onDuplizieren, onSpuren, onSoll, vorwoche, onVerschieben, onLoeschen, onZwilling, zwillingLage, ukVon. Au téléphone (≤620) la grille s'ouvre sur aujourd'hui (zuTag) et mesure la hauteur de .mainbar dans --wm-kopf-oben au cadre suivant (R3.4 : offsetHeight forçait 169 ms de layout).

### [2]
**element**: card() — le modèle d'une carte
**ou**: src/legacy/App.jsx:6522-6568
**fait**: Par (Kasten, jour) : équipe (fn abrégée, nom effectif abgerechnet>gemeldet, 🚗, jeton 🏠 Unterkunft via ukVon), warn (certificats expirés expiredCerts + ArbZG arbzgHinweise), luecken (schichtLuecken), kopiertVon (« ⧉ von Mo », « vorwoche »), spur, nacht (ueberMitternacht → « bis Di 06:00 »), cls=wbStatus, status, title, kunde, anr, uhrzeit, letzte (istLetzteSchicht → × en cascade), plage (tagesSpanne), mat du jour (matAnzeige), confd/names (tri-état bestVon), ln/re/lo.

### [3]
**element**: wbStatus — la couleur de statut de la carte
**ou**: src/legacy/App.jsx:6472-6481
**fait**: r = kritisch JA ou Ausfallschicht* ; g = Erfolgreich ; a = Problem ou Ausfallschicht bezahlt ; x = Storniert ; b = défaut. Rendue en pastille .wm-state (point 8 px, libellé en title/aria-label, Wortlaut 412) ; la carte porte aussi data-stand = offen (manques) | bestaetigt (tous confirmés) | wartet.

### [4]
**element**: Rouge foncé (bordeaux) de l'incomplet
**ou**: src/styles.js:14884 ; src/styles/tokens.js:13 (bordeaux #7F1D1D, bordeauxPale #FCEEEE) ; styles.js:15055 (.wm-linien : liseré inset 3px C.red + bordure redSoft)
**fait**: Deux dessins superposés : la règle d'origine (cadre bordeaux 2 px, fond rose) puis la règle « raffinée » Wortlaut 399–412 qui la ramène à un liseré rouge C.red à gauche + marque « N fehlt » (.wm-marke, pastille rouge) ; la ligne entière porte .wm-zl-rot (liseré) et le bandeau « N unvollständig ». Donc le « rouge foncé sur toute la case » du concept §6.2 n'est plus celui qui gagne.

### [5]
**element**: Règle de complétude schichtLuecken
**ou**: src/lib/schichtVollstaendig.js:33-109
**fait**: 13 manques nommés : name, uhrzeit, uhrzeit_format, kunde, anr, ap, tp, personal, name_zur_funktion, funktion_zum_namen, material (ou marque « Kein Material nötig »), fahrzeug (ou « Ohne Fahrzeug »), soll (Sollbesetzung §8.1). Rendu en liste nommée (lueckeKurz) dans le title de la carte et dans le bandeau rouge du jour du Kasten (.k2-luecken).

### [6]
**element**: Lignes et Spuren : zeilenBilden / zeilenOrdnen / spurZeile
**ou**: src/lib/schichtSpuren.js:60-80 ; src/lib/wochenplanZeilen.js:88-120 ; App.jsx:6614-6651
**fait**: Clés stockées sur le Kasten : zeile (id zl-…), spur (F/T/S/N), reihenfolge (ordre manuel sur la semaine). Ordre des lignes : manuel > semaine précédente (par zeile puis nom) > création. Une ligne = L.spuren (un Kasten par Spur) ; L.deckung = tagesDeckung (trous/chevauchements 24 h) quand >1 Spur ; filtre : ligne sans case répondante disparaît, case non répondante estompée (.wm-gedimmt opacité .38).

### [7]
**element**: En-tête .wm-head
**ou**: src/legacy/App.jsx:6757-6790
**fait**: KW n, « Montag 03.11 – Sonntag 09.11.2026 », « N Treffer » (si filtre), segment Dichte Übersicht|Normal|Detail (pa2-chip), segment Tag|Woche (téléphone seulement, .wm-ansicht display:none au bureau wochenplan.js:52), ⛔ « N Schichten unvollständig » (toggle filtre) + « Nächste ↓ » (saut DOM scrollIntoView), <details> « Baustellen ▾ » (sommaire : point rouge si incomplet, titre, nb de Schichten), « ↑ Anfang », « ↓ Ende » (Wortlaut 402).

### [8]
**element**: Barre des jours du téléphone .wm-tage-leiste
**ou**: src/legacy/App.jsx:6794-6800 ; styles.js:14974-14983 (sticky top:var(--wm-kopf-oben), 48 px, point bordeaux)
**fait**: 7 boutons « Mo 03 · n » avec point rouge si incomplet ; appui = zuTag (fokus + scrollTo en vue Woche) ; display:none au bureau.

### [9]
**element**: Ligne des jours .wm-kopfzeile
**ou**: src/legacy/App.jsx:6806-6809 ; styles.js:15027-15028 (sticky, 7 colonnes minmax(0,1fr))
**fait**: Chiffre + jour court + « Heute » ; .we (sam/dim) en tx-muted ; today : filet or 2 px (19100). Masquée en vue Tag au téléphone (wochenplan.js:103). Au bureau, quand le Kasten n'est pas ouvert, .wm-scroll devient overflow:visible et la kopfzeile colle sous la mainbar (W2 26.10, styles.js:15027).

### [10]
**element**: Bandeau de ligne .wm-band (une Baustelle)
**ou**: src/legacy/App.jsx:6813-6868
**fait**: Gauche : .wm-zl (titre ou « (ohne Namen) », « Kunde · A-Nr », clic → ouvre le Kasten), « Mo–Fr · durchgehend » ou « · N Tage », « ◷ rund um die Uhr » (si N + autre Spur), « Soll: 1 SAKRA, 2 SIPO », « N unvollständig », « ⚠ Di Lücke 22:00–22:30 » / « Überlappung ». Droite .wm-band-tun : titre de feuille (téléphone), porte des Schichten (« ＋ Schicht », « ＋ Früh », « ＋ Spät », « ＋ Nacht », « Rund um die Uhr »/« ◷ 24 h »), ↑, ↓ (désactivés sous filtre), « Soll », « ⟳ Zwilling » ou badge « ⟳ Zwilling aktiv · n stumm » + « ✓ Zwilling fertig », « 🗑 Zeile », « 🗑 Baustelle », « Schließen » et « ⋯ » (téléphone).

### [11]
**element**: Feuille ⋯ du téléphone (wm-blatt)
**ou**: src/legacy/App.jsx:6802 ; src/styles/wochenplan.js:136-178
**fait**: Position fixed bottom, max-height 82vh, grille 2 colonnes, schleier flou ; visibles hors feuille : « ＋ Schicht » (plein navy, 44 px) et « ⋯ » ; dans la feuille : 4 Spuren + Rund um die Uhr, ↑ ↓ (avec leur mot via attr(aria-label)), Soll, Zwilling, Zeile/Baustelle löschen (rouge, séparés), Schließen.

### [12]
**element**: Carte .wm-card (karteVon)
**ou**: src/legacy/App.jsx:6700-6755
**fait**: role=button tabIndex=0, Enter ouvre CE jour (Wortlaut 404), focus = sélection Ctrl+D (.wm-gewaehlt liseré or 20560). .wm-k1 : chip Spur (F vert, T bleu pâle, S ambre, N navy), heure en gras ou « ohne Uhrzeit », point de statut, RichtigstellungMarke (n°160), « N fehlt », ⧉ (dup), ⟳ (Zwilling du jour, toujours visible, 16.10), × (ou cascade ambre si dernière Schicht). Puis « bis Di 06:00 », « ⧉ von Mo », méta (Kunde/A-Nr si différents de la ligne), .wm-crew (lignes « SA · Kowal » ; nom en vert/orange/rouge selon Bestätigung bst-nm-*, « offen » en rouge italique ; 🚗 ; 🏠 ok/warn/gefahr) ou « Noch niemand eingeplant », .wm-mat « 🧰 ATWS · 130 m · 4 Box », pied LN RE LO (ticks on en vert), ⚠ (Zertifikat/Arbeitszeit), « ✓ 2/3 ».

### [13]
**element**: Case vide .wm-leer
**ou**: src/legacy/App.jsx:6877-6885
**fait**: Entre premier et dernier jour : « kein Einsatz » hachuré (.wm-luecke, §8.3) ; chip Spur fantôme ; « ＋ Tag für diese Baustelle planen » (opacité 0 → survol au bureau, 44 px et visible au téléphone) ; absent sous filtre.

### [14]
**element**: Ligne « ＋ Neue Baustelle »
**ou**: src/legacy/App.jsx:6888-6898
**fait**: Section .wm-linie-neu : 7 slots « ＋ Baustelle » → onAddDay(d) = addForDay (heure vide, marque geplant, ouvre le Kasten, anti-double-clic). Masquée sous filtre.

### [15]
**element**: Trois densités
**ou**: styles.js:15024-15026 (bureau 150/122/64), 20586-20588 (téléphone 176/148/88), 14998 (Übersicht masque crew+mat ; Normal masque mat)
**fait**: Hauteur FIXE par densité (Wortlaut 469), équipe défile dans la carte avec voile de fin (20580-20583), overflow hidden sur la case. Vue Tag au téléphone : hauteur auto (wochenplan.js:106-109). La feuille premium 05.11 (débranchée) rendait Detail/Normal en hauteur naturelle alignée par subgrid.

### [16]
**element**: Vue téléphone « Tag » (défaut) et « Woche »
**ou**: src/styles/wochenplan.js:100-134 ; styles.js:15146-15150
**fait**: Tag : overflow-x hidden, grille width auto, kopfzeile masquée, .wm-fach masqués sauf .wm-fokus (colonne), bandeau statique, cartes hauteur auto, noms qui cassent, ⧉ ⟳ × 44 px toujours visibles. Woche : 7 colonnes calc(100vw − 72px), scroll-snap-type:x mandatory, en-tête de carte avec gap 4 px et flex-wrap pour garder l'heure entière (mesure : 291 px dans 300).

### [17]
**element**: Clause 348 (horizontal, 7 colonnes) — historique
**ou**: src/styles.js:14774-14790, 15146
**fait**: La règle « un jour par rangée » du 01.10 a été retirée ; colonnes de 270 px puis 260 px puis calc(100vw − 72px). La vue « Tag » r363.6 (31.10) montre une colonne mais garde les 7 jours côte à côte dans le DOM et l'option Woche.

### [18]
**element**: Barre d'outils .plan-toolbar (bloc werkzeug)
**ou**: src/legacy/App.jsx:11140-11162
**fait**: « ＋ Baustelle » (btn-dark), « Woche kopieren → +7 Tage » (emporte la porte tuerFuerName), « Drucken », « Plan als PDF », « Excel (Baukasten) », pilule « ✓ 12/18 bestätigt · 148:30 h », DatumFeld + « + Woche » (3 refus nommés n°131). Au téléphone : flex-wrap, « ＋ Baustelle » pleine largeur (wochenplan.js:64-72).

### [19]
**element**: Bandes d'analyse (bloc dispo) — DispoFalten/DispoFalte
**ou**: src/legacy/App.jsx:11164-11918 ; src/modules/einsatzsteuerung/components/DispoFalten.jsx ; src/lib/planung/dispoReihenfolge.js:88-102
**fait**: Au bureau : rendues telles quelles dans l'ordre du JSX (kosten, frage, qualitaet, matrix, [AdressenErfassen], saat, assistent, reihenfolge, [BaremEditor], fahrten, optimierbar, unterkunft, planist, zwilling, plan-senden). Au téléphone : <details> repliés de 48 px dans l'ordre DISPO_FALTEN (josan, qualitaet, matrix, assistent, reihenfolge, fahrten, optimierbar, unterkunft, planist, zwilling, kosten, frage, saat) ; « plan-senden » n'y figure pas → rendu dans « frei », hors de la rangée.

### [20]
**element**: Bande Kosten
**ou**: src/legacy/App.jsx:11170-11222
**fait**: « 🕒 h geplant · Lohn ≈ € · Kraftstoff € · Rechnungen (A-Nr. der Woche) € · Saldo € » ; couleurs en style inline (#A5DBAA/#E3A0A0/#8894A2) ; droit sonder.plan_lohnschaetzung.

### [21]
**element**: Bande Frage an Josan
**ou**: src/legacy/App.jsx:11225-11229 ; src/modules/assistent/components/AssistentFrage.jsx:314
**fait**: Carte AssistentFrage (3 exemples tageslage, wer_kann, ln_vorbereiten), sans modèle externe.

### [22]
**element**: Bande Planungsqualität
**ou**: src/legacy/App.jsx:11236-11270
**fait**: Lignes « N × texte » (boutons linkbtn colorés en inline : verboten rouge, warnung ambre, datenlage slate) ; clic ouvre le Kasten puis cherche le jour par textContent dans document.querySelectorAll('*') (REVUE E1) ; volontairement « Aktualisiert beim Schließen » quand un Kasten est ouvert (coût 36 ms médian par rendu mesuré).

### [23]
**element**: Bande Entfernungs-Matrix (GeoLauf) + AdressenErfassen
**ou**: src/legacy/App.jsx:11290-11316 ; src/modules/einsatzsteuerung/components/GeoLauf.jsx:47
**fait**: Calcul des trajets manquants sur TOUTES les semaines ; correction de km ; saisie groupée d'adresses en modale.

### [24]
**element**: Planungsassistent (PlanungsPanel)
**ou**: src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:271-531 ; styles.js:19507 (bureau max-height min(56vh,560px), Wortlaut 437) ; 17016-17035 (tiroir téléphone 86vh, Wortlaut 343)
**fait**: Phrase « Plane Hanau am Montag, 22 bis 6, eine SA und zwei SI » (planSatz → Baustelle anlegen), 4 onglets Zu tun | Vorschlag | Vergleich | Einstellungen, « Woche vorschlagen », « Tag vorschlagen » (7 chips), Schicht/Baustelle vorschlagen, Ersatz, frei geworden ; onUebernehmen écrit par setP (abgerechnet si remplacement, Wortlaut 378). Zwilling enregistré par onZwillingBereit (ref). Filtres sticky dans le corps (scrollFein.js:17).

### [25]
**element**: Bande Reihenfolge der Vorschläge + BaremEditor
**ou**: src/legacy/App.jsx:11351-11398
**fait**: JosanWahl des stratégies (STRATEGIE_REIHENFOLGE), « Feinjustierung », phrase explicative (clause 306), chip « zuletzt geändert ».

### [26]
**element**: Bande Fahrten
**ou**: src/legacy/App.jsx:11408-11444
**fait**: km et € par chantier et jour ; « ca. » quand une destination est inconnue.

### [27]
**element**: Bande Optimierbar
**ou**: src/legacy/App.jsx:11470-11590
**fait**: « n / m » Schichten évaluables, chips de réparation « 7× Kein Kostenmodell — motif », 💡 propositions (max 4) avec « Übernehmen » (charge le Zwilling) et « Ablehnen » (motif obligatoire), Herkunft « Warum ? ».

### [28]
**element**: Bande Unterkunft-Fälle
**ou**: src/legacy/App.jsx:11617-11712
**fait**: Cas datés (Baustelle · date · n), « überfällig », « Antworten », conflits de clé, « n× nicht beurteilbar ».

### [29]
**element**: Bande Plan / Ist
**ou**: src/legacy/App.jsx:11733-11830
**fait**: « n / m gemessen », « keine Ist-Zeiten erfasst », biais systématiques, « n / 5 Achsen », facteur de correction « ✎ 40 h → 42,1 h ».

### [30]
**element**: Bande Zwilling (simulation)
**ou**: src/legacy/App.jsx:11833-11917
**fait**: Éteint : « aus — Änderungen wirken sofort » + « Zwilling starten ». Allumé : cadre pointillé 2 px (inline), « bis <date> », les cinq interdits, « n× Änderung », rapport uebernahmeBericht, chips « inzwischen geändert »/« nicht mehr möglich », « Übernehmen » (une notification groupée par personne), « Verwerfen ». Ouvert d'office au téléphone (offen).

### [31]
**element**: Ligne « Plan senden » (PlanSendenZeile)
**ou**: src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:28-92 ; App.jsx:11917
**fait**: Après Zwilling (ordre du 24.10) : « 📨 Plan senden — n / m haben den Plan noch nicht erhalten », « ⚠ n eingeplant ohne Mitarbeiter-Akte », « ⚠ n Änderungen noch nicht gesendet », « Plan an alle senden (n) » (nurNeue). Droit darfSchreiben('plan') ; sans droit : « ⚠ Senderecht fehlt ».

### [32]
**element**: Recherche .fsearch (bloc suche)
**ou**: src/legacy/App.jsx:11921-11945 ; styles.js:538-552
**fait**: Champ unique (Baustelle · A-Nr · Mitarbeiter · Material · Treffpunkt · Funktion), « Filter · n » dépliant 5 facettes (Status, Kunde, Mitarbeiter, Funktion, 🚗 mit Auto), « × » reset. État dans PlanEdit (l. 7040, 7149). Wortlaut 401 : à côté de la grille.

### [33]
**element**: Ordre des blocs de la page
**ou**: src/lib/planung/dispoReihenfolge.js:60-70 ; App.jsx:12329
**fait**: BUERO = werkzeug, hinweis, dispo, suche, plan ; TELEFON = hinweis, werkzeug, dispo, suche, plan. MAIS wochenplan.js:60-63 (@media ≤620) pose `[data-anker="plan"]:has(>.wm)>.dispo-falte,.dispo-falten{order:1}` → au téléphone, les dépliants passent visuellement APRÈS la grille (effet : hinweis, werkzeug, suche, grille+Kasten, dépliants).

### [34]
**element**: Kasten ouvert (renderKasten) et sa place
**ou**: src/legacy/App.jsx:9885-11124 ; 12168-12183 ; 7041, 7082, 8356-8360 ; styles.js:725, 14988, 15168
**fait**: openBi + kastenTag (« Nur dieser Tag » n°404). Au bureau : la grille passe en .wm-scroll max-height = mosaicH (300 px par défaut, 160–760) et le Kasten s'affiche dessous (k2-detail max-width 980 centré), poignée .wm-resize (séparateur, souris/doigt/flèches ↑↓) ; scrollIntoView après 70 ms. Au téléphone : tiroir fixed bottom 72vh → 84vh, poignée masquée. Le Kasten ouvert suit son sid quand la semaine fusionne (lib/offenerKasten.js).

### [35]
**element**: En-tête du Kasten (k2-hbtns) et bandes
**ou**: src/legacy/App.jsx:9960-10022
**fait**: Jeton 🏠 Unterkunft libre, « ⟳ Zwilling »/« ✓ Zwilling fertig », 🗂 Postfach, Duplizieren (Kasten entier → nouvelle Baustelle, ausDerZeile), « 🗑 Zeile », « 🗑 Baustelle », « ✕ Zuklappen » ; strips ⚑ Besondere Anforderungen, 📍 Adresse (+ ⚠ Straße + Ort), 🧾 Rechnungs-Nr (+ doublon), StellungnahmeBanner, « Material draußen (QR) ».

### [36]
**element**: Jours et outils du Kasten
**ou**: src/legacy/App.jsx:10023-10100
**fait**: 7 daychips Mo…So (toggleDay), rangée « Schichten » : ＋ Früh ＋ Tag ＋ Spät ＋ Nacht, ◷ Rund um die Uhr, Soll (Wortlaut 424) ; par jour : bandeau rouge « ⛔ UNVOLLSTÄNDIG · n fehlen: … » + cases « Kein Material nötig » / « Ohne Fahrzeug », en-tête du jour avec « ⧉ Tag duplizieren », « ⟳ Zwilling », « ⇄ Übertragen (n) », RichtigstellungMarke, score de Bereitschaft ; plus bas « Schicht-Details » (l. 10342) ouvre la modale SchichtDetail + « 🔗 Verbunden ».

### [37]
**element**: Feuilles (modales) de la grille
**ou**: src/legacy/App.jsx:11955-12163 ; styles.js:14906-14940 (.dup-*, .ueb-*)
**fait**: Sollbesetzung (−/n/＋ par fonction, ajouter une fonction) ; Schichten anlegen (3 presets : F+S+N, T+N, F+S ; 4 cases F/T/S/N « schon da » grisées ; hint « Uhrzeit und Team bleiben leer ») ; Tag duplizieren (Folgetag / Bis Freitag / Bis Sonntag / Nur Werktage ; par jour cible : aperçu « 06:00-14:00 · 3 Personen · 2 Material », si occupé : Überschreiben / Nur leere Felder ergänzen / Diesen Tag überspringen ; « Mo · nächste Woche » si source = dimanche ; parts Infos/Team/Material ; hint « Status, kritisch, LN/RE/LO, Bestätigungen und Ist-Zeiten werden nicht kopiert ») ; Änderungen übertragen (Zuletzt geändert / Nur Unterschiede / Alles / Nichts, groupes à cases indéterminées, cibles alle/danach/davor/werktage) ; bandeau « ⧉ Tag dupliziert. Rückgängig » (wm-dup-zurueck) ; Bestaetigen « Diese Schicht wirklich löschen? ».

### [38]
**element**: Clavier
**ou**: src/legacy/App.jsx:6497-6503 (Ctrl/Cmd+D, lib/wochenplanZeilen.js:181-191) ; 6703 (Enter sur carte) ; 6815 (Enter sur bandeau) ; 12179 (↑↓ sur la poignée)
**fait**: Aucune navigation fléchée entre cases ; aucun raccourci pour changer de semaine, de jour, de densité ; focus = sélection pour Ctrl+D ; Échap non géré sur la feuille ⋯ (fermeture par schleier/Schließen).

### [39]
**element**: Impression
**ou**: src/styles.js:15002-15015
**fait**: @page wochenplan A4 landscape 8 mm ; boutons masqués ; incomplet en noir et blanc (bordure noire 2 px) ; grille 92px + 7 colonnes.

### [40]
**element**: Mode sombre du Wochenplan
**ou**: styles.js:2333-2357, 15098-15111, 19005-19012 ; wochenplan.js:179-185 ; dunkel.js:36
**fait**: Quatre couches de reprises [data-theme=dark] écrites à des dates différentes, en hex (nachtFlaeche, #161F2C…) puis en jetons.

### [41]
**element**: Feuille premium 05.11 débranchée
**ou**: src/styles/wochenplanPremium.js (149 l.) ; src/styles/breiteFein.js:45 ; commits 7c56cfb8 → 60171c93
**fait**: Prévoyait : hauteur naturelle Detail/Normal, Spuren alignées par subgrid (--wm-spuren 1..5), rôle en étiquette + nom entier (container queries 210/150 px), matériel en puces, liseré d'état rouge/ambre/vert (--wm-rail), compteur en pastille, ↑↓ Soll Zwilling Zeile Baustelle au survol, HEUTE doré, jours vides discrets. Débranchée : « non retenus par le propriétaire, refonte front-end dédiée en cours ».

### [42]
**element**: Ancres et sondes
**ou**: grep data-anker App.jsx ; src/lib/tutorial/seiten.js ; scripts/r363/wochenplan-schirm-bank.mjs
**fait**: 39 ancres wochenplan.* (raster, karte, besetzung, fuss, zeile, duplizieren, schichten, dichte, ansicht, tage, mehr, soll, unvollstaendig, navigation, inhalt, oben, unten, luecken, bis-folgetag, zwilling*, zeile-hoch/runter, zeile-loeschen, baustelle-loeschen, duplizieren-bogen/ok/zurueck/naechste, schichten-bogen/ok, soll-bogen/ok…), 20 kasten.*, 78 planung.* ; 38 fichiers (bancs, sondes, Tutorial, smart/verbunden) les visent ; le banc r363 mesure la grille à 390/430/1440.

## mesures

### [1]
**quoi**: Lignes de WochenboardGrid
**valeur**: 450 (l. 6484–6933)
**commande**: grep -n 'function WochenboardGrid' ; awk

### [2]
**quoi**: Lignes de PlanEdit / du Kasten ouvert (renderKasten) / du bloc des bandes dispo
**valeur**: ≈ 5 400 (6934–12342) / 1 240 (9885–11124) / 754 (11164–11918)
**commande**: awk sur App.jsx

### [3]
**quoi**: useMemo / React.memo / useCallback dans WochenboardGrid
**valeur**: 0
**commande**: sed -n 6484,6934p App.jsx | grep -c 'useMemo\|React.memo\|useCallback'

### [4]
**quoi**: Drag & drop (draggable, onDragStart, onDrop) dans App.jsx
**valeur**: 0
**commande**: grep -c 'draggable\|onDragStart\|onDrop' src/legacy/App.jsx

### [5]
**quoi**: Virtualisation (virtual, windowing) dans App.jsx et lib
**valeur**: 0 occurrence
**commande**: grep -rn -i 'virtual\|windowing' src/legacy/App.jsx src/lib/*.js

### [6]
**quoi**: Règles .wm- par feuille
**valeur**: styles.js 507 ; wochenplan.js 136 ; wochenplanPremium.js 70 (débranchée) ; dunkel.js 1 ; lnZentrale.js 1
**commande**: grep -c '\.wm-' …

### [7]
**quoi**: Blocs .wm- disjoints dans styles.js (distance > 40 lignes)
**valeur**: 15 blocs : 532-639, 2073-2121, 2222-2357, 2625-2640, 4721-4725, 5283-5286, 6988-7063, 7122-7133, 8307-8312, 14744-14786, 14851-15219, 18992-19107, 19490-19491, 20556-20588, 20832
**commande**: grep -n '\.wm-' src/styles.js | awk (regroupement)

### [8]
**quoi**: Classes .wm-* encore stylées mais absentes du JSX
**valeur**: 21 : wm-col(18 règles), wm-ci(11), wm-add(10), wm-top(7), wm-name(5), wm-more(5), wm-spine(3), wm-fl(3), wm-nm, wm-anr, wm-kunde (2), wm-ava, wm-card-h, wm-team, wm-prow, wm-flags, wm-dot, wm-multi, wm-rail, wm-lbl, wm-zl-spuren (1) ; + wm-ecke (seulement dans un querySelector l. 6508)
**commande**: boucle grep JSX vs CSS

### [9]
**quoi**: Règles .wm- avec couleur hexadécimale en dur vs en jetons var(--…)
**valeur**: 103 hex / 169 jetons (styles.js)
**commande**: grep -n '\.wm-' src/styles.js | grep -c '#[0-9A-Fa-f]{3,6}' ; … grep -c 'var(--'

### [10]
**quoi**: Hauteur fixe de la case par densité (Wortlaut 469)
**valeur**: bureau 150 / 122 / 64 px (Detail/Normal/Übersicht) ; téléphone 176 / 148 / 88 px ; max-height = height, overflow hidden, équipe défile avec voile
**commande**: grep -n 'wm-karte-h' src/styles.js (l. 15024-15026, 20576-20588)

### [11]
**quoi**: Largeur de la grille au téléphone
**valeur**: vue Woche : 7 × calc(100vw − 72px) + 6 × 8 px → ≈ 2 274 px à 390 px, ≈ 2 554 px à 430 px (styles.js:15148) ; vue Tag : width auto, min-width 0, pas de défilement horizontal (wochenplan.js:102) ; anciennes règles mortes : 1080 px (595), 1400 px (14851), 7×270 (14788), 7×260 (15109)
**commande**: grep -n 'min-width:1\|repeat(7' src/styles.js src/styles/wochenplan.js

### [12]
**quoi**: Hauteur au-dessus du haut de la grille, téléphone portrait, 11 lignes de démo, dépliants repliés
**valeur**: 1 203 px à 375×812 (1,48 écran) ; 1 111 px à 412×915 (1,21 écran) ; 341 px après le lot 474 (dépliants sous la grille) — mesure du 08.10.2026
**commande**: docs/AUTOPILOT/DISPO-502/BERICHT.md:13-26

### [13]
**quoi**: Hauteur au-dessus de la première Schicht, bureau
**valeur**: NON MESURÉE. Lecture des règles : mainbar sticky ≈ 66 px (padding 15×2, styles.js:3398) ; .content padding-top 22 (l. 291) ; .plan-toolbar ≈ 40 + 16 marge (l. 472) ; chaque .geld-banner padding 10/16 + marge 14 (l. 1703) ; Planungsassistent borné à min(56vh,560px) (l. 19507) ; fsearch ≈ 44 + 14 (l. 538, 537) ; .wm-head ≈ 32 + 12 + 12 (l. 18992) ; kopfzeile ≈ 30 ; wm-band ≈ 44. HYPOTHÈSE : > 1 écran à 1440×900 dès qu'il y a des Schichten (8 à 13 bandes affichées).
**commande**: grep -n '^\.mainbar{\|^\.plan-toolbar{\|^\.geld-banner{…' src/styles.js

### [14]
**quoi**: Boutons par ligne de Baustelle (bandeau), bureau
**valeur**: 11 (＋ Schicht, ＋ Früh, ＋ Spät, ＋ Nacht, Rund um die Uhr, ↑, ↓, Soll, Zwilling, 🗑 Zeile, 🗑 Baustelle) ; 13 dans le code avec Schließen et ⋯ (téléphone)
**commande**: sed -n 6800,6852p App.jsx | grep -o '<button' | wc -l → 10 + bouton Zwilling fertig conditionnel

### [15]
**quoi**: Boutons par carte / par case vide
**valeur**: 3 (⧉ ⟳ × ; ⧉ et × display:none sauf survol/focus au bureau styles.js:15066, toujours visibles au téléphone wochenplan.js) / 1 (＋ opacité 0 → survol, 15088)
**commande**: lecture 6716-6730, 6882

### [16]
**quoi**: Cibles interactives d'une ligne de 5 Schichten et 2 cases vides, bureau
**valeur**: ≈ 28 (11 + 15 + 2), dont 13 cachées au survol
**commande**: calcul

### [17]
**quoi**: Nœuds DOM par carte (div/span/b/em/small/button dans karteVon)
**valeur**: ≈ 36 balises dans le gabarit, hors lignes d'équipe (chaque personne +4 à +6)
**commande**: sed -n 6700,6755p | grep -o '<div\|<span…' | wc -l

### [18]
**quoi**: Cartes rendues par semaine
**valeur**: toutes : Σ jours actifs de tous les Kästen (aucune virtualisation) ; schichtLuecken calculé 2× par carte (card() l. 6553 et unvollstaendig l. 6653) ; bestVon recréé à chaque rendu (l. 11950)
**commande**: lecture 6614-6653

### [19]
**quoi**: Chaînes tt() distinctes dans WochenboardGrid
**valeur**: 77
**commande**: sed -n 6484,6934p | grep -o 'tt("[^"]*")' | sort -u | wc -l

### [20]
**quoi**: Ancres data-anker
**valeur**: wochenplan.* : 39 ; kasten.* : 20 ; planung.* : 78 ; fichiers (bancs, sondes, lib) qui visent wochenplan.raster/karte/besetzung/fuss/zeile/duplizieren/schichten : 38 ; ancres wochenplan.* dans le Tutorial seiten.js : 5
**commande**: grep -o 'data-anker="wochenplan\.[a-z-]*"' | sort -u | wc -l ; grep -rl …

### [21]
**quoi**: Fichiers de bancs mentionnant « wochenplan »
**valeur**: 103 (src/__tests__) + scripts/r363/wochenplan-schirm-bank.mjs (390/430/1440)
**commande**: grep -rl -i 'wochenplan' src/__tests__ | wc -l

### [22]
**quoi**: Bandes DispoFalte dans PlanEdit
**valeur**: 13 clés (kosten, frage, josan, qualitaet, matrix, assistent, reihenfolge, fahrten, optimierbar, unterkunft, planist, zwilling ×2, saat) + plan-senden dans PlanSendenKnopf.jsx ; DISPO_FALTEN en compte 13 sans plan-senden
**commande**: sed -n 6934,12334p | grep -o 'DispoFalte k="[a-z-]*"' | sort | uniq -c

### [23]
**quoi**: Codes de manque de la complétude
**valeur**: 13 (lib/schichtVollstaendig.js:33-47)
**commande**: lecture

### [24]
**quoi**: Touches gérées dans PlanEdit (e.key===)
**valeur**: ArrowDown 1, ArrowUp 1 (poignée) ; Enter sur carte/bandeau dans WochenboardGrid ; Ctrl/Cmd+D
**commande**: sed -n 6934,12334p | grep -o 'e.key==="[A-Za-z]*"' | sort | uniq -c

### [25]
**quoi**: Coût mesuré d'un rendu (commentaires de code)
**valeur**: bande Planungsqualität : médiane 36 ms, max 50,3 ms par rendu (l. 11227-11232) ; offsetHeight de la mainbar : 169 ms de layout à CPU×4 (l. 6513)
**commande**: lecture des commentaires GARDE G11 / R3.4

### [26]
**quoi**: Hauteur de la mosaïque quand un Kasten est ouvert (bureau)
**valeur**: max-height 300 px par défaut, bornes 160–760 px (l. 7082, 8357)
**commande**: grep -n mosaicH

## problemes

### [1]
**titre**: Au téléphone, deux sources d'ordre se contredisent : dépliants au-dessus (dispoReihenfolge TELEFON, Wortlaut 502/338/344) et dépliants sous la grille par CSS order:1 (r363.6)
**detail**: lib/planung/dispoReihenfolge.js:67 range TELEFON = hinweis, werkzeug, dispo, suche, plan et commente longuement 502 (« Ca doit etre en haut du tel ») ; mais src/styles/wochenplan.js:60-63 pose, sous 620 px, `[data-anker="plan"]:has(>.wm)>.dispo-falte,[…]>.dispo-falten{order:1}` : les dépliants passent visuellement APRÈS la grille et le Kasten. LECTURE (non vérifiée au navigateur) : l'ordre vu par le propriétaire est hinweis, werkzeug, suche, grille, dépliants. Si c'est bien ce qu'il voit depuis le 31.10 sans le refuser, la clause 502 est de fait révisée ; sinon c'est une régression silencieuse. À trancher avant la refonte.
**gravite**: haute
**ou**: src/styles/wochenplan.js:60-63 vs src/lib/planung/dispoReihenfolge.js:60-70

### [2]
**titre**: Le CSS du Wochenplan est une sédimentation de 15 blocs + 2 feuilles, avec 21 classes mortes et 103 règles en couleurs hex
**detail**: La mosaïque 7 colonnes (styles.js:532-639, .wm-col, .wm-card height 152), la V24 Atelier (2222-2357, .wm-ci/.wm-ava/.wm-spine, height 186), le premium 05.09 (6988-7063), la mise en lignes (14840-15219), la finition 421-426 (18992-19107), le lot E/F + 469 (20556-20588) et wochenplan.js se recouvrent : .wm-card est déclaré ≥ 6 fois, .wm-zelle hauteur 4 fois (15049, 15125, 20576, wochenplan.js). La règle qui gagne dépend de l'ordre de concaténation. Toute retouche locale est un pari.
**gravite**: haute
**ou**: src/styles.js (15 blocs) ; src/styles/wochenplan.js

### [3]
**titre**: La hauteur fixe par densité (469) coupe l'équipe et force un défilement dans la carte ; la feuille qui la levait a été débranchée
**detail**: styles.js:20576-20583 : case = 150 px en Detail au bureau, overflow hidden, équipe en overflow-y:auto avec voile de fin. À 150 px, après k1 (≈ 30) et pied (≈ 28), il reste ≈ 90 px soit 4 lignes d'équipe : la 5e personne défile. Le concept §2.2 (« rien n'est jamais coupé en silence ») et l'ordre 374 (« quelquen soit sa longueur ») tirent dans l'autre sens que 469 (« la meme taille », « scrolling dans la miniature »). La feuille premium 05.11 proposait l'alignement par subgrid à hauteur naturelle ; elle n'a pas été retenue (commit 60171c93). Il faut un arbitrage explicite du propriétaire entre 469 et 374/§2.2.
**gravite**: haute
**ou**: src/styles.js:20556-20588 ; src/styles/wochenplanPremium.js:1-45

### [4]
**titre**: Trop de choses au-dessus de la première Schicht, au bureau comme au téléphone
**detail**: Bureau : barre d'outils (7 commandes), 8 à 13 bandes d'analyse en flux (le Planungsassistent seul peut faire 560 px), recherche, en-tête de grille, ligne des jours, bandeau de ligne — aucune mesure n'existe mais la lecture des règles donne largement plus d'un écran à 1440×900. Téléphone : 1 203 px (1,48 écran) mesurés le 08.10 avec dépliants repliés, et le code lui-même note qu'« une rangée de 40 px gagnerait 88 px ». Le cœur de l'app n'est pas « above the fold ».
**gravite**: haute
**ou**: src/legacy/App.jsx:11138-12210 ; docs/AUTOPILOT/DISPO-502/BERICHT.md:13-26

### [5]
**titre**: Aucune mémoïsation ni virtualisation : chaque frappe dans la recherche re-rend toute la page du plan
**detail**: search/filters vivent dans PlanEdit (l. 7040, 7149) ; WochenboardGrid n'est pas mémoïsé ; bestVon est une closure neuve à chaque rendu (l. 11950) ; card() recalcule luecken, certificats expirés, ArbZG, matériel pour chaque case ; schichtLuecken est calculé deux fois par carte (6553 et 6653). Le code porte déjà les cicatrices : bande Planungsqualität rendue « veraltet » (36 ms/rendu), mesure de la mainbar reportée au cadre suivant (169 ms).
**gravite**: moyenne
**ou**: src/legacy/App.jsx:6522-6653, 7040, 11227-11240, 11950

### [6]
**titre**: Le geste principal n'est pas hiérarchisé : 11 boutons égaux par bandeau, 3 par carte, dont 13 cachés au survol
**detail**: Au bureau, « ＋ Schicht » et « 🗑 Baustelle » ont le même poids visuel (wm-zl-plus, 32 px, filet) ; ⧉ et × n'apparaissent qu'au survol (15066) alors que ⟳ est permanent (16.10, « je ne vois tjrs pas le bouton ») ; ＋ des cases vides en opacité 0 (15088). Un planificateur découvre les gestes par balayage de souris. La feuille 05.11 ⑤ voulait ne laisser visibles que ＋ Schicht et F/S/N/24 h et faire monter le reste au survol de la ligne (débranchée).
**gravite**: moyenne
**ou**: src/legacy/App.jsx:6802-6868 ; src/styles.js:15066, 15088

### [7]
**titre**: Deux dessins du « rouge foncé » coexistent et le second dilue le premier
**detail**: styles.js:14884 peint la carte incomplète en cadre bordeaux 2 px + fond rose (le « rouge foncé » de 374) ; styles.js:15055 (.wm-linien) la ramène à un liseré inset 3 px C.red (le rouge de kritisch) + bordure redSoft, et la marque « N fehlt » devient une petite pastille. Le concept §6.2 exigeait que l'incomplet et le kritisch ne partagent jamais la même couleur ; aujourd'hui le liseré d'incomplet est C.red comme .wm-card.st-r. Bordeaux ne survit que sur la barre des jours (point) et le bandeau du Kasten.
**gravite**: moyenne
**ou**: src/styles.js:14884, 15055, 15058 ; src/styles/tokens.js:13

### [8]
**titre**: « plan-senden » absent de DISPO_FALTEN : le dépliant est rendu hors de la rangée au téléphone
**detail**: DispoFalten.jsx:37-48 classe les enfants par rang dans DISPO_FALTEN ; rang < 0 → `frei`, rendu avant la rangée .dispo-falten, sans la bordure/le fond de la rangée. La clé « plan-senden » (PlanSendenKnopf.jsx:60, 82) n'est pas dans la liste (dispoReihenfolge.js:88-102). LECTURE à vérifier au navigateur.
**gravite**: moyenne
**ou**: src/lib/planung/dispoReihenfolge.js:88-102 ; src/modules/einsatzsteuerung/components/DispoFalten.jsx:37-48

### [9]
**titre**: Lecture d'un coup d'œil affaiblie : l'état d'une Schicht est dispersé en 6 signes de petite taille
**detail**: Point de statut 8 px (sans mot), pastille « N fehlt », couleur du nom (vert/orange/rouge Bestätigung), « ✓ 2/3 » au pied, ⚠ au pied, LN RE LO en ticks, jeton 🏠, 🚗. Aucun des six n'est dominant ; la hiérarchie typographique est plate (heure fs-sm 700, nom 500, fn 3xs). Le concept §6.4 prévoyait un compteur de semaine et un saut : ils existent (6766-6772) mais au bout de .wm-head, en fs-sm.
**gravite**: moyenne
**ou**: src/legacy/App.jsx:6705-6753 ; src/styles.js:15041-15082

### [10]
**titre**: Le saut vers le jour d'une Schicht depuis la bande Planungsqualität cherche le jour par texte dans tout le DOM
**detail**: `document.querySelectorAll('*')` filtré sur textContent === tt(DAYS[tag]) après 350 ms (l. 11258-11262) : coûteux (tous les nœuds), fragile (le premier texte « Mittwoch » trouvé), alors qu'un id de case existe déjà (kastenAnker(bi,d), l. 6874) et que openKasten(bi,d) ouvre déjà « Nur dieser Tag ».
**gravite**: basse
**ou**: src/legacy/App.jsx:11254-11263

### [11]
**titre**: Couleurs et bordures en style inline dans les bandes
**detail**: Saldo (#A5DBAA/#E3A0A0/#8894A2, l. 11214-11215), Planungsqualität (border 1px solid farbe[z.ebene], l. 11264), Zwilling (border 2px dashed, l. 11853), « mager » (#B0893C, l. 11582), « Fahrten » (#B0893C l. 11441) : sans pendant sombre et hors jetons.
**gravite**: basse
**ou**: src/legacy/App.jsx:11214, 11264, 11441, 11582, 11853

### [12]
**titre**: Clavier et accessibilité partiels
**detail**: Pas de navigation fléchée dans la grille (seul Tab) ; la feuille ⋯ (role=dialog) n'a ni focus trap ni Échap ; .wm-state n'a qu'un title/aria-label pour le statut ; les ticks LN RE LO n'ont pas d'état accessible ; les ＋ de case vide sont opacity:0 (focusables mais invisibles jusqu'au focus-within).
**gravite**: basse
**ou**: src/legacy/App.jsx:6802, 6700-6755 ; src/styles.js:15088

### [13]
**titre**: Duplication par glisser et affectation par glisser absentes ; tout passe par des feuilles modales
**detail**: Dupliquer un jour = ⧉ ou Ctrl+D → feuille de 4 sections ; affecter une personne = ouvrir le Kasten → ligne de personnel ; aucun glisser-déposer d'un nom depuis le Planungsassistent ou d'une carte vers une case. C'est cohérent avec la doctrine « rien ne s'écrit sans porte », mais c'est long pour le cas simple (jour suivant vide).
**gravite**: basse
**ou**: src/legacy/App.jsx:11955-12163 ; aucun draggable

### [14]
**titre**: Deux feuilles proches font des choses voisines : « Tag duplizieren » et « Änderungen übertragen »
**detail**: La première copie un jour vers d'autres jours (3 parts, modes), la seconde porte des changements poste par poste vers d'autres jours (groupes, « zuletzt geändert », « nur Unterschiede »). Vocabulaire ⧉ / ⇄, deux ancres, deux CSS (.dup-*, .ueb-*). Le planificateur doit comprendre la différence.
**gravite**: basse
**ou**: src/legacy/App.jsx:11990-12163

### [15]
**titre**: Tests de rendu hors ligne et sondes figent la structure DOM et les ancres : refonte = banc à repasser
**detail**: 38 fichiers visent les ancres wochenplan.* ; le banc r363 (scripts/r363/wochenplan-schirm-bank.mjs) mesure la hauteur visible des boutons, les en-têtes en une ligne, les heures non tronquées à 390/430/1440 ; le Tutorial (lib/tutorial/seiten.js) cible 5 ancres. Ce n'est pas un défaut mais une contrainte forte : les ancres doivent rester, les classes peuvent changer.
**gravite**: basse
**ou**: src/__tests__ ; scripts/r363 ; src/lib/tutorial/seiten.js

## opportunites

### [1]
**titre**: Trancher 469 vs 374/§2.2 et rebrancher la hauteur naturelle alignée par subgrid (le travail du 05.11 existe)
**detail**: wochenplanPremium.js ① aligne les Spuren F/S/N d'un jour à l'autre à hauteur naturelle (grid-template-rows:subgrid, --wm-spuren 1..5) et met « rien n'est coupé en silence » en œuvre ; Übersicht garde une vignette fixe. Reprendre cette feuille comme base de la densité Detail/Normal, après accord du propriétaire (il ne l'a « pas retenue » le 05.11, motif : refonte globale en cours — pas un refus de fond documenté).
**cout**: petit
**risque_regression**: moyen
**respecte_wortlaut**: Sert 374 (« quelquen soit sa longueur ») et §2.2 ; contrarie 469 (« la meme taille », « scrolling dans la miniature ») — arbitrage requis.

### [2]
**titre**: Une seule feuille src/styles/wochenplan*.js pour tout le Wochenplan, et retrait des 21 classes mortes et des 103 hex
**detail**: Fusionner les 15 blocs .wm- de styles.js (≈ 507 règles) et wochenplan.js en une feuille ordonnée par composant (head, tage-leiste, kopfzeile, linie/band, zelle/card, leer, feuilles, Kasten-place, print, dark) en jetons seuls ; supprimer .wm-col/.wm-ci/.wm-ava/.wm-add… ; garder les classes du JSX intactes. Mesurable au banc css-qualitaet-bank.mjs et harmonie-sombre-wochenplan.test.js.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Sert la doctrine jetons (FEHLER 123, 444) et « ne change pas la version desktop » si fait à l'identique visuel d'abord ; ne touche ni menus ni ancres.

### [3]
**titre**: Replier les bandes d'analyse au bureau aussi (une rangée de dépliants comme au téléphone) pour mettre la grille dans le premier écran
**detail**: DispoFalten rend déjà des <details> au téléphone ; l'activer au bureau (ou une barre d'onglets horizontale « Kosten · Qualität · Assistent · Optimierbar … » avec compteurs) ramènerait la première Schicht sous la barre d'outils. Les contenus restent, rien n'est retiré. Au téléphone, mesurer et réduire les 1 203 px (par ex. en-tête de rangée 40 px, outils de semaine dans un menu).
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert 338/343/344/502 (tout reste AU-DESSUS du plan) et n°60 (aucune entrée retirée) ; attention à 437 (hauteur bornée du Planungsassistent) et au Zwilling « offen » quand il est actif.

### [4]
**titre**: Résoudre l'ordre téléphone en une seule source (supprimer l'order:1 CSS ou mettre TELEFON à jour), après décision du propriétaire
**detail**: Soit retirer wochenplan.js:60-63 pour revenir à 502, soit réécrire blockReihenfolge(telefon) = hinweis, werkzeug, suche, plan, dispo et retirer le CSS ; le banc wortlaut-474-portrait doit suivre.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Dépend de 502 (« Ca doit etre en haut du tel ») vs r363.6 (« planifier confortablement sur son téléphone ») — question à poser.

### [5]
**titre**: Mémoïser la grille et sortir la recherche de PlanEdit
**detail**: WochenboardGrid en React.memo avec bestVon/ukVon stables (useCallback), card() mis en cache par (bi,d,version du Kasten), schichtLuecken calculé une fois (réutiliser karten pour « unvollstaendig »), search/filters dans un état local au bloc suche + grille (ou contexte) pour que la frappe ne re-rende pas 754 lignes de bandes. Mesurable : réactiver la bande Planungsqualität en direct.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert 457 (« Rien dans l app ne doit etre long a caise des donnés ») ; aucun texte ni geste ne change.

### [6]
**titre**: Virtualiser les lignes de Baustelle (pas les jours)
**detail**: Une semaine chargée (30 Baustellen × 5 jours = 150 cartes × ~40 nœuds) tient dans le DOM entièrement. Une fenêtre de lignes (react-window ou IntersectionObserver maison) rendrait seulement les lignes visibles ; les sauts (Baustellen ▾, Nächste ↓) devraient passer par un index au lieu de querySelectorAll.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Sert 457 ; risque sur les bancs qui comptent les cartes dans le DOM et sur l'impression (rendre tout en @media print).

### [7]
**titre**: Hiérarchiser les gestes de la ligne : un geste primaire, les autres au survol de la ligne ou dans un menu ⋯ aussi au bureau
**detail**: Garder « ＋ Schicht » + F/S/N/24 h visibles (Wortlaut 400), passer ↑↓ Soll Zwilling Zeile Baustelle en opacité 0 → survol/focus de la ligne (déjà écrit : wochenplanPremium.js ⑤, hover:hover seulement) ou dans un menu ⋯ comme au téléphone ; rendre ⧉ et × de la carte visibles en discret (plutôt que display:none) pour qu'on ne les découvre pas au hasard.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Sert 400 (« ou est l option programmer fruh , spaet , nacht ») ; 16.10 (« je ne vois tjrs pas le bouton » → le Zwilling reste visible) ; n°60 (rien retiré).

### [8]
**titre**: Un seul langage d'état sur la carte : liseré gauche rouge/ambre/vert + pastille, et le bordeaux réservé à l'incomplet
**detail**: wochenplanPremium.js ④ (--wm-rail : gefahr si incomplet, warn si en attente, ok si tout confirmé ; compteur « 2/3 » en pastille de la même famille). Rendre au bordeaux (#7F1D1D) la carte incomplète (liseré ou fond) pour la distinguer de kritisch (C.red), conformément au concept §6.2 ; garder la mention écrite « N fehlt » (daltonisme, impression).
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Sert 374 (« une couleur forte … peut etre rouge foncé ») et §6.2 ; 12.10 « le nom bestätigt doit être vert ».

### [9]
**titre**: Densité « Übersicht » vraiment synthétique : une ligne par Schicht (heure · n personnes · état), lisible comme un tableau
**detail**: À 64 px aujourd'hui la carte montre k1 et pied ; la rendre « 1 ligne » (heure, Spur, N MA, ✓ 2/3, liseré) permettrait une vue de 30 Baustellen sans défilement, celle que le propriétaire cherche quand il dit « lecture d'un coup d'œil ». Ajouter une 4e densité n'est pas nécessaire.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: §8.4 (Übersicht : « nombre de personnes et fonctions manquantes seulement »).

### [10]
**titre**: Vue « Tag » du téléphone : la rendre pleinement première, avec glissement horizontal entre jours (swipe) et barre des jours comme seul en-tête
**detail**: Aujourd'hui la vue Tag masque 6 colonnes (display:none) : un swipe gauche/droite (touchstart/touchend ou scroll-snap sur un rail de 7 pages) changerait de jour sans toucher la barre ; l'en-tête .wm-head (KW, densité, Tag|Woche, compteur, sommaire, Anfang/Ende = 9 commandes) devrait se réduire à une ligne au téléphone.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: 348 (« orienté vers l'horizontal … sept colonnes ») — la vue Tag garde les 7 jours côte à côte et la vue Woche existe ; r363.6 (« planifier confortablement sur son téléphone »).

### [11]
**titre**: Glisser-déposer optionnel pour deux gestes : ⧉ d'une carte vers une case vide (= dupliquer, feuille si cible occupée) et un nom du Planungsassistent vers une carte (= setP par la même porte)
**detail**: HTML5 drag ou pointer events au bureau seulement (hover:hover), en complément de ⧉/Ctrl+D et des feuilles, jamais en remplacement ; chaque dépôt passe par dupOeffnen/tagDuplizieren et setP (gardes, trace, notifications groupées).
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: 375 réponse 4 (« le plus confortable possible, tous les outils à notre dispo ») ; garde la doctrine « rien ne s'écrit sans porte ».

### [12]
**titre**: Clavier de planificateur : flèches entre cases, Entrée ouvre, D duplique, N nouvelle Schicht, / recherche, [ ] semaine précédente/suivante, 1/2/3 densité
**detail**: La sélection existe déjà (gewaehlt) ; un gestionnaire sur .wm-grid (roving tabindex) suffit ; afficher les raccourcis dans le title des boutons.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: §5.1 (Ctrl+D déjà posé) ; aucune entrée de menu touchée.

### [13]
**titre**: Remplacer le saut par texte (querySelectorAll('*')) par l'ancre de case kastenAnker(bi,d)
**detail**: La bande Planungsqualität et toute phrase du Beifahrer peuvent cibler #id de la case ; openKasten(bi,d) ouvre déjà « Nur dieser Tag ».
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: SMART §7.4.7 (ancre unique par case).

### [14]
**titre**: Ajouter « plan-senden » à DISPO_FALTEN et un banc qui exige que toute clé DispoFalte y figure
**detail**: Une ligne dans dispoReihenfolge.js + un test qui lit les k= de PlanEdit et PlanSendenKnopf.
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: 24.10 (« Mets ça dans le Planungsassistent … à la ligne après Zwilling »).

### [15]
**titre**: Kasten ouvert : au bureau, panneau latéral ou tiroir plutôt que « grille rabotée à 300 px + Kasten dessous »
**detail**: Aujourd'hui l'ouverture d'un Kasten réduit la grille à mosaicH (300 px) et pousse le Kasten (max-width 980) dessous ; on perd la ligne des yeux. Un panneau à droite (≥ 1500 px) ou un tiroir plein-hauteur à droite (1021–1500) garderait la ligne visible, comme le concept §7.5 le voulait pour le téléphone. La poignée .wm-resize resterait pour le mode empilé.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: §7.5 (« on garde la ligne sous les yeux pendant qu'on la remplit ») ; 442 (défilement) ; 469 ne s'applique pas au Kasten.

### [16]
**titre**: Jetons pour les couleurs inline des bandes (Saldo, Qualität, Zwilling, mager, Fahrten)
**detail**: Remplacer 5 styles inline par des classes .wchip.ok/.warn/.gefahr déjà existantes ; pendant sombre gratuit.
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: Doctrine jetons (FEHLER 123).

### [17]
**titre**: Unifier « Tag duplizieren » et « Änderungen übertragen » en une feuille à deux onglets (« Ganzer Tag » / « Nur Änderungen ») avec un vocabulaire unique
**detail**: Même colonne de jours cibles, mêmes modes, mêmes aperçus ; les deux fabricants (tagDuplizieren, uebertragbares) restent. Garder les deux ancres kasten.tag-duplizieren et kasten.tag-uebertragen.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: 374 (« duplication 100% du jour »), 14.10 (Übertragen) ; n°60 : les deux boutons restent (même mots), seule la feuille fusionne.

### [18]
**titre**: Mesurer avant de dessiner : banc de hauteur « première Schicht » au bureau (1280/1440/1920) et au téléphone (375/390/430), par densité, avec et sans Kasten ouvert
**detail**: Le banc r363 mesure déjà la visibilité des boutons ; ajouter la position Y de la première .wm-card et le nombre de cartes visibles dans le premier écran, et en faire la métrique de la refonte.
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: Doctrine « tout est mesuré par des bancs ».

## contraintes
- Les 39 ancres data-anker wochenplan.*, 20 kasten.*, 78 planung.* (notamment wochenplan.raster, karte, besetzung, fuss, zeile, duplizieren, schichten, dichte, ansicht, tage, mehr, unvollstaendig, luecken, bis-folgetag, soll*, zwilling*, zeile-hoch/runter, zeile-loeschen, baustelle-loeschen, duplizieren-bogen/ok/zurueck/naechste, schichten-bogen/ok, planung.panel/tiroir/reiter/zutun/vorschlag, kasten.tag/werkzeug/luecken/tag-duplizieren/tag-zwilling/tag-uebertragen) sont visées par 38 fichiers de bancs, sondes, Tutorial (lib/tutorial/seiten.js) et SMART (lib/smart/beifahrerPlan.js via kastenAnker) : elles doivent rester, au même sens.
- Clause 348 : au téléphone le plan reste horizontal, sept colonnes côte à côte, jamais un jour par rangée (la vue « Tag » r363.6 garde le DOM des 7 jours et l'option « Woche »).
- Clauses 338, 343, 344, 502 : au téléphone, tous les blocs d'analyse et le Planungsassistent restent AU-DESSUS du plan ; le Planungsassistent reste en entrée en haut et son corps monte du bas en tiroir (86vh).
- Clause 400 : « ＋ Schicht » et Früh/Spät/Nacht (et Rund um die Uhr) restent visibles sur chaque ligne de Baustelle, avec leurs mots ; au téléphone « ＋ Schicht » et « ⋯ » visibles, le reste dans la feuille.
- Clause 437 : le Planungsassistent garde une hauteur bornée au bureau (min(56vh,560px)) ; 442/457 : les listes dépendantes des données sont bornées et défilent dedans (recette barre fine + voile + rembourrage) ; 507 : overscroll-behavior:auto.
- Clause 469 (tant qu'elle n'est pas révisée) : les miniatures ont la même taille par densité, l'équipe défile dedans ; la ligne « ＋ Neue Baustelle » n'est pas une miniature.
- Clauses 399–412 : miniatures d'écart identique et de même taille, pas de colonne d'étiquette (411), statut en pastille avec mot en infobulle (412), un clic ouvre CE jour (404), la recherche à côté de la grille (401), sommaire + sauts Anfang/Ende (402), Spuren F/S/N dans la même ligne et la case du jour (406).
- Clause 374/375 : l'heure naît vide ; une Schicht incomplète se voit d'un coup d'œil en rouge foncé avec ce qui manque nommé ; l'envoi d'une Schicht incomplète n'est jamais empêché (réponse 6) ; la duplication ne copie jamais le vécu (statut, kritisch, LN/RE/LO, confirmations, Ist, scans) mais copie « abgerechnet als » (378).
- Clause 435 : « 🗑 Zeile » (cette semaine) et « 🗑 Baustelle » (partout) restent sur la ligne et dans le Kasten, avec question avant.
- Ordre du 16.10 : le Zwilling (par Baustelle, par jour, « Zwilling fertig ») reste visible sans survol, sur la carte, sur la ligne et dans le Kasten ; « ne change pas la version desktop » quand on redessine le téléphone.
- Ordre du 24.10 : la ligne « Plan senden » vit dans le Planungsassistent après Zwilling, en linkbtn, compte ceux qui n'ont pas reçu, n'envoie qu'à eux.
- Wortlaut 556 : « Josan denkt mit » n'est jamais en haut d'un écran (JOSAN_IN_DER_REIHE=false ; la place « josan » de DISPO_FALTEN reste, inemployée).
- Règle des menus n°60 : aucune entrée/aucun bouton existant retiré ni renommé (Woche kopieren → +7 Tage, Drucken, Plan als PDF, Excel (Baukasten), + Woche, Team vom Vortag dans le Kasten…).
- Jetons seuls (FEHLER 123, Wortlaut 444) : aucune couleur en dur, aucun !important ; palette navy/or/ivoire ; cible du pouce ≥ 44 px (443/444) ; six langues (77 chaînes tt() dans la grille, la clé EST le texte allemand).
- Les deux clés de données zeile/spur et reihenfolge (lib/schichtSpuren.js, lib/wochenplanZeilen.js) sont le modèle : une semaine ancienne se relit sans migration ; toute écriture passe par mut/setP/toggleDay/delB (portes avec gardes : mois clos, lecture seule, Zwilling, notifications groupées).
- Impression : @page wochenplan A4 paysage, une Baustelle par ligne, incomplet lisible en noir et blanc (§8.5) ; la grille s'imprime sans boutons.
- Décision 456 : l'ordre par défaut des lignes est l'ordre de création (pas « premier jour d'activité »), puis manuel, puis semaine précédente — un tri qui bouge quand on ajoute un jour a été refusé.
- Bancs à repasser après toute retouche : scripts/r363/wochenplan-schirm-bank.mjs (390/430/1440), src/__tests__/w2-wochenplan-datumsleiste-fixiert.test.js, wochenplan-zwilling.test.js, wortlaut-474-portrait.test.js, lauf4/harmonie-sombre-wochenplan.test.js, tutorial-seiten-front-end-drift.test.js, css-qualitaet-bank.mjs (103 fichiers de tests mentionnent wochenplan).

## citations_proprietaire

### [1]
**mot_pour_mot**: le wochenplan doit etre restructuré. ca doit etre un baustelle par zeile. donc lorsquon programme un baustelle..le meme baustelle doit avoir toute la ligne vide. quand un baustelle est programmer sur plusieurs jour on doit avoir la possibilité de dupliquer completement toutes ls infos du baustellekasten pour le jour suivant.( mitarbeiter , ansprechspartner , nom du baustelle , A-nummer , materiel  usw) bref la duplication 100% du jour concerné doit etre possible. avant maintenant d adapter ou de modifier le jour dupliqué selon la convenance. et un baustelle doit etre sur  une meme horizontal quelquen soit sa longueur( le nombre de miarbeiter)..un meme bautelle etant sur un meme zeile doit etre sur une meme Horizontal. le baustelle doit egalement avoir une option Rum und die uhr ( sur 2 ou 3 schicht) et on doit aussi pourun meme baustelle pouvoir programmer le fruhschicht , spaetschicht et nachschicht . c est tres tres important de garder cet alignement. et lorsqu on veut creer un nouveau baustelle l heure doit venir non remplie..sinon ca peut creer des erreurs..c est tjrs a nous meme de meme l heure. L orsque un baustelle n est pas completement remplie..genre on a mis une fonction sans nom ou il ya des details qui manquent , il doit avoir une couleur forte qui caracterise et localise ces chantiers la a premiere vue d oeil..peut etre rouge foncé.. ..la vue du wochenplan dans la version mobile doit egalement etre optimisé.. propose moi dabord un concept melleur et optimisé du wochenplan
**ou**: docs/KONZEPT-WOCHENPLAN-ZEILEN-2026-10-06.md §0
**date**: 06.10.2026
**statut**: Wortlaut 374 — implémenté (lignes, Spuren, heure vide, incomplet, duplication, téléphone) sauf alignement à hauteur libre remplacé par 469

### [2]
**mot_pour_mot**: 1 ) toutes les infos 2 ) heures vides 3 ) non 4)ca doit etre le plus confortable possible on doit avoir tout les outils a notre dispo  5) au choix ..ca peut aller meme a 3 schicht avec le nachtschicht  6) oui
**ou**: docs/KONZEPT-WOCHENPLAN-ZEILEN-2026-10-06.md §11 ; src/lib/schichtVollstaendig.js:1-27 ; src/lib/tagDuplizieren.js:1-40
**date**: 06.10.2026
**statut**: Wortlaut 375 — implémenté (13 manques, heures vides, feuille complète, 2 ou 3 Spuren, envoi jamais bloqué)

### [3]
**mot_pour_mot**: il faut que la planification soit orienter vers l horizontal..comme avant..acti c est a la vertical...avec le nombre de baustelle..ca fera des lignes verticales interminables
**ou**: src/styles.js:14774-14790
**date**: 02.10.2026
**statut**: Wortlaut 348 — en vigueur (7 colonnes côte à côte au téléphone ; vue Tag r363.6 garde les 7 jours et l'option Woche)

### [4]
**mot_pour_mot**: tout l ensemble doit etre en haut du planning sur le tel
**ou**: src/styles.js:14828-14836
**date**: 02.10.2026
**statut**: Wortlaut 344 — en vigueur par dispoReihenfolge.js ; contredit par wochenplan.js:60-63 (order:1) — à vérifier

### [5]
**mot_pour_mot**: Qui t a demander de mettre ceci en bas du plannung  dans la version mobile? Ca doit etre en haut du tel
**ou**: src/lib/planung/dispoReihenfolge.js:17-22
**date**: 08.10.2026, 10 h 45
**statut**: Wortlaut 502 — ordre TELEFON (dépliants avant la grille) ; même contradiction CSS que ci-dessus

### [6]
**mot_pour_mot**: ou est l option programmer fruh , spaet , nacht?
**ou**: src/legacy/App.jsx:6803-6805
**date**: 07.10.2026
**statut**: Wortlaut 400 — porte visible sur chaque ligne (＋ Schicht, ＋ Früh, ＋ Spät, ＋ Nacht, Rund um die Uhr)

### [7]
**mot_pour_mot**: la recherche doit se faire a cote du wochenplannung pas loin en haut
**ou**: src/legacy/App.jsx:11921-11923
**date**: 07.10.2026
**statut**: Wortlaut 401 — bloc suche juste avant la grille

### [8]
**mot_pour_mot**: vite remonter ou descendre bis unten sans trop scroller
**ou**: src/legacy/App.jsx:6774-6776
**date**: 07.10.2026
**statut**: Wortlaut 402 — sommaire « Baustellen ▾ », ↑ Anfang, ↓ Ende

### [9]
**mot_pour_mot**: les miniature doivent avoir un ecart identique … la miniature doit etre de meme taille et plus premium
**ou**: src/legacy/App.jsx:6689-6699 ; src/styles.js:15016-15023
**date**: 07.10.2026
**statut**: Wortlaut 399/404/406/411/412 — en vigueur (hauteur par densité, pas de colonne d'étiquette, statut en pastille, clic ouvre CE jour)

### [10]
**mot_pour_mot**: la colonne baustelle n a pas sa place
**ou**: src/legacy/App.jsx:6804-6806 (commentaire kopfzeile)
**date**: 07.10.2026
**statut**: Wortlaut 411 — la colonne d'étiquette collée du concept §2.3 est retirée ; bandeau dans la ligne

### [11]
**mot_pour_mot**: chaque baustellnkasten (miniature) doivent avoir la meme taille
**ou**: src/styles.js:20566-20575
**date**: 08.10.2026, 2 h 24
**statut**: Wortlaut 469 — en vigueur : hauteur fixe par densité, équipe en défilement interne ; levé par la feuille premium 05.11, elle-même débranchée

### [12]
**mot_pour_mot**: si il ya plus demitarbeitr il doit avoir un systeme de scrolling dans la miniature
**ou**: src/styles.js:20567-20568
**date**: 08.10.2026
**statut**: Wortlaut 469 (suite) — en vigueur (.wm-crew overflow-y:auto, voile)

### [13]
**mot_pour_mot**: n oublie pas les outils de duplication ,et tt ce que je t ai demander..qui doit etre dans le baustellekasten..fruhschicht , spaet usw
**ou**: src/legacy/App.jsx:10025-10029 ; src/styles.js:19057-19062
**date**: 07.10.2026
**statut**: Wortlaut 424 — rangée « Schichten » et « Tag duplizieren » par jour dans le Kasten

### [14]
**mot_pour_mot**: je trouve que ca peut etre plus beau
**ou**: src/styles.js:19084-19090
**date**: 07.10.2026
**statut**: Wortlaut 425 — finition : un seul liseré rouge, jours vides sans cadre au bureau

### [15]
**mot_pour_mot**: on doit egalement pouvoir löschen un baustelle ..on doit pouvoir löschen une ligne
**ou**: src/legacy/App.jsx:6840-6842
**date**: 08.10.2026
**statut**: Wortlaut 435 — « 🗑 Zeile » et « 🗑 Baustelle » sur la ligne et dans le Kasten

### [16]
**mot_pour_mot**: le einsatzleiter veut un bouton de reprogrammation, un zwilling, juste pour un baustelle precis
**ou**: src/legacy/App.jsx:6826-6830
**date**: 16.10.2026
**statut**: ordre du 16.10 — Zwilling par ligne, par jour, « Zwilling fertig », toujours visible

### [17]
**mot_pour_mot**: je ne vois tjrs pas le bouton
**ou**: src/styles.js:15067-15070
**date**: 16.10.2026
**statut**: ordre du 16.10 — ⟳ du jour visible sans survol (.wm-ztag)

### [18]
**mot_pour_mot**: la version mobile doit etre redesignee qu on puisse egalement planifier du telephone dans le confort
**ou**: src/styles.js:15131-15133
**date**: 16.10.2026
**statut**: ordre du 16.10 — un jour sous le pouce, gestes 44 px, carte qui respire ; « ne change pas la version desktop »

### [19]
**mot_pour_mot**: le nom bestätigt doit être vert
**ou**: src/styles.js:19046-19049
**date**: 12.10.2026
**statut**: en vigueur (bst-nm-gruen/orange/rot sur le nom de la carte)

### [20]
**mot_pour_mot**: Ce n'est pas là-bas que tu dois mettre ce bouton... ça surcharge et c'est pas beau... Mets ça dans le Planungsassistent... ce paramètre doit venir à la ligne après Zwilling... ça doit être premium. Le chiffre entre parenthèses... si c'est le nombre de personnes qui n'ont pas encore reçu leur plan, c'est très faux. Quand on clique, ça doit envoyer le planning chez tous les mitarbeiter ; si un mitarbeiter a déjà reçu le planning, ça ne doit plus envoyer à ce mitarbeiter-là.
**ou**: src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:1-22
**date**: 24.10.2026
**statut**: ordre du 24.10 — en vigueur (PlanSendenZeile après Zwilling, compteur nurNeue)

### [21]
**mot_pour_mot**: tu dois t'arranger à ce que le planificateur puisse utiliser son téléphone et planifier confortablement sur son téléphone
**ou**: src/styles/wochenplan.js:4-7
**date**: 31.10.2026 ~08:37Z
**statut**: r363.6 — vue Tag par défaut au téléphone, feuille ⋯, 44 px, et (par CSS) dépliants sous la grille

### [22]
**mot_pour_mot**: Le Josan Denkt mit. C'est trop envahissant. Ça ne doit jamais être en début de page. Jamais. … enlève ça sur toutes les fenêtres en haut de l'écran
**ou**: src/lib/planung/dispoReihenfolge.js:106-114
**date**: 01.11.2026
**statut**: Wortlaut 556 — JOSAN_IN_DER_REIHE=false, bande repliée en fin de page

### [23]
**mot_pour_mot**: comment peux-tu optimiser ce tableau ? le rendre bien plus premium, hyper méga beau, confortable à la planification
**ou**: src/styles/wochenplanPremium.js:4-6
**date**: 05.11.2026 (capture KW 45, bureau ≈ 1540 px)
**statut**: a produit wochenplanPremium.js, débranchée le même jour (commit 60171c93 : « non retenus par le propriétaire, refonte front-end dédiée en cours — fichiers gardés »)

### [24]
**mot_pour_mot**: Rien dans l app ne doit etre long a caise des donnés
**ou**: src/legacy/App.jsx:15642 ; src/modules/einsatzsteuerung/components/DispoFalten.jsx:8
**date**: 08.10.2026
**statut**: Wortlaut 457 — listes bornées ; à opposer à l'absence de mémoïsation/virtualisation de la grille