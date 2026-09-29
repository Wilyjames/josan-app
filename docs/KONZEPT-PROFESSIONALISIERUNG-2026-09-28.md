# JOSAN. Concept de professionnalisation complète

Version finale du 28.09.2026, soumise à Wilfrid pour accord avant toute reprise des agents. La version 1 condensait l'esquisse des 14 updates et en perdait des détails ; cette version reprend l'esquisse clause par clause (annexe A), nomme les onze pièces du dossier avec leur empreinte (section 0A), ajoute les menus de chaque module (4A) et la correction visuelle (4B), et tient compte de la levée de l'interdiction des PDF (clause 218).

## 0. Sur quoi ce concept est bâti

Six relevés en lecture seule ont été produits le 28.09 dans `docs/UPDATES-13/` par des agents Opus 5, chacun citant fichier et ligne. À cela s'ajoutent les mesures faites directement.

| Mesure | Résultat du 28.09.2026 |
|---|---|
| Registre des pages (`src/diagnose/seiten-abdeckung.json`) | 191 pages, 469 fonctions, 15 profils, 1 265 gestes joués ; 427 PASS, 42 FAIL |
| Gate Sweep (`scripts/v10/gardes/gate-sweep.mjs`) | 483 portes, 2 911 contrôles verts, 0 rouge, 2 402 contrôles « ohne » |
| Magasin (`docs/UPDATES-13/U14-blobs-contre-tables.md`) | 25 clés écrites en bloc ; 21 sources de vérité, 2 projections, 2 vestiges ; tables par ligne créées le 12.09 pour toutes, lues par aucune |
| Menus (`src/legacy/App.jsx`, `NAVG`) | 15 groupes, 62 entrées ; le Master en voit 62, la Geschäftsführung 61, le Teamleiter 27, l'Einsatzleitung 25, la Verwaltung 18, Kraftstoff 17, Fuhrpark 17, Lohn 14, Statistiker 11, Fahrgemeinschaft 10, Unterkunft 8, Material 7, LN-Management 7, Projektmanager 7 |
| Feuille de style (`src/styles.js`) | 558 Ko dans un seul fichier ; 37 variables de thème mais 463 couleurs hexadécimales distinctes écrites en dur ; 7 déclarations de police ; 82 `!important` ; deux largeurs de rupture (640 et 1020) plus l'impression |
| Boîtes de dialogue | 334 appels `frage(...)` dans les écrans, 3 `confirm`, 3 `alert` |
| Textes | 35 755 clés de traduction, cinq langues |

Quatre contraintes de la maison encadrent tout ce qui suit.

1. Le Wortlaut fait foi (`docs/ANFORDERUNGEN-WORTLAUT.md`). Ce concept y est entré comme clause 219 le 28.09.2026 (« fait tout selon ton vorschlag ») ; les PDF de nouveau permis sont la clause 218, l'update 15 (ATWS et Box) la clause 220.
2. Les menus existants sont sacrés (n°60, 04.08) : aucune entrée n'est retirée, renommée ni fusionnée sans ton ordre explicite. Ton ordre du 28.09, « tous les modules doivent être optimisés, même les menus des modules », autorise la proposition de la section 4A ; son exécution attend ton accord, entrée par entrée.
3. Les PDF sont de nouveau permis (clause 218, 28.09). Les documents sortants sont produits en PDF fidèles au gabarit, paginés, en-tête et zone de signature répétés, avec aperçu à l'écran avant la sortie.
4. Tout acte métier passe par une commande à sept étapes (`lib/befehle.js` : droits, contrôle, écriture, effets, Verlauf, cloches, invalidation). Un écran neuf qui ne les déclare pas ne s'enregistre pas.

Deux règles de l'esquisse valent pour tout le concept et sont répétées ici pour ne pas se perdre. Un update ne se clôt jamais sur un composant visuel : la sauvegarde, la relecture, les droits, l'historique et les modules consommateurs doivent fonctionner. Le classeur de Dispo et les pièces portent des coordonnées personnelles : elles n'entrent ni dans les jeux de démonstration ni dans les captures partagées.

## 0A. Les onze pièces du dossier, et ce qui en a été tiré

Le dossier `C:\Users\wilfr\Downloads\JOSAN_Claude_13_Updates` porte douze fichiers : l'esquisse et onze pièces. Chacune a été lue, et chacune est nommée ici avec son empreinte, pour qu'une pièce remplacée ou modifiée se voie. Les relevés complets sont dans `docs/UPDATES-13/`.

| Réf. | Fichier | Taille, date, empreinte SHA-256 (début) | Ce qui a été mesuré | Où le concept s'en sert | Ce qui reste ouvert |
|---|---|---|---|---|---|
| D1 | `Einsatzplanung Dispo 2026 (1).xlsx` | 7 323 241 o, 28.09.2026, `cb20db2f59c39263` | 67 onglets dont 54 semaines ; grammaire de six colonnes en A, G, M, S, Y, AE, AK confirmée ; zéro semaine lue par `parseWorkbook` ; 4 696 cellules sur les quatre onglets de septembre, 182 sans destination après réparation ; 112 marques « Maßnahme ist nicht von Josan » sur huit feuilles ; les douze cellules citées vérifiées une à une, aucun caractère de remplacement | U2 en entier, U3 (propriété de la mesure), U7 (recette `21.09!AC23`), U12 (`130m ATWS / 4TD`), section 11 | découpe Kunde et A-Nr., cent cellules de matériel en texte, absences de la colonne A, numéros préfixés `G.`, images éventuelles (décision 31) |
| D2 | `JOS-QM-CL-BAU-001_V1.0_Baustellen-Checkliste.docx` | 163 737 o, 08.09.2026, `b13cab1b6b252fb1` | une page ; donne les numéros officiels `A.1.1` à `B.4.8` que le PDF n'imprime pas ; diverge du PDF sous le même `V1.0` (`Sakra / Helfer` contre `Personal / Funktion`, lignes vides contre `Weiteres Material`) | U3, numéros de ligne | quel gabarit fait foi : le PDF, sauf avis contraire de toi |
| D3 | `Josan_Baustellen_Checkliste_TEMPLATE_LEER.pdf` | 88 369 o, 28.09.2026, `96472e82281978a8` | deux pages, 98 champs, 29 cases OK une par ligne, `SOLL` et `IST` seulement en A.4 et B.4, 31 champs avec source JOSAN, 67 sans | U3, F4, section 5 (Akte) | sens de `LA`, sigles `BED`, `BAE`, `Helfer`, numéro `AKTE` (décisions 3 et 28) |
| D4 | `Josan_Baustellen_Checklisten__01.08-10.09.2026.pdf` | 3 491 057 o, 10.09.2026, `b96a666504e88a42` | 82 pages, 38 dossiers `AKTE 01` à `38` ; 0 case OK cochée sur 1 102, 0 signature, 0 valeur IST, section B jamais remplie ; Main KORIDOR = une seule fiche pour six semaines calendaires ; annexe Personal avec intervalles discontinus | U3 (comparaison visuelle de la recette), F1 (maille AKTE), décision 29 | l'usage réel est une feuille de préparation, pas un procès-verbal |
| D5 | `JOS-QM-FB-IBK-001_V3.1_Interne-Baustellenkontrolle_aktuel.pdf` | 231 139 o, 28.09.2026, `b875fec6feb29324` | deux pages ; en-tête et pied `Version: 2.0`, `Stand: 01.06.2026` sur les deux pages, nom de fichier `V3.1` : anomalie confirmée ; neuf sections aux titres exacts relevés ; 19 champs, aucune case à cocher ; six préremplissables aujourd'hui, trois après l'update 2, dix réservés à l'inspecteur | U4 | version officielle (décision 30), sens de `Bauüberwacher`, date unique pour une visite multi-Schichten |
| D6 | `Vorlage LNW _Infrago-Josan_leer.xls` | 59 904 o, 28.09.2026, `3d6c4b309cc3a622` | une feuille `SiLei`, douze lignes numérotées, sept zones, deux blocs `Arbeitszeit` dont un réservé au bureau, légende de quatorze lettres ; résidus en `S12` et `S13` ignorés | U5 InfraGO, matrice de 34 champs | douze ou quinze lignes (décision 26), sigles `SVS`, `NK`, `ÜZ`, `NZ`, `SZ`, `FZ` |
| D7 | `LNW_Tagesnachweis_Protokoll_Personal_TEMPLATE_LEER.pdf` | 30 299 o, 28.09.2026, `4c52507988d38b63` | une page, quatorze colonnes plus la signature du salarié par ligne, dix lignes, légende de douze lettres, `Stand: Dezember 2023`, `FB B1-02-01` | U5 FWD, matrice de 32 champs | `zur AAR Nummer`, `Bündelmaßnahme zu`, `MFW` (décision 27) |
| D8 | `Vorlage Leistungsnachweis_FWD_commment remplir 2.xlsx` | 42 574 o, 28.09.2026, `07b9f1d159bd11a4` | onze feuilles ; six colonnes seulement, `Personalnummer` et les six colonnes techniques absentes, `Von`, `Bis`, `Pause` écrasés dans une cellule | U5, table des codes de rôle | lettres `F` et `V` hors légende FWD (décision 25) |
| D9 | `Vorlage_FWD_LNW_commentremplir1.xlsx` | 153 706 o, 28.09.2026, `384a1d55b9240678` | cinquante feuilles, même forme ; sur les 61 feuilles de D8 et D9 : `K` 118, `F` 108, `C` 48, `V` 14, `C/U` 8 | U5 | idem |
| D10 | `LNW Groß-Gerau 22.02.26 A676103.pdf` | 636 363 o, 28.09.2026, `5dbed69a112554f6` | scan sans couche de texte, examiné visuellement ; `zur AAR Nummer` vide et A-Nr. écrit dans `Baumaßnahme` ; `V` ajouté à la main dans la légende ; signatures de salariés vides sur les huit lignes | U5 | `zur AAR Nummer` (décision 27), signature par ligne (décision 29) |
| D11 | `Lohr am Main_13.09.pdf` | 218 503 o, 28.09.2026, `2774b20be9f04ad1` | InfraGO rempli, quinze lignes ; service `21:00` à `09:45` sur une ligne datée du jour de début ; pause `45` ; zone bureau `SVS 10,00`, `NK 1,00`, `NZ 6,50`, `SZ 3,00` ; seul le bloc SAKRA signé | U5 (nuit, pause, pagination) | pause 45 contre 60 (décision 24) |
| esquisse | `JOSAN_PROMPT_CLAUDE_V2_PRECIS.md` | 42 050 o, 28.09.2026, `a8f084d38183d4be` | tracée clause par clause en annexe A | partout | entre au Wortlaut avec ce concept |

Deux règles sur ces pièces. D1, D4, D6, D8, D9, D10 et D11 portent des noms, des téléphones ou des contacts réels : ils restent hors du dépôt, référencés par chemin et empreinte, et n'entrent ni dans la démo ni dans les captures. D2, D3, D5 et D7 sont vierges : je propose de les copier dans `docs/UPDATES-13/vorlagen/` pour que le gabarit dont l'application produit les PDF soit celui de la chronique, à l'octet près (décision 45).

## 1. Le diagnostic, en sept phrases mesurées

Un. L'application a un seul moteur de vérité par domaine, mais sa surface de stockage est faite de 25 blocs entiers. Deux personnes qui touchent deux choses différentes du même domaine écrivent la même ligne et se refusent l'une l'autre. Les tables par ligne existent depuis le 12.09, `app_config.read_from` vaut `kv` partout, et 4 domaines sur 23 ont une branche de lecture vers leur table. C'est la cause de fond du message « Ein anderes Gerät war schneller », dont les trois causes locales ont été corrigées le 28.09.

Deux. L'identité d'une Schicht et d'un chantier est positionnelle. La clé des LN, des photos, des affectations de facture et des contrôles est `semaine|index du bloc|jour`. La suppression réindexe (`baustelleCascade.js:731`), la duplication ne réindexe pas (`App.jsx:5020`). Le chantier n'est qu'une grappe de noms (`baustellenRegister`) et n'a pas de numéro de dossier.

