**dimension**: Formulaires, dialogues, retours (feedback), messages et accessibilité
**resume**: Note préalable : la branche locale lue est `claude/konzept-frontend-refonte-2026-11` au commit 3028c797 « train 11 » (pas `app-aktuell`), donc bien l'app du train 11. La maison possède UNE boîte de question (`lib/frage.js` → `FrageHost.jsx` → `Bestaetigen.jsx`) rendue une seule fois à la racine, FIFO, promesse résolue toujours (false par défaut), avec mot de sécurité (`wort`), saisie (`eingabe` → `{ok,text}`) et mode secret (`geheimnis`). FAIT MESURÉ : 464 appels `frage(` dans la source (88 App.jsx, 351 modules) ; le chiffre « ~880 » du brief inclut les 457 occurrences des bancs (896 au total). Zéro `window.confirm/prompt/alert` réel restant. Les toasts sont un `useState` dans App.jsx (l.1175-1199), rendus l.3304 dans `.toasts` (`role=status aria-live=polite`, `pointer-events:none`, sans bouton de fermeture, sans action d'annulation), durées `TOAST_MS={ok:2600,warn:7000,err:9000}` (l.3709) ; 1 619 appels `toast(` dans la source (383 App.jsx), dont 656 « err » et 309 « warn » typés, 263 passent `e.message` brut que `toastText` → `lib/fehlerKlartext.js` traduit en allemand à l'unique point de sortie ; la fonction est passée par props (`toast={toast}` 48× App.jsx + 191× modules, aucun contexte). Les modales sont 31 `className="modal-bg"` (13 App.jsx, 15 modules, 3 components) sur un seul jeu de classes (.modal/.modal-h/.modal-b/.m-actions/.m-x) mais seulement 9 `.m-actions` au total (les autres posent `.btn-prim` directement dans `.modal-b`) ; `.sheet` n'est utilisé par aucun JSX. Dans App.jsx aucune des 13 modales n'a de gestionnaire Escape, 9 n'ont ni `role=dialog` ni `aria-label` ; le seul piège de focus de l'app est celui du menu latéral (App.jsx:4105-4118), aucune modale ne piège ni ne restitue le focus. La mise en page mobile des modales est posée en QUATRE blocs @media différents (520 px l.3912, 560 px l.5394, le bloc l.5539-5551 avec `!important`, 640 px l.7159) et le pied collant `.modal>.m-actions{position:sticky}` (l.9588). Les champs : `.inp`/`.lbl` partout (165+841 / 93+383), la grammaire `.field/.field-fehler/.pflicht` (l.9573-9583) n'est utilisée que dans 31 fichiers modules et 0 fois dans App.jsx ; aucun `<form>` ni `onSubmit` (1), aucun `aria-describedby/aria-errormessage/aria-required`, 5 `aria-invalid` ; la validation est faite par bouton désactivé + `title`. Les composants de champ de la maison (DatumFeld 130 usages, MonatFeld, ZahlFeld 61, TarifFeld, GeduldigesFeld 67, StabilesFeld, PassendesFeld, JosanWahl 304) couvrent l'input natif sans le remplacer ; il reste 94 `type="number"` (16 App.jsx + 78 modules) alors que ZahlFeld a été créé le 04.11 pour le défaut « 7,5 → 75 ». Wortlaut 459 : 4 `<select>` natifs restent dans les modules (exceptions nommées `optgroup`, plafond 4 du banc) et 7 dans App.jsx hors périmètre du banc. Accessibilité : 135 attributs `aria-` dans App.jsx (82 aria-label), 853 dans modules ; `role=alert` 99 et `role=status` 89 ; 3 règles globales `:focus-visible` successives (l.108, 1217, 5690) et 29+11 `outline:none` dont 5 remis par le bloc « 8 ter » (l.9638-9652) ; `--tap:44px` (l.5622) utilisé 466 fois ; garde globale `prefers-reduced-motion` (l.2059) ; contrastes prouvés dans docs/DESIGN-PREMIUM.md §4 et bancs `v10.oeil-*`. Clavier : jeu court (Ctrl+K, Alt+←/→, /, G+lettre ×6, ?) décidé par `lib/navigation/tasten.js` et montré par `Tastenblatt.jsx`. L'annulation existe par Papierkorb serveur (30 jours, `Wiederherstellen` Admin/GF, suppression définitive avec mot) et « Rückgängig » ponctuels ; les toasts ne portent jamais d'undo. Les erreurs techniques ne sortent plus brutes grâce à fehlerKlartext/kollisionsText/sessionMeldungen, mais le canal est le toast éphémère (9 s, non copiable).

## inventaire

### [1]
**element**: frage() — la file et la promesse (sans JSX)
**ou**: src/lib/frage.js:1-103
**fait**: `frageHostSetzen(fn)` abonne l'hôte et vide la file d'attente ; `frage(optionen)` renvoie une promesse : booléen, ou `{ok,text}` si `eingabe` ; `wortStimmt` normalise casse/espaces/i turc ; sans hôte la promesse attend (jamais de oui deviné). En-tête : 47 window.confirm/prompt existaient au 10.08.

### [2]
**element**: FrageHost — l'unique rendu de la boîte
**ou**: src/components/FrageHost.jsx:18-75 ; src/components/frageHostWarteschlange.js:36-56
**fait**: Monté une fois à la racine, FIFO (liste[0]), `key={__nr}` (BUGS-947 S007-3) ; retrait par identité et réponse unique (`warteschlangeOhne`, `einmalAufloesen`) contre le double clic ; `gefahr` vaut true sauf `gefahr:false` explicite.

### [3]
**element**: Bestaetigen — la boîte elle-même
**ou**: src/components/Bestaetigen.jsx:31-162
**fait**: `.modal-bg.frage-bg role=dialog aria-modal` ; Escape = annuler via listener window (l.55-61) ; focus initial sur ANNULER (jamais le rouge) sauf mode `geheimnis` (focus sur OK, ni Échap ni clic à côté ne ferment) ; icône `antrag-ic` 🗑 ou ? avec `style={{background: gefahr ? C.red : C.prim}}` (couleur en dur, 2× C.red) ; bouton OK `disabled`+`aria-disabled`+`title` qui nomme ce qui manque (défaut n°55) ; `labelZusatz` évite « (optional) (optional) » (bestaetigenLabel.js:14-20) ; bouton `.m-x` × SANS aria-label (l.79).

### [4]
**element**: CSS de la boîte frage
**ou**: src/styles.js:7165-7180 ; 5539-5540
**fait**: `.frage-box{max-width:460px;width:92vw}` ; `.modal-bg.frage-bg{z-index:1100}` (30.09.2026 : au-dessus de .phc-voile 60, aperçu 120, .k2-modal 1000, sous le tiroir téléphone 8500+) ; au téléphone la largeur est reprise avec `!important` (l.5540, commentaire « la boite porte sa largeur EN LIGNE »).

### [5]
**element**: Toast — état, émission, durées
**ou**: src/legacy/App.jsx:1175, 1197-1199, 3688, 3709
**fait**: `toasts` useState ; `toast(msg,type='ok')` ; un message commençant par ⏳ vide la pile (AUD-D09-304) ; `toastText=(msg)=>tt(fehlerKlartext(msg))` ; `TOAST_MS={ok:2600,warn:7000,err:9000}` ; suppression par setTimeout, aucune pause au survol, aucune limite de pile.

### [6]
**element**: Toast — rendu
**ou**: src/legacy/App.jsx:3304
**fait**: `<div className="toasts" role="status" aria-live="polite">` puis `<div className={'toast '+type}>` : les erreurs partent aussi en `polite` ; pas de bouton fermer, pas de bouton d'action ; `data-testid`.

