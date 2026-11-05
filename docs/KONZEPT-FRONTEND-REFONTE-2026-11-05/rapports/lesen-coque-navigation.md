**dimension**: Coque (shell) et navigation de la Disposition — bureau et téléphone
**resume**: FAIT MESURÉ : la coque de la Disposition est rendue en ligne dans src/legacy/App.jsx (l.5236 `<div className="shell">` à l.6216), un grid `var(--side-w) 1fr` (styles.js:205 ; --side-w 280 px, --side-w-eng 236 px sous 1020 px, --side-w-max 320 px pour le tiroir, tokens.js:49-51). Au-dessus de 1020 px : barre latérale navy collante (styles.js:230) ; de 0 à 1020 px la barre devient un tiroir ouvert par ☰ (styles.js:1800-1802, 5458) avec voile `.side-ov.side-schleier` et piège de focus (App.jsx:4051-4076) ; la barre du pouce `.mobbar` n'existe qu'à ≤430 px (styles.js:9804/9830, 11301/11314, 12678). Le modèle de navigation a TROIS niveaux : (1) la barre latérale ne montre plus que les 18 « Zentralen/Ressorts » (zentralen.js ZENTRALEN=18, 70 glieder ; NAVG=20 groupes/68 écrans, App.jsx:3426-3445) — les en-têtes de groupe et les écrans non-« kopf » sont masqués par CSS seulement (menueZentralen.js:12-13, 56-57), le DOM garde les 68 boutons (n°60) ; (2) la bande `<ZentraleBand>` montée une fois en tête de .content (App.jsx:5683) rend le Ressort courant (titre, phrase, N cartes « Module ») et appelle `go(view)` ; elle est une scène navy/or de ~240 px au bureau (zentraleV2.js:29 padding 32px, gap 24px, tuile 56px, cartes min-height 64px) et ~150 px au téléphone (≤640 : padding 16, tuile 36, pastilles 44) ; pour 7 écrans qui portent déjà leur propre Kopf (EIGENER_KOPF, zentralen.js:242) elle se réduit à une rangée de pastilles `[data-kompakt]` (zentraleV2.js:110-125) ; (3) dans l'écran : onglets `.seg` (3 dans App.jsx dont df-volet/abw-volet, 2 role=tablist) et `.seg2` (13 dans App.jsx, 32 occurrences dans 21 fichiers de modules, 15 role=tablist), plus les Bereiche en cartes (ModulKopf/ModulBereiche utilisés par 9 fichiers). Le compte de boutons VISIBLES dans la barre va de 8 (statistiker, projektmanager, material) à 18 (master, chefin, qm) pour 16 à 68 écrans autorisés (DISPO_ALLOW, roles.js:198-540, calculé par node). La barre du téléphone : `mobbarAnsichten` (menue.js) choisit anzahl=2 à ≤430 px (App.jsx:4232, 4258) = l'écran courant + la première entrée de NAVS (Lage sans usage mesuré) + « Mehr » ☰ ; comme la barre n'est rendue qu'à ≤430 px, la variante à 3 n'apparaît jamais. La barre du haut (`.mainbar`, App.jsx:5494-5578) porte ☰, le titre (passe à la ligne, clause 270 ③), le WeekPicker pour 9 vues (WOCHEN_SICHTEN), puis 7 gardiens invisibles (rendent null), TutorialAnstoss (drapeau fermé), DispoTeamKopf (présence, `.mbt`), la cloche NotificationBell, la loupe (LinienIcon suche), thème et mot de passe (`m-dup`, dupliqués du pied du tiroir), Abmelden (I.logout). Fil d'Ariane `<NavFaden>` (App.jsx:5583) : Groupe › Écran › KW › Objet, avec étoile favori et « Link kopieren » 🔗 ; au téléphone il se réduit à un bouton « ‹ parent » (styles.js:18838-18842). Favoris (max 7, merkliste.js) rendus en tête de la barre comme groupe FAVORITEN (App.jsx:5283-5293) — LECTURE : son en-tête `.side-grp-h` est masqué par la règle générale de menueZentralen.js:56 (aucune exception `nav-fav`), donc les favoris apparaissent comme des lignes ★ sans titre. Adresse URL : `/view/kwNN-AAAA/objet` (adresse.js:100-131) lue au boot et au popstate (App.jsx:4947-4953), écrite par ortSchreiben (4956-4960). Palette : Ctrl+K ouvre GlobalSearch (modale 640 px, favoris/récents puis résultats, « Josan fragen » en repli), « / » champ local, « ? » Tastenblatt, « g » + l/w/a/e/d/m (tasten.js). Doublon de coque : src/modules/schale/ (P3, 29.09) contient Mobbar.jsx, SeitenGruppe.jsx, SchirmKopf.jsx, mobbar.js, gruppen.js — MESURÉ : aucun fichier de src/ n'importe ces composants (App.jsx:525 n'importe que wochenziel, startadressen, ZeitumstellungHinweis, mitteilung-themen) ; c'est du code mort doublant la coque inline. kopfPremium.js (05.11) et wochenplanPremium.js sont importés par breiteFein.js:43,45 mais NON concaténés (BREITE_FEIN_CSS = CSS_SWEEP + TUTORIAL_SEITE seulement) : débranchés sur refus du propriétaire. CSS : 110 règles commençant par `.side` dans styles.js (245 mentions) + 46 dans menueZentralen.js ; 61 `.mainbar` ; 34 `.mobbar` ; 89 `.shell` + 144 dans zentraleV2 + 75 dans hautDeGamme ; `.mainbar` redéfini 7 fois (205→3583), `.side-nav button` 4 fois, `.mainbar-t` 7 fois ; 22 `!important` dans des règles `.side*`, 15 reprises `[data-theme=dark]` pour side/mainbar/mobbar. Icônes : trois systèmes coexistent — `I.*` (SVG, App.jsx:830), `LinienIcon` (SVG, 56 noms, LinienIcon.jsx), et 16 glyphes Unicode/emoji dans le JSX de la coque (✕ ★ ▲ ▸ ▾ ☑ ☐ ☰×2 🔗 🗓 ➕ ✅ 🕐×2 👥), plus les `ic` emoji des Zentralen (zentralen.js) et DROLE_IC emoji (roles.js:61) sur la ProfilWahl.

## inventaire

