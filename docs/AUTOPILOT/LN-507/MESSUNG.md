# Wortlaut 507 · la mesure du défilement au téléphone (08.10.2026)

Les mots de Proprietaire, 12 h 55 et 12 h 58 : « sur lentelephone dans l app beugue ..on arrive pas a scroller normalement » puis « surtout au niveau de unterschreiben le leistungsnachweis ca beugue..on arrive pas a scroller ».

## Le banc

Chrome headless (puppeteer-core), émulation iPhone 390 x 844, facteur 3, tactile, Vite local du worktree josan-507 sur la tête ee66da772 (origin/v2-socle), profil `?dev=ma&mid=enno-sandmark` (Sakra de la démo 484). Scripts : scripts/handbuch/ln-507/messen.mjs (le parcours), sonde-punkt-mort.mjs, sonde-ereignisse.mjs, sonde-kaskade.mjs (le point mort). Captures « vorher » et « nachher » dans ce dossier.

## Avant (vorher)

Heute : un glissé du doigt de 500 px fait défiler la page de 0 à 985 (scrollHeight 4541, clientHeight 844). Plan : 0 à 985 (7095). Le défilement général marche.

Écran du document (la ligne « Zur Unterschrift » de la Mappe, là où vit « Unterschreiben ») : le même glissé parti de y = 700 fait 0 à 0. scrollHeight 5682, clientHeight 844, aucun verrou (`html.className` vide, `body overflow clip`), aucun ancêtre avec touch-action ou pointer-events bloquant.

Le point mort, mesuré par position de départ du doigt (sonde2) : y = 500 : 0 à 580 ; y = 600 : 0 à 506 ; y = 650 : 0 à 536 ; y = 700 : 0 à 0 ; y = 750 : 0 à 0 ; y = 800 : 0 à 537. À 700 et 750 le doigt part d'un `span.wchip` dans `ul.dka-liste`.

Les événements (sonde3) : touchstart, 8 touchmove non annulables, pointercancel, touchend. Le navigateur a bien pris le geste pour un défilement, mais aucun événement `scroll` n'est parti (sonde4 : liste vide). Les styles calculés de la chaîne (sonde4) :

    span.wchip ov=visible osb=auto
    li ov=visible osb=auto
    ul.dka-liste overflow=auto/auto overscroll-behavior=contain/contain max-height=472.64px h=226/226
    section.dka-block ov=visible
    ... html overflow-y=auto h=844/5682

CAUSE ① : la recette WORTLAUT 442 (`@media (max-width:620px)`) pose `overflow-y:auto; overscroll-behavior:contain; max-height:min(56vh,480px)` sur `ul.dka-liste` et vingt autres corps de liste DANS la page. Un corps qui ne déborde pas (226 px pour 226) reste un conteneur de défilement ; `contain` lui interdit de rendre le geste à la page ; le doigt qui part de lui ne fait rien. Sur l'écran du document, quatre de ces listes couvrent la moitié de l'écran : « on arrive pas à scroller ». Même règle au bureau (`min-width:621px`), même effet à la molette.

Le lecteur 475 (`dokument.leser`) : feuille 842 x 595 pt ouverte en mode `hoehe`, échelle 1,1473, blatt 965,92 x 683 px dans une surface de 390 x 683, `touch-action:none`, position absolute et transform. Glissé vertical de 300 px : `translate(0px, 0px)` avant et après. Molette 300 : idem. 5 s au repos : 0 mutation du DOM, 0 requête réseau ; pendant un glissé : 0 mutation. Le verrou `dle-offen` disparaît à la fermeture (className vide, lecteur absent).

CAUSE ② : la feuille était déplacée par transform depuis des pointer events (un rendu React par mouvement) sous `touch-action:none` ; une feuille couchée à la hauteur de l'écran ne bougeait pas sous un glissé vertical, et le geste n'avait pas l'inertie du défilement natif.

Ce qui n'était PAS la cause : ni verrou resté posé, ni `overflow:hidden` sur html ou body hors du lecteur, ni hauteur 100vh, ni recalcul en temps réel (0 rendu, 0 requête pendant la lecture).

## Après (nachher)

Écran du document : glissé de y = 700, 0 à 1039 ; après le lecteur, 1113 à 2104 ; avec le pad ouvert, 0 à 995. Heute 0 à 964, Plan 0 à 1009.

Lecteur : `.dle-flaeche overflow auto, touch-action pan-x pan-y`, blatt `position relative` sans transform. Glissé horizontal de 250 px : scrollLeft 0 à 235 (scrollWidth 966). Deux fois « + » : échelle 1,7926, blatt 1509 x 1067, scroll 478,192 (le centre reste sous le doigt). Glissé vertical de 300 px : scrollTop 192 à 384. « Bildschirmbreite » : échelle 0,4632, scroll 0,0. 0 mutation au repos et pendant un glissé. `dle-offen` retiré à la fermeture.

Empreinte de cascade (scripts/handbuch/ln-507-abdruck.mjs, abdruck-diff.json) : 0 cible figée changée (489, 474, 495), 88 lignes du lot changées, toutes attendues (dle-*, corps de 442).

## Ce qui change