### [7]
**element**: Toast — CSS (7 couches)
**ou**: src/styles.js:171-173, 896, 1331, 5557-5558, 7329 ; src/styles/hautDeGamme.js:150 ; src/styles/maPremium.js:131 ; src/styles/signatur-quer.js:79
**fait**: `.toasts{position:fixed;bottom:18px;right:18px;z-index:100;pointer-events:none}` ; `.toast{background:C.shell;…}` + `.warn`/`.err` ; aucune règle `.toast.info` (4 appels « info » tombent sur la couleur par défaut) ; au téléphone pleine largeur, déplacé en haut si `.app-bg:has(.modal)` ; au-dessus de la tabbar Mitarbeiter ; glass (1331) ; `.shell .toast` typo ; MA : bord gauche vert `--st-ok`.

### [8]
**element**: Distribution de toast()
**ou**: src/legacy/App.jsx (48× `toast={toast}`), src/modules (191× `toast={toast}`), src/lib/geld.js:567, src/lib/excel.js:490, src/components/dateiAnsicht.js:61,88
**fait**: Pas de contexte React ni de bus : la fonction descend par props jusque dans des utilitaires (`calcFuelWeek(...,toast)`, `exportBaukastenExcel(data,toast)`) et des `repository.js`.

### [9]
**element**: fehlerKlartext — phrase allemande à la place du rohtext
**ou**: src/lib/fehlerKlartext.js:1-186 (règle 1-22, catalogue 25-50, `fehlerKlartext` 164-178, `letzteRohfehler` 129)
**fait**: Un seul point de traduction pour ~490 sites qui passaient `e.message` ; garde un tampon des rohtexts pour la Diagnose ; nomme les droits (`rechtName`) et « qui demander ».

### [10]
**element**: sessionMeldungen — erreurs de connexion
**ou**: src/lib/sessionMeldungen.js:47-84
**fait**: `anmeldeFehlerText(error)` distingue câble/429/compte non activé/service coupé ; en-tête : « la connexion accuse la personne dès qu'elle échoue » (02.09) ; Q24 Wilfrid 03.09 sur la dette de traduction.

### [11]
**element**: kollisionsText — conflits d'écriture dits en phrases
**ou**: src/lib/kollisionsText.js:1-343 (`schreibFehlerSatz` 255, `kollisionsMeldung` 295, `haltGrundSatz` 136, `haltZeile` 208) ; src/lib/storage.js:333 `schreibFehlerText`, :1238 `ausstandVerwerfen`
**fait**: Module pur : traduit clef de magasin → nom, nomme l'heure et la valeur du serveur ; `schreibFehlerText` appelé 14× dans les toasts ; `ausstandVerwerfen(key,grund,akteur)` = jeter une écriture retenue.

### [12]
**element**: Modale — règles de base
**ou**: src/styles.js:878-892, 1110, 1293-1309, 1369-1370
**fait**: `.modal-bg` z50 flou 3px padding 14 ; `.modal` max-width 520, max-height 92vh, radius 22, anim flIn ; `.modal.modal-weit` 880 ; `.modal-h` (puis navy + halo or + filet or 2,5px l.1295-1297) ; `.modal-x` (l.890, inutilisé en JSX) vs `.m-x` (l.1607, 44×44 depuis n°411) ; `.modal-b{padding:16px 18px 24px}` + `.modal-b .btn-prim{margin-top:14px}` ; `.m-actions{justify-content:flex-end}` ; `.modal>.m-actions` dégradé + safe-area ; sombre #1B222D.

### [13]
**element**: Modale — tailles et mobile (4 blocs)
**ou**: src/styles.js:3912-3913 (@520) ; 5389-5394 (.gross 900/.mittel 760/.schmal 420 + @560 column-reverse) ; 5539-5551 (bloc avec `!important`, `.modal-b` devient le défileur, m-actions colonne 44px) ; 7154-7159 (@641 radius var(--r-l) ; @640 max-height min(90dvh,100svh-16px)) ; 9588 (`.modal>.m-actions{position:sticky;bottom:0}`) ; 9658 (`.modal{background:var(--flaeche)}`) ; 4195
**fait**: Quatre variantes de taille (`modal-weit`, `gross`, `mittel`, `schmal`) + boîte frage 460 + `.mat-aktion-sheet` 460 (l.5392) ; les seuils mobiles 520/560/640 et le bloc 5539 ne coïncident pas.

### [14]
**element**: Modales en JSX
**ou**: App.jsx:3207, 3607, 11960, 11987, 12028, 12096, 12228, 12237, 20456, 21190, 21206, 21879, 21984 ; modules : Tastenblatt, DokumentPruefDialog, DatencenterView, DokumentWaehler, MaterialMaBereich, MaterialAktionSheet, MaterialScan, BaustellenQr, FuhrparkBereich, FahrzeugProtokollSheet, BaustellenPostfach, DispoTeamPanel ; components : GlobalSearch, Bestaetigen, MaSearch
**fait**: 31 `className="modal-bg"` ; fermeture par clic sur le voile (`e.target===e.currentTarget`) partout ; dans App.jsx 0 Escape, 4/13 avec role=dialog+aria-label (les « Bogen » du Wochenplan) ; `aria-modal` 14 dans toute la source.