### [1]
**element**: Racine de la coque `.shell` + hôte PhaseCTor
**ou**: src/legacy/App.jsx:5236-5264
**fait**: Un seul `<div className="shell">` ; PhaseCTor monté au premier enfant car `.shell` ne porte ni transform ni filter (n°301/438).

### [2]
**element**: Barre latérale `<aside class=side>` (tiroir ≤1020 px)
**ou**: src/legacy/App.jsx:5267-5469 ; styles.js:230, 1800-1802, 5458
**fait**: side-brand (LogoChip h=44, bouton ✕), nav#side-nav (tut-tor, FAVORITEN, groupes NAVS, side-ordnung, MaViewSwitch admin), side-foot (thème/taille/mot de passe, police JosanWahl, Profil wechseln, WarteschlangeFuss/Abmelden). Focus piégé et Échap : App.jsx:4051-4076.

### [3]
**element**: Entrée Tutorial `tut-tor`
**ou**: src/legacy/App.jsx:5273-5276 ; menueZentralen.js:71-72 ; styles.js:17104
**fait**: Wortlaut 346/364/372 : en haut pour chaque profil, forme d'une entrée de menu (LinienIcon hut, or).

### [4]
**element**: Groupe FAVORITEN
**ou**: src/legacy/App.jsx:5283-5293 ; lib/navigation/merkliste.js (MAX_FAVORITEN=7, MAX_ZULETZT=8, clé localStorage josan:navigation)
**fait**: Copies d'adresses, ★ + titre, bouton ▲ « Nach oben » ; ouvert par ortOeffnen(pfad). L'en-tête `.side-grp-h.nav-fav-kopf` tombe sous `.side .side-nav .side-grp:not(.mvs-grp):not(.zu)>.side-grp-h{display:none}` (menueZentralen.js:56) — LECTURE, pas d'exception trouvée (grep nav-fav → styles.js:18857-18861 seulement).

### [5]
**element**: Groupes NAVS / GemerkterTeil
**ou**: src/legacy/App.jsx:5294-5355
**fait**: Par groupe : en-tête bouton (aria-expanded, compteur grp-alert, caret ›), cadenas `side-grp-pin` ▸/▾ (repli mémorisé par appareil, lib/menue.js menueZuSchalten), items avec data-view/data-anker/data-zentrale/data-zentrale-kopf, icône (LinienIcon zk.linie si kopf, sinon `ic` de NAVG), `.side-zentrale` = titre du Ressort, badge compteur.

### [6]
**element**: NAVG (menu de code, 20 groupes, 68 écrans)
**ou**: src/legacy/App.jsx:3426-3445
**fait**: Ordre du code ; NAV = NAVG filtré par allow (App.jsx:4034) ; NAVS = NAV réordonné par usage (gruppenOrdnen, menue.js) si `nachNutzung` (défaut true, MENUE_STANDARD).

### [7]
**element**: ZENTRALEN (18 ressorts, 70 glieder, `ersatz`/`leitung`/`einzeln`/`band:false`)
**ou**: src/modules/gemeinsam/zentralen.js:1-170 ; fonctions zentraleVon/zentraleSicht/zentraleBand/menueZentrale l.172-262
**fait**: Chaque écran a une Zentrale principale (test zentralen.test.js) ; `einzeln`=7 ressorts à un seul écran (Kraftstoff, Unterkunft, Fahrgemeinschaft, Projekte, LN, Mein Konto) sans bande ; `material` band:false ; Berichte/Meine Aufgaben en `ersatz` (Koordination pour Leitung, Protokoll pour les autres).

### [8]
**element**: Bande ZentraleBand
**ou**: src/modules/gemeinsam/ZentraleBand.jsx ; monté App.jsx:5683 et pour Mein Konto App.jsx:17975 (kontoBand)
**fait**: `<section class=zentrale>` : tuile LinienIcon 24, « Ressort · N Module », h2 titre, phrase, nav de cartes `.zentrale-glied` (icône `g.ikone` du menu = I.* SVG, titre, sous-phrase 2 lignes) ; carte active dorée, cursor default ; `data-kompakt` pour EIGENER_KOPF [lage,msgs,ln,fuel,unterkunft,material,matverfolgung].