Dans styles.js, EN PLACE : les corps de liste dans la page (blocs 442 bureau et téléphone, .tbl-wrap, .bz-liste et sœurs, .bzw-wochen, .wm-crew, .dc-*, .dispo-falte-koerper de 474, .bubbles, .maapp .antr-list et sœurs, import-vorschau, .iv-sek, .k2-tblist) passent de `overscroll-behavior:contain` à `auto` ; les voiles fixes (lecteur, mode client, tiroir, cloche, modales) gardent `contain`. Le bloc 475 : `.dle-flaeche` défile, `.dle-blatt` est un bloc centré. Le bloc WORTLAUT 507 en fin de feuille : en-tête et pied fixes, boutons plus et moins, 100dvh au téléphone.

DokumentLeser.jsx : défilement natif, pinçage à deux doigts quand le navigateur le laisse passer, boutons plus et moins, Ctrl + molette ; le verrou `dle-offen` compté dans leserVerrou.js.

Bancs : src/__tests__/wortlaut-507-ln-unterschrift-scroll.test.js (27) ; 442 et 474 et 475 adaptés (contain devient auto, touch-action pan-x pan-y).

## ② Les écrans de signature n'existaient qu'en démo : la naissance du document

Proprietaire, 13 h 05 : « il ya pas les ecrans neccessaire pour la signature...ca existe seulement dans la demo..mais pas en production ».

Lu dans le code : l'écran de signature (DokumentAnsicht avec le lecteur 475 et le pad, hébergé par MaDokument pour la Mappe de la Sakra, par le Postfach et la Disposition) existe pour les trois catégories et il est atteignable par un geste (« Zur Unterschrift » de la Mappe, Postfach, Checkliste, Kontrolle). Mais il ne s'ouvre que sur un document de la Dokumentenablage. En démo, lib/demo/dokumente.demodata.js sème un Leistungsnachweis libéré et trois Checklisten ; en production, seul un geste manuel de la Disposition (« Vorbereitung anlegen » de l'onglet Leistungsnachweis, ou l'ouverture de l'écran de la Checkliste par la Disposition) posait un document, et personne ne l'avait fait. Aucun document, donc aucune ligne « Zur Unterschrift » : les écrans « n'existaient pas ».

Ce qui change : src/lib/dokument/planFolger.js dérive du Wochenplan, pour chaque grappe de chantier, le Leistungsnachweis (par `lnwVorbereiten`, sur l'original de Proprietaire) et la Checkliste (par `checklisteEntwurf`), et les range par la porte idempotente `dokumentAblage.nachfuehren` (rien d'écrit sans changement, version neuve reliée quand le plan a bougé, document signé intact). App.jsx l'appelle pour le profil Disposition à chaque changement du plan, après 2 s, chargé à la demande ; la porte juge le droit. La Baustellenkontrolle n'est pas dérivée (décision 456 : un contrôle est décidé par une personne pour un jour et une étendue ; une par Schicht noierait le Postfach), son écran de préparation reste le geste de la Disposition. Rien n'est libéré (`freigeben` reste la décision du LN-Managers, 02.10).

Preuve au navigateur (scripts/handbuch/ln-507/beweis-dispo-sakra.mjs, captures 10 à 12, 20 à 25, 31 à 32) : `?dev=dispo`, profil master, après 9 s la console porte `[planFolger] grappen 11, ln angelegt 5, unveraendert 1 (le LN semé par la démo, retrouvé tel quel), checkliste angelegt 10, uebersprungen : Neustadt et Mannheim kunde_nicht_geregelt, Bruchsal, Wörth et Germersheim keine_sakra, Karlsruhe checkliste_anr_2`. Cinq Leistungsnachweise et dix Checklisten nés du seul plan, que la démo ne semait pas. Le banc src/lib/dokument/__tests__/wortlaut-507-dokumente-aus-dem-plan.test.js (13) le mesure sans magasin, avec le plan de la maison et une doublure de porte, et vérifie qu'aucune clé de la démo n'est lue.

Puis `?dev=ma&mid=arvid-brachfeld` (Sakra des Schichten de la démo) au téléphone : « Zur Unterschrift » porte le Leistungsnachweis (Ouvrir et signer), la Checkliste (Ouvrir et signer), la Kontrolle (Ouvrir et signer) et une Checkliste pour information. Pour chacun : ouverture, « Tout lire et signer » ouvre le lecteur 475 sur l'original (LN 1 page, Checkliste 2 pages avec la zone dessinée, Kontrolle 2 pages), « Hier unterschreiben » depuis le lecteur ouvre le pad, le trait au doigt (page.touchscreen) se pose, « Enregistrer » : Leistungsnachweis 1 / 2 SIGNÉ Arvid Brachfeld 08.10.2026 13:44, Checkliste 1 / 3, Kontrolle 1 / 2. Le Bauüberwacher signe par le même écran (« Faire signer le surveillant de chantier », mode client avec le même lecteur). Le dernier état daté (452) est tenu par MaDokument : `fassungUeberholt` refuse la signature, en nommant quand et par qui le plan a changé, dès qu'une version plus récente existe ; aucun bandeau quand la version est la dernière.

Le profil Arvid Brachfeld n'a pas fini son installation : l'écran « Bienvenue » couvre la Mappe jusqu'à « Configurer plus tard » ; la preuve passe par ce lien.