### [15]
**element**: Piège de focus et verrou de défilement
**ou**: src/legacy/App.jsx:4078-4080 (body overflow hidden) ; 4105-4118 (FOKUSSIERBAR, Tab/Shift+Tab bouclent dans l'aside, focus sur .side-close)
**fait**: Existent UNIQUEMENT pour le menu latéral ouvert ; aucune modale, ni JosanTiroir, ni Bestaetigen ne piège le focus ; aucune restitution du focus à la fermeture trouvée (grep `focus()` 4× App.jsx, `autoFocus` 0 App.jsx / 5 modules).

### [16]
**element**: JosanTiroir — tiroir latéral de Josan
**ou**: src/modules/smart/components/JosanTiroir.jsx:1-99 ; src/styles.js:18036-18049
**fait**: `<aside role=dialog aria-label>` + voile `.jd-tiroir-schleier` z59, tiroir z60 `width:min(600px,100%)`, pleine largeur mobile ; Escape via onKeyDown sur l'aside ; focus sur le titre (tabIndex -1) ; ferme par voile ou bouton « Schließen » (texte, pas ×).

### [17]
**element**: PhaseCTor / PhaseCSchirme — panneau de la phase C
**ou**: src/modules/phasec/PhaseCTor.jsx:1-40 ; PhaseCSchirme.jsx (1054 l) ; src/styles.js:9167, 10579, 10664 (.phc-voile z60)
**fait**: Tourniquet synchrone toujours monté (`phaseCHostSetzen`, même patron que `frageHostSetzen`), écran lourd chargé à la demande (`faul`), voile z60 ; a couvert la boîte frage jusqu'au 30.09 (Wortlaut 270 ④).

### [18]
**element**: DossierSchirm — page du dossier (pas un overlay)
**ou**: src/modules/smart/components/DossierSchirm.jsx:1-30 ; App.jsx:5653, 5671 (Escape → dossierZu)
**fait**: « LA MÊME PAGE » quelle que soit la porte ; ne ferme rien, ne cache aucune section muette, sans `onGehZu` aucun bouton ; quittance `ds-quittung role=status` (l.261).

### [19]
**element**: Sheets matériel / fuhrpark
**ou**: src/modules/material/components/MaterialAktionSheet.jsx:1-25, 208 ; MaterialMaBereich.jsx:569 ; fuhrpark/FahrzeugProtokollSheet.jsx:117
**fait**: Ce sont des `.modal-bg` ordinaires avec en-tête `.mat-sheet-kopf` ; la classe `.sheet` n'existe que dans un sélecteur de qualitaet.js:30 et n'est posée par aucun JSX.

### [20]
**element**: Pile des z-index d'overlay
**ou**: src/styles.js (grep z-index)
**fait**: 25 valeurs distinctes : 41,44,45,50 (.modal-bg),59/60 (tiroir, phc-voile, side),70,100 (.toasts),120,1000 (.k2-modal),1100 (.frage-bg),8500,9000,9500,9600-9620,9800,10000,10050,10100 ; signatur-quer.js:79 remonte les toasts à 10045 sous le pad.

### [21]
**element**: Champs — classes de base
**ou**: src/styles.js:149-150 (.inp, .inp:focus outline:none + anneau), 159 (.lbl uppercase xxs), 164 (textarea.inp), 1250-1253 (premium), 1675 (sombre), 4389 (@ : .inp fs-xl)
**fait**: Un style d'input unique ; focus par box-shadow or (l.1252) après avoir retiré l'outline.

### [22]
**element**: Grammaire .field (tardive)
**ou**: src/styles.js:9571-9583
**fait**: `.field{flex column gap}` ; `.field .inp{min-height:var(--tap)}` ; `.field-fehler` ; `.field.fehler .inp{border-color:var(--st-gefahr)}` ; `.field>.lbl .pflicht` (« un champ requis le DIT ») — utilisée par 31 occurrences modules, 0 App.jsx.

### [23]
**element**: Composants de champ de la maison
**ou**: src/components/DatumFeld.jsx (126 l), MonatFeld.jsx (51), ZahlFeld.jsx (78), TarifFeld.jsx (63), GeduldigesFeld.jsx (149), StabilesFeld.jsx (86), PassendesFeld.jsx (13)
**fait**: DatumFeld/MonatFeld couvrent l'input natif d'un calque `aria-hidden` (« Fr., 04.09.2026 », « Oktober 2026 ») ; ZahlFeld = texte `inputMode=decimal`, `aria-invalid`, « Wert unverändert » au blur ; GeduldigesFeld = datalist + validation au choix/blur/Entrée (Wortlaut 249) ; StabilesFeld = valeur locale contre l'écho temps réel (24.07).

### [24]
**element**: JosanWahl — la liste de choix de la maison
**ou**: src/modules/gemeinsam/JosanWahl.jsx:1-245 (ARIA l.209-240) ; src/styles.js:19342-19400 (21 classes .jw*) ; banc src/__tests__/wortlaut-459-keine-nativen-listen.test.js
**fait**: API identique à `<select>` ; bouton `aria-haspopup=listbox aria-expanded aria-controls`, feuille `role=listbox` + `aria-activedescendant`, options `role=option aria-selected`, 44 px par ligne, clavier (flèches, Entrée, Échap, première lettre) ; portal fixe (Wortlaut 511) ; tiroir du bas @560 ; ne sait pas `multiple` ni `optgroup`. Banc : plafond 4 natifs dans modules (RechnungAbgleich 1, MaterialAktionSheet 1, MaterialVerfolgung 2), App.jsx hors périmètre (7 restants).

### [25]
**element**: NamensWahl — combobox complète
**ou**: src/modules/einsatzsteuerung/components/NamensWahl.jsx:240-313
**fait**: `role=combobox aria-expanded aria-controls aria-autocomplete aria-activedescendant aria-invalid` + refus `role=status` : le seul champ de la source avec l'ARIA complet d'une saisie assistée.

### [26]
**element**: Recherche globale
**ou**: src/components/GlobalSearch.jsx:40, 102-139
**fait**: Escape via listener window ; `role=combobox` + `listbox/option` ; Ctrl+K.

### [27]
**element**: Clavier — le jeu court
**ou**: src/lib/navigation/tasten.js:1-73 ; App.jsx:248, 5012-5027, 5601 ; src/modules/navigation/Tastenblatt.jsx
**fait**: Ctrl/⌘+K loupe, Alt+←/→, `/` champ de recherche, `G` puis l/w/a/e/d/m (fenêtre 1500 ms), `?` feuille ; rien ne part depuis un champ (`imEingabefeld`) ; la feuille ne montre que les écrans du profil.

### [28]
**element**: Escape dans les modules
**ou**: NamensWahl, SeitenFuehrung, JosanTiroir, Tastenblatt, Zeiterfassung, NotificationBell, AssistentFrage, DispoTeamPanel, BueroKalender, JosanWahl
**fait**: 10 fichiers modules écoutent Escape ; Bestaetigen, Tastenblatt, GlobalSearch l'écoutent sur `window` (pas sur l'élément) → deux dialogues empilés se ferment ensemble (LECTURE, non mesuré).

### [29]
**element**: Règle « le refus s'explique » (Wortlaut 162 / n°303 / n°310)
**ou**: src/lib/roles.js:762-765 ; App.jsx:19921-19925 (bandeau `ma-nurlesen role=status`) ; Bestaetigen.jsx:140-146 (title du bouton bloqué)
**fait**: Contrôles « masqués ou inertes, avec un mot qui dit pourquoi » ; appliqué par `title=` sur les boutons `disabled` et par un bandeau unique en haut de l'écran MA.

### [30]
**element**: Focus visible
**ou**: src/styles.js:108, 1217, 5690 (trois règles globales `:focus-visible` successives), 9438/9488/9509 (`--fokus`), 9638-9652 (bloc 8 ter : 7 sélecteurs remis), 11272, 12669, 19577 (mobbar/tabbar offset -2px), 19398 (.jw-knopf)
**fait**: La dernière règle globale (l.5690) gagne : `outline:2px solid C.prim;offset 2px;radius 8px` ; 5 contrôles avaient perdu tout repère clavier avant le 8 ter.

### [31]
**element**: Cibles 44 px
**ou**: src/styles.js:5622 (`--tap:44px`), 1607 (.m-x 44), 7211 (.iconbtn,.mini,.m-x), 9575 (.field .inp), 19392 (.jw-knopf) ; banc n411
**fait**: `var(--tap)` 403× styles.js + 63× couches ; `min-height:44px` littéral 171× ; croix des modales mesurée 27×26 en prod le 28.08 puis corrigée.