### [9]
**element**: Styles de la bande / Köpfe (ordre de la chaîne)
**ou**: src/styles/qualitaet.js:178 ; modulPremium.js:84-91 (base .zentrale) ; zentraleV2.js (navy/or, 192 l.) ; kopfPremium.js (débranché, breiteFein.js:43 import sans usage)
**fait**: Chaîne : …MODUL_PREMIUM → MENUE_ZENTRALEN → DUNKEL → … → ZENTRALE_V2 → … → BREITE_FEIN (dernier). KOPF_PREMIUM_CSS et WOCHENPLAN_PREMIUM_CSS importés mais absents de BREITE_FEIN_CSS (`${CSS_SWEEP_0411_CSS}${TUTORIAL_SEITE_CSS}` breiteFein.js:54) : code mort volontaire (« le propriétaire ne l'a pas retenu »).

### [10]
**element**: Menu par Zentralen (CSS)
**ou**: src/styles/menueZentralen.js:12-16, 50-73
**fait**: Masque les boutons non-kopf et le libellé d'origine ; montre `.side-zentrale` ; masque en-têtes de groupe et cadenas (sauf .mvs-grp) ; pied en trois lignes ; entrées 42 px min, tuile SVG 32 px, police fs-md.

### [11]
**element**: Barre du haut `.mainbar`
**ou**: src/legacy/App.jsx:5494-5578 ; styles.js:289, 1270, 3398, 3583, 6409, 1807 (≤1020 : sticky z-index 40, wrap), 3631 (≤820 : padding 12px 14px)
**fait**: ☰ `.burger` (44 px, affiché ≤1020), `.mainbar-t` titre (white-space:normal + min-width 18ch ≤1020, styles.js:1825), WeekPicker si view ∈ 9 WOCHEN_SICHTEN et week, `.mainbar-tools` : TutorialAnstoss, MaterialWaechter, FuhrparkWaechter, NotifyAbweisung, KraftstoffWaechter, AbwesenheitWaechter, UnterkunftWaechter, KoordinationWaechter (tous rendent null), DispoTeamKopf (.mbt présence, badge online), NotificationBell (.nbell), loupe (.mbt LinienIcon suche), thème et mot de passe (.mbt.m-dup), Abmelden (I.logout). Pas de sélecteur de langue visible dans ce rendu (mbt-lang cité dans commentaires et CSS 1832 seulement).

### [12]
**element**: WeekPicker
**ou**: src/legacy/App.jsx:3402-3414 ; styles.js:292-295, 7032
**fait**: ‹ JosanWahl(select des semaines) › ; archivAbrufen aux bords.

### [13]
**element**: Fil d'Ariane NavFaden
**ou**: src/modules/navigation/NavFaden.jsx ; lib/navigation/faden.js ; App.jsx:4981-4997, 5583 ; styles.js:18821-18853 ; hautDeGamme.js (.shell .nav-faden*)
**fait**: Teile : gruppe › schirm › woche (KW) › sache (dossier/kasten/akte/person/datencenter) ; clic groupe = setOpenGrp + ouvre le tiroir ≤1020 (App.jsx:4990-4992) ; ≤640 px : liste masquée, bouton ‹ parent 44 px, étoile et 🔗 sans mot.

### [14]
**element**: Adresse URL
**ou**: src/lib/navigation/adresse.js:100-131 (adresseBauen/adresseLesen), WOCHEN_SICHTEN l.3 ; App.jsx:4788-4797 (ortObjekt), 4947-4960 (boot, popstate, ortSchreiben), 4961 (linkKopieren)
**fait**: Forme `/view[/kwNN-AAAA][/kasten-N|akte-kw-N|dossier-h|person-h|dossiers-stapel|dc-…]` ; deep-links legacy `?mat=&unit=` et `?fz=` consommés puis effacés (App.jsx:4216-4228).

### [15]
**element**: Palette / raccourcis
**ou**: src/lib/navigation/tasten.js ; App.jsx:5017-5032 ; modules/navigation/Tastenblatt.jsx ; components/GlobalSearch.jsx
**fait**: Ctrl/Cmd+K loupe (ouverture gérée ailleurs : App.jsx:5020 ignore « lupe » — LECTURE : l'ouverture réelle vient d'un autre écouteur, non localisé ici), Alt←/→ historique, `/` focus .fsearch input sinon loupe, `?` Tastenblatt, `g`+l/w/a/e/d/m (fenêtre 1,5 s). GlobalSearch : modale 640 px/94vw, favoris ★ puis Zuletzt ↺ avant 2 caractères, résultats team-pill avec ↑/↓/Enter, repli « Josan fragen ».

### [16]
**element**: go() / oeffneZiel()
**ou**: src/legacy/App.jsx:4690-4704, 4731-4743
**fait**: go vérifie rechtNochDa() et allow, setView + tabZiel + anker ; refus = toast + logEreignis zugriff_verweigert (Wilfrid 11.08 « plus de clic en silence »). oeffneZiel route les cibles (weekTag, bi, lnKey, konvId, name, tab, dossierId, dispoTeam).

### [17]
**element**: Droits et accueil
**ou**: src/lib/roles.js:13 DROLE_ORDER (14+master), :198-540 DISPO_ALLOW, :617-633 DROLE_START, :650-659 startAnsicht (Lage d'abord si autorisée), :661 metierAnsicht
**fait**: startAnsicht = « lage » pour les 15 profils (mesuré node) ; l'écran métier (DROLE_START) sert à la Lage et à openGrp initial.

### [18]
**element**: Barre du pouce `.mobbar`
**ou**: src/legacy/App.jsx:4232-4259 (mobbarSchmal ≤430 → anzahl 2 sinon 3), 6201-6214 ; lib/menue.js mobbarAnsichten ; styles.js:9685 (display:none), 9804-9841 (@media ≤430 : fixed, z-index 40), 11301-11314, 12678-12680 (.mobbar-platz 64px + safe area)
**fait**: Entrées = écran courant + meilleures par usage (ou ordre NAVS sans mesure) ; bouton « Mehr » ☰ ouvre le tiroir ; badges compteur ; `.mobbar button.on:before` trait d'or ; actif couleur --akzent-tx (K14).

### [19]
**element**: Coque P3 doublon (non branchée)
**ou**: src/modules/schale/ : components/Mobbar.jsx (65 l.), SeitenGruppe.jsx (115), SchirmKopf.jsx (62), ZeitumstellungHinweis.jsx (45) ; mobbar.js (167), gruppen.js (145), zaehler.js (170), anker.js, startadressen.js, wochenziel.js, mitteilung-themen.js
**fait**: MESURÉ : importés depuis App.jsx:525 uniquement wochenziel, startadressen, ZeitumstellungHinweis, mitteilung-themes ; Mobbar/SeitenGruppe/SchirmKopf/mobbar.js/gruppen.js/zaehler.js n'ont aucun importeur hors __tests__ (12 fichiers de test les citent).

### [20]
**element**: Icônes
**ou**: App.jsx:830-870 (I.*, SVG via <Ic>) ; modules/gemeinsam/LinienIcon.jsx (56 noms SVG, strokeWidth 1.8) ; zentralen.js `ic` emoji ; roles.js:61 DROLE_IC emoji
**fait**: Les deux jeux SVG se recouvrent (cockpit, plan, chart, inbox, send, mail, chat, doc, users, wallet, clock, alert, check, fuel, box, qr, euro, calc identiques ou quasi) ; ZentraleBand utilise `g.ikone` (I.*) pour les cartes et LinienIcon pour la tuile.

### [21]
**element**: Josan (bande et bouton)
**ou**: App.jsx:6140 (jd-band-ende DispoFalte, Wortlaut 556 « Josan nie oben »), 6142-6177 (JosanKnopf + JosanTiroir si allow assistent) ; styles.js:17979 (.jd-knopf dans la mobbar)
**fait**: Bande « Josan denkt mit » repliée en fin de .content sur chaque écran ; bouton J en bas à droite, dans la barre du pouce au téléphone.

### [22]
**element**: Tiroirs Dossier(s)
**ou**: App.jsx:5651-5680 (.jd-tiroir + .jd-tiroir-schleier)
**fait**: Deux asides latéraux (dossier, liste) avec en-tête JosanMarke, 🔗 Link kopieren, Zurück ; fermés par voile/Échap.

### [23]
**element**: Onglets internes
**ou**: App.jsx:5770-5779 (df-volet ✅/🕐), 5807-5816 (abw-volet 👥/🕐) ; modules : ln-reiter (LnManagementView.jsx:1199), kf-reiter, mat-reiter, data-reiter fg/uk
**fait**: Troisième niveau hétérogène : `.seg` (styles.js:197, 1287 pill 999px), `.seg2` (956), ModulBereiche cartes + reiter soulignés d'or (modulPremium).

### [24]
**element**: Bancs touchant la coque
**ou**: src/__tests__/agenten-responsive-shell.test.jsx (25 essais), lauf4/harmonie-mobbar (6), lauf4/harmonie-coque-menu (8), modules/ln/__tests__/ln-navigation-bleibt-fest (2), modules/gemeinsam/__tests__/zentralen.test.js (11), bestaetigung/agenten-konf2-s02 (data-view), + 52 fichiers citant side-grp/mobbar/mainbar/nav-faden/zentrale
**fait**: Ancres les plus citées : mobbar-platz (20), schale-schirm-titel (18), menue-oeffnen (16), nav.favorit (15), menue-eintrag- (14), mobbar-mehr (13), nav.faden-zurueck (12), schale-glocke (10), menue-gruppe-* (9-10).

## mesures

### [1]
**quoi**: Lignes de la coque rendue (shell → fin de Dispo)
**valeur**: App.jsx l.5236-6216 (≈980 lignes, 40 data-anker)
**commande**: sed -n 5200,6230p src/legacy/App.jsx | grep -c data-anker=

### [2]
**quoi**: Règles CSS commençant par .side dans styles.js
**valeur**: 110 (245 mentions de .side au total)
**commande**: grep -c '^\.side' src/styles.js ; grep -c '\.side' src/styles.js

### [3]
**quoi**: .side dans les couches
**valeur**: menueZentralen.js 46, kopfPremium.js 1 (débranché)
**commande**: grep -c '\.side' src/styles/*.js

### [4]
**quoi**: .mainbar / .mobbar / .content / .shell dans styles.js
**valeur**: 61 / 34 / 26 / 89 ; .shell dans zentraleV2 144, hautDeGamme 75, kopfPremium 51 (mort)
**commande**: grep -c '\.mainbar' src/styles.js etc.

### [5]
**quoi**: Redéfinitions du même sélecteur
**valeur**: .mainbar{ 7 fois (l.289,1270,3398,3583,6409,1807,3631) ; .mainbar-t{ 7 fois ; .side-nav button{ 4 fois ; .side-brand{ 4 fois
**commande**: grep -n '^\.mainbar{\|^\.mainbar-t{\|^\.side-nav button{\|^\.side-brand{' src/styles.js

### [6]
**quoi**: !important dans des règles .side* / .mainbar* / .mobbar*
**valeur**: 22 / 3 / 0
**commande**: grep -o '\.side[^{]*{[^}]*!important' src/styles.js | wc -l

### [7]
**quoi**: Reprises [data-theme=dark] pour side/mainbar/mobbar
**valeur**: 15
**commande**: grep -c 'data-theme=dark\] \.side\|...mainbar\|...mobbar' src/styles.js

### [8]
**quoi**: Hauteur de la bande Zentrale (calcul depuis zentraleV2.js:29,50-53 ; modulPremium.js:84)
**valeur**: Bureau : padding 32×2 + kopf ≈ 90 (tuile 56, titre fs-4xl, phrase) + gap 24 + cartes ≥64 ≈ 240 px + margin-bottom 18. Téléphone ≤640 : padding 16×2 + tuile 36 + gap 12 + pastilles 44 ≈ 150 px (über/satz masqués). Compact [data-kompakt] : une rangée de pastilles 44 px.
**commande**: cat src/styles/zentraleV2.js (lecture des valeurs)

### [9]
**quoi**: Menu : groupes / écrans / Zentralen
**valeur**: NAVG 20 groupes, 68 écrans ; ZENTRALEN 18, 70 glieder ; 0 écran sans Zentrale
**commande**: node (eval NAVG + import zentralen.js)

### [10]
**quoi**: Entrées DISPO_ALLOW par profil → boutons visibles dans la barre (après pli Zentralen) → écrans portant une bande
**valeur**: master 68→18→60 ; chefin 67→18→59 ; qm 68→18→60 ; teamleiter 36→15→26 ; einsatzleiter 37→14→27 ; verwaltung 27→11→22 ; kraftstoff 26→9→22 ; fuhrpark 26→9→22 ; lohn 24→10→19 ; statistiker 20→8→17 ; fahrgemeinschaft 19→10→14 ; unterkunft 17→9→12 ; projektmanager 16→8→13 ; material 16→8→11 ; lnb 16→9→11
**commande**: node --input-type=module (DISPO_ALLOW, menueZentrale, zentraleBand)

### [11]
**quoi**: startAnsicht par profil
**valeur**: « lage » pour les 15 profils (DROLE_START ne sert qu'à la Lage/openGrp)
**commande**: node : startAnsicht(r)

### [12]
**quoi**: Barre du pouce : nombre d'entrées
**valeur**: 2 + « Mehr » (anzahl = mobbarSchmal?2:3 ; la barre n'est affichée qu'à ≤430 px où mobbarSchmal=true ⇒ la variante 3 n'est jamais visible)
**commande**: App.jsx:4232,4258 ; awk media englobant styles.js:9830 → l.9804 @media(max-width:430px)

### [13]
**quoi**: Seuils de la coque
**valeur**: barre latérale fixe >1020 px (280 px, 236 px entre 1021 et ? — --side-w-eng appliqué ≤1020 mais écrasé par display:block) ; tiroir 0-1020 px ; largeur tiroir min(86vw,320) ≤820 ; mobbar et mobbar-platz ≤430 ; nav-faden réduit ≤640
**commande**: grep -n '@media' + lecture styles.js:908,1800,5458,9804,12678,18837

### [14]
**quoi**: Onglets de troisième niveau
**valeur**: .seg : 3 dans App.jsx, .seg2 : 13 dans App.jsx ; 32 occurrences seg/seg2 dans 21 fichiers de modules ; role=tablist : 2 (App) + 15 (modules) ; ModulKopf/ModulBereiche : 9 fichiers chacun
**commande**: grep -c / grep -rc className="seg…"

### [15]
**quoi**: Glyphes non-SVG dans le JSX de la coque (hors commentaires)
**valeur**: 16 : ✕ ★ ▲ ▸ ▾ ☑ ☐ ☰×2 🔗 🗓 ➕ ✅ 🕐×2 👥
**commande**: node regex sur App.jsx l.5200-6230

### [16]
**quoi**: Doublon coque P3 : importeurs de src/modules/schale hors tests
**valeur**: 1 ligne (App.jsx:525) pour 4 fichiers utilitaires ; 0 pour Mobbar.jsx, SeitenGruppe.jsx, SchirmKopf.jsx, mobbar.js, gruppen.js, zaehler.js ; 12 fichiers de test les citent
**commande**: grep -rn 'modules/schale' src | grep -v __tests__

### [17]
**quoi**: Couches mortes importées non concaténées
**valeur**: kopfPremium.js (120 l.) et wochenplanPremium.js : 2 lignes import, 0 usage dans BREITE_FEIN_CSS
**commande**: grep -n 'KOPF_PREMIUM_CSS\|WOCHENPLAN_PREMIUM_CSS' src/styles/breiteFein.js

### [18]
**quoi**: Bancs citant les classes de la coque
**valeur**: 52 fichiers de test ; agenten-responsive-shell 25 essais, harmonie-coque-menu 8, harmonie-mobbar 6, zentralen 11, ln-navigation-bleibt-fest 2
**commande**: grep -rl 'side-grp\|mobbar\|mainbar\|side-foot\|nav-faden\|zentrale' src --include=*.test.* | wc -l

## problemes

### [1]
**titre**: Trois niveaux redondants : barre (Ressort) + bande (Modules) + onglets/Bereiche
**detail**: FAIT : la barre latérale ne montre que le Ressort (menueZentralen.js:12), la bande ZentraleBand répète le nom du Ressort, sa phrase et liste les mêmes modules (ZentraleBand.jsx:27-48), puis l'écran ajoute .seg/.seg2 ou ModulBereiche. Pour 7 écrans (EIGENER_KOPF) on empile encore un ModulKopf/LnKopf navy sous la rangée compacte. Le titre d'écran est donc écrit jusqu'à trois fois (mainbar-t, carte active de la bande, Kopf du module).
**gravite**: haute
**ou**: App.jsx:5494, 5683 ; zentraleV2.js:29,110 ; modulPremium.js:15

### [2]
**titre**: La bande pousse le contenu de ~240 px au bureau et ~150 px au téléphone
**detail**: CALCUL depuis zentraleV2.js (padding 32, gap 24, cartes 64, margin 18) ; sur 60 écrans du master la première donnée utile commence sous mainbar (≈69 px) + nav-faden + bande. Au téléphone la rangée de pastilles défile horizontalement (zentraleV2.js:156) et masque l'existence des modules hors cadre.
**gravite**: haute
**ou**: src/styles/zentraleV2.js:29-53,150-166

### [3]
**titre**: Barre du pouce à 2 entrées + Mehr, uniquement ≤430 px
**detail**: FAIT : mobbarSchmal ⇒ anzahl 2 (App.jsx:4258) et la barre n'existe qu'à ≤430 px (styles.js:9804) ; sans usage mesuré la seconde entrée est toujours « Lage » (première de NAVS), donc la barre vaut [écran courant, Lage, Mehr]. Entre 431 et 1020 px (tablettes, grands téléphones en paysage) il n'y a ni barre latérale ni barre du pouce : deux gestes (☰ puis choix) pour chaque écran. Le concept P3 (schale/mobbar.js) prévoyait 4 entrées déterministes.
**gravite**: haute
**ou**: App.jsx:4232-4259, 6201-6214 ; styles.js:9685,9804,12678

### [4]
**titre**: Doublon de coque : src/modules/schale (P3) jamais branché
**detail**: MESURÉ : Mobbar.jsx, SeitenGruppe.jsx, SchirmKopf.jsx, mobbar.js, gruppen.js, zaehler.js n'ont aucun importeur hors tests ; la coque réelle vit en ligne dans App.jsx avec sa propre logique (menue.js). Deux vérités pour la même pièce, 12 fichiers de tests gardent le mort en vie.
**gravite**: moyenne
**ou**: src/modules/schale/* ; App.jsx:525

### [5]
**titre**: Favoris : en-tête FAVORITEN masqué par la règle générale (LECTURE)
**detail**: menueZentralen.js:56 masque tout `.side-grp:not(.mvs-grp):not(.zu)>.side-grp-h` ; le groupe nav-fav n'a pas d'exception → des lignes ★ sans titre au-dessus de « Tutorial »… en réalité SOUS tut-tor et sans séparation. À vérifier au navigateur.
**gravite**: moyenne
**ou**: src/styles/menueZentralen.js:56 ; App.jsx:5283

### [6]
**titre**: Groupes NAVG vides rendus dans le DOM
**detail**: Quand une Zentrale enjambe deux groupes NAVG (Controlling = STATISTIK + STEUERUNG ; Koordination = KOORDINATION + GESCHÄFTSFÜHRUNG + MEINE AUFGABEN), les groupes dont aucun bouton n'est kopf rendent une `.side-grp` sans aucun bouton visible (statistiker : 10 groupes pour 8 boutons). Inoffensif visuellement (margin 0) mais le modèle « groupe » du code ne correspond plus à ce qui est montré ; fadenGeste(t.art==='gruppe') ouvre un groupe que l'œil ne voit pas (App.jsx:4990).
**gravite**: moyenne
**ou**: App.jsx:5294-5355 ; menueZentralen.js:55-57

### [7]
**titre**: Fil d'Ariane et bande disent la même chose
**detail**: NavFaden rend « GROUPE › Écran › KW » où GROUPE est le groupe NAVG (STEUERUNG…) alors que la barre et la bande parlent en Ressorts (Controlling…) : deux taxonomies visibles en même temps (faden.js:10-16 lit navg, pas ZENTRALEN).
**gravite**: moyenne
**ou**: src/lib/navigation/faden.js:8-24 ; ZentraleBand.jsx:30

### [8]
**titre**: Feuille de la coque éclatée et contradictoire
**detail**: .mainbar défini 7 fois, .mainbar-t 7 fois, .side-nav button 4 fois dans styles.js ; 22 !important sur .side* ; couleurs en dur (#9BA6B2, #8A97A6, rgba(194,154,75,…)) dans styles.js:230-290, 3465-3466, 4307 alors que menueZentralen.js parle en jetons --nacht-* ; dark mode repris 15 fois. La charte 453-MENUE (docs/KONZEPT-ERLEBNIS-453-MENUE.md §2.1-2.2) exigeait « une seule couche, aucune couleur en dur » : non tenue.
**gravite**: moyenne
**ou**: src/styles.js:205-295, 1267-1290, 3398-3466, 4307, 6404-6430 ; menueZentralen.js

### [9]
**titre**: Trois systèmes d'icônes
**detail**: I.* (App.jsx:830, SVG) et LinienIcon (56 noms SVG) se recouvrent à ~18 noms ; emoji `ic` des Zentralen et DROLE_IC (roles.js:61) sur ProfilWahl ; 16 glyphes Unicode dans la coque (☰, ✕, ▲, ▸/▾, ☑/☐, 🔗, 🗓, ➕, ✅, 🕐, 👥). Les onglets df-volet/abw-volet portent des emoji (App.jsx:5774-5779, 5811-5816).
**gravite**: moyenne
**ou**: App.jsx:830, 5283-5342, 5770-5816 ; LinienIcon.jsx ; zentralen.js ; roles.js:61

### [10]
**titre**: Outils de la barre du haut dupliqués et peu différenciés
**detail**: Thème et mot de passe existent dans le pied du tiroir ET dans .mainbar-tools (.m-dup) ; 7 gardiens invisibles sont montés dans la barre (lisibilité du code) ; DispoTeamKopf, cloche, loupe, thème, clé, logout : 6 boutons ronds identiques (.mbt 38 px) sans hiérarchie ; Abmelden au même rang que la loupe.
**gravite**: basse
**ou**: App.jsx:5533-5578 ; zentraleV2.js:138-142

### [11]
**titre**: Titre d'écran sur deux lignes au téléphone + barre qui s'enroule
**detail**: Clause 270 ③ : .mainbar-t white-space:normal, min-width 18ch (styles.js:1825) et .mainbar flex-wrap (1807) : avec WeekPicker + 5 outils, la barre peut passer sur deux rangées (le WeekPicker descend) ; la hauteur de la barre n'est pas fixe (mesure revendiquée 69 px).
**gravite**: basse
**ou**: src/styles.js:1807-1829

### [12]
**titre**: Pas de sélecteur de langue visible dans la coque actuelle
**detail**: Le commentaire (App.jsx:5401) dit que `mbt-lang` est le SEUL sélecteur de langue ; dans le rendu actuel l.5494-5578 aucun `mbt-lang` n'est rendu (seule la CSS styles.js:1832 subsiste). HYPOTHÈSE : la langue se règle ailleurs (Mein Konto) ou a été retirée — à confirmer par la dimension i18n.
**gravite**: basse
**ou**: App.jsx:5401, 5533-5578 ; styles.js:1832

### [13]
**titre**: kopfPremium.js / wochenplanPremium.js : couches mortes importées
**detail**: Importées (breiteFein.js:43,45) mais non concaténées : 120 + N lignes chargées par Vite pour rien (tree-shaking probable, mais code mort dans le dépôt).
**gravite**: basse
**ou**: src/styles/breiteFein.js:43-54

## opportunites

### [1]
**titre**: Fusionner bande et fil d'Ariane en un seul en-tête de Ressort (rail de modules fin)
**detail**: Remplacer la scène ~240 px par une ligne : Ressort › Module (pastilles 44 px, compactes comme [data-kompakt]) + titre d'écran ; la phrase du Ressort passe en infobulle/aria. Les ancres `zentrale.<id>.<view>`, `nav.faden-*`, `schale-schirm-titel` restent. Gain : ~180 px au bureau, ~100 px au téléphone sur 60 écrans.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Sert l'ordre du 03.11 (« il ne doit plus y avoir trop de menus à cliquer », « on doit se repérer ») et Wortlaut 556 (Josan nie oben) ; conserve n°60 (rien retiré) ; contrarie potentiellement la deuxième main du 03.11 (« changement spectaculaire » : scène navy) — à trancher par le propriétaire.

### [2]
**titre**: Barre du pouce à 4-5 entrées, visible jusqu'à 820 px
**detail**: Passer anzahl à 4 (déjà la valeur par défaut de mobbarAnsichten) et étendre @media(max-width:430px) de .mobbar/.mobbar-platz à 820 px (même seuil que le tiroir) ; règle déterministe : écran de départ du métier (metierAnsicht), puis Ressorts par ordre NAVS. Réutiliser schale/mobbar.js (MOBBAR_ERKLAERUNG) ou le supprimer.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Concept 4A règle 5 (P3, 29.09) ; clause 447 (menu mobile trop serré) ; banc harmonie-mobbar à relancer (contraste inchangé).

### [3]
**titre**: Rail d'icônes (sidebar réduite 72 px) au bureau avec libellés au survol/épinglage
**detail**: La barre ne porte plus que 8-18 Ressorts : un rail d'icônes LinienIcon + libellé optionnel libère ~200 px de largeur pour les tableaux (Wochenplan, Lohn) ; les 68 boutons restent dans le DOM (n°60). Nécessite d'unifier I.* → LinienIcon.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Ordre du 12.09 « JOSAN à côté » (logo) ; n°60 ; bancs konf2-s02 (data-view) et harmonie-coque-menu (ellipse/ title) à préserver.

### [4]
**titre**: Supprimer src/modules/schale (ou le brancher) et retirer kopfPremium/wochenplanPremium
**detail**: Code mort mesuré ; 12 tests à adapter. Réduit la surface pour la refonte et évite deux vérités de coque.
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: Aucune clause ne protège ces fichiers ; clause 232 (ancres) : les ancres `schale-mobbar-*` ne sont rendues par personne aujourd'hui.

### [5]
**titre**: Une seule feuille de coque en jetons (`styles/schale.js`)
**detail**: Regrouper les 110+61+34+46 règles side/mainbar/mobbar en une couche nommée, jetons --nacht-*/--akzent, zéro !important, dark par jetons. styles.js garde ses lignes (bancs messung-k1843/styles-zitate-verankert lisent des lignes) : on ajoute en fin de chaîne et on neutralise, comme l'a fait menueZentralen.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Charte 453-MENUE §2.1-2.2 ; clause 443 (jetons) ; contrainte « styles.js compté à la ligne (21440) ».

### [6]
**titre**: Unifier les icônes : I.* → LinienIcon, bannir emoji des onglets/tiroirs
**detail**: 18 noms communs ; remplacer ✅/🕐/👥 des volets, 🔗 du fil et des tiroirs par LinienIcon link/clock/users/check ; `ic` emoji des Zentralen devient `linie` seul ; DROLE_IC emoji de la ProfilWahl → LinienIcon.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Deuxième main 03.11 (« keine Nummer, kein Emoji ») ; règle 2.5 de la charte 453.

### [7]
**titre**: Barre du haut : hiérarchiser (titre + semaine à gauche, présence/cloche/loupe à droite, réglages dans un menu compte)
**detail**: Retirer les .m-dup de la barre (thème/clé déjà au pied du tiroir), déplacer Abmelden dans un menu « Konto » (avatar DispoTeamKopf), fixer la hauteur à 56-64 px, WeekPicker en segment compact. Les 7 gardiens invisibles sortent dans un `<Waechter/>` hors barre.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Ordre du 03.11 (⑫ « au niveau du desktop ça doit être plus soft… au mobile c'est surchargé ») ; clause 270 ③ (titre non tronqué) ; S86 (Abmelden ne part pas en silence : garder WarteschlangeFuss).

### [8]
**titre**: Favoris et récents en tête de barre avec un en-tête visible et une étoile dans le rail
**detail**: Rendre l'en-tête FAVORITEN (exception CSS) ou intégrer les 7 favoris comme section épinglée ; exposer « Zuletzt » (déjà en mémoire, merkliste) dans le tiroir et la palette.
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: Clause 407 lot N4 (favoris = copies, groupe au-dessus).

### [9]
**titre**: Aligner le fil d'Ariane sur les Ressorts
**detail**: faden.js lit NAVG (STEUERUNG…) : le faire lire ZENTRALEN (Controlling…) pour qu'une seule taxonomie soit visible ; fadenGeste(gruppe) ouvre alors le Ressort.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Décision 03.11 « rien que les Zentralen ont le droit d'y être ».

### [10]
**titre**: Palette Ctrl+K enrichie en vrai lanceur (écrans + Ressorts + commandes + favoris) et accessible depuis la mobbar
**detail**: GlobalSearch a déjà schirme/favoriten/zuletzt ; ajouter les Ressorts et les commandes (thème, semaine suivante) ; bouton loupe dans la barre du pouce.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: N3/N4 (clause 407) ; règle 04.09 (troncatures avec title, comptées par agenten-bauD).

## contraintes
- n°60 : aucune entrée de menu retirée ni renommée — les 68 boutons NAVG restent dans le DOM avec data-view/data-anker (banc agenten-konf2-s02 lit `data-view`, deux entrées « Bestätigungen » homonymes).
- Clause 232/P5 : ancres stables de la coque — menue-oeffnen, menue-eintrag-<id>, menue-gruppe-<grp>, menue-gruppe-kopf-/pin-, menue-favoriten, menue-favorit-<i>, menue-ordnung(-schalter), menue-tutorial, schale-schirm-titel, schale-suche(-oeffnen/-feld/-treffer-i/-leer/-hinweis/-josan/-favoriten/-zuletzt), schale-glocke(-ruf), mobbar, mobbar-platz, mobbar-<id>, mobbar-mehr, nav.faden/nav.faden-zurueck/nav.favorit/nav.link-kopieren/nav.tasten, zentrale.<id>(.<view>), dispoteam.kopf, josan-band-ende, josan-tiroir.tor, dossier.tor/dossiers.tor.
- Banc ln-navigation-bleibt-fest : aucune couche de module ne pose position fixed/sticky, z-index, transform ou filter sur la barre bleue et la barre du haut ; `.shell` sans transform/filter (hôte PhaseCTor, n°301/438).
- Bancs responsive (agenten-responsive-shell, 25 essais) : tiroir fixe fermé par défaut, voile `.side-schleier` sous 1021 px, ☰ 44 px, pied atteignable, fermeture au choix/voile/Échap, titre non tronqué avec plancher 18ch, actions 44 px, .content 10 px de marge sous 560 px.
- Clause 270 ③ : un nom de vue ne se coupe pas (pas d'ellipse sur mainbar-t) ; clause 441 : tout libellé ellipsé porte son `title` (harmonie-coque-menu, 8 essais).
- K14 / harmonie-mobbar : couleur du bouton actif de la mobbar = --akzent-tx, une seule règle la porte, contraste AA clair et sombre.
- styles.js est compté à la ligne (21440) et cité par des bancs (styles-zitate-verankert, messung-k1843) : on ajoute des couches en fin de chaîne qualitaet.js, on ne déplace pas les lignes.
- go() reste le seul chemin de navigation (relecture des droits rechtNochDa, toast + logEreignis en cas de refus — Wilfrid 11.08) ; la mobbar, la bande, le fil, la palette et les favoris doivent continuer à passer par go/ortOeffnen.
- Adresse URL stable : /view/kwNN-AAAA/objet (adresse.js) ; favoris et récents sont des adresses (merkliste, localStorage josan:navigation) — ne pas changer la forme sans migration.
- Repli de groupe et ordre par usage mémorisés par appareil (lib/menue.js, menueGeraet.zu / nachNutzung) — à conserver ou migrer explicitement.
- Pied du tiroir : trois lignes exactement (Wortlaut 205-207, ordre du 12.09 « ça doit être juste 3 lignes, pas 4 »), police choisie rendue dans la police, « Wie im Haus », Profil wechseln à côté d'Abmelden, WarteschlangeFuss (S86).
- Logo seul en tête (12.09 « et le JOSAN à côté » : plus de mot-marque), alt « Josan-Bahnbetrieb ».
- Josan nie oben (Wortlaut 556) : la bande « Josan denkt mit » reste en fin de .content, le bouton J en bas à droite (dans la mobbar au téléphone).
- Zentralen : un écran = une Zentrale principale ; une Zentrale ne mélange pas deux profils ; la bande suit les droits (11 essais zentralen.test.js) ; aucun accès modifié (Inhaber 03.11 « tu n'as pas le droit de modifier un accès »).
- Identité : navy (--navy) + or (--nacht-gold/--akzent) + ivoire, Inter — le propriétaire a rejeté Geist/gris froid ; kopfPremium (« éclatant ») n'a pas été retenu non plus.

## citations_proprietaire

### [1]
**mot_pour_mot**: et le JOSAN a cote
**ou**: src/legacy/App.jsx:5268-5273 (commentaire side-brand)
**date**: 12.09.2026
**statut**: appliqué : mot-marque retiré, logo seul

### [2]
**mot_pour_mot**: l ajout de tutoriel en haut a détruit l harmonie des menus
**ou**: src/legacy/App.jsx:5276 (Wortlaut 372, corrige 364)
**date**: 02.10.2026
**statut**: appliqué : tut-tor prend la forme d'une entrée

### [3]
**mot_pour_mot**: qu'il n'y ai plus de clic en silence pour tous les profils
**ou**: src/legacy/App.jsx:4640-4645 (en-tête de go)
**date**: 11.08.2026
**statut**: appliqué : go refuse avec toast + journal

### [4]
**mot_pour_mot**: tu peux aussi mieux formater le pied de la nav ; l'émoticône pour monter ou baisser la police peut être mieux, et même le pied de la nav peut encore être plus premium
**ou**: src/legacy/App.jsx:5361-5372 (Wortlaut n°205)
**date**: 12.09.2026
**statut**: appliqué (fs-grp A/valeur/A)

### [5]
**mot_pour_mot**: la langue dans la nav n'est plus nécessaire parce que la langue se règle déjà en haut
**ou**: src/legacy/App.jsx:5401-5404
**date**: 12.09.2026
**statut**: appliqué ; mais aucun mbt-lang n'est rendu dans la barre actuelle (à vérifier)

### [6]
**mot_pour_mot**: on ne peut plus choisir la fonte de police ?
**ou**: src/legacy/App.jsx:5407-5415
**date**: 12.09.2026
**statut**: répondu : sélecteur rendu dans la police choisie

### [7]
**mot_pour_mot**: Chacun doit etre libre de selectionner la fonte ou la taille pour sa propre session ; ca ne serait valable que pour sa propre session.
**ou**: src/legacy/App.jsx:5420-5424 (Wortlaut 206/207)
**date**: 09.2026
**statut**: appliqué (lib/ui-schrift.js, par appareil)

### [8]
**mot_pour_mot**: rends le choix des fontes plus visible
**ou**: src/legacy/App.jsx:5429
**date**: 12.09.2026
**statut**: appliqué sans 4e ligne ni cartouche « Aa » (refusé)

### [9]
**mot_pour_mot**: non, enleve le Lokal / ou Team-Modus
**ou**: src/legacy/App.jsx:5445-5450
**date**: 12.09.2026
**statut**: appliqué : pastille de mode retirée du pied

### [10]
**mot_pour_mot**: où est la pastille qui permet la bascule vers un autre profil ?
**ou**: src/legacy/App.jsx:5456-5459
**date**: 12.09.2026
**statut**: répondu

### [11]
**mot_pour_mot**: remets comme c'etait, c'etait beau, ca doit etre juste 3 lignes, pas 4
**ou**: src/legacy/App.jsx:5475-5481
**date**: 12.09.2026
**statut**: appliqué : pied à trois lignes

### [12]
**mot_pour_mot**: la vue téléphone n'est pas bonne … adopte tout que la vue téléphone soit bonne pour tout l'app
**ou**: src/styles.js:3487-3488 (P8, Wortlaut 18.07)
**date**: 18.07.2026
**statut**: chantier permanent

### [13]
**mot_pour_mot**: Je trouve le menu mobile trop serrer..meme l app mitarbeiter sur mobile est trop touffu...c est a redesigner.
**ou**: docs/KONZEPT-ERLEBNIS-453-MENUE.md (clause 447)
**date**: 08.10.2026
**statut**: charte écrite ; règles 2.1/2.2 (une couche, zéro couleur en dur) non tenues dans styles.js

### [14]
**mot_pour_mot**: il ne doit plus y avoir trop de menus à cliquer … réorganiser selon les profils et selon les accès ; tu n'as pas le droit de modifier un accès
**ou**: src/styles/menueZentralen.js:3-6
**date**: 03.11.2026
**statut**: appliqué : menu par Zentralen (pli CSS)

### [15]
**mot_pour_mot**: rien que les Zentralen ont le droit d'y être
**ou**: src/styles/menueZentralen.js:50-51
**date**: 03.11.2026
**statut**: appliqué : en-têtes de groupe masqués

### [16]
**mot_pour_mot**: ça c'est affreux
**ou**: src/styles/menueZentralen.js:17-18 (lune et clé en emoji, sélecteur blanc, Profil wechseln coupé)
**date**: 03.11.2026
**statut**: appliqué : pied nocturne, LinienIcon

### [17]
**mot_pour_mot**: grossier … on doit se repérer
**ou**: src/modules/gemeinsam/ZentraleBand.jsx:6-8
**date**: 03.11.2026
**statut**: appliqué : même icône menu/bande, pas d'emoji ni de numéro

### [18]
**mot_pour_mot**: les finitions ne sont pas raffinées … les écritures débordent le cadre … je veux un changement spectaculaire
**ou**: src/styles/zentraleV2.js:3-5
**date**: 03.11.2026
**statut**: appliqué : scène navy/or (zentraleV2)

### [19]
**mot_pour_mot**: au niveau du desktop ça doit être plus soft, plus premium ; au mobile c est surchargé
**ou**: src/styles/zentraleV2.js:135-137 (⑫ barre du haut)
**date**: 03.11.2026
**statut**: appliqué partiellement : .mbt/.nbell sans cadre

### [20]
**mot_pour_mot**: trop plat, poussez au maximum, mais élégant et lisible
**ou**: src/styles/kopfPremium.js:3-5
**date**: 05.11.2026
**statut**: réponse (kopfPremium) débranchée : « le propriétaire ne l'a pas retenu » (breiteFein.js:43)

### [21]
**mot_pour_mot**: tout doit être très beau … vraiment haut de gamme, dans chaque module, chaque écran
**ou**: src/styles/hautDeGamme.js:3-4
**date**: 03.11.2026
**statut**: appliqué (couche hautDeGamme, hors barres)

### [22]
**mot_pour_mot**: JOSAN NIE OBEN (Wortlaut 556) : die Bande steht kompakt und eingeklappt am SEITENENDE
**ou**: src/legacy/App.jsx:6140
**date**: 01.11.2026
**statut**: appliqué

### [23]
**mot_pour_mot**: le einsatzleiter doit pouvoir voir les stammdaten
**ou**: src/lib/roles.js:300 (DISPO_ALLOW.einsatzleiter)
**date**: §0 bis 23 h 25
**statut**: appliqué (lecture)

### [24]
**mot_pour_mot**: écran QM comme écran métier
**ou**: src/lib/roles.js:633 (QCM C9)
**date**: 30.10.2026
**statut**: appliqué (DROLE_START.qm = qmcockpit ; atterrissage Lage)