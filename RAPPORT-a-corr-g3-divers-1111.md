# RAPPORT a/corr-g3-divers-1111 (arrêt demandé par le chef de groupe 3, 11.11.2026)

Fait et vert dans ce dernier commit : parcours 064 material — P064-01 (formulaire Miete à l'écran), P064-02 (brouillon périmé refusé),
P064-03 (colonne Menge en Buchhaltung, aucun montant de plus), P064-04 (« 1 Vorschlag »), P064-05 (« seit 40 Tagen »),
P064-06 (la boîte nomme article et unité), P064-07 (Stück entier sur la fiche), P064-08 (Gesamtbestand pas sous le dehors, champ vidé refusé).
Bancs : src/__tests__/corr-g3-divers-1111/p064-* (13 tests, exit 0) ; material/__tests__ + 121 lecteurs : 246 fichiers, 3583 tests, exit 0.

Déjà livré avant (voir les commits) : fautes 1, 2, 5, 6, 7, 8 ; P014-1..4 ; P013-F1..F5 ; P003-F1/F4 ; P004-01 (client + migration 20261111307000,
interrupteur material_stueck_ganz AUS, posée nulle part) ; P004-03/06 ; P073-F1..F3 ; P074-F1/F2 ; P083-F3 ; P093-F3..F5 ; P084-02/03/04 ;
P063-F1/F2/F4 ; P094-03/04/05.

RESTE, non commencé : P035-2 (styles/refonte/kommunikation.js:220-221) ; P053-1/2/4 ; P033-F3..F6 ; F22b ; décision n° 15 (fermeture auto
après Tankbeleg, interrupteur AUS) ; P004-02 (fonction serveur material_uebergabe_beantworten, numéro 20261111307100 libre) ; P094-06 et
P063-F5 (pas de banc). Refusées : fautes 3, 4 (i18n sans dictionnaires), 9, et tout src/styles.js (repris par a/fix-styles-1111 ; rien commité chez moi dans ce fichier).
Invariants : App.jsx 22520, styles.js 21440, roles.js 1901 — intouchés.