### [32]
**element**: Mouvement réduit
**ou**: src/styles.js:2059-2063 (garde globale `*{animation-duration:.001ms!important;transition-duration:.001ms!important}`) + ~22 blocs locaux (3894, 6569, 9795, 11294, 13924, 17055…, 20808) + 15 dans src/styles/*.js
**fait**: La garde globale existe depuis le début de la feuille ; les blocs locaux sont redondants mais inoffensifs.

### [33]
**element**: Contraste prouvé
**ou**: docs/DESIGN-PREMIUM.md:92-142 (§4 « rôles de couleur et leurs contrastes prouvés », table des 24 jetons avec ratios) ; bancs src/__tests__/design.kontrast-kopfzeile.test.js, v10.oeil-kontrast-verlauf.test.js, v10.oeil-theme-axe.test.js
**fait**: Ratios calculés jeton par jeton dans les deux thèmes ; aucune mesure de contraste sur les couleurs écrites en dur hors jetons (183 dégradés recensés §5).

### [34]
**element**: Bandes d'état (feedback persistant)
**ou**: src/components/OfflineLeiste.jsx (391 l), NetzBand.jsx (111), UnterwegsLeiste.jsx (346), PlanSpeicherWartet.jsx (35), LadeWache.jsx (32, spinner ≤10 s), SitzungsWache.jsx (134), LeseFehler.jsx (39), StartWache.jsx (30), sitzungswache.css.txt
**fait**: Huit bandeaux/gardes distincts, chacun avec sa classe et son z-index ; `sitzungswache.css.txt` est un fichier CSS « à coller dans src/styles.js » laissé dans components (5 règles correspondantes trouvées dans styles.js).

### [35]
**element**: Chargement
**ou**: grep aria-busy / skel
**fait**: `aria-busy` 25 ; `className="skel…"` 117 (squelettes) ; `role=status aria-label=Lädt` sur les squelettes (ex. MonatsAbschluss.jsx:249).

### [36]
**element**: Annulation et corbeille
**ou**: src/modules/papierkorb/components/PapierkorbAnsicht.jsx:1-135 ; logic.js:30-128 (`PAPIERKORB_GRUND`) ; repository.js ; App.jsx:12013 (bandeau « Rückgängig » duplication) ; UnbestaetigtBoard.jsx:522, 828 ; storage.js:1238
**fait**: Papierkorb = liste was/wer/wann/Grund + « Wiederherstellen » (Admin/GF) + « endgültig löschen » avec mot (QCM K12.8b) ; purge serveur 30 jours ; les undo locaux sont des cas isolés, jamais portés par le toast.

### [37]
**element**: Bancs touchant la dimension
**ou**: src/__tests__ : die-frage-ueber-dem-schleier, n194-zwei-fragen-eine-antwort, n340-zwei-fragen-eine-nummer, n411-das-kreuz-der-modale-unter-dem-daumen, v10.oeil-theme-axe, design.kontrast-kopfzeile, agenten-axe-r23-a7 ; wortlaut-459
**fait**: 164 fichiers de test citent Bestaetigen/lib/frage, 30 citent TOAST_MS/.toast, 17 focus-visible/outline, 37 aria-label, 53 44px/--tap (sur 4 332 fichiers *.test.*).

## mesures

### [1]
**quoi**: Appels frage( — total incl. bancs
**valeur**: 896 (App.jsx 88, modules 808 dont 457 dans des tests)
**commande**: grep -o 'frage(' -r src/legacy src/modules | wc -l

### [2]
**quoi**: Appels frage( — source seule (hors __tests__ et *.test.*)
**valeur**: 464 (App.jsx 88, modules 351, lib/components 25) ; `await frage(` 294
**commande**: find … | grep -v __tests__ | grep -v .test. | xargs grep -o 'frage('

### [3]
**quoi**: frage( dans des couches non-UI
**valeur**: 44 : kraftstoff/repository.js 16, kraftstoff/logic.js 9, ln/hooks.js 8, notifications/hooks.js 3, fuhrpark/logic.js 3, verwaltung/repository.js 2, koordination/logic.js 2, statistik/repository.js 1
**commande**: find src/modules -name repository.js -o -name logic.js -o -name hooks.js | xargs grep -c 'frage('

### [4]
**quoi**: frage avec gefahr:false / eingabe / okLabel Schließen (boîte d'info)
**valeur**: 79 / 179 / 15 (14 des 15 posent gefahr:false)
**commande**: grep -o 'gefahr:\s*false' ; grep -o 'eingabe:\s*{' ; grep -B4 okLabel Schließen

### [5]
**quoi**: Mots de sécurité (wort) dans la source
**valeur**: ≈8 : LÖSCHEN, SCHLIESSEN ×2, PURGIEREN, ERSETZEN, ⛔, « keine E-Mail », stId
**commande**: grep -ho 'wort:\s*"[^"]*"' (filtré des faux positifs)

### [6]
**quoi**: window.confirm / prompt / alert réels
**valeur**: 0 (seulement dans des commentaires)
**commande**: grep -rnE '^[^/]*\b(window\.)?(confirm|prompt|alert)\(' hors tests

### [7]
**quoi**: Appels toast( — source seule
**valeur**: 1 619 (App.jsx 383) ; typés : err 656, warn 309, ok 16, info 4 ; les autres = ok par défaut
**commande**: xargs grep -o 'toast(' | wc -l ; grep -oE 'toast\(…,\s*"(ok|warn|err|info)"\)'

### [8]
**quoi**: toast(e.message …) brut
**valeur**: 263 (`toast(e.message`/`toast(tt(e.message`) ; 341 avec e/err/fehler/ex
**commande**: grep -oE 'toast\((tt\()?e\.message'

### [9]
**quoi**: toast(schreibFehlerText…) / préfixe ✓ / préfixe ⏳
**valeur**: 14 / 109 / 2
**commande**: grep -o

### [10]
**quoi**: Durées des toasts
**valeur**: ok 2600 ms, warn 7000 ms, err 9000 ms
**commande**: App.jsx:3709

### [11]
**quoi**: toast passé par props
**valeur**: `toast={toast}` 48 (App.jsx) + 191 (modules) ; createContext toast : 0
**commande**: grep -o 'toast={toast}'

### [12]
**quoi**: Overlays className="modal-bg"
**valeur**: 31 (App.jsx 13, modules 15, components 3) ; modal-h 25, modal-b 75, m-actions 9, m-x 21 (13 sans aria-label), modal-weit 3, .sheet en JSX 0
**commande**: grep -o 'className="modal-bg' … ; grep -ho '<button[^>]*className="m-x"[^>]*>' | grep -vc aria-label

### [13]
**quoi**: Modales App.jsx : Escape / role=dialog
**valeur**: 0 des 13 avec Escape ; 4 des 13 avec role+aria-label ; `aria-modal` 14 dans toute la source
**commande**: boucle sed/grep sur les 13 lignes

### [14]
**quoi**: Pièges de focus
**valeur**: 1 (menu latéral App.jsx:4105-4118) ; `inert` DOM 0 ; autoFocus 0 App.jsx / 5 modules
**commande**: grep inert|FocusTrap|tabIndex={-1}|autoFocus

### [15]
**quoi**: Seuils @media max-width distincts dans styles.js
**valeur**: 12 (620px ×77, 430 ×70, 560 ×35, 820 ×33, 640 ×29, 1020 ×21, 390 ×15, 760 ×14, 600 ×9, 540 ×5, 420 ×5, 520 ×4) ; pour les modales : 520, 560, 640 + bloc l.5539
**commande**: grep -oE '@media ?\([^)]*max-width:[0-9]+px\)' | sort | uniq -c

### [16]
**quoi**: Valeurs z-index distinctes
**valeur**: 25 (41 … 10100)
**commande**: grep -oE 'z-index:[0-9]+' src/styles.js | sort -u

### [17]
**quoi**: Classes de champ
**valeur**: className="inp 165/841 ; lbl 93/383 ; .field 0/31 ; field-fehler 0/6 ; aria-invalid 0/5 ; <label 114/718 ; htmlFor 2/12 ; placeholder 89/252 (App.jsx/modules)
**commande**: grep -o / grep -ro

### [18]
**quoi**: Composants de champ
**valeur**: DatumFeld 24/106, MonatFeld 0/2, JosanWahl 46/258, ZahlFeld 9/52, TarifFeld 5/4, GeduldigesFeld 18/49, StabilesFeld 1/3, PassendesFeld 0/1
**commande**: grep -o '<DatumFeld' …

### [19]
**quoi**: Inputs natifs restants
**valeur**: type="number" 16/78 ; type="date" 0/2 ; type="time" 0/3 ; type="month" 1/5 ; <select 7 (App.jsx) + 4 (modules, exceptions optgroup, plafond du banc 4)
**commande**: grep -o 'type="number"' … ; grep -c '<select' src/legacy/App.jsx

### [20]
**quoi**: Sémantique de formulaire
**valeur**: <form 0/0 ; onSubmit 1 ; required 0/2 ; inputMode 74 ; autoComplete 9 ; enterKeyHint 0 ; aria-describedby 0 ; aria-errormessage 0 ; aria-required 0
**commande**: grep -ro

### [21]
**quoi**: <input sans aria-label ni id (approximation, ne tient pas compte du <label> enveloppant)
**valeur**: App.jsx 54/62 ; modules 159/161 ; textarea App.jsx 10/10
**commande**: grep -o '<input[^>]*>' | grep -v 'aria-label|id='

### [22]
**quoi**: Attributs aria-
**valeur**: App.jsx 135 (aria-label 82, aria-hidden 22, aria-pressed 11, aria-expanded 8, aria-selected 4, aria-controls 3, aria-live 1, aria-disabled 1, aria-current 1, aria-haspopup 1, aria-orientation 1) ; modules 853 ; components 82
**commande**: grep -o 'aria-[a-z]*' | sort | uniq -c

### [23]
**quoi**: role=
**valeur**: App.jsx : group 10, status 8, alert 6, tab 4, dialog 4, note 3, button 3, tablist 2… ; modules : alert 93, status 81, button 41, note 33, tab 30, group 30, dialog 23, tablist 16, listbox 7, img 7, option 5, textbox 4, combobox 4, alertdialog 1 (les role="mitarbeiter"/"chefin"… sont des props JS, pas du DOM)
**commande**: grep -o 'role="[a-z]*"' | sort | uniq -c

### [24]
**quoi**: aria-live explicite / aria-busy / squelettes
**valeur**: 4 (toasts + 3 tutoriel) / 25 / 117
**commande**: grep -rn 'aria-live' ; grep -ro 'aria-busy' ; grep -ro 'className="skel'

### [25]
**quoi**: focus-visible / outline:none
**valeur**: focus-visible 209 (styles.js) + 54 (couches) ; outline:none 29 + 11 ; 3 règles globales :focus-visible (l.108, 1217, 5690)
**commande**: grep -o

### [26]
**quoi**: Cibles tactiles
**valeur**: var(--tap) 403 + 63 ; min-height:44px littéral 171
**commande**: grep -o 'var(--tap)' ; grep -o 'min-height:44px'

### [27]
**quoi**: prefers-reduced-motion
**valeur**: 1 garde globale (l.2059) + ~22 blocs locaux styles.js + 15 dans couches
**commande**: grep -n prefers-reduced-motion

### [28]
**quoi**: Boutons disabled sans title (approx.)
**valeur**: App.jsx 18/33 ; modules 134/164 (sans title ni aria-label)
**commande**: grep -oE '<button[^>]*disabled[^>]*>' | grep -v title=

### [29]
**quoi**: Titres de section
**valeur**: h1 5/0, h2 1/15, h3 0/57, h4 2/95 (App.jsx/modules)
**commande**: grep -o '<h[1-4][ >]'

### [30]
**quoi**: title= dans App.jsx / style={{ en ligne
**valeur**: title= 300 ; style={{ 447 (App.jsx) + 958 (modules, max VerwaltungBereich 68, FuhrparkBereich 58, MaterialVerfolgung 41) + 57 (components) = 1 462
**commande**: grep -o 'style={{' | wc -l

### [31]
**quoi**: Messages en ligne
**valeur**: className="hint 102/568 ; empty 2/219 ; warn-gross 22
**commande**: grep -o

### [32]
**quoi**: sr-only / skip-link / lang
**valeur**: classe sr-only 0 ; skip-link 0 (fl-skip est l'onboarding) ; `<html lang="de" translate="no">`
**commande**: grep ; head index.html

### [33]
**quoi**: Formulaires les plus lourds dans une modale (fichiers modules à modal-b)
**valeur**: FuhrparkBereich 79 champs/55 lbl ; MaterialAktionSheet 23/13 ; MaterialMaBereich 19/11 ; BaustellenPostfach 18/10
**commande**: grep -o 'className="inp|<JosanWahl|<DatumFeld|<ZahlFeld' par fichier

### [34]
**quoi**: Bancs
**valeur**: 4 332 fichiers *.test.* ; 775 dans src/__tests__ ; 164 citent Bestaetigen/frage ; 30 TOAST_MS/.toast ; 53 44px/--tap
**commande**: find src -name '*.test.*' | wc -l ; grep -rl

## problemes

### [1]
**titre**: Les modales de App.jsx n'ont ni Escape, ni piège de focus, ni restitution du focus
**detail**: FAIT MESURÉ : 0 des 13 `modal-bg` d'App.jsx écoutent Escape ; 9/13 sans `role=dialog`/`aria-label` ; le seul piège Tab est celui du menu (App.jsx:4105). Tab sort de la modale vers la page voilée ; un lecteur d'écran n'est pas informé qu'un dialogue est ouvert (14 `aria-modal` sur 31 overlays). Rien n'indique de retour du focus au déclencheur à la fermeture (HYPOTHÈSE : aucune trace de `focus()` de restitution).
**gravite**: haute
**ou**: src/legacy/App.jsx:3207, 3607, 12228, 12237, 20456, 21190, 21206, 21984 ; src/components/Bestaetigen.jsx

### [2]
**titre**: Deux voies parallèles pour les écrans de confirmation/saisie : frage() vs modale ad hoc
**detail**: LECTURE : l'« Anfrage » Kraftstoff (App.jsx:20452) dit explicitement « remplace un frage() à champ libre : la maison ne sait pas mettre [un choix] » — chaque besoin au-delà de texte+mot (liste de choix, deux champs, date) force une modale manuelle sans Escape ni ARIA. 15 frage servent de boîte d'information (okLabel « Schließen ») avec le bouton d'annulation inutile et, par défaut, l'icône 🗑 rouge si l'appelant oublie `gefahr:false` (1 cas sur 15 détecté sans).
**gravite**: moyenne
**ou**: src/lib/frage.js ; src/legacy/App.jsx:20452-20480

### [3]
**titre**: Le pied d'actions n'est pas un composant : 9 .m-actions pour 31 modales
**detail**: FAIT MESURÉ : la plupart des modales posent `.btn-prim` directement dans `.modal-b` (`.modal-b .btn-prim{margin-top:14px}` l.892) ; le pied collant (l.9588), le dégradé (l.1309), la colonne mobile (l.5549) et le `column-reverse` (l.5394) ne s'appliquent donc qu'aux 9 qui ont `.m-actions`, et avec deux ordres contradictoires (column vs column-reverse selon le bloc gagnant).
**gravite**: moyenne
**ou**: src/styles.js:892, 1110, 1309, 5394, 5549, 9588

### [4]
**titre**: Quatre blocs @media différents gouvernent la modale au téléphone, avec !important
**detail**: FAIT MESURÉ : 520 px (l.3912 : feuille du bas, radius 20/20/0/0, 94vh), 560 px (l.5394 : 90dvh, m-actions column-reverse), bloc l.5539-5551 (width calc(100vw-16px)!important, radius 18, .modal-b défileur, m-actions column), 640 px (l.7159 : max-height min(90dvh,100svh-16px)). Entre 520 et 640 px la modale change trois fois de forme ; `.frage-box` porte sa largeur en dur (92vw) qu'il faut écraser.
**gravite**: moyenne
**ou**: src/styles.js:3912, 5394, 5539-5551, 7159, 7174

### [5]
**titre**: Toast : éphémère, non interactif, non fermable, erreurs en « polite »
**detail**: FAIT MESURÉ : `.toasts{pointer-events:none}` (l.171) → impossible de toucher, copier, prolonger ; un « err » de 9 s qui porte une phrase longue (fehlerKlartext ALLGEMEIN ≈ 110 car.) disparaît avant lecture lente ; `aria-live=polite` même pour les erreurs ; aucune limite de pile ; aucun bouton « Rückgängig » ; le type « info » (4 appels) n'a pas de CSS. 1 619 appels dont 656 err : le toast est le canal principal d'erreur de l'app.
**gravite**: haute
**ou**: src/legacy/App.jsx:1197-1199, 3304 ; src/styles.js:171-173

### [6]
**titre**: toast() et frage() descendent par props jusque dans les repositories
**detail**: FAIT MESURÉ : 239 `toast={toast}` ; 44 `frage(` dans des repository/logic/hooks (kraftstoff/repository.js 16). La couche données pose des questions UI et affiche des toasts : une refonte du système de dialogues doit garder ces signatures ou passer par un bus.
**gravite**: moyenne
**ou**: src/modules/kraftstoff/repository.js ; src/modules/ln/hooks.js ; src/lib/geld.js:567

### [7]
**titre**: Validation sans sémantique de formulaire
**detail**: FAIT MESURÉ : 0 `<form>`, 1 `onSubmit`, 0 `aria-describedby`/`aria-errormessage`/`aria-required`, 5 `aria-invalid`, 2 `required`. Entrée ne valide jamais, le navigateur ne connaît aucun champ requis, le message d'erreur n'est pas relié au champ pour un lecteur d'écran ; la règle « le refus s'explique » est portée par `title=` (invisible au toucher) sur ~45 % des boutons désactivés seulement (18/33 App.jsx, 134/164 modules sans title/aria-label).
**gravite**: haute
**ou**: src/legacy/App.jsx ; src/modules/**/*.jsx