Trois. Le prévu, le constaté et le signé se confondent. Une croix au plan fabrique un LN `akzeptiert` sans document (`ln/logic.js:127`). Un bouton de l'onglet Klassisch accepte une photo jamais ouverte (`App.jsx:9580`). Une sortie de stock vaut consommation, l'état `benutzt` est inatteignable. L'Erlös affiché « fakturiert » est l'encaissé (`geld.js:230`) et « davon eingegangen » retranche deux fois (`WirtschaftCockpit.jsx:662`). Un zéro de coût et un montant inconnu s'affichent pareil (`statistik/logic.js:710`).

Quatre. Les écrans existent pour tout, les décisions sont dispersées : deux lecteurs de Bericht identiques et minuscules, deux formulaires de création de tâche, deux « Lohn-Monat », deux sources de stock divergentes (n°309), deux listes d'alertes voisines, une alerte « Schicht nicht bestätigt » câblée à zéro (`TeamleiterBereich.jsx:297`).

Cinq. Les documents qui sortent de la maison n'ont pas d'objet dans l'application. La Baustellen-Checkliste porte 98 champs dont 67 sans source ; sur 38 fiches réelles, 0 case OK cochée sur 1 102, 0 signature, 0 valeur IST, section B jamais remplie. Le numéro AKTE n'existe nulle part. Les LNW n'ont ni objet, ni numéro, ni version, ni retour signé.

Six. Le classeur de Dispo n'est lisible à aucun pourcentage par l'importeur actuel : zéro semaine lue sur 54, pour quatre causes indépendantes. Une fois réparé, 182 cellules sur 4 696 resteraient sans destination, dont 112 marques « Maßnahme ist nicht von Josan », parce que le modèle de Schicht n'a aucun champ pour la propriété de la mesure, les contacts typés, les consignes ou l'état d'une Einweisung.

Sept. Les règles d'argent qui manquent n'ont jamais été dites : ni Tankgeld ni taux kilométrique dans `src/` ; Stundenlöhne sans date d'effet ; mois clos qui détecte sans refuser. Et la surface visuelle a grandi sans charte : 463 couleurs pour 37 variables, 82 `!important`, un seul fichier de style de 558 Ko.

## 2. Les sept fondations

Les 14 updates étaient une liste d'écrans. Ce qui professionnalise l'application, c'est sept fondations sur lesquelles chaque écran, ancien ou neuf, vient se poser.

### F1. Une identité stable pour tout ce qui vit plus d'un jour

Chaque Schicht reçoit un identifiant persistant, non dérivé du titre, de l'index du bloc ni du Kunde, conservé au déplacement, à la copie de semaine et à la duplication d'un Kasten. Chaque chantier reçoit un numéro de dossier, l'AKTE, tiré du compteur de la maison qui survit à une sortie d'usine (clause 209). Une table de résolution traduit les anciennes clés vers ces identifiants pour LN, Postfach, confirmation, Durchführung, carburant et fichiers. Le rattachement au projet suit `gehoertZuProjekt` : Projekt-Nr., puis A-Nr., puis nom associé, jamais le Kunde seul ; deux chantiers du même Kunde ne fusionnent pas ; un rapprochement ambigu est proposé puis confirmé. Une copie de semaine crée de nouvelles Schichten. La duplication d'un Kasten réindexe ce que la suppression réindexe déjà. Le format compact des semaines (`packWeek`, `unpackWeek`) s'étend avec aller-retour sans perte, sans gonfler les semaines qui n'ont pas les nouveaux champs, même doctrine que `maId` et `zweitfunktion`.

### F2. Trois couches de vérité, jamais mélangées

Tout fait porte sa couche : Plan, Befund, Beleg. Toute valeur porte sa provenance : source, auteur, heure, version ; le texte d'origine d'un import reste accessible à côté de ce qui en a été classé. Une couche n'écrase jamais une couche inférieure en silence, une couche supérieure ne se déduit jamais d'une inférieure. Le plan prépare un document, il ne prouve pas la réalisation ; une sortie de stock n'est pas une consommation ; une croix au plan n'est pas un LN accepté ; une case vide n'est pas un OK ; un champ inconnu reste « à renseigner », jamais OK, 0, fait, signé ou utilisé par déduction. A-Nr., Projekt-Nr., Share-ID et SAP sont quatre champs distincts qui ne se substituent jamais.

### F3. Le magasin par ligne, pour finir ce que le 12.09 a commencé

État au 29.09 pour `app:stammdaten` : la table `mitarbeiter` porte la fiche entière (migration `20260929004000` : colonnes manquantes, `weitere` jsonb jamais `{}` par défaut, `getragene_felder`), le déversement existe comme fonction rejouable `uebernahme_stammdaten()` (fiches et registre `austritte`, clé `source_key` = id du bloc, nu, celle que `ma_von_source` attend), prouvé sur le staging fiche par fiche (16/16, 9/9 départs) par le lecteur du dépôt `ficheAusZeile` ; les dix de la table inconnus du bloc sont sortis (clause 225, migration `20260929003000`, règle et non liste, posée sur les deux mondes). Ce qui manque encore avant le drapeau : l'écriture ligne par ligne dans `App.jsx` (une écriture au KV suivie d'un miroir en échec montrerait la valeur d'avant), puis rejouer le déversement, puis la preuve à l'écran, staging puis production.

Ordre de bascule par risque mesuré : `app:stammdaten`, `state:msgs`, `state:ln`, puis `state:finanzen`, `state:qualis`, `state:ist`, puis le reste. Par domaine : déversement une fois par service_role, double écriture le temps de prouver l'égalité à l'écran, câblage sur `backendFuer`, puis `read_from = tables`, un domaine à la fois, prouvé sur staging. Les projections `state:conf` et `state:fuelwk` se recalculent en silence après un refus ; les vestiges `state:brett` et `state:brettack` cessent d'être écrits ; le message de collision nomme la clé par `kollisionsText.js`. Toute modification de donnée sensible et tout envoi à un destinataire écrivent leur ligne au Verlauf.

### F4. L'objet Dokument, pour tout ce qui sort de la maison

Un document généré est un objet : modèle et version du modèle, projet, chantier, Schichten couvertes, période, données sources avec leur couche, horodatage, liste « à compléter », état (`Entwurf`, `zu ergänzen`, `gesendet`, `zurück erhalten`, `unterschrieben`, `abgelehnt`, `archiviert`). Il vit dans le Baustellen-Postfach et le Datencenter, jamais dans un stockage parallèle. Après signature ou acceptation, toute régénération crée une nouvelle version reliée à la précédente. L'application ne fabrique jamais une signature ni une case OK : le retour signé est une pièce déposée, rapprochée au bon document, à la bonne semaine, à la bonne version. Les valeurs incertaines figurent dans la liste « à compléter », jamais comme certitude dans le PDF. Les droits suivent la matrice existante ; export et envoi sont auditables. Le rendu est un PDF fidèle aux libellés du gabarit, paginé, avec aperçu à l'écran ; chaque PDF se mesure avant de s'écrire et se relit par `pdfjs-dist` comme un écran se relit dans le navigateur.

### F5. Une seule file de décisions

Une anomalie transversale est un fait unique, produit par une seule règle, avec propriétaire, cause, chantier ou Schicht, date limite, preuve source, impact et action directe vers l'écran propriétaire. `eskalationen` produit huit sortes d'alertes et en manque huit : Einweisung manquante avant Schicht, LN à signer ou en retard (existe), contrôle à compléter, absence ou qualification manquante, matériel non prêt, logement non réservé, rapport critique, tâche bloquée, Schicht non confirmée. Priorité par urgence réelle : départ proche, impact sécurité ou financier, retard. Accusé de prise en charge et délégation par la tâche existante ; le résultat est tracé ; rien ne s'auto-clôt parce qu'un badge a disparu. Le digest de la Geschäftsführung et le radar de Koordination lisent la même file. Les compteurs des menus (section 4A) en sortent aussi.

### F6. La tâche comme colonne vertébrale

L'objet tâche existant, ses neuf états et ses gardes restent. `refTabelle` devient visible et prend `berichte`, `dokumente`, `einweisungen`, `unterkunft`, `material`. Trois champs entrent : motif de blocage, dépendance, preuve de réalisation ; les champs non pertinents ne sont pas imposés aux petites tâches. Les pièces d'une tâche liée à un Bericht ou à un LN restent sur leur source, la tâche les référence. La garde de rôle devient inconditionnelle. Le calendrier lit la Frist opposable. Rappels et notifications seulement aux personnes concernées, sans doublon à chaque ouverture.

### F7. Le registre comme définition du fini

Un écran ou un geste n'est livré que lorsqu'il est enregistré dans le registre des 191 pages avec ses ancres, joué dans une recette sur desktop et sur téléphone, passé au Gate Sweep et, pour un document, relu dans son PDF. Chaque livraison rend les six pièces que l'esquisse exige : écart mesuré, modèle et migration, écran et parcours, règles et données absentes, tests automatiques et recette manuelle desktop, mobile et PDF, décisions humaines restantes. Les 2 402 contrôles « ohne » doivent baisser ; les 42 FAIL du registre (19 outils du Master, 9 du Leitstand Kraftstoff, 4 du Mitarbeiter, 10 dispersés) sont traités dans la même campagne. Avant chaque phase, le parcours réel du profil concerné (Dispo, Sakra, LN-Management, Geschäftsführung, Lohn, Material) est ouvert et constaté à l'écran.

## 3. Les quatorze updates, retravaillés et complets

L'ordre est celui des dépendances. Chaque update reprend désormais tout ce que l'esquisse demandait ; l'annexe A en fait la preuve.

### Phase A. Le socle

**Update 14. Les collisions.** Fait le 28.09 : file d'écriture par clé, version qui ne redescend jamais, verrou qui se rouvre après un refus (banc n°460, suite verte). Reste : F3 en entier. Livrable : le message ne se produit plus qu'entre deux appareils sur la même ligne d'une table, et il nomme la ligne.

**F1 et F2, posées avant tout écran.** Migration de forme avec sauvegarde préalable. Tests sur données compactées anciennes, import et réimport, déplacement de bloc, copie de semaine, duplication, annulation partielle, données manquantes, droits et historique. Rien n'est renuméroté ; aucun LN accepté, bulletin ou pièce liée n'est effacé. La règle de correspondance et les cas d'arbitrage humain sont documentés.

### Phase B. La vérité de la planification

**Update 2. Planification complète et lisible, import de septembre fiable.**

La saisie distingue six familles, et chacune a sa place dans le modèle et dans le panneau de détail. (a) Données de base de la Schicht : Kunde, chantier, mesure, A-Nr., Projekt-Nr., SAP, horaires, Treffpunkt. (b) Contacts généraux et Einweisung SAS, Flapo, autre : nom, téléphone, lieu et heure éventuels, portée, source. (c) Obligation et état d'Einweisung : `zu tun`, `geplant`, `erfolgt`, `Unterschrift ausstehend`, `Nachweis erhalten`, jamais coché à partir d'une note. (d) Art der Arbeit, SiPla, documents à emporter. (e) Autant de remarques et commentaires libres que nécessaire, datés, catégorisables, visibles au bon jour et au bon destinataire, sans troncature à la sauvegarde, à l'écran ni à l'impression. (f) Propriété de la Maßnahme, distincte de ce que JOSAN fournit réellement : personnel, matériel, chaque prestation, avec `Josan`, `Fremdfirma` nommée ou `unbekannt`. Une détection par mots-clés propose une classification et demande confirmation ; elle ne transforme jamais un avertissement en Treffpunkt, en propriété ou en fait confirmé.

Le Wochenplan reste scannable : badges, contact et alerte courts dans la cellule, indicateur du nombre de remarques, priorité visible, panneau de détail plein et éditable pour les champs longs, recherche, impression et export lisibles. Copier une note sur plusieurs jours exige une portée explicite ; modifier la note d'un jour ne modifie pas les autres sans choix conscient. Plusieurs Schichten le même jour et la nuit qui traverse minuit sont prévues.

