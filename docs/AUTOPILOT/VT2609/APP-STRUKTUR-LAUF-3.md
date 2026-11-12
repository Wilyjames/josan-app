# La structure de toute l'app, pour le LAUF 3

Écrit le 08.10.2026 sur l'ordre de le propriétaire : « dans le test de simulation il doit y avoir toutes les nouvelles fonctions, structure toute l'app et vérifie si tu n'as rien oublié ».

La liste complète est machine : `docs/AUTOPILOT/VT2609/APP-STRUKTUR-LAUF-3.json`, produite par `node scripts/v10/kampagne/app-struktur.mjs --abdeckung origin/w473-abdeckung-100`. Elle lit l'app elle-même dans six sources indépendantes, pour qu'un oubli dans l'une se voie dans une autre. Ce document en donne la carte et dit ce que le concept du lauf 3 avait oublié.

## 1. Les six sources, et ce qu'elles comptent

| Source | Fichier lu | Éléments | Sans trace dans la couverture |
|---|---|---|---|
| Les vues du menu, par profil | `src/lib/roles.js` (DISPO_ALLOW), libellés de NAVG dans `src/legacy/App.jsx` | 68 vues, 15 profils de bureau | 37 par le nom de la vue (indice grossier : beaucoup sont jouées sous un autre nom) |
| Les onglets de l'app Mitarbeiter | les `tab==="…"` d'App.jsx | 15 | 0 |
| Les écrans du registre P5 | `src/diagnose/schirme-nach-abbildung.json` du lot H | 51 écrans | 0 |
| Les fonctions de la couverture | `src/diagnose/seiten-abdeckung.json` du lot H | 688 (523 PASS, 135 FAIL, 30 non jouées) | 0 |
| Les composants d'écran | tout `.jsx` sous `src/modules` | 183 | 82 |
| Les clauses depuis la 195 | `docs/ANFORDERUNGEN-WORTLAUT.md` | 295 | 225 |
| Les portes du Gate Sweep | `src/diagnose/gate-sweep.json` | 661 portes dans 30 modules | (au banc) |

Total : 1 300 éléments. « Sans trace » veut dire que le nom n'apparaît nulle part dans la couverture ni dans le registre P5 ; c'est un indice, pas un verdict. Une clause qui est un ordre de méthode (déployer, lancer des agents, coordonner) n'a pas d'écran : elle reçoit un motif, pas un geste.

## 2. La règle qui garantit que rien n'est oublié

Chacun des 1 300 éléments reçoit, dans le Drehbuch du lauf 3, l'une de deux choses :