### [8]
**titre**: La grammaire .field/.pflicht/.field-fehler existe mais n'est presque pas adoptée
**detail**: FAIT MESURÉ : 31 usages modules, 0 dans App.jsx, 6 `field-fehler` ; les 1 006 `.inp` et 476 `.lbl` restent posés à la main, souvent dans un `<label>` enveloppant (832) sans `htmlFor` (14). Le libellé `.lbl` est en majuscules xxs (l.159) : lisibilité faible pour un libellé long en allemand (LECTURE).
**gravite**: moyenne
**ou**: src/styles.js:159, 9573-9583

### [9]
**titre**: 94 `type="number"` subsistent après la création de ZahlFeld (défaut « 7,5 → 75 »)
**detail**: FAIT MESURÉ : 16 App.jsx + 78 modules. HYPOTHÈSE : une part sont des entiers (Menge, Anzahl) sans virgule, mais le défaut AUD-D09-301 n'est corrigé que là où ZahlFeld (61 usages) ou TarifFeld (9) a été posé.
**gravite**: moyenne
**ou**: src/components/ZahlFeld.jsx:1-12 ; grep type="number"

### [10]
**titre**: Wortlaut 459 : 11 <select> natifs encore rendus
**detail**: FAIT MESURÉ : 7 dans App.jsx (hors périmètre du banc, « conversion à part ») + 4 exceptions `optgroup` ; JosanWahl ne sait rendre ni `optgroup` ni `multiple`. Le panneau gris Android vu par Wilfrid peut encore apparaître sur ces 11 écrans.
**gravite**: moyenne
**ou**: src/legacy/App.jsx ; src/modules/ln/components/RechnungAbgleich.jsx:510 ; src/modules/material/components/MaterialVerfolgung.jsx:247, 965 ; MaterialAktionSheet.jsx