L'importeur reçoit un adaptateur dédié à la grammaire mesurée de la Dispo : onglets `JJ.MM.AA-JJ.MM.AA`, lundi en A1, sept groupes de six colonnes en A, G, M, S, Y, AE, AK, lignes de titre reconnues par le triplet LN, LO, RE, valeurs d'étiquette balayées sur les offsets 1 à 5, Kunde et A-Nr. découpés par une règle affichée, absences de la colonne A rapprochées des Mitarbeiter et proposées au module Urlaub. Un aperçu `cellule → chantier, date, champ` précède toute écriture, avec le compte des cellules importées et non reconnues, la détection des doublons et une sauvegarde. Pas de faux succès : un téléphone, `130m ATWS`, une consigne ou la ligne d'avertissement restés dans une cellule non mappée sont montrés. Les notes ambiguës gardent leur texte brut en « à classifier », avec un type proposé et une confirmation demandée. Réimporter ne multiplie pas les notes et n'écrase pas une correction humaine plus récente. Le classeur ne touche jamais au personnel.

Recette D1, mot pour mot : `28.09!B34` devient une alerte de propriété ou consigne, pas un Treffpunkt ; `21.09!M46` et `M47` deviennent deux contacts d'Einweisung différents ; `28.09!M49` et `N49` distinguent quantité et unité de matériel ; `21.09!AC23` garde la cause d'annulation et n'annule pas un autre jour ; `28.09!G9` apparaît comme consigne documentaire. Après rechargement, export et réimport, ces cinq faits, leur portée et leur texte original restent retrouvables. Sur mobile, le tableau reste scannable et le détail long lisible sans texte coupé.

**Update 1. Code propre pour les doubles fonctions.** Le mécanisme existe depuis le 17.09 ; la garantie qu'il ne produit ni deux heures, ni deux suppléments, ni deux lignes de paie est structurelle (`lohn.js:597`). S'ajoute une entrée de combinaison au catalogue, distincte d'une fonction simple : code, libellé, code primaire, code secondaire, actif, date d'effet. `302 = SAS/BE` est préréglé ; si `302` est déjà occupé par une fonction maison, la collision est montrée à l'administrateur qui choisit un code libre, et `302` existant n'est jamais écrasé. L'ordre des composantes compte : `SAS/BE` et `BE/SAS` ne fusionnent jamais. Dans le Wochenplan, `302 SAS/BE` se sélectionne en un geste et les deux composantes restent pour l'habilitation et la PSA. Une personne = une affectation par Schicht ; le code combiné apparaît dans la planification et les exports sans inventer un second salarié. La règle de paie de la fonction primaire reste jusqu'à décision explicite ; elle s'affiche sur le bulletin et le Nachweis. Les mappages FWD et InfraGO restent des tables réglées par Kunde, jamais déduites de `302`. Migration : les paires historiques `300 SAS + 250 BE` sont converties vers la nouvelle entrée seulement si la correspondance est sans ambiguïté ; les deux composantes d'origine, les montants passés et les codes de fonctions simples sont conservés. Tests : collision de code, import d'une paire historique, qualification pour les deux fonctions, une ligne par personne au LN, une seule rémunération.

**Update 15. ATWS : le nombre de Box à côté de la quantité.** Ajouté par toi le 28.09 après l'acceptation du concept (clause 220) : « lorsqu on planifie le atws comme materiel dans le wochenplann on doit pouvoir egalement mettre a cote le nombre de box..uniquement pour les atws ». La ligne de matériel du Kasten (`block.mat[]` : `name`, `menge`, `einheit`, `status`, `standort`, `artikelId`) reçoit un champ `boxen`, nombre entier, qui n'apparaît, ne se saisit et ne se stocke que si l'article est un ATWS (catalogue `std-atws-*`, catégorie ATWS, ou nom qui le dit après normalisation) ; pour tout autre article le champ n'existe ni à l'écran ni dans le stockage. Les mètres et les Box sont deux valeurs distinctes, jamais converties l'une dans l'autre. Aller-retour sans perte dans `packWeek` et `unpackWeek` (nouvel index, sans gonfler les semaines qui n'ont pas de Box, même doctrine que `zweitfunktion`), dans l'export et l'import Excel de la maison (ligne `M`, nouvel offset), dans la copie de semaine et la duplication d'un Kasten. Lecteurs : la cellule et la mosaïque affichent `130 m · 4 Box` ; Material lit les Box comme demande ; la Checkliste B.4.3 ATWS écrit son `SOLL` avec mètres et Box ; le mouvement de matériel de l'update 12 peut porter les Box sorties et rendues ; la Chronik et l'export à plat les portent ; cinq langues. Le classeur de Dispo écrit `130m ATWS` et `4TD` côte à côte : ce que `TD` désigne reste à dire par la Dispo avant qu'un import n'en fasse des Box (décision 46). Recette : planifier `ATWS 130 m` et `4 Box`, recharger, exporter, réimporter, copier la semaine, dupliquer le Kasten, les deux valeurs restent ; un article non ATWS ne montre pas le champ ; une semaine ancienne sans Box se lit sans changement.

### Phase C. Les documents

**F4, posée avant tout document.**

**Update 3. Une Baustellen-Checkliste vivante par chantier.** À la création ou à la réconciliation d'un chantier, un brouillon unique par AKTE, visible dans son dossier, consolidant toutes les semaines de la grappe (la fonction qui rassemble les volets du Postfach de plusieurs semaines n'existe pas et sera écrite) ; jamais une nouvelle checkliste chaque KW. Le brouillon se recalcule avec les changements planifiés ; une version exportée ou signée est figée et historisée. Si le projet est absent ou l'identité ambiguë, le rapprochement à confirmer est affiché. Correspondance D3 : `AKTE`, `AUFTRAGGEBER`, `Zeitraum`, `BAUSTELLE` depuis le projet et les Schichten ; `FUNKTION & ANZAHL (MAX.)` comme effectif maximal sur un même jour, sans doubler les doubles fonctions ; sections A et B par prestation, personnel, documentation et matériel, ligne par ligne, jamais par drapeau global ; `SOLL` depuis le plan et le devis ; `IST` depuis présences et consommations confirmées, donc vide tant que l'update 12 n'existe pas ; `OK` seulement après contrôle humain. « Maßnahme ist nicht von Josan » oriente la propriété de la mesure ; des collaborateurs et matériels JOSAN peuvent figurer en A et des prestations d'une autre entreprise en B ; entreprise étrangère inconnue = champ à renseigner, jamais « Josan ». Page 2, Personal-Anlage extensible : chaque salarié, rôle, date, heures, nombre, statut et détails d'engagement, intervalles compressés, une ligne par personne et par horaire, sans coupe au nombre de lignes imprimées ; une ligne planifiée et non confirmée reste marquée comme telle. Le PDF TEMPLATE_LEER fait foi sur le DOCX, et l'écran affiche quelle version il suit. Recette : chantier externe avec 3 salariés JOSAN, FA fourni par une autre société et Sh2 fourni par JOSAN, A et B reflètent chaque objet ; un chantier de trois semaines a un seul dossier et une version actualisée, la version déjà signée reste identique ; aucun OK, nom manquant ou signature n'est inventé ; le PDF est lisible, paginé, fidèle aux libellés D2 et D3, comparé visuellement à D4.

**Update 4. Bouton « Baustellenkontrolle vorbereiten ».** Depuis le chantier et depuis sa Schicht ; génère un brouillon à la demande, avec aperçu, téléchargement et impression, liste des données manquantes, révision et rattachement au Postfach. Aucun contrôle « effectué » n'est créé automatiquement parce qu'une Schicht est terminée. Sections 1 à 9 : seuls identité, lieu et période, responsables et contacts connus, mesures et installations planifiées ou confirmées en les distinguant, personnel et qualifications disponibles, référence SiPla et Einweisungen connues sont remplis. Constatations, conformité PSA, défauts, mesures correctives, jugements, dates de vérification réelle et signatures restent à l'inspecteur. Portée choisie et imprimée : une Schicht ou une visite couvrant plusieurs. Le conflit est mesuré : le nom du fichier dit `V3.1`, l'en-tête et le pied disent `Version: 2.0`, `Stand: 01.06.2026` sur les deux pages ; il est affiché au responsable du modèle et une version approuvée est exigée avant export officiel ; le brouillon se prépare sans falsifier la version. Les neuf sections portent les titres exacts relevés dans `docs/UPDATES-13/D5-baustellenkontrolle-releve.md` ; les sections 3 à 8 n'ont qu'un champ `Bemerkung:` chacune et restent à l'inspecteur. Recette : bouton, PDF prérempli, cases de constat non évaluées, inspecteur complète, signature ou preuve déposée, version figée ; nouveau contrôle = nouvel acte ; SiPla absent = « à renseigner ».

**Update 5. Préparer les LNW FWD et InfraGO depuis la Dispo.** Stammdaten du Kunde : `LNW-Typ` (FWD, InfraGO, autre ou manuel), version du modèle, date d'effet, périodicité, table de codes de rôle, règles contractuelles des Ausfallschichten. Un Kunde non réglé produit une alerte de choix, jamais une supposition fondée sur son nom. Le document est une Vorbereitung pour signature, pas un LN accepté ni un constat d'heures. Périodisation : mission de 1 à 7 jours calendaires = un brouillon couvrant exactement les jours de la mission, même si trois jours traversent une limite de KW ; mission plus longue = un LN par semaine ISO, première et dernière semaines partielles ; au moins un retour signé par LN hebdomadaire pour un chantier d'un mois ; jours annulés jamais convertis en heures prestées ; Ausfallschichten selon les règles contractuelles du Kunde et le statut existant ; une autre périodicité exigée par le client est configurable et affichée, sans changer les dossiers déjà signés. Matrice commune : Kunde depuis les Stammdaten ; Baustelle, Maßnahme, Ort, Zeitraum, A-Nr., Projekt-Nr., Share-ID, SAP depuis leurs sources respectives ; Strecke et km seulement si connus ; personnes depuis les affectations stables ; fonction depuis le code reconnu et le mapping du modèle ; `von`, `bis`, `Pause` depuis le réel validé (`istEinsatz`), sinon le prévu marqué `geplant` ; matériel depuis la consommation confirmée avec quantité, unité, date, jamais depuis une sortie de stock ; un matériel seulement planifié figure dans un encart `geplant` du brouillon ou reste à confirmer avant signature ; valeur absente = blanc et item « à compléter », jamais une valeur d'exemple. FWD (D7 à D10) : AAR, SAP et IH, mesure et lieu, employés, rôles, heures, pause, MFW et matériel, remarques, signatures ; justificatif de journée, dix lignes, une feuille par jour, signature de salarié par ligne. InfraGO (D6, D11) : son propre en-tête, ses colonnes de personnel, temps et fonction, son espace matériel et remarques ; justificatif de période, une date par ligne. Jamais une mise en page pour l'autre. Un code sans mapping bloque la finalisation et reste visible ; `O` reste interdit côté FWD pour `300 SAS`. Un service `21:00-09:45` se termine le lendemain sur une ligne datée du jour de début ; la pause réelle reste distincte du temps prévu. Vingt salariés sur trois jours : lignes et pages ajoutées, en-tête répété, zone de signature adaptée, chacun représenté sur chaque date travaillée. Transmission : Sakra ou responsable désigné déterminé, destinataire, période, modèle et données manquantes affichés, action « envoyer la préparation » par la communication et les rôles existants ; jamais d'envoi automatique à un contact externe ni de « signé » à l'envoi ; le Sakra reçoit une version consultable et imprimable, fait compléter et signer, renvoie photo ou PDF ; LN-Management rapproche avec le bon document, la bonne semaine, la bonne version, contrôle, refuse avec motif ou accepte ; versions envoyées et preuve reçue conservées. Recette : FWD de 3 jours avec 20 salariés ; InfraGO d'une nuit, date de fin correcte, pause non inventée ; chantier d'un mois = 4 ou 5 LN ; Kunde non mappé = décision visible ; absence du Sakra = aucune transmission silencieuse ; correction après signature = nouvelle version.

### Phase C bis. La saisie des heures, centralisée (update 17, clause 226 du 29.09)