1. **un geste** du Drehbuch qui le joue, à un jour, sous un profil, avec l'identifiant de l'élément dans le champ `deckt` du geste ;
2. **un motif écrit** dans `docs/AUTOPILOT/VT2609/DECKUNG-MOTIVE-LAUF-3.json`, choisi dans une liste fermée : `prozess` (ordre de méthode, de déploiement ou de coordination, rien à l'écran), `banc` (prouvé au banc seulement, avec le nom du banc), `ausgeschlossen` (décision écrite : Werksreset 217, consécration 446 sans rien de visible, gel du paquet), `teil-von` (couvert par un autre élément nommé, par exemple un composant monté dans un écran du registre).

`deckung-plan.mjs` refuse de laisser partir le lauf tant qu'un seul élément n'a ni geste ni motif. Un motif `teil-von` doit nommer un élément qui a lui même un geste.

## 3. Ce que le concept du lauf 3 avait oublié

### 3.1 Dix-neuf écrans du registre P5 nés après l'écriture du concept

| Domaine | Écrans | Clauses |
|---|---|---|
| Navigation | navigation (adresse, fil d'Ariane, Link kopieren), nav-lupe, nav-favoriten, nav-tasten | 407, 417 |
| Kraftstoff de la semaine | kraftstoff-verbrauch-woche, kraftstoff-meine-woche, kraftstoff-anfrage-motiv | 416, 419 |
| Datencenter | datencenter-blicke-suche, datencenter-zu-klaeren, datencenter-dossiers, datencenter-fiche | 267, 451, 455 |
| SMART et Assistant | lage (écran d'arrivée), bilanz, bilanz-listen, josan-tiroir, assistent-heute, assistent-befehl | 380 à 388, 455, 456 |
| Qualité et expérience | audit-mappe, erfahrung-karte | 268, 274, 396 |

### 3.2 Les fonctions nées de clauses sans écran inscrit au registre

| Domaine | Ce qui se joue | Clauses |
|---|---|---|
| Affichage par appareil | taille et police à neuf crans, langue locale, standard posé par le master seul, menu dont la largeur suit la police | 202, 206, 207, 207 bis, 208, 441 |
| Wochenplan en lignes | une Baustelle par ligne, Früh Spät Nacht sur la même ligne, porte « Rund um die Uhr », recherche à côté de la grille, Anfang et Ende, clic sur le seul jour, miniatures de même taille qui défilent, outils du Baustellenkasten, Tag duplizieren, effacer une ligne ou une Baustelle | 374 à 379, 399 à 406, 411, 418, 420 à 426, 435, 469 |
| « Abgerechnet als » | la cloche va à l'abgerechnet, vide vaut gemeldet, le remplaçant s'y écrit, toutes les indications (heures, repos, plus de 10 h) se fondent sur lui | 241, 242, 245, 376, 378, 436 |
| Import Excel de la Dispo | Import-Vorschau puis import réel : Absperrposten = SIPO 100, Helfer ATWS et ATWS Helfer = 200 ARB, BED = 400 ATWS-Bediener | 250, 397, 434, 440, 463 à 466 |
| Documents sur le template de le propriétaire | signature dans l'app sur le Leistungsnachweis, version unique du template, pas de Beiblatt, Checkliste et Kontrolle sur leur template, les trois connectés au Wochenplan en temps réel, lecture en pleine taille avant de signer, Arbeiter absent du LN mais présent au Lohn, plusieurs statuts de matériel par jour | 337, 410, 413, 448 à 452, 467, 475 |
| Documents qui sortent | PDF vu avant téléchargement, quatre sorties, envoi ouvert à tous, au Sakra de la Schicht, rendu au manager par qui l'a reçu, annexe Personal dans l'ordre du temps | 248, 251, 252, 255, 256, 258, 312 |
| Akte et LN-Management | Akte anlegen pour tous, le LN-Management ouvre l'Akte avec un guide | 243, 408 |
| Comptes et session | la Verwaltung invite (fonction serveur admin-accounts), l'invitation se rouvre après un envoi groupé, session fermée après 25 minutes d'inactivité, mise à jour de l'app sans perte de saisie | 371, 390, 391, 395, 409 |
| Mitarbeiter | il écrit à un service et reçoit la réponse, onglets WhatsApp et Bestätigungen, compte Mitarbeiter et Dispo redessinés au téléphone, menu mobile | 203, 389, 444, 447 |
| Dossiers de décision | page du dossier, système complet des dossiers | 427, 454 |
| Assistant | voix (le bouton, la permission du micro, la réponse écrite si la voix manque), disponibilités et fonctions des Mitarbeiter, Prüfung de l'Unterkunft en arrière plan | 322, 324, 327, 458 |
| Planungsassistent | barème élargi, hauteur bornée, au téléphone au-dessus du plan avec son tiroir | 306, 332, 333, 338, 343, 344, 437 |
| Expérience | listes de choix de la maison au lieu des natives, permissions de l'appareil (caméra du QR, micro), défilement interne partout (panneaux, Protokolle), rien de long à cause des données, responsive au téléphone vertical, mode sombre, charte de l'expérience | 403, 405, 442, 453, 457, 459, 460, 462, 474 |
| Démonstration et Tutorial | données de démo pour toutes les fonctions nouvelles, Tutorial de tous les profils au téléphone et au bureau | 345, 346, 347, 357, 360, 361, 363, 364, 373, 484 |
| Notifications | les cloches de chaque chaîne arrivent chez le bon profil, se lisent, se retirent ; le push vers l'appareil reste hors de l'horloge de test (serveur au temps réel) | 477 |

### 3.3 Des vues du menu qu'aucune recette du concept ne nommait

Fuhrpark : Wartung, Ereignisse, Fahrten (fzwartung, fzereignis, fzfahrten) ; Dokumentation ; Showroom ; PSA-Kleidung et Medizinisch de la Verwaltung ; Urlaubsverwaltung. Le Drehbuch les place dans leurs chaînes (T6, T10, T11).

## 4. Ce que cela change au test

1. Le Drehbuch v3 porte le champ `deckt` sur chaque geste, et le fichier des motifs couvre le reste. Le plan de couverture vérifie les 1 300 éléments, plus seulement les 688 fonctions.
2. La semaine du 30.11 au 06.12 entre dans le Wochenplan par l'import Excel d'un classeur tiré du monde, au format du classeur Dispo 2026 (3). L'import devient un maillon de la chaîne T2 et prouve les règles 463 à 466 sur des données qui partent ensuite dans le Lohn et le LN.
3. Une passe d'expérience par profil, à l'acte 3 : téléphone vertical à 375 px, mode sombre, police au cran 140 %, sur les écrans de ce profil, avec la règle « rien ne déborde, rien de long, tout défile dans son panneau ».
4. La session de 25 minutes se teste au temps réel, hors de l'horloge de test, une seule fois.
5. Les notifications : chaque maillon de chaîne qui sonne une cloche vérifie qu'elle arrive chez le bon profil et se retire. Le push vers l'appareil reste à l'audit de la clause 477.