### [11]
**titre**: Boutons icône sans nom : la croix × des modales
**detail**: FAIT MESURÉ : 21 `.m-x`, 13 sans `aria-label` (dont Bestaetigen.jsx:79) ; le texte « × » passé dans `tt()` est lu « multiplication » par un lecteur d'écran. `.modal-x` (l.890) et `.m-x` (l.1607) coexistent, la première n'est posée nulle part.
**gravite**: basse
**ou**: src/components/Bestaetigen.jsx:79 ; src/styles.js:890, 1607

### [12]
**titre**: Trois règles globales :focus-visible et 40 outline:none
**detail**: FAIT MESURÉ : l.108, 1217, 5690 se recouvrent (la dernière gagne) ; 29+11 `outline:none` dont 5 avaient supprimé tout repère clavier jusqu'au bloc 8 ter (l.9638). Le relevé du 8 ter est écrit en commentaire, pas en banc (17 tests citent focus-visible/outline:none).
**gravite**: basse
**ou**: src/styles.js:108, 1217, 5690, 9638-9652

### [13]
**titre**: Hiérarchie de titres inversée
**detail**: FAIT MESURÉ : h4 97, h3 57, h2 16, h1 5 (dont 0 h1 dans les modules). Un lecteur d'écran qui navigue par titres trouve surtout des h4 sans h1/h2 parents (HYPOTHÈSE sur l'arbre réel, non rendu ici).
**gravite**: basse
**ou**: src/modules/**/*.jsx

### [14]
**titre**: 25 valeurs de z-index pour les surfaces superposées
**detail**: FAIT MESURÉ : 41→10100 ; la boîte frage a dû monter à 1100 le 30.09 parce que trois voiles la couvraient (Wortlaut 270 ④) ; les toasts montent à 10045 sous le pad de signature. Sans échelle nommée, chaque nouvelle surface rejoue le conflit.
**gravite**: moyenne
**ou**: src/styles.js:7171 (commentaire de la pile), 18036, 722, 9167 ; src/styles/signatur-quer.js:79