**Ce que la mesure dit (29.09).** Un seul fait, « ce qui s'est passé sur la voie pour cette personne ce jour-là », vit aujourd'hui dans quatre magasins et quatre écrans : `state:anwesen` (présent ou absent par personne et Schicht, écrit par `setAnwesen`/`mutiereAnwesen` dans `App.jsx`, par `PraesenzKontrolle` et par le pointage du Sakra sur le téléphone), `state:ist` (heures réelles von/bis, écrites par `PraesenzKontrolle` et par la Bestätigung), `state:durchfuehrung` (le constat de l'Einsatzplaner, `durchgefuehrt`/`nicht_durchgefuehrt`, clé `dwKey`), `state:antraege` (Urlaub, Krank, lus par Abwesenheit et par la paie), plus la promesse `state:conf`, la Kontrolle `state:elkontrolle` et la clôture `state:monatsabschluss`. Les écrans : « Durchführung » (groupe KOMMUNIKATION, `DurchfuehrungBoard`), l'onglet « Präsenz » du LN-Management (le même composant `PraesenzKontrolle`, réutilisé, l'onglet `seg === "praesenz"`), « Abwesenheiten » (liste seule ; l'action vit dans Anträge et Verfügbarkeit), Lohn-Monat (corrections, update 16). Les droits : `rechteDienst.darf("durchfuehrung", drole, schreibRechte)`, `DISPO_ALLOW.lohn` porte `durchfuehrung`, `SCHREIB_BEREICHE.durchfuehrung.standard` nomme `lohn` (06.09 : « ce module doit également être vu et bearbeitet par le Lohn »), surcharge par la Geschäftsführung dans Stammdaten › Schreibrechte. Ce que Wilfrid nomme est exact : plusieurs copies, des accès différents, et chaque lecteur (paie, LN, Abwesenheit) recompose le fait à sa manière (`statusWirkung`, `praesenzVergleich`, `KATEGORIE_VORRANG`).

**Update 17. Un seul Zeitbefund, deux rôles qui le travaillent ensemble.** C'est la couche Befund de F2, une fois. Un objet `Zeitbefund` par personne et par Schicht (identité F1 : `sid` + personne ; par jour pour une absence sans Schicht) porte : le plan (heures prévues, fonction, depuis le Wochenplan, jamais réécrit), la promesse (Bestätigung), la présence (`anwesend`, `abwesend` avec motif qualifié, `offen`), les heures réelles (`von`, `bis`, `pause`, distinctes du prévu), le constat de Durchführung, la source de chaque valeur (qui, quand, par quel canal : Sakra au téléphone, Einsatzleiter, Lohn, LNB, import), les corrections (règle de l'update 16 : catégorie de motif et texte, « gesehen » par chefin, teamleiter, master ; un mois clos ne se corrige plus), le fil de Klärung (celui de `modules/ln/klaerung.js`, référencé, pas copié). Un magasin : la table `zeitbefunde` (F3, une ligne par personne et Schicht, migration avec classe `betrieb`, sauvegarde et remise à zéro nommées), lue par un repository unique `src/modules/zeitbefund/` ; pendant la transition, un adaptateur pur recompose le Zeitbefund depuis les quatre magasins (`zeitbefundAus(anwesen, ist, durchfuehrung, antraege, conf)`), les écritures passent par les commandes du repository et sont miroitées vers les anciennes clés tant qu'un lecteur les lit encore ; à la fin, `state:anwesen`, `state:ist` et `state:durchfuehrung` deviennent des projections (comme `state:conf` et `state:fuelwk`, n°461) puis cessent. Une seule règle de droits : `zeitbefund` dans la matrice, standard `einsatzleiter, teamleiter, lohn, lnb, chefin, master` ; le Sakra signale (présent, absent, heures) pour sa propre équipe et le jour même, sans qualifier ; le Mitarbeiter lit le sien et peut contester (Klärung) ; la surcharge de la Geschäftsführung dans Schreibrechte continue de s'appliquer. Aucun accès par copie : l'onglet « Präsenz » du LN, l'entrée « Durchführung », le Lohn-Monat et « Abwesenheiten » ouvrent LE MÊME écran, avec la même donnée et les mêmes droits.

**L'écran « Zeiterfassung »** (section 5, écran 17 ; l'entrée de menu « Durchführung » le porte, aucune entrée nouvelle, n°60 tenu ; l'onglet Präsenz du LN et le Lohn-Monat l'ouvrent à la semaine ou au mois voulu, le Sakra le reçoit dans sa Mappe pour le jour) : une grille semaine ou mois, par chantier et par personne, plan à côté du réel, écart en clair (« +0:40 », `differenz.js`), pastilles d'état par sa couleur ; filtres « à saisir avant la clôture », « absents sans constat », « écarts », « en Klärung », par chantier, par personne, par rôle de saisie ; gestes en masse (tous présents pour ce Kasten, heures du plan reprises comme réel pour ce Kasten avec la source « nach Plan » et jamais par défaut, absence sur une période, Durchführung d'un Kasten entier) ; navigation au clavier dans la grille ; téléphone : une colonne, une personne par carte, 44 px ; historique par case (qui a écrit quoi, quand, corrigé par qui et pourquoi) ; annulation dans la session ; file hors ligne (doctrine B) ; la Klärung s'ouvre dans la case ; la clôture de mois refuse tant qu'un Zeitbefund attendu est `offen` et le dit par personne ; export vers le Nachweis (update 10) et vers la LNW-Vorbereitung (update 5) depuis la même donnée. Les lecteurs (`lib/lohn.js` `statusWirkung`, `lohn/nachweis.js`, `ln/klaerung.js` `praesenzVergleich`, `abwesenheit/logic.js`, la Fahrgemeinschaft pour le conducteur manquant) passent par le repository unique et non plus par les clés. Recette : une semaine de trois chantiers, dix personnes ; le Sakra signale au téléphone deux absents et une heure de fin ; l'Einsatzleiter qualifie les motifs ; le Lohn corrige une pause avec motif et le Teamleiter le voit ; le LNB ouvre la même semaine depuis Leistungsnachweise et lit exactement la même chose ; la clôture du mois refuse tant qu'un constat manque et nomme la personne ; le Nachweis et la LNW-Vorbereitung sortent de la même donnée ; aucune valeur n'est posée par défaut, le cadenas du mois clos tient ; testé Einsatzleiter, Lohn, LNB, Sakra, Mitarbeiter, téléphone et clavier.

**Update 17 bis. Le Büro-Kalender, la saisie par exception (clause 227 du 29.09).** Ce que la mesure dit : les heures de bureau sont une SAISIE jour par jour (`BueroTab`, « Büro-Tag erfassen », `state:buero` : `{maId, datum, von, bis, stunden, notiz, akteur, ts, geprueft}`), jamais une déduction du plan (cahier §6) ; la règle du contrat existe (`bueroSoll(konfigMa)`, `state:buerokonfig`), le mois se valide et se clôt (`geprueft`, `state:bueroabschluss`), le Nachweis de bureau et le DATEV en sortent (`bueroLohnMonat`, `bueroDatevZeilen`), l'AZK du mois précédent est relu (n°143). Ce qui entre : une seconde option, à côté de la première, dans le même onglet : le calendrier du mois par salarié de bureau, prérempli par la règle du contrat (jours ouvrés, heures par jour) et par les jours fériés de la maison (`lohn_feiertage`), où le Lohn-Manager clique les jours d'ABSENCE (Urlaub, Krank, unbezahlt, Feiertag, sonstiges, demi-journée, avec motif quand la règle l'exige) ; les jours restants sont proposés comme travaillés `nach Vertrag` et marqués ainsi dans chaque entrée (source visible, jamais un défaut muet) ; rien ne compte avant la validation explicite du mois, la même qu'aujourd'hui ; l'Urlaub des Anträge déjà approuvés est proposé d'office et jamais compté deux fois ; un mois clos ne se corrige plus ; une entrée saisie à la main garde priorité sur la proposition du calendrier ; clavier et téléphone. Recette : un salarié de bureau à 168 h, un mois avec deux fériés, trois jours de Krank cliqués, un Urlaub approuvé d'avance qui apparaît sans clic ; la validation produit le même `state:buero` et le même Nachweis qu'une saisie jour par jour équivalente (banc d'égalité) ; le mois clos refuse un clic de plus ; l'AZK ne change pas de méthode.

**Ordre.** L'update 17 précède la phase E (les updates 10, 11 et 16 lisent le Zeitbefund) et l'update 5 y prend `istEinsatz`. Il se réalise en parallèle de la phase D (modules disjoints), l'intégration dans `App.jsx` restant sérialisée. L'update 17 bis ne dépend pas du Zeitbefund et se réalise avec lui.

### Phase D. Le poste de décision

**F5 et F6, posées avant tout écran.**

**Update 6. Berichte.** Un seul lecteur, monté dans les deux écrans : page ou panneau large et redimensionnable, texte intégral non tronqué en paragraphes, auteur, date, chantier, Schicht (deux champs neufs), pièces jointes avec aperçu sécurisé et téléchargement par `DateiLink`, historique de lecture complet, historique de traitement daté. Sur mobile, le lecteur occupe la largeur utile ; écriture et relecture sans zoom horizontal. Une ou plusieurs pièces à la création et, selon les droits, en complément daté après dépôt ; types, taille et erreurs explicites ; retrait avant envoi ; pas de perte du brouillon. `lu` distinct de `traité`. Transformation en tâche liée ou rattachement à une tâche existante, sans copier le texte dans un second Bericht. La fermeture ou la correction d'un Bericht ne supprime pas ses preuves. Les statuts `neu`, `gelesen`, `in_bearbeitung`, `erledigt` et l'audit restent ; toute évolution est migrée et testée ; le banc qui exige la forme littérale de `frage(...)` est réécrit avec l'écran. Recette : rapport long avec deux PDF ou photos sur écran large et téléphone ; naviguer, lire, revenir à la liste sans perdre les filtres ; joindre une pièce supplémentaire autorisée ; refus de fichier visible ; même état pour Geschäftsführung et Teamleiter selon droits ; pas de boîte de confirmation transformée en lecteur permanent.

**Update 7. Koordination comme poste de décision.** La matrice `vue actuelle → action unique ou doublon → destination` est rendue (`docs/UPDATES-13/ECART-updates-6-7-8.md`, 7.2). Quatre vues n'offrent aucune décision propre ; radar et Morgen-Digest sont un doublon fonctionnel. Le concept fusionne les deux listes en une file unique (F5), corrige `bestaetigungOffen: 0`, ajoute les huit alertes manquantes, donne à chaque entrée cause, chantier ou Schicht, date limite, responsable, preuve source, impact et action directe ; une même anomalie affichée dans plusieurs modules reste un même fait. Les retraits de vues sont proposés en section 4A et 8, exécutés sur ton ordre seulement, avec redirection des cibles écrites en dur dans `eskalationen` et `BERICHT_ZIEL`. Recette : la Schicht `21.09!AC23` (Einweisung Flapo absente) produit une entrée actionnable et une seule tâche liée ; une fois le fait résolu ou la Schicht annulée, la file reflète le statut exact sans écraser la cause ; une carte du Zahlen-Cockpit n'est pas recopiée sous un autre titre.

**Update 8. Aufgaben.** Les neuf états et leurs transitions restent. Chaque tâche : titre actionnable, description, source, chantier, Schicht, créateur, responsable unique ou équipe explicite, échéance, priorité, pièces, commentaires datés, motif de blocage, dépendance, preuve de réalisation, contrôle, historique. Liste dense avec recherche et filtres enregistrables (à moi, en retard, bloquées, à vérifier, chantier, responsable), tri stable, calendrier synchronisé sur la Frist opposable, détail en plein panneau, édition sans perte, commandes explicites attribuer, démarrer, bloquer, terminer, renvoyer pour correction, vérifier. Un exécutant ne s'auto-valide pas ; la garde de rôle est fermée. Recette : tâche issue d'un Bericht, échéance demain, `offen → zugewiesen → in_arbeit → blockiert (motif) → erledigt (preuve) → geprueft` ; retour insuffisant par `unzureichend` avec motif ; toutes les vues montrent la même tâche et le même historique ; testé employé, responsable et Geschäftsführung, téléphone et clavier.

### Phase E. L'argent

**Update 18, réalisé le 29.09 (clause 229) : les fonctions sont nachweisfest.** Mesuré : le damier imprimé du Nachweis était une grille écrite à la main (treize codes) où une fonction de la maison n'entrait que si elle portait des heures ; un code de combinaison (`302 SAS/BE`) écrit d'un trait se découpait en « 302 SAS » + « BE », donc sans code, donc des heures dans « (offen) » ; aucun gabarit vierge à jour n'était téléchargeable. Posé : `abrechnungsCode` (lib/funktionen.js), la porte unique du code sous lequel la paie compte : une paire ou une combinaison compte sous sa PREMIÈRE fonction (`SAS/BE` comme `300 SAS`, `302` comme `300`), `funktionsCode` gardant son verdict pour les portes de qualification (les deux se jugent) ; `funktionenTeilen` découpe un code de combinaison en ses deux fonctions ; le Nachweis compte sous la première et écrit les deux dans `als` ; le damier imprimé donne une case à chaque fonction active, à zéro aussi ; `leereVorlageDaten` et `nachweisLeereVorlagePdf` : le gabarit vierge, la même page à la case près, sans valeur, avec toutes les fonctions actives, téléchargeable depuis l'onglet Nachweis (« Leere Vorlage (PDF) », cinq langues) ; relu par pdfjs-dist au banc `wortlaut-229-funktionen-nachweisfest` (11 mesures). Le bulletin, le DATEV et la LNW-Vorbereitation lisent la même porte (à vérifier par l'update 10 quand il relira les taux).

**Update 9. Defizitanalyse.** Pour une période, un projet, un Kunde ou une Schicht : CA facturé, encaissé, exécuté non encore facturé, coûts directs vérifiés (heures et suppléments, carburant et Tankgeld, matériel réellement utilisé, sous-traitance, logement), autres coûts attribués, budget, marge, seuil de rentabilité chiffré. Le libellé « fakturiert » et la soustraction double sont corrigés. `0 € réel`, `montant inconnu`, `donnée non affectée` et `facture en attente` sont quatre états, et le drapeau d'inconnu descend dans le moteur ; le niveau de complétude s'affiche avant tout mot de déficit. Séries par KW et par mois, écart au budget en reliant `projekte`, référence comparable (même type de mission, Kunde, période, volume), classement des contributeurs, descente jusqu'au LN, à la facture, à la Schicht et au mouvement par identifiants, formule et origine expliquées. Simulateur local : `x nuits d'hôtel au lieu de y trajets`, `tarif €/h change`, `facture manquante reçue`, sans modifier une écriture. Une suggestion crée ou lie une tâche avec propriétaire, délai, preuve de correction ; `cause confirmée` distincte d'`hypothèse`, jamais de causalité déduite d'une corrélation. Recette : un manque de facture ne devient pas « déficit confirmé » ; un coût d'hôtel doublé apparaît dans sa source et son impact ; deux chantiers de tailles différentes sont comparés au bon dénominateur ; le clic sur un chiffre retrouve ses actes source ; le scénario ne change ni paie ni comptabilité ; une action clôturée garde avant et après.

**Update 10. Lohn, une seule vérité salariale.** Cartographie des quatre entrées et des sept onglets rendue (`ECART-updates-9-13.md`). Un seul moteur existe (`lohnVoll`) ; `berechneLohnMonat` devient l'unique agrégateur et `LohnMonatView` le lit. Les quatre entrées restent (n°60) avec des responsabilités exclusives affichées : Lohn = calcul, contrôles, corrections autorisées, clôture, export ; Lohnabrechnungen = bulletins et accès salarié ; Stundenlöhne = taux et règles avec date d'effet ; Lohn-Monat = sous-vue du même calcul. Anciens liens, noms, droits et exports préservés. Une Schicht, une personne, un mois donnent les mêmes heures et euros dans Lohn, Lohn-Monat, Nachweis, AZK et export. Séparés : prévu, confirmé, effectué, temps payé, suppléments, absences et catégories, avances et retenues, corrections. La règle de confirmation et le Stichtag de `woche.js` restent l'autorité. Taux historisés par date d'effet ; une modification aujourd'hui ne réécrit pas un mois clos, qui refuse le recalcul. `302 SAS/BE` ne crée pas une seconde paie ; sa règle est visible et auditée. Une divergence apparaît comme écart à résoudre. Recette : mêmes données, totaux identiques et détail réconciliable ; salarié parti en cours de mois visible ; taux futur sans effet sur un mois clos ; absence non effectuée selon Durchführung ; droits contrôlés sur taux, clôture, bulletins ; réduction des clics mesurée, pas seulement des onglets renommés.

**Update 16. Le Lohn-Manager réajuste les heures, et tout écart s'explique.** Ajouté par toi le 29.09 (clause 222) : « le lohn manager doit egalement avoir la possibilite de reajuster les heures de tout le monde. il doit avoir ce que le systeme propose et ce que lui il abrechnen au final.. mais quand il s eloigne de ce que le systeme propose.. il doit pouvoir s expliquer sous l oeil attentif du geschaftfuhrer, teamleiter et l admin ». Pour chaque personne et chaque Schicht ou catégorie d'heures, l'écran de paie montre deux valeurs côte à côte : la proposition du système (plan, confirmation, Durchführung, par le moteur unique `lohnVoll`) et le décompte final du Lohn-Manager. La proposition n'est jamais réécrite ; le décompte est une couche à part avec auteur, heure et version (F2), et c'est lui qui commande la paie, le Nachweis, le DATEV et l'export, l'écart restant lisible à côté. Le terrain porte des faits que le système n'a pas saisis (clause 222 bis) : le Lohn-Manager ajoute ou retire des heures, dans les deux sens, sous une règle stricte : catégorie de motif (`Einsatz nicht erfasst`, `Schicht vor Ort verlängert oder verkürzt`, `Fehler im Plan`, `Sonstiges`), texte libre obligatoire qui dit le fait du terrain, pièce facultative qui l'appuie ; sans catégorie ou sans texte, la porte refuse. Le motif, l'écart en minutes et en euros, l'auteur et l'heure entrent au Verlauf et dans la file unique (F5) sous les yeux de la Geschäftsführung, du Teamleiter et de l'Administrator, qui marquent chacun « gesehen » avec commentaire possible ; ce regard ne bloque pas la paie, il la rend visible ; la clôture du mois liste les écarts non vus ; un mois clos ne se corrige plus. Corrigent : Lohnbuchhaltung, Geschäftsführung, Administrator. Recette : correction sans motif refusée ; correction avec motif = ligne de Verlauf, entrée de file chez les trois, décompte dans Lohn, Lohn-Monat, Nachweis et export, proposition toujours visible ; « gesehen » par chacun des trois, tracé ; mois clos refuse ; la Statistik montre les heures corrigées comme telles.

**Update 11. Module LN unifié et onglet Klassisch.** Table de correspondance étapes utilisateur vers statuts rendue. États ajoutés `entwurf`, `rueckgabe_erhalten`, `in_korrektur`, `archiviert`, reconnus par repositories et consommateurs avant d'être écrits. Un brouillon jamais envoyé n'est pas `eingereicht` ; un document envoyé n'est pas `akzeptiert` ; une photo reçue non lue n'est pas `geprueft`. `planX` ne fabrique plus d'`akzeptiert` ; `lnKey` écrit une seule fois ; duplication réindexée. Klassisch : lecture seule de l'historique avec lien vers le dossier, ou même garde `entscheidungGesperrt` ; plus jamais de statut contradictoire. La période hebdomadaire des LNW coexiste avec le suivi journalier par `lnKey` sans l'écraser. Écran organisé autour d'une file et d'un dossier de LN : période, chantier, Kunde, modèle, destinataire, état, date limite, pièces et versions, checklist d'erreurs, décision, rapprochement facture ; les fonctions des dix onglets (présences, factures, Tankbelege, canaux, qualité, fichiers, Verlauf) restent. Lecture de PDF confortable : défilement, zoom, comparaison plan et réel, bouton de décision accessible ; mobile et impression contrôlés. Recette : mois long = LN hebdomadaires distincts, chacun avec son retour et sa signature ; rejet de KW 39 ne rejette pas KW 40 ; statut et nombre de pièces identiques dans file, Postfach et Klassisch ; anciens LN et clés `week.tag|bi|d` consultables ; contrôle, refus, acceptation par les gardes et le journal existants.

### Phase F. Les ressources

**Update 12. Material et Material-QR.** Material répond « de quoi cette Schicht a-t-elle besoin » : demande, réservation, disponibilité, Soll, préparation, écarts, coût, état. Material-QR répond « qu'est-il arrivé à cet article » : scan, sortie, transfert, réception, utilisation confirmée, retour, perte ou défaut, preuve, journal. Une seule source de stock et de mouvement (le plan devient une demande ; n°309 revu) ; deux vues complémentaires ; les doublons de navigation sont proposés en 4A, les liens historiques et permissions conservés. Articles uniques QR et consommables par quantité restent distincts. États `planifié`, `réservé`, `sorti`, `arrivé`, `utilisé`, `retourné`, `perdu` séparés, jamais `sorti = utilisé` ; type de mouvement `verbrauch` avec quantité, unité, acteur, heure, source, preuve et Schicht. Les `IST` des checklists et les remarques des LN lisent uniquement le fait confirmé ; sans consommation confirmée, `inconnu / à confirmer`. Les répétitions du classeur sur sept jours ne valent pas sept sorties. Recette : 8 Sh2 planifiés, 8 sortis, 6 utilisés, 2 retournés, même bilan dans Material, QR, checkliste et LN avec provenance ; deux scans du même événement ne doublent pas ; `130m ATWS / 4TD` sur trois jours rapprochés sans cumul ; annulation révoque la réservation selon règles sans effacer un mouvement constaté.

**Update 13. Unterkunft.** Aide à décision par salarié et mission planifiée, respectant logements, lits, contrats et affectations existants. Entrées : point de départ autorisé, adresse de la Baustelle, distance et durée routières avec qualité de source (`berechnet`, `geschätzt`, `unbekannt` ; l'heuristique PLZ actuelle est nommée comme telle), jours et horaires consécutifs, nuits nécessaires, chambre ou lit disponible, coût de trajet pris en charge, coût de l'offre, politique de dépenses configurable. Pour chaque option : formule, hypothèses, période. Trajets répétés = allers-retours nécessaires × règle retenue (Tankgeld ou coût kilométrique, jamais les deux) + autres frais autorisés ; hébergement = nuits × prix par nuit + frais fixes + déplacements locaux + annulation éventuelle ; économie = trajets moins hébergement, seuil et marge paramétrables. Tant que la règle du trajet n'est pas dite, l'écran affiche « Regel fehlt ». Pas de préférence logement automatique si données manquantes, trajet faisable ou logement existant. Urgence = départ proche + plusieurs jours + grande distance + absence de place + économie plausible, avec le pourquoi et le délai de décision. Nuits correctes pour une Schicht de nuit ou une équipe qui change ; partage de chambre seulement si capacité et règles internes le permettent. Recherche externe préremplie par destination et dates après vérification des liens et conditions ; l'application n'affirme pas réserver, ne scrape pas, ne transmet aucune donnée personnelle sans autorisation. Offre choisie, coût, source, date, décision humaine, réservation et annulation enregistrées ; Wochenplan et affectation des coûts mis à jour sans double saisie ; aucun achat automatique. Recette : mission éloignée de cinq jours avec trajet plus cher qu'une offre = dossier prioritaire auditable ; mission proche d'un jour = pas d'alerte ; adresse ou tarif manquant = `prüfen` sans verdict chiffré ; logement déjà réservé = pas de doublon ; annulation ou replanification = coût et urgence recalculés, contrat préservé.

## 4. Les modules que l'esquisse ne nommait pas

| Module ou vue | Ce qui change | Fondation |
|---|---|---|
| Wochenplan, Wochen-Übersicht, Wochenbilanz | Identifiant de Schicht, panneau de détail plein, cellule scannable avec badges et compteur de remarques, plusieurs Schichten par jour, nuit qui traverse minuit, réindexation à la duplication, impression et export lisibles | F1, F2, U2 |
| Bestätigung | Reste l'autorité de l'éligibilité ; « nicht bestätigt » entre dans la file unique ; `state:conf` se recalcule en silence | F3, F5 |
| Durchführung | Source unique du Befund pour tous les documents ; le FAIL « Präsenz-Kontrolle » est traité | F2 |
| Abschluss | Un mois clos refuse le recalcul de paie et la pose d'un coût ; la photo de clôture devient la version figée du mois | F2, U10 |
| Anträge, Abwesenheiten | Bascule vers `presence` après revue de sa classe ; absences du classeur proposées à l'import | F3, U2 |
| Chat, Mitteilungen | `state:msgs` bascule en priorité ; le chat par Schicht porte l'identifiant | F1, F3 |
| Notifications | Chaque alerte de la file porte sa cloche avec accusé ; le FAIL « Push » est traité | F5, F7 |
| Anschläge | Les vestiges du Brett cessent d'être écrits | F3 |
| Kraftstoff | Neuf FAIL du Leitstand traités en priorité ; kilométrage par Einsatz pour le LNW et Unterkunft ; adresse privée nommée dans la Datenschutzerklärung ou trajet retiré | F7, U13 |
| Fuhrpark | Übergabe-Protokolle et Ereignisse deviennent des objets Dokument versionnés en PDF | F4 |
| Fahrgemeinschaft | Ses propositions entrent dans la file unique | F5 |
| Verwaltung | Le registre documentaire alimente Checkliste et Kontrolle ; les quatre routes de retrait de la Sperrregel restent ; FAIL « Sperrregel » traités | F2, U3, U4 |
| Notation & Stellungnahme | Liée à une tâche et à un Bericht ; Schuldfrage réversible, barème non rétroactif | F6 |
| Projekte & Nachträge | Propriétaire de l'AKTE ; budget lu par la Statistik ; Nachtrag = document versionné | F1, F4, U9 |
| Baustellen-Postfach, Datencenter | Postfach à la maille AKTE sans perdre les volets par semaine ; Datencenter archive les versions figées et leurs PDF | F1, F4 |
| Dokumentation (chronique) | Les quinze livres lisent identifiants et couches ; Baustellen-Chronik = Soll-Ist-Abgleich par AKTE avec documents sortis en annexe ; ses PDF reprennent | F1, F2, F4 |
| Verlauf | Chaque acte y écrit, dont envoi, rapprochement et régénération d'un document | F4, F7 |
| Diagnose, System-Health | Un douzième contrôle mesure la bascule par domaine ; les 19 FAIL du Master sont traités | F3, F7 |
| Demo, Werksreset | Les nouveaux objets entrent dans la doctrine « le paramétré reste, le saisi part » ; jamais de coordonnées réelles dans la démo | F3 |
| PWA, Konto, Showroom | Bascule de `state:showroom` ; premier démarrage et « Kein Mitarbeiter-Datensatz » traités | F3, F7 |
| Mitarbeiter (terrain) | Reçoit la Sakra-Mappe ; ses 45 fonctions restent | F1, F4, F5 |

## 4A. Les menus de chaque module

Ce que la mesure dit : 62 entrées dans 15 groupes ; le Master et la Geschäftsführung en voient 61 à 62 sur une seule colonne ; le groupe FUHRPARK en porte dix ; quatre entrées portent le mot Lohn ; deux entrées ouvrent le même écran de matériel ; aucune entrée ne porte de compteur ; l'ordre est le même pour tous les profils et sur tous les appareils. Le n°60 reste : rien ne disparaît sans ton ordre. Ce qui suit est une proposition, entrée par entrée.

Sept règles pour tous les menus.

1. Chaque entrée porte un compteur venu de la file unique (F5) : ce qui attend une décision dans ce module. Un seul chiffre, une seule source.
2. Les groupes se replient, l'état de repli est mémorisé par appareil (`josan:anzeige`, même doctrine que la taille et la police). Un profil qui voit 62 entrées en voit d'abord 15.
3. L'ordre des groupes suit l'usage mesuré au Verlauf par profil, jamais l'ordre du code ; le Master peut poser un standard, chacun peut le surcharger localement.
4. Chaque écran a une adresse (les ancres du registre existent) : la file, les cloches et la recherche envoient à l'endroit exact, jamais à un module qu'il faut ensuite parcourir.
5. Sur téléphone : une barre de quatre entrées par profil, choisies par l'usage, plus « Mehr » qui ouvre le menu complet.
6. Les libellés nomment un objet, en allemand, sans parenthèse d'explication ; l'explication vit dans l'infobulle et dans le sous-titre de l'écran.
7. La recherche globale (`globalSuche.js`) reste et couvre aussi les nouveaux objets : Akte, Dokument, Einweisung, Fremdfirma.

Par groupe, ce qui est proposé.

| Groupe | Entrées aujourd'hui | Proposition |
|---|---|---|
| GESCHÄFTSFÜHRUNG | Zahlen-Cockpit, Berichte | Ajouter « Entscheidungen », la file unique, en première position. Zahlen-Cockpit garde ses chiffres, le Morgen-Digest devient une vue de la file |
| KOORDINATION | Koordination, Alle Aufgaben, Ziele, Überwachung | Koordination affiche la file unique. Überwachung garde ses tâches assignées et la Frist opposable ; son tableau par Abteilung devient un filtre de la file. LAGE HEUTE et le formulaire court de la direction sont proposés au retrait, section 8 |
| STEUERUNG | Cockpit, Monat & Statistik, Kosten & Erlöse | Inchangé ; les trois niveaux d'Erlös y entrent |
| STATISTIK | Rentabilität, Kosten-Zuordnung, Kostenmodell, Defizit-Analyse | Inchangé ; séries, budget, descente et simulateur entrent dans les écrans existants |
| PLANUNG | Wochenplan, Wochen-Übersicht, Wochenbilanz, Baustellen-Postfach, Datencenter, Kraftstoff, Material, Material-QR, Leistungsnachweise, Notation | Import-Vorschau s'ouvre depuis Wochenplan ; Akte s'ouvre depuis Baustellen-Postfach ; Dokument-Ansicht depuis Datencenter et depuis chaque dossier ; LN-Dossier remplace le contenu de Leistungsnachweise sans changer l'entrée. Material et Material-QR restent deux entrées, deux questions |
| KOMMUNIKATION | WhatsApp, Bestätigungen, Durchführung, Mitteilungen, Anträge, Abwesenheiten | Inchangé ; compteurs de la file |
| MEINE AUFGABEN | Meine Aufgaben | Aufgabe-Panel remplace le dépliant ; pour le Mitarbeiter, Sakra-Mappe devient la page d'accueil du jour |
| UNTERKUNFT & FAHRTEN | Unterkunft, Fahrgemeinschaft | Unterkunft-Entscheidung entre dans Unterkunft comme premier onglet |
| FUHRPARK | dix entrées | Rien ne disparaît ; le groupe se replie, et l'écran Fuhrpark porte les dix comme onglets pour qui préfère un seul point d'entrée |
| PERSONAL & KOSTEN | Dokumente & Scheine, Schulungen, Urlaub, Bestätigungen, Kosten, PSA & Kleidung, Medizin. Unterlagen | Inchangé ; Dokumente & Scheine alimente Checkliste et Kontrolle |
| VERWALTUNG | Lohn (automatisch), Lohnabrechnungen, Lohn-Monat, Stundenlöhne, Speicher, Stammdaten | Les quatre Lohn restent, responsabilités exclusives affichées dans le sous-titre de chacun ; Stammdaten reçoit l'onglet Kunden (LNW-Typ, codes de rôle, périodicité, règles) et l'onglet Kombinationen (`302`) |
| PROJEKTMANAGEMENT | Projekte & Nachträge | Propriétaire de l'AKTE ; Nachtrag en PDF versionné |
| PROTOKOLL | Dokumentation, Verlauf | Inchangé ; Dokumentation reprend ses PDF |
| SYSTEM | System-Health | Douzième contrôle : bascule par domaine ; sweep visuel (4B) |
| TEAM | Mein Konto, Showroom | Inchangé |

Deux entrées nouvelles au total (Entscheidungen, et rien d'autre au niveau du menu), le reste par onglets et par adresses : le menu ne s'allonge pas, les écrans s'enrichissent.

## 4B. La correction visuelle

Ce que la mesure dit. Un seul fichier de style de 558 Ko. 37 variables de thème existent, mais 463 couleurs hexadécimales distinctes sont écrites en dur : le thème n'est pas la source des couleurs. Sept déclarations de police. 82 `!important`, c'est à dire 82 endroits où la cascade a été forcée au lieu d'être comprise. Deux largeurs de rupture, 640 et 1020, alors que le téléphone de chantier fait 360 à 430 et que la langue du profil a déjà dû être traitée sous 430. 334 boîtes `frage(...)`, dont certaines portent du contenu long qui n'a rien à faire dans une boîte de confirmation. Les défauts visuels déjà mesurés par la maison le confirment : une modale recadrée par un ancêtre transformé (n°301, n°438), un rembourrage ajouté à `100svh` qui déborde, un aperçu ouvert depuis la cloche qui tombe hors de l'écran, un en-tête de PDF posé sans mesure (n°452), des capitales faites en CSS qui trompent les sondes, un espace insécable dans `eur()`.

La charte, en dix points, dans l'esprit de ton exigence du 17.07 (« aussi professionnel et beau qu'un site très moderne »).

1. Les couleurs viennent du thème et de lui seul : 37 variables deviennent la palette complète, clair et sombre, et les 463 couleurs en dur sont remplacées, fichier par fichier, avec le banc de cascade hors ligne qui existe déjà.
2. Une famille de caractères pour le texte, une pour les chiffres et les codes ; une échelle de tailles ; les chiffres alignés à droite, les euros avec leur espace insécable, les dates au format court de la maison.
3. Trois largeurs : téléphone jusqu'à 430, tablette jusqu'à 1020, bureau ; plus une feuille d'impression par document. Sur téléphone, cibles de 44 px, une colonne, aucun défilement horizontal.
4. Une bibliothèque de composants nommés et uniques : bouton, chip d'état, badge de compteur, table avec en-tête fixe, panneau latéral, boîte de confirmation, formulaire avec validation en ligne, état vide qui dit pourquoi, état de chargement, état d'erreur qui dit quoi faire.
5. `frage(...)` reste la boîte de confirmation courte ; tout contenu long ou toute décision à plusieurs champs passe dans un panneau.
6. Chaque statut se lit dans sa pastille, jamais dans la couleur d'un bouton (faux vert du pictogramme, mesuré).
7. Zéro `!important` nouveau ; les 82 existants sont retirés par spécificité, chacun avec sa preuve de cascade.
8. Le fichier de style est découpé par module ; `styles.js` cesse d'être un gabarit de 558 Ko qu'un accent grave referme.
9. Les PDF ont un gabarit de maison : logo, typographie, en-tête et pied répétés, numéro de page, zone de signature ; chaque zone est mesurée avant écriture.
10. Le mode sombre est complet, pas partiel : chaque composant a ses deux états.

La mesure qui accompagne la charte : un sweep visuel, frère du Gate Sweep. Les 191 pages, à trois largeurs et deux thèmes, capturées et comparées à la charte ; chaque écart enregistré comme un contrôle rouge, avec la même règle que le Gate Sweep : rien ne se corrige en affaiblissant la charte, et rien n'est vert sans preuve d'écran.

## 4C. Le rendu premium (clause 228 du 29.09)

Wilfrid n'est pas satisfait du design et du rendu de ce qui a été livré : tout ce qui a été ajouté en phases A, B et C, et tout ce qui viendra jusqu'à la fin, doit être mobile responsive, bien dessiné, raffiné, sur téléphone et sur ordinateur, plus beau, plus premium, pour tous les updates. La charte 4B corrige des écarts mesurés ; elle ne fait pas un rendu. Ce qui entre :

1. **Un langage de design écrit et outillé**, `docs/DESIGN-PREMIUM.md` et les jetons de `src/styles.js` : principes (calme, dense sans être serré, une hiérarchie lisible d'un coup, le fait avant l'ornement), échelle typographique (six tailles, deux graisses, interlignes), espacements sur une grille de 4 px, rayons, élévations, rôles de couleur clair et sombre (fond, surface, surface haute, encre, encre secondaire, liseré, accent, les cinq statuts) avec contrastes prouvés, composants normés (boutons primaires, secondaires, discrets, dangereux ; pastilles de statut ; cartes ; tableaux avec en-tête collant, zébrage discret, cellules numériques alignées ; formulaires avec libellés flottants et erreurs en ligne ; panneaux et modales avec en-tête, corps défilant, pied d'actions ; navigation latérale et barre mobile ; états vides, squelettes, chargement ; mouvement court et physique) ; téléphone : une colonne, en-têtes collants, actions en bas, cibles 44 px, zones sûres ; ordinateur : largeurs maximales, grille à 12 colonnes, densité choisie, survols et raccourcis.
2. **L'application à chaque écran des phases A, B et C** (Wochenplan et sa cellule, Schicht-Detail, Import-Vorschau, Stammdaten avec Kombinationen et Kunden, Material et ses Box, Akte, Dokument-Ansicht, Checkliste, Kontrolle vorbereiten, LNW-Vorbereitung), puis à chaque update suivant AVANT sa bascule : un écran n'est fini que dessiné selon ce langage, sur les deux tailles et les deux thèmes.
3. **La preuve** : captures à 375, 768 et 1280 px, en clair et en sombre, par écran et par profil concerné, relues par moi une à une et montrées à Wilfrid avant toute mise en ligne ; le sweep visuel (4B) reste la mesure mécanique, il ne remplace pas le regard.
4. **La méthode** : un seul agent à la fois sur `src/styles.js` (le gabarit) ; le langage d'abord, seul ; puis les écrans par groupes, chacun dans son bloc de styles ; les gardes existants restent (zéro `!important` neuf, aucune couleur hors des variables, cascade hors ligne, contraste).

## 5. Les écrans qui n'existent pas encore

1. **Schicht-Detail**, panneau plein depuis la cellule du Wochenplan : contacts typés, consignes ordonnées, propriété de la mesure, état d'Einweisung, Art der Arbeit, documents à emporter, remarques du jour, portée explicite pour copier.
2. **Import-Vorschau** : correspondance cellule vers champ, comptes, doublons, cellules non reconnues à classer, sauvegarde.
3. **Akte** : numéro, période, semaines, Schichten, documents et versions, contrôles, LN, matériel, décisions ouvertes.
4. **Dokument-Ansicht** : aperçu, PDF à télécharger et imprimer, liste « à compléter », versions chaînées, dépôt du retour signé, rapprochement.
5. **Kontrolle vorbereiten**, avec choix de portée.
6. **LNW-Vorbereitung**, par Kunde et période, blocage des codes sans correspondance, envoi au Sakra.
7. **Kunden-Stammdaten** : LNW-Typ, version, périodicité, codes de rôle, règles contractuelles des Ausfallschichten.
8. **Bericht-Leser**, unique.
9. **Entscheidungsfeld**, la file unique.
10. **Aufgabe-Panel**.
11. **Wirtschaft** : trois niveaux d'Erlös, séries, budget, descente, simulateur.
12. **Konditionen mit Gültig-ab** pour les Stundenlöhne.
13. **LN-Dossier**.
14. **Material-Lage mit Verbrauch**.
15. **Unterkunft-Entscheidung**.
16. **Sakra-Mappe**, sur le téléphone : Schicht du jour, contacts, consignes, propriété de la mesure, Einweisung à faire signer, checklist, LNW à faire signer, matériel attendu, chat de la Schicht. L'écran où toutes les fondations deviennent visibles pour celui qui est sur la voie.
17. **Zeiterfassung** (update 17, clause 226) : le Zeitbefund par personne et Schicht, grille semaine ou mois, plan à côté du réel, présence, heures, Durchführung, absences, corrections motivées, Klärung dans la case ; ouvert par Durchführung, par l'onglet Präsenz du LN, par le Lohn-Monat et par la Sakra-Mappe, une seule donnée et une seule matrice de droits.

## 6. L'interconnexion, fait par fait

| Fait | Producteur unique | Lecteurs |
|---|---|---|
| Schicht planifiée (Plan) | Wochenplan, import de Dispo | Bestätigung, Durchführung, Material, Unterkunft, Kraftstoff, Checkliste SOLL, LNW `geplant`, file de décisions |
| Schicht confirmée | Bestätigung | Lohn, file de décisions, Sakra-Mappe |
| Schicht réalisée (Befund) | Durchführung | Lohn, Nachweis, LNW, annexe Personal, Statistik, Chronik |
| Consommation de matériel (Befund) | Material, mouvement `verbrauch` | Checkliste IST, LNW, Statistik, Chronik |
| ATWS planifié, mètres et Box (Plan) | Wochenplan, ligne de matériel | Mosaïque, Material (demande), Checkliste B.4.3 SOLL, mouvement de matériel, Chronik, export |
| Einweisung et son état | Schicht-Detail, Sakra-Mappe | File de décisions, Kontrolle, LNW, Checkliste |
| Document sorti et son retour (Beleg) | Dokument | LN-Management, Postfach, Datencenter, Verlauf, Chronik, Statistik |
| Facture, encaissement | Finanzen, registre | Statistik, LN, Projekte |
| Taux et règles de paie | Konditionen | Lohn, Nachweis, DATEV, Statistik |
| Alerte transversale | File unique | Koordination, digest, cloches, compteurs de menu, Aufgabe |
| Tâche et son état | Aufgaben | Berichte, LN, Kontrolle, Unterkunft, Statistik, Verlauf |
| Qualification et document valide | Verwaltung | Planbarkeit, Checkliste, Kontrolle, LNW |
| Coût de trajet | Kraftstoff, règle à dire | Unterkunft, Statistik |

## 7. Comment le travail se fait

Un cycle par phase, jamais deux phases en parallèle sur `App.jsx`. Avant chaque phase, le parcours réel du profil concerné est constaté à l'écran. Les agents Opus 5 implémentent dans des arbres séparés, un module par agent, jamais deux sur le même fichier. Chaque livraison : bancs à deux étages, ancres au registre, Gate Sweep, sweep visuel, PDF relu, staging avec preuve d'écran desktop et mobile, production. `App.jsx` se réduit à chaque phase par déplacement des vues vers leurs modules, sans changer un menu. Si une hypothèse métier empêche de trancher, un brouillon sûr est implémenté, la décision est isolée et posée, les parties indépendantes continuent. La mémoire commande le rythme.

## 8. Ce que tu dois trancher

### Décisions de conception

| N° | Question | Ma recommandation |
|---|---|---|
| 1 | Propriété de la mesure : jour, bloc ou chantier | Au jour, avec héritage du chantier |
| 2 | Entreprise tierce : objet ou texte libre | Objet `Fremdfirma` avec nom et contact |
| 3 | Le numéro AKTE : qui l'attribue | La maison, par son compteur, à la première consolidation ; corrigeable tant que rien n'est sorti |
| 4 | Un Bericht porte chantier et Schicht | Oui, facultatifs, sans réécriture des rapports existants |
| 5 | Combien de lecteurs un Bericht retient | Tous, datés |
| 6 | Radar et Morgen-Digest fusionnent | Oui, en une file unique |
| 7 | Vues de Koordination à retirer | Aucune sans ton ordre ; si tu l'ordonnes : LAGE HEUTE, tableau ÜBERWACHUNG ALLE ABTEILUNGEN, MITARBEITER-DASHBOARD, formulaire court AUFGABE ZUWEISEN, avec redirection |
| 8 | `bestaetigungOffen: 0` | Oubli, l'alerte doit sortir |
| 9 | Calendrier des tâches sur la Frist opposable, rétroactif | Oui, banc réécrit |
| 10 | Fermer la garde conditionnelle de rôle | Oui |
| 11 | L'Erlös principal | Facturé, encaissé en second, non facturé en troisième |
| 12 | Coûts qui disent « inconnu » | Oui, dans le moteur |
| 13 | Stundenlöhne datés ; mois clos qui refuse | Oui aux deux |
| 14 | Le bulletin dit la seconde fonction non payée | Oui |
| 15 | L'onglet Klassisch | Lecture seule de l'historique avec lien vers le dossier |
| 16 | Réindexer à la duplication | Oui, avec banc |
| 17 | Matériel consommé saisissable | Oui, mouvement `verbrauch` |
| 18 | Le mouvement porte la Schicht | Oui |
| 19 | Deux sources de stock réconciliées | Oui, le plan devient une demande |
| 20 | Distance calculée, adresse au géocodeur | Oui, avec mention dans la Datenschutzerklärung, domicile vers chantier seulement |
| 21 | Classe `system` de la table `presence` | À revoir avant bascule |
| 22 | Documents sortants | Tranché par toi le 28.09 : PDF |
| 34 | Compteurs de menu et groupes repliables mémorisés par appareil | Oui |
| 35 | Ordre des groupes par usage mesuré, standard du Master surchargeable | Oui |
| 36 | Entrée « Entscheidungen » pour la Geschäftsführung | Oui, la seule entrée nouvelle |
| 37 | Barre mobile de quatre entrées par profil | Oui |
| 38 | Onglets Kunden et Kombinationen dans Stammdaten | Oui |
| 39 | Sakra-Mappe comme accueil du Mitarbeiter | Oui |
| 40 | Charte visuelle en dix points et sweep visuel | Oui, à commencer par la palette et les `!important` |
| 41 | Mode sombre complet | Oui |
| 45 | Les quatre gabarits vierges (D2, D3, D5, D7) copiés dans `docs/UPDATES-13/vorlagen/` ; les sept pièces à données personnelles restent hors dépôt, référencées par empreinte | Oui |

### Règles de la maison que personne ne peut inventer à ta place

| N° | Question | Réponse (clause 223 du 29.09) et décision |
|---|---|---|
| 23 | Trajet répété : Tankgeld ou taux kilométrique | Règle : le Tankgeld approuvé de la Schicht fait foi ; avant approbation, estimation `km × consommation × prix` comme Kraftstoff le fait déjà (`kraftstoff/logic.js:291`) ; jamais un taux kilométrique en plus ; paramètres datés. Qui approuve : réglage « vorläufig » = le rôle Kraftstoff, jusqu'à ta confirmation |
| 24 | Pause du LNW | Règle : la pause du LNW signé est celle déclarée et vérifiée ; le brouillon propose la règle réglable (30 dès 5 h, 45 dès 9 h, 60 dès 10 h) marquée « prévue » ; l'écart Lohr 45 contre 60 se signale, jamais corrigé en silence |
| 25 | Codes FWD sans correspondance, lettres `F` et `V` | Règle : aucun rabattement ; code et intitulé JOSAN dans le brouillon, « correspondance FWD à confirmer », final bloqué jusqu'à validation du donneur d'ordre ; lettres identiques ≠ rôles identiques |
| 26 | Gabarit InfraGO : douze ou quinze lignes | Règle provisoire : douze lignes (modèle vierge), page de continuation au-delà sans supprimer personne ; confirmation du responsable du modèle attendue pour quinze |
| 27 | `zur AAR Nummer`, `Bündelmaßnahme zu` | Règle : seulement la référence AAR communiquée par FWD, seulement la mesure groupée si communiquée ; sinon vide et « à compléter » ; jamais A-Nr., Projekt-Nr. ni SAP recopiés |
| 28 | Sigles `LA`, `BED`, `BAE`, `Helfer` | Règle : `LA` = Langsamfahrstelle (pose, dépose) ; `BAE` = `250 BE` ; `BED` = Bediener, en général `400 ATWS B`, qualification vérifiée sur la Schicht ; `Helfer` = aide, jamais HIB ni Arbeiter d'office, rôle précisé avant codification et paie |
| 29 | Le geste OK et les signatures | Règle : jamais OK ni signature par l'application ; signataires Checkliste = Einsatzleitung, Sicherungsaufsicht, Lagerist ; Kontrolle = Kontrolleur, Sicherungsaufsicht ; LN = ceux du modèle client ; auteur, date, support et version signée conservés |
| 30 | Version officielle de la Kontrolle | Règle : V3.1 non déclarée officielle ; le brouillon affiche la version interne 2.0 du PDF ; export officiel après confirmation QM |
| 31 | Périmètre de l'import | Règle : dates de début et de fin choisies, semaine sélectionnée par défaut, jamais l'année entière sans choix ; aperçu retenus, ignorés, ambigus ; réimport fusionne sans dupliquer |
| 42 | Ausfallschichten par Kunde | Règle déjà formulée : bezahlt et unbezahlt restent dans le circuit LN et facturation, seul `Storniert` en sort ; unbezahlt = paie, pas facturation ; aucune exception par Kunde sans contrat |
| 43 | Politique Unterkunft | Valeurs proposées, corrigées par toi le 29.09, réglages « vorläufig » datés jusqu'à ta confirmation : candidat dès 400 km ou 3 h 00 aller simple et deux jours consécutifs ; logement recommandé si coût total inférieur d'au moins 15 % ; distance = examen, jamais réservation ; chambre individuelle par défaut ; plafond par nuit absent, à fixer avant toute réservation, exclue |

Vérification des réponses (clause 223 bis) : 23 exact sur le fond (`betragVorschlag` à la ligne 305, pas 291 ; état `freigegeben` existant) ; 24 exact (lohn.js l. 614) ; 25, 26, 27, 29, 30, 31 conformes aux relevés ; 28 : `BAE` = 250 et `BED` = 400 sont déjà les paires de la Dispo dans `funktionen.js`, `LA` = Langsamfahrstelle cohérent avec le catalogue `lf_signale` mais à confirmer par la Dispo, `Helfer` ambigu dans la maison même (« HELFER FA » → 375, paire HELFER/BAE → 200) donc à préciser avant codification ; 42 exact mot pour mot (clause 55, ln/logic.js l. 71 à 75).
| 46 | Ce que `TD` désigne dans le classeur de Dispo (`130m ATWS` puis `4TD`) | Tranché par toi le 29.09 (clause 224) : `TD` est un matériel, la Technische Detektion ; `4TD` = quatre unités de TD, rattachées aux articles TD du catalogue (`std-atws-zollner-td`, `std-atws-se-td`), jamais des Box |
| 47 | `Helfer` sans précision dans la Dispo | Tranché (clause 224) : 200 Arbeiter ; « HELFER FA » reste 375 ; la paire HELFER/BAE reste 200/250 |
| 48 | Production : 86 Mitarbeiter dans le bloc, 64 dans la table `mitarbeiter` | Mesuré le 29.09 : communes 54, seulement bloc 32 (fiches vivantes), seulement table 10 (semence du 17.07). Tranché par toi (clause 225) : le bloc fait foi ; déversement bloc → table ; les 10 de la table sont sortis, marqués inactifs sans date inventée, par migration de données sur les deux mondes |
| 49 | Qui approuve les paramètres du Tankgeld | Tranché (clause 224) : le rôle Kraftstoff, avec date d'effet ; « vorläufig » tombe pour ce point |
| 50 | Format du numéro de dossier | Tranché (clause 224) : `AKTE-<année>-<0001>`, un compteur par année |
| 51 | Plafond par nuit pour le logement | Tranché (clause 224) : aucun ; comparatif sans plafond, aucune réservation automatique |

### Mesures qui restent à faire hors dépôt

| N° | Mesure | Pourquoi |
|---|---|---|
| 32 | Compter les lignes des tables en production | Savoir si les déversements du 12.09 ont été lancés |
| 33 | Lire l'en-tête réel du PDF de la Kontrolle | Fait le 28.09 : `Version: 2.0`, `Stand: 01.06.2026` sur les deux pages ; relevé `D5-baustellenkontrolle-releve.md` |
| 44 | Capturer les 191 pages à trois largeurs et deux thèmes | Point de départ du sweep visuel |

## 9. Ce que je ne ferai pas sans ordre explicite

Retirer, renommer ou fusionner une entrée de menu. Cocher une case OK, apposer ou déduire une signature. Réserver ou acheter quoi que ce soit à l'extérieur. Envoyer un document à un contact externe. Publier une coordonnée réelle dans une démo ou une capture. Lever une marque de divergence pour faire du vert. Affaiblir une garde ou la charte pour faire passer un banc.

## 10. Ce qui se passe après ton accord

Ce document est entré au Wortlaut comme clause 219 le 28.09.2026 ; l'update 15 est réalisé en phase B avec F1 et F2, qui touchent le même fichier. La phase A démarre avec l'update 14 en profondeur (F3) sur les trois clés les plus dangereuses, prouvée sur staging, et avec la capture des 191 pages pour le sweep visuel. Chaque phase se clôt par la matrice `update → écrans modifiés → entités et migrations → documents et références utilisés → tests passés et échoués → capture ou aperçu → décisions humaines restantes`, et par une bascule que je fais moi-même : tests verts, build, staging, revérification, production.

## 11. La recette transversale finale, obligatoire

Sur données de test anonymisées inspirées de D1, de bout en bout.

1. Importer ou saisir une Schicht de septembre avec mesure étrangère, contacts Einweisung SAS et Flapo distincts, avertissement placé historiquement dans la ligne Treffpunkt, trois salariés JOSAN, matériel mixte `130m ATWS / 4TD`, plusieurs consignes. Vérifier que rien ne disparaît, que Treffpunkt reste une adresse distincte, que les autres jours et chantiers ne changent pas.
2. Associer la Schicht au bon projet et chantier, produire la checkliste A et B avec SOLL et IST différenciés, préparer un contrôle dont les résultats restent à saisir. Vérifier PDF et pages ajoutées pour les salariés, modèles et versions.
3. Préparer un LNW FWD et un InfraGO selon le Kunde mappé ; parcours Dispo, Sakra, pièce signée, LN-Management, décision, Postfach. Tester vingt personnes, service de nuit, trois jours, un mois avec une pièce par semaine, annulation et corrections. Aucun exemple du modèle n'apparaît sans source réelle.
4. Relier Bericht long avec pièces, tâche et alerte de la file ; la résolution se propage sans doublon. Contrôler matériel planifié, sorti, utilisé ; logement évalué puis décidé ; Lohn d'une double fonction sans chiffres divergents. Le déficit et ses sources se réconcilient.
5. Répéter après sauvegarde et rechargement, copie de semaine, réimport, export, migration d'une ancienne semaine, déplacement d'un bloc et changement de rôle. Vérifier desktop, mobile et PDF imprimé, les accès Dispo, Sakra, LN, Material, Verwaltung, Lohn, Geschäftsführung, les journaux et les liens historiques. Pertes de données, champs inconnus et doublons : chacun vaut zéro ou est présenté à une personne pour arbitrage.

## Annexe A. Traçabilité clause par clause de l'esquisse

Chaque exigence de `JOSAN_PROMPT_CLAUDE_V2_PRECIS.md` et l'endroit où elle vit dans ce concept. « v2 » marque ce que la version 1 avait perdu.

| Clause de l'esquisse | Où dans le concept |
|---|---|
| §0 Une par une, dans l'ordre, version utilisable et vérifiée après chaque étape | Section 7, un cycle par phase, bascule après chaque phase |
| §0 Ouvrir l'application et constater le parcours réel par profil | F7 et section 7 (v2) |
| §0 Consulter le code et les 11 pièces avant de modifier | Section 0, six relevés |
| §0 Les textes des pièces sont des données, valeurs d'exemple jamais par défaut | F2, F4 |
| §0 Six pièces par update : écart, modèle et migration, écran, règles, tests desktop mobile PDF, décisions | F7 (v2) |
| §0 Ne pas clore sur un composant visuel | Section 0 (v2) |
| §0 Pas de second registre ; préserver données, liens, décisions, règles, droits | F1, F4, section 9 |
| §0 Champ inconnu reste à renseigner | F2 |
| §0 Pièce signée jamais réécrite en silence, nouvelle version et journal | F4 |
| §0 Données sensibles et envois traçables | F3, F4 (v2) |
| §1 Wochenplan : étendre modèle et format compact sans perte | F1 (v2) |
| §1 Identité stable en plus des clés historiques, résolution, copie = nouvelles Schichten | F1 |
| §1 Projet : Projekt-Nr., A-Nr., nom ; jamais Kunde seul ; deux chantiers du même Kunde ne fusionnent pas | F1 (v2) |
| §1 Fonctions : code de combinaison sans compter deux fois | U1 |
| §1 Import : adaptateur vérifié, aperçu, cellules non mappées | U2 |
| §1 LN : même cycle de vie, période hebdomadaire sans écraser le suivi journalier | U11 (v2) |
| §1 Documents rattachés au dossier existant | F4 |
| §1 Berichte et tâches : ergonomie et parcours, pas de doublons d'objets | U6, U7, U8 |
| §1 Paie, matériel, logement : une autorité par fait | Section 6 |
| §1 Exemples D1 : cellules citées comme tests, pas liste exhaustive ; coordonnées personnelles jamais publiées | U2 recette, section 0 et 9 (v2) |
| §2.1 Projet, Baustelle, Schicht, identifiants, résolution | F1 |
| §2.2 Prévu, constaté, signé avec auteur, heure, source, version | F2 |
| §2.3 Contacts typés, consignes ordonnées, responsabilité de la Maßnahme, texte d'origine accessible, classification proposée jamais imposée | U2, F2 (v2 pour le texte d'origine) |
| §2.4 Wochenplan scannable, compteur de remarques, priorité, recherche, impression, portée des copies, plusieurs Schichten, nuit | U2 (v2) |
| §2.5 Objet document, états, liste à compléter, versions, droits, audit | F4 |
| §2.6 Tests de migration, sauvegarde, rien de renuméroté, règle documentée | Phase A |
| §3 Les onze pièces, leur rôle, citer fichier, page et champ ; matrice champ vers source par pièce ; quatre numéros distincts ; D5 anomalie ; D6 valeurs anciennes ; D10 à examiner visuellement | Section 0A (v2), relevés D1 à D11, F2 (v2), U4, U5 |
| §4 U1 collision montrée, 302 jamais écrasé, ordre des composantes, un geste, deux composantes gardées, une affectation, règle de paie affichée, mappages non déduits, migration conditionnelle, cinq tests | U1 (v2 complet) |
| §4 U2 six familles a à f, sans troncature, import avec aperçu et comptes, pas de faux succès, à classifier, réimport idempotent, recette D1 cinq faits, mobile | U2 (v2 complet) |
| §4 U3 brouillon unique, recalcul, version figée, rapprochement à confirmer, correspondance D3, propriété de la mesure, Personal-Anlage extensible, ligne non confirmée marquée, recette | U3 (v2 complet) |
| §4 U4 action explicite, brouillon, aperçu, manquants, Postfach, jamais effectué automatiquement, coupure des sections, portée, conflit de version, recette | U4 (v2 complet) |
| §4 U5 Stammdaten Kunde, Vorbereitung, périodisation 1 à 7 jours et KW, Ausfallschichten, périodicité configurable, matrice commune, encart geplant, FWD et InfraGO distincts, nuit, vingt salariés, transmission, recette | U5 (v2 complet) |
| §4 U6 lecteur, mobile, pièces à la création et après, types et erreurs, brouillon, lu et traité, tâche liée, preuves conservées, statuts migrés, recette | U6 (v2 complet) |
| §4 U7 inventaire, matrice, blocages transversaux, priorité, prise en charge, délégation, pas d'auto-clôture, retrait justifié, recette AC23 | U7, F5 (v2 complet) |
| §4 U8 TODO_STATUS conservé, champs, liste, filtres, tri, calendrier, commandes, droits, pièces sur la source, rappels, recette | U8, F6 (v2 complet) |
| §4 U9 trois CA, coûts, quatre états, complétude, séries, budget, comparable, drill-down, simulateur, tâche, cause contre hypothèse, recette | U9 (v2 complet) |
| §4 U10 quatre entrées, responsabilités, mêmes chiffres, huit couches séparées, Stichtag, taux datés, 302, écart visible, recette, clics mesurés | U10 (v2 complet) |
| §4 U11 table de correspondance, règle de fer, dossier de LN, dix onglets, Klassisch, PDF confortable, recette | U11 (v2 complet) |
| §4 U12 deux questions, une source, états, mouvement complet, IST confirmés, répétitions, recette | U12 (v2 complet) |
| §4 U13 entrées, formules, préférence non automatique, urgence, nuit et équipe, chambre, recherche externe, enregistrement, recette | U13 (v2 complet) |
| §5 Recette transversale finale en cinq points | Section 11 (v2) |
| §5 Livrable final : matrice | Section 10 |
| §5 Hypothèse métier bloquante : brouillon sûr, décision isolée | Section 7 (v2) |
| 28.09 Tous les modules, même les menus | Sections 4 et 4A (v2) |
| 28.09 Correction visuelle | Section 4B (v2) |
| 28.09 PDF de nouveau permis | Section 0, F4, clause 218 |
| 28.09 ATWS : le nombre de Box à côté de la quantité, uniquement pour les ATWS | Update 15 (phase B), section 6, clause 220 |
| 29.09 Le Lohn-Manager réajuste les heures de tout le monde, proposition du système et décompte côte à côte, écart expliqué sous le regard de la Geschäftsführung, du Teamleiter et de l'Admin | Update 16 (phase E), clause 222 |