### [15]
**titre**: Huit bandeaux d'état indépendants et un fichier CSS orphelin
**detail**: FAIT MESURÉ : OfflineLeiste, NetzBand, UnterwegsLeiste, PlanSpeicherWartet, LadeWache, SitzungsWache, LeseFehler, StartWache — chacun sa classe, son emplacement, son z-index ; `src/components/sitzungswache.css.txt` est un CSS « à coller dans styles.js » laissé dans l'arbre.
**gravite**: basse
**ou**: src/components/*.jsx ; src/components/sitzungswache.css.txt

### [16]
**titre**: Escape écouté sur window par plusieurs dialogues
**detail**: LECTURE : Bestaetigen, Tastenblatt, GlobalSearch posent `window.addEventListener('keydown')`. Une frage ouverte au-dessus d'une recherche ou d'un tiroir ferme les deux d'un seul Échap (HYPOTHÈSE, non mesuré au navigateur).
**gravite**: basse
**ou**: src/components/Bestaetigen.jsx:58 ; src/modules/navigation/Tastenblatt.jsx:12 ; src/components/GlobalSearch.jsx:40

### [17]
**titre**: 1 462 `style={{` en ligne, dont la couleur de danger de la boîte frage
**detail**: FAIT MESURÉ : Bestaetigen.jsx écrit `C.red` en ligne 2× (icône, bouton) au lieu de `--st-gefahr` ; VerwaltungBereich 68, FuhrparkBereich 58 styles en ligne : le thème sombre et une refonte des jetons ne les atteignent pas.
**gravite**: moyenne
**ou**: src/components/Bestaetigen.jsx:76, 139 ; src/modules/verwaltung/components/VerwaltungBereich.jsx

## opportunites

### [1]
**titre**: Un composant Dialog unique (role, aria-modal, Escape, piège Tab, restitution du focus, inert du fond) sous les 31 modal-bg
**detail**: Généraliser ce que Bestaetigen et le menu (App.jsx:4105) font déjà : un `<Dialog titel onClose taille>` qui rend `.modal-bg/.modal/.modal-h/.m-x[aria-label]/.modal-b/.m-actions`, écoute Escape sur l'élément (pas window), piège Tab avec la NodeList relue (code existant), rend le focus au déclencheur, pose `inert` sur `#root` restant. Les 31 usages gardent leurs classes : zéro changement de CSS, les bancs qui lisent `modal-bg`/`m-x` restent verts (n411).
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert n°411 (croix sous le pouce), Wortlaut 270 ④ (la question au-dessus du voile), Wortlaut 28 (confirmation lisible) ; ne touche aucun menu (n°60).

### [2]
**titre**: Étendre frage() d'un mode « auswahl » (liste JosanWahl) et « felder » (2-3 champs typés) pour absorber les modales ad hoc
**detail**: Le contrat `{ok,text}` reste ; on ajoute `{ok, wahl}` / `{ok, werte}`. Les modales manuelles comme l'Anfrage Kraftstoff (App.jsx:20456), lnForm (21190), prob (21206) redeviennent des appels `await frage()` avec Escape/ARIA gratuits. Ajouter aussi `art:'info'` qui masque Abbrechen et force gefahr=false (les 15 « Schließen »).
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Prolonge le choix du 10.08 (une seule boîte de la maison) et n°124 (prompt avec défaut) ; Wortlaut 459 (JosanWahl dans la boîte, jamais select natif).

### [3]
**titre**: Toast v2 : fermable, pausable au survol/toucher, action « Rückgängig », erreurs assertives, pile bornée
**detail**: Retirer `pointer-events:none` sur `.toast` (garder sur `.toasts`), ajouter un × et une action facultative (`toast(msg,'ok',{aktion:{label,onClick}})`), `aria-live=assertive`/`role=alert` pour err, 3 toasts max avec regroupement, durée err proportionnelle à la longueur ; `.toast.info` manquante. Signature rétro-compatible : les 1 619 appels ne changent pas. Prévoir une « Diagnose » qui liste les derniers toasts (letzteRohfehler existe déjà).
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: AUD-D09-304 (⏳ vide la pile) conservé ; EXT-11 (jamais sur Senden ni sur la tabbar) à garder par banc ; G7 fehlerKlartext inchangé.

### [4]
**titre**: Déplacer les erreurs de formulaire du toast vers l'inline (champ + .field-fehler + aria-describedby)
**detail**: Un `<Feld label pflicht fehler hinweis>` qui rend `.field/.lbl/.pflicht/.inp/.field-fehler` avec `id`/`htmlFor`/`aria-describedby`/`aria-invalid`/`aria-required`, et un `<Formular onSubmit>` natif pour que Entrée valide et que le bouton bloqué explique sous le champ et non seulement en `title`. Adoption progressive : d'abord les 4 modales lourdes (Fuhrpark 79 champs, MaterialAktionSheet, MaterialMaBereich, BaustellenPostfach).
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Wortlaut 162 / n°303 / n°310 « avec un mot qui dit pourquoi » (le mot devient visible au toucher) ; Wortlaut 249 (GeduldigesFeld : ne juger qu'une valeur complète) ; n°19 « un motif que l'on peut sauter n'est pas un motif ».

### [5]
**titre**: Unifier les seuils mobiles des modales en UN bloc (feuille du bas) et un pied d'actions obligatoire
**detail**: Remplacer les blocs 3912/5394/5539/7159 par une règle à un seul seuil (ex. 640 px, celui des couches récentes), supprimer le `!important` en sortant la largeur en ligne de `.frage-box`, imposer `.m-actions` dans le Dialog (ordre Annuler/Confirmer identique partout, column sur mobile, sticky avec safe-area). Banc : « toute modale a un .m-actions ».
**cout**: petit
**risque_regression**: moyen
**respecte_wortlaut**: EXT-11 28.10 (bancs ext11 1 et 2 : largeur à 768 px, toast hors du bouton Senden) à rejouer ; n°411.

### [6]
**titre**: Finir Wortlaut 459 : les 7 <select> d'App.jsx et un JosanWahl avec groupes
**detail**: Ajouter `optgroup` à JosanWahl (en-têtes non sélectionnables `role=presentation` dans le listbox) pour lever les 4 exceptions, convertir les 7 d'App.jsx, abaisser le PLAFOND du banc à 0 et retirer `HORS_PERIMETRE`.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Wortlaut 459 « Partt dans l app ou c est comme ca doit etre rapidement corriger » ; Wortlaut 511 (feuille en portail).

### [7]
**titre**: Remplacer les 94 type="number" restants par ZahlFeld (décimaux) ou un GanzzahlFeld (entiers, inputMode=numeric)
**detail**: Inventaire par champ (Menge/Anzahl → entier ; €, l, h, km → ZahlFeld). Le contrat `e.target.value` est conservé par ZahlFeld, les gestionnaires ne changent pas.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: AUD-D09-301 / AUD-D10-301 (« 7,5 » → 75) ; EXT-08 TarifFeld.

### [8]
**titre**: Échelle de z-index nommée (jetons --z-*) en 8 paliers
**detail**: `--z-bande, --z-side, --z-voile, --z-modal, --z-tiroir, --z-frage, --z-toast, --z-pad` à poser dans tokens.js ; chaque règle existante remplace son nombre par le jeton ; un banc vérifie l'ordre (frage > tout voile de contenu ; toast > modal ; pad > toast). Supprime la classe de défauts Wortlaut 270 ④.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Wortlaut 270 ④ (la question derrière le voile) ; B-04 v3 signatur-quer (toasts au-dessus du pad).

### [9]
**titre**: Un seul bandeau d'état (Statusleiste) avec une file de messages priorisés
**detail**: Fusionner OfflineLeiste, NetzBand, PlanSpeicherWartet, SitzungsWache, UnterwegsLeiste dans une barre unique en haut (slot + priorité + `role=status`), chaque module publiant son état ; les textes et les clauses (25 min de session, vérité du réseau) restent. Intégrer `sitzungswache.css.txt` ou le supprimer.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Clause 07.10.2026 (session 25 min, dernière minute avertit) ; n°165/n°57 (le câble ne blâme personne) ; les bancs ext/L6 de la Sakra-Mappe.

### [10]
**titre**: Nommer les boutons icône et unifier .modal-x/.m-x
**detail**: `aria-label={tt('Schließen')}` sur les 13 `.m-x` sans nom (Bestaetigen inclus), remplacer le glyphe « × » texte par un LinienIcon `aria-hidden` ; supprimer `.modal-x` morte. Banc : aucun `<button>` dont le seul contenu est un glyphe sans aria-label/title.
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: n°411 ; défaut n°55 (le bouton explique la bonne raison).

### [11]
**titre**: Nettoyer le focus : une règle globale :focus-visible, zéro outline:none sans remise
**detail**: Garder l.5690 (`--fokus`), retirer l.108 et l.1217, convertir les 40 `outline:none` en `:focus-visible` avec l'anneau `--ring` ; transformer le relevé du bloc 8 ter en banc (« toute règle outline:none a sa remise »).
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: Bloc 8 ter (29.09) : « c'est la cascade qui tranche, pas la chance ».

### [12]
**titre**: Raccourcis dans les dialogues et sur les écrans : Ctrl/⌘+Entrée valide, Échap annule, J/K dans les listes
**detail**: Le `Dialog` et `frage()` acceptent Ctrl+Entrée (jamais Entrée seule : focus initial sur Abbrechen conservé) ; `tasten.js` reste la seule autorité (ajouter l'action « bestaetigen »). Afficher les raccourcis dans Tastenblatt.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Clause 407 / 417 7A « le jeu court » : aucun raccourci ne remplace un geste ; Bestaetigen : « une pression sur Entrée par réflexe ne doit rien détruire ».

### [13]
**titre**: Undo systémique via Papierkorb + toast « Rückgängig »
**detail**: Chaque geste qui passe par le Papierkorb (In den Papierkorb, Entfernen) émet un toast ok avec action « Rückgängig » → `papierkorbWiederherstellen(id)` ; les frage « gefahr » sans mot pourraient alors devenir des gestes directs + undo pour les actes réparables, en gardant la frage+mot pour l'irréversible (LÖSCHEN, PURGIEREN, endgültig).
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Wortlaut 28 exige un message avant le löschen d'un Schicht : à garder tel quel ; QCM K12.8b (endgültig réservé, avec mot) ; EXT-21 « c'est un hotfix » (le Papierkorb reste simple).

### [14]
**titre**: Jetonner les 1 462 styles en ligne les plus répétés (couleurs et espacements)
**detail**: Commencer par Bestaetigen (`C.red` → `var(--st-gefahr)`), puis les 4 fichiers à >38 styles en ligne ; un banc plafonne `style={{` par fichier.
**cout**: grand
**risque_regression**: faible
**respecte_wortlaut**: DESIGN-PREMIUM §5 règle 1 (« une couleur écrite en dur doit venir d'un jeton »).

## contraintes
- Contrat de `frage()` : promesse booléenne, ou `{ok,text}` si `eingabe` ; jamais résolue sans hôte ; un seul hôte à la racine ; `key={__nr}` et retrait par identité (bancs n194, n340, BUGS-947 S007-3/S008-4, die-frage-ueber-dem-schleier) — 164 fichiers de test lisent Bestaetigen/frage.
- Bestaetigen : focus initial sur ANNULER (jamais le rouge), Échap = annuler, bouton dangereux à droite ; mode `geheimnis` sans fermeture par Échap/voile ; bouton bloqué avec `title` qui nomme ce qui manque (défaut n°55) ; `labelZusatz` (pas de « (optional) (optional) ») ; `.frage-bg` au-dessus de tout voile de contenu (z 1100, Wortlaut 270 ④) et sous le tiroir téléphone (8500+).
- Toast : `TOAST_MS` exporté (banc konf2-s37 épingle `toastText` mot pour mot, App.jsx:3688) ; un message « ⏳ » vide la pile (AUD-D09-304) ; jamais sur la tabbar MA ni sur le bouton Senden d'une modale (EXT-11, bancs ext11 1-2) ; au-dessus du pad de signature (B-04 v3) ; `fehlerKlartext` reste l'unique point de traduction et garde le rohtext en console/letzteRohfehler.
- Wortlaut 459 : le banc `wortlaut-459-keine-nativen-listen` ne tolère que 4 `<select>` natifs nommés (optgroup) hors App.jsx ; toute balise neuve rougit ; JosanWahl doit garder l'API exacte d'un `<select>` (`value`, `onChange` → `{target:{value}}`, `<option>` enfants, tous les props passés) et le portail fixe (Wortlaut 511).
- DatumFeld/MonatFeld/ZahlFeld/TarifFeld/GeduldigesFeld/StabilesFeld : ne remplacent pas l'input natif, conservent `value`/`onChange(e)`/`e.target.value` ISO ou forme JS ; GeduldigesFeld ne juge jamais pendant la frappe (Wortlaut 249) ; StabilesFeld garde la valeur locale contre l'écho temps réel (24.07, n°423).
- n°411 : `.m-x` ≥ 44×44 et glyphe centré (banc lit la règle `.m-x{` en début de ligne de styles.js) ; `--tap:44px` ; les sondes « chrome-handy-daumen » mesurent en production à 375 px.
- Wortlaut 162 / n°303 / n°310 : en vue empruntée (nurLesen) les contrôles sont masqués ou inertes « avec un mot qui dit pourquoi » ; le bandeau `ma-nurlesen role=status` d'App.jsx:19921 doit rester.
- Clause 407 / 417 7A : `lib/navigation/tasten.js` est la seule autorité des raccourcis ; aucun ne part depuis un champ ; aucun ne remplace un geste ; Tastenblatt ne montre que les écrans du profil.
- Les `data-anker=` et `data-testid=` posés sur modales, boutons et messages sont lus par les bancs et les sondes : à conserver à l'identique lors de tout remplacement de composant.
- Les textes des dialogues sont la clé i18n (`tt(...)`) : ne pas changer un libellé sans sa clé (dette de traduction, Q24 Wilfrid 03.09 : « le plafond de dette compte ce qui est DÛ »).
- Les menus sont sacrés (n°60) : un système de dialogues ne retire ni ne renomme aucune entrée ; DossierSchirm ne doit recevoir aucun bouton « clôturer » (§8.3).
- PhaseCTor doit rester minuscule et toujours monté (abonnement avant le premier clic) ; PhaseCSchirme chargé à la demande.
- Papierkorb : liste simple sans filtre (Inhaber « c'est un hotfix »), Wiederherstellen Admin/GF, suppression définitive réservée et avec mot (QCM K12.8b), purge serveur 30 jours.
- Garde globale `prefers-reduced-motion` (styles.js:2059) et les contrastes de la table DESIGN-PREMIUM §4 (bancs v10.oeil-*) sont des acquis à ne pas dégrader.

## citations_proprietaire

### [1]
**mot_pour_mot**: lorsqu'on clique sur un schicht (sa miniature) pour le löschen on doit avoir un message pour se rassurer ; s'il clique sur ok ça se löschen
**ou**: src/components/Bestaetigen.jsx:4-6
**date**: 25.07 (Wortlaut 28)
**statut**: appliqué : boîte Bestaetigen, 464 frage() dans la source

### [2]
**mot_pour_mot**: Partt dans l app ou c est comme ca doit etre rapidement corriger
**ou**: src/modules/gemeinsam/JosanWahl.jsx:1-2, 9-10 ; src/__tests__/wortlaut-459-keine-nativen-listen.test.js:5-6
**date**: Wortlaut 459
**statut**: en cours : 4 exceptions optgroup + 7 <select> dans App.jsx

### [3]
**mot_pour_mot**: C trop moche ca
**ou**: src/modules/gemeinsam/JosanWahl.jsx:8
**date**: Wortlaut 459
**statut**: appliqué (JosanWahl)

### [4]
**mot_pour_mot**: ici beuague je ne peux pas selectionner le chantier pour le LN-vorbereitung
**ou**: src/modules/gemeinsam/JosanWahl.jsx:38-39
**date**: 08.10.2026 15 h 12 (Wortlaut 511)
**statut**: appliqué : feuille en portail fixe

### [5]
**mot_pour_mot**: quand on veut ecrire un nom au spalte abgerechnet als ca met directement l erreur.. au lieu d attendre que l on finisse d ecrirele nom et que ca propose le dit nom sur sa liste deroulante..
**ou**: src/components/GeduldigesFeld.jsx:4-7
**date**: 29.09.2026 (Wortlaut 249)
**statut**: appliqué (GeduldigesFeld, 67 usages)

### [6]
**mot_pour_mot**: et il ya bcp derreur de ce genre dans le planning et dans tout l app..ces erreurs doivent etre toutes corriger
**ou**: src/components/GeduldigesFeld.jsx:8-9
**date**: 29.09.2026 (Wortlaut 249)
**statut**: principe général : validation seulement sur valeur complète

### [7]
**mot_pour_mot**: quand on veut mettre la date dans l'app, le tt.mm.jjjj je trouve ça trop bizarre — rends ça plus premium et plus harmonieux partout où il y a des dates
**ou**: src/components/DatumFeld.jsx:4-6
**date**: 04.09.2026
**statut**: appliqué (DatumFeld 130 usages ; 2 type=date natifs restent dans modules)

### [8]
**mot_pour_mot**: quand on ecrit le nom du baustelle ou son adresse il ya des bug .. les ecriture beugent
**ou**: src/components/StabilesFeld.jsx:3-4
**date**: 24.07
**statut**: appliqué (StabilesFeld, GeduldigesFeld)

### [9]
**mot_pour_mot**: la vue empruntée est une vue de LECTURE. Aucun contrôle n'y écrit un fait au nom du salarié.
**ou**: src/lib/roles.js:762-763
**date**: Wortlaut 162 (réponse à Q7)
**statut**: appliqué ; contrôles « masqués ou inertes, avec un mot qui dit pourquoi » (roles.js:764-765, App.jsx:19921)

### [10]
**mot_pour_mot**: s'applique PLEINEMENT … croix de fermeture … partout, à toutes les largeurs
**ou**: src/__tests__/n411-das-kreuz-der-modale-unter-dem-daumen.test.js:6-8
**date**: 28.08 (défaut n°411, K-0200)
**statut**: appliqué : .m-x 44×44 (styles.js:1607)

### [11]
**mot_pour_mot**: c'est un hotfix
**ou**: src/modules/papierkorb/components/PapierkorbAnsicht.jsx:4
**date**: 28.10.2026 12:16Z (EXT-21, Inhaber)
**statut**: appliqué : vue Papierkorb minimale

### [12]
**mot_pour_mot**: bouton « Supprimer définitivement » réservé à l[…]
**ou**: src/modules/papierkorb/components/PapierkorbAnsicht.jsx:30 (ligne tronquée dans la source lue)
**date**: 30.10.2026 (QCM K12.8b, Inhaber)
**statut**: appliqué : darfPapierkorbEndgueltigLoeschen + mot de sécurité

### [13]
**mot_pour_mot**: le plafond de dette compte ce qui est DÛ
**ou**: src/lib/sessionMeldungen.js:29-30
**date**: 03.09.2026 (Q24)
**statut**: appliqué : les 3 phrases d'erreur de connexion dans tt()

### [14]
**mot_pour_mot**: [clause] la session se ferme après vingt-cinq minutes sans un geste, et la dernière minute avertit
**ou**: src/components/sitzungswache.css.txt:4-5 (paraphrase du fichier, pas de guillemets dans la source)
**date**: 07.10.2026
**statut**: appliqué (SitzungsWache)

### [15]
**mot_pour_mot**: Un clic ouvre le tiroir de l'assistant avec le contexte de l'écran déjà chargé (la semaine affichée, la personne ouverte, le mois en cours). On ne va plus chercher l'assistant en fin de menu : il est là où l'on travaille.
**ou**: src/modules/smart/components/JosanTiroir.jsx:3-6 (concept V5 SMART V2 §2.1, Wortlaut 455 lot C)
**date**: 08.10.2026
**statut**: appliqué (JosanTiroir)