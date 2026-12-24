# LECTURE-COORD · ce que COORD a lu, et la preuve (24.12.2026, 12:40)

Ordre du Chef : « Synchronise toi ds le bus. Rpouve que tu as tt lu » puis « Lit tout avant de conzinuer quoi qur ce soit sans survoler ». Les mises en ligne sont restées arrêtées de 12:21 à 12:32 pour cela.
Une ligne = une page lue du début à la fin, avec une chose précise qui s'y trouve.

## 1. La reprise (`compte4/reprise-1224/`) : tout, sauf une table
| Page | Ce qui s'y trouve |
|---|---|
| PROMPT.md, REGLES-ET-ERREURS.md, CINQ-FENETRES-NEUVES.md, LOTS-PAS-EN-LIGNE.md, CLES-PAS-ALLUMEES.md, COORD2.md, COORD4.md, PROMPT-COORD4.md | aucune règle inventée ; onze lots oubliés, dont h189 en conflit dans AssistentFrage.jsx ; une clé oubliée, `perf:brotli_1221` |
| les pages des fenêtres (A1, A4, A5, A6, ABNAHME-2, ABNAHME-3, CSS-BUERO, CSS-TELEFON, K7, LOTS-RESTES, LOTS-VILLE, MA-1, MA-2, MA-3, MA-RECETTE, MA-TELEFON, P1, RECETTE, S1, S2, S5, SRV2, Z0 à Z5) et leur passé (`passe/releve`, 28 fenêtres) | K7 seule n'avait rien à moitié ; K6 n'a jamais eu de fiche à elle |
| passe/COORD2, JOURNAL-COORD2, LECTURES, ORDRES-CHEF-COMPTE4 | lectures n° 3, 7, 8, 9, 10, 11 encore dues |
| **BRANCHES.tsv** (246 Ko, 8 233 branches) | **pas lue ligne par ligne** : verdicts comptés, les 17 « EN COURS » et les 4 « ATTEND LE MOT DU CHEF » lues |

## 2. La passation (`compte4/passation-coord2/`) : tout
00 à 11 et QUESTIONS. `01-ORDRES-CHEF.md` : 118 Ko, ses mots depuis le début ; `08-ETAT-PRODUCTION.md` : jamais de retour à la version Cloudflare ad019fdc.

## 3. Le compte 4 (`compte4/`) : tout
| Page | Ce qui s'y trouve |
|---|---|
| MANDAT-FENETRES, DECISIONS-1223, AUFTRAG (3), SUITE-1223, ETAT-COORD4 | un papier manquant n'écarte que si la Sperre est activée |
| INVENTAIRE-LOTS-1223 | 492 branches, 0 lot fini perdu ; 0592ca70512 est dépassé, pas perdu (`lib/neuladung.js` fait la même chose) |
| PRETS | 20261222181100 avant `fix:nachtrag_quelle_1223` ; `planspiel:wirtschaft_1222` demande aussi `wenn_eins_optionen_1222` |
| PREUVES-ABNAHME-2, -3, -K5, -K10 | 22.12. : la liste ne disait pas « Hanno: Verfügbarkeit nicht erklärt » ; un bâtiment resté ouvert ne changeait pas après un refus de LN |
| ESSAI-ENSEMBLE, FENETRES-A-LANCER-1222, CLES-ETEINTES-C4-1223 | « 1 zurück, 1 bleibt » alors que quatre pas étaient rendus |

## 4. Les pages de travail (`planspiel-direkt-1223/prets/`)
**Lues en entier :** COORD2.md (148 Ko), COORD4.md (252 Ko), FILE-LOTS-1224, COMPTE-RESTES, COMPTE-LOTS, COMPTE-CLES, TETE-B, PAIE-AUDIT, PAIE-MONTANTS, ROUGES-1224, ROUGES-C4-1223, PRET-A-POSER-1223, CLES-ETEINTES-1223, LECTURES-COORD2, COORD2-LECTURES-1431, MIGRATION-NUMMERN, REGLES-NON-DEMANDEES-K7, CHEF-1842, 1859, 1940, 2243, CHEMIN-PROJET, LISEZ-MOI, LOTS-VILLE-SEITE, AUDIT-JUMEAU-1, 2, 3, A6-GESTES, GELESEN-2, 3, A6-KRANK-SCHICHT, A6-LN-AKTE-TRENNEN, A6-RELECTURE-Z4, Z4-RELECTURE-A6-KRANK, Z4-NIVEAUX, Z5-PANNE, Z5-GLOCKE, LN-KARTE-ABGELEHNT, TRANCHE-C4, FONCTIONS-SANS-ECRAN, MA2-PAIE-MAID, et les 26 pages ECRANS-*.
**Pas lu :** les autres fiches de ce dossier (423 fichiers, 34 Mo avec les images) : requêtes, correctifs, images et fiches de lots déjà en ligne. Chaque fenêtre lit les siennes ; je les ouvre quand un lot les cite.

## 5. Points trouvés en lisant, et où ils vont
- K6 : getPointAtLength à chaque image : 13→53 images/s (9be37c09ef7) ; jamais eu de fiche à elle
- K8 : après 13:00 le téléphone montrait pour demain le Material d'aujourd'hui (4969999fab6)
- K9 : 7 chiffres sur 16 différaient le 23.12. ; gleiche-zahl.mjs à rejouer par LOTS-VILLE sur la page neuve
- K10 : krank compte encore « bestätigt » dans zwillingRegler/leitstand/kette.js:120 (décidé : ne compte plus) -> Z1/Z2
- K11 : 40 appareils : 3691→2813 appels ; 83d08122181 = h155
- K12 : 13 profils gardent l'ancienne ville (à décider) ; 0592ca70512 (page rechargée pour un refus serveur) pas en ligne, pas dans la file -> VÉRIFIER
- A1 : Storniert ouverte en détail encore jugée contre Sicherungsplan (planKontrolle.js#detailWoche, SchichtDetail.jsx:602) ; 8e71a27816c bouton « Neuer Auftrag » page ville pas en ligne ; 09ff4f9e3d7 si 55499819dd3 posé
- A4 : 63fed711edf 2a5d309a21e 55e00f9e7a5 e.a. dans c4/cles-avis-1224 @ 81a9fba88fc pas en ligne pas dans la file -> VÉRIFIER
- A5 : 140ef.. ; boutons PDF/Excel/CSV/DATEV du Lohn 1000 px trop bas ; Stundenlöhne en table ; 0 décompte en prod
- A6 : congés einheit_jahreswechsel/rueckgabe_einheit/prorata_fiche = an avant 31.12 avec lot 2 ; lohn:vertrag_anteilig_1223 attend mot du Chef avant clôture janvier ; chaîne LN mélangée (script A6-LN-AKTE-TRENNEN) joué ?
RESTES lectures dues : P1-montants-lecture.sql, SRV3-GRUND-lecture.sql, SRV1-FEHLER l.41, P4-LN-AUTO l.35, sonder.vollzugriff
- ABNAHME-2 : le 22.12 « Wenn? » écrivait une Schicht après 1 h de repos (corrigé 57b6563cf2) ; 258 anciens lots tous décidés ; absence+décompte même jour payé 3.098,13 au lieu de 2.980,75 (essai)
- ABNAHME-3 : 12 faux « Nachweis fehlt » publiés par un Teamleiter (M2, corrigé, 0 après) ; 11 « Nachweis fehlt » type pruefung sans document en prod ; 2b6d7cfb330 lignes LAUF-4 dans la file ; restent QM/Leitwerk autres profils, 4 feuilles Excel
- CSS-BUERO : 155e0d809b7 (bureau-tete-c) avec 2caac606744 joint ; f5afe7c26bf ; « Fristketten » : comme le 22.12, pas de boîte
- CSS-TELEFON : aperçu d'impact 42 s -> 5 s, 768 comparés identiques (e35d3479aac=h119, accord avec Z1) ; b4806b14fc5 WIP boutons finaux
- K7 : verlauf 14 jours à l'ouverture (506 demandes avant) ; règles 1,2,3,5 non demandées retirées ; b13413e5b13 WIP Std. ; 8 bâtiments sur 16 vus ; 84 clés restent à jouer ; signale/folgen après panne à vérifier
- LOTS-RESTES : 6bb58787d4c « Uhrzeit aus dem Wochenplan · Übernehmen » (00:00–08:00, LN nés le 11.12.) = premier pas de la reprise ; c4/h98-oublies-1224 61a1b0dba1d (651000/652000/655000 dans l'ordre) pas en ligne
- LOTS-VILLE : 08abcb18b83 app + 74a5f1e45dc page ; 0bb48c93184 chemin du Lohn dans la ville ; migrations 003300/003400 ; réunir b69cbe34f39 et h138 ; « von das Büro » -> VONW ; « Wieder selbst machen lassen » retirée 11ad0eb53d0 ; restes SRV1 n°13, K4, K9, K2/K3
- MA-1 : c2e043351c1 WIP (ne pas poser) ; af9da22b783 remplacé par 28b9c00d672 ; J9 « Krank gemeldet · Gesendet um » alors que sur le téléphone + date 2026-12-27 ; e702268d359 kleine Verläufe pas en ligne ; 740abb6dc00 : « Geändert seit deiner Bestätigung » reste en haut
- MA-2 : 6a2d617c2dd WIP Klärung ; 083a8cbc9ce Urlaub/Arbeitstage/AZK homonymes ; c4/naechste-releves-3-1224 111a745709b, 2280ed5fffa gate-sweep pas en ligne ; a8a670e55b1 deux rouges
- MA-3 : 98f65b68e6d frein de lecture (c4/h98-tunnel ?) ; netz:lese_bremse_1224 éteinte ; 92ea98bc854 WIP Tankbeleg (clé tank:beleg_ausgang_1224) ; Rückfrage Tausch/Vorschuss sans réponse possible
- MA-RECETTE : 384 clés valent « ein » = allumées (pas « autre ») ; J1-J9 ; e2c81c747d7 Stunden ouvertes (FILE-LOTS) ; ECRANS-MA-RECETTE à refaire « avant »
- MA-TELEFON : af8899afe1f (J3, J6 : geste à réponse perdue repart, ligne de Verlauf à son compte) PAS DANS LA FILE au moment du relevé ; f44706a2f92 G4, bb675646ca2 zone : à vérifier ; feuilles /ma/ bouton final hors écran ; « 📎 AU » App.jsx:21550
- P1 : 7b4bff24135/40a3cabcc74/c0c8a1a2115 (jours fériés du Land)/0e87c41b032 (Auftragssumme) ; REGLE : montants « 1.250 » -> LU le 24.12. 06:35 par COORD2 (LECTURES-COORD2-1224.md) : aucun montant faux, le champ n'a jamais servi => point 4 de COMPTE-RESTES FERME
- RECETTE : CLES-AVANT-1222-CORRIGE.tsv est le bon « avant » (384 « ein ») ; compte 731->267 à refaire ; « Heute zuerst » seule carte cachée ; Import Excel LV/impression/paiement d'un LN jamais essayés
- S1 : onze fois vingt questions = 928a1de8ac5 (c4/josan-neu-elf-h98-1224) PAS dans la file au relevé ; f2616ac9197 inscrit ; d7948e463eb outils ; « rien ne manque » à rejouer
- S2 : 2da0253ddf4 15 sources sur 29, faux zéros listés pas corrigés ; 7065af8b6c0 (journée à la voix) PAS dans la file ; be91c3880f6 = h135 ; S7 : ordre hors Ablauf dans « entschieden » à vérifier
- S5 : aeec8da58d6 (un seul nombre) inscrit ; 8593747c503 à réunir avec Kompass de Z0 ; lot « informations en bas » de la Lage pas commencé au relevé ; « Heute zuerst » visible ; « Tagesplan öffnen » vers le Wochenplan
- SRV2 : toute migration qui récrit verlauf_seite doit rejouer 633000 à la fin ; 001800/001700 pas ; stockage de nuit ne copie pas les fichiers (question au Chef) ; fca45b4af5b c4/h98-prod-gleich-1224 pas dans la file ; SRV3 n°6, n°7
- Z0 : 7c1ea8d38cb (Zahlen-Cockpit + Kompass par sortes) essais à finir ; A2 « Alle messbaren Ziele erreicht » au-dessus de « LN fehlt » à vérifier ; A3 « 0 Einsätze » Zahlen-Cockpit
- Z1 : R35 ligne Geld « Stufe 4 · allein » ; e312c99f89b Anträge ; 565c33f6db7 / c2c855d24e0 (ville plus vite) = 0435e57e58a ne pas poser ; P4 journal nomme « Zwilling » après un Ja à vérifier
- Z2 : un même nom = une même valeur partout, avec la période ; « GEWINN » dit les Schichten à venir ; « Stundensatz fehlt » nommé ; Pauschalen de la Statistik : trouver la cause ; d4e7b36308e (160 migrations aller-retour) dans c4/next-tout-1223 pas en ligne
- Z3 : c457ba53f02 11 rouges -> 3b4f9b9fa2b ; ceea9d6525e ; panne pendant une décision
- Z4 : 0cb30ea50d6 prognose, 1df6f530741 (003600 posée), quatre minimums restants, comptage Krank ; requête Krank et Zuschläge (7b48407b725) lecture due
- Z5 : 836a27bec7e banc Stufe Nachtrag pas dans la file ; 285419308ed = h182 en production ; cloche médicale attend le Chef

## Suite 12:30 : pages de travail lues en entier
- **PAIE-AUDIT-1224 + MONTANTS** : 478 fichiers relus, 132 défauts connus, 46 neufs d'A6 en trois lots (lot 1 = h199, lot 2 = h200, lot 3 pas dans la file) ; MA2-14 à 18 (30ace104fe7, c4/paie-nummer-1224) PAS dans la file ; AB3-7 à 11 chez A5 (6f6a4f96fac, 69f723ad744, 3bbc6403883, 229b3dcc857) : vérifier la file. Allumer une clé à la fois et lire la liste des montants changés. `lohn:vertrag_anteilig_1223` avant la clôture de janvier (mot du Chef).
- **ROUGES-1224** : 14 rouges réglés par 1f0a59207b9 (h172) ; reste ablaeufe-v2-1216 : registres à régénérer une fois sur la tête réunie.
- **LECTURES-COORD2** : 4 LN Büro attendent un champ obligatoire ; Worker josan-sicherung n'existe pas (geste du Chef) ; refus 24 h après à compter un matin de travail.
- **MIGRATION-NUMMERN** : le fichier dit libre 003900, déjà pris par JUMEAU-3 → 004000 ; à écrire dans la page.
- **CHEF-1842** : une ligne = un événement, jamais « N Einträge » ; 1 032 lignes sur 3 764 ne disaient que leur nom.
- **CHEF-1859-QM** : lot 1 et 2 ; reste (LOTS-VILLE-SEITE « Pas fait ») : comparaison avec la semaine d'avant, « Wochenbericht erstellen », « Kontrolle jetzt machen ».
- **CHEF-1940** : informations en bas, une ligne par chose. `zwilling:entscheidungen_einsatzleitung_1223` éteinte.
- **CHEMIN-PROJET** : LN né d'un projet « Infrago Büro » prend LNW-FWD si le Kunde n'a pas de LNW-Typ → LOTS-RESTES.
- **AUDIT-JUMEAU-1** : 8 points BON, J1-01 à J1-07 ouverts. **-2** : clés « serveur » vues ; Abläufe v1/v2 et Entscheidungen/Leitwerk/Ketten pas commencés ; à relire en base : commande de signale-v2-fuhrpark (six appels). **-3** : deux questions à moi : 9 fonctions et une table (v2_pilot_passage_validierung) sans fichier : en base ? 
- **A6-GESTES** : 20261223550001 (Verlust une fois) avec 4bf06ac42cb : posée ? à vérifier.
- **LN-KARTE-ABGELEHNT** : le job « LN fehlt » (20261213200600) ne relance pas un jour refusé dans une carte acceptée ; migration pas écrite → LOTS-RESTES.
- **Z4-RELECTURE** : question du Chef : partie malade après 2 h, le reste du jour est-il payé ?
- **Z5-PANNE** : 836a27bec7e = banc seulement.
- **FONCTIONS-SANS-ECRAN** : 6f391f39e42 (suite Nachmeldung) et b7ed9215426 (Engpass 360) de FONCTIONS-1 : à vérifier dans la file ; à moi : regarder `cron.job` (waechter-uhr, au-fehlt-server, ma-fristen-glocken, n3-lv-verbrauch, abwesenheit-abgleich-server, smart-dauerauftraege).
- **MA2-PAIE-MAID** : requête à jouer : namen_mehrfach, davon_ohne_nummer (nombres seuls).
- **COMPTE-CLES** : 560 clés allumées sans avis écrit, 54 neuves à regarder d'abord. **COMPTE-LOTS** : 61a1b0dba1d ne se pose pas (comparaison) ; e28f0001b4e et f5b369a799b = bancs ; 089a9abc62a : migration 680000 seule à prendre (vérifier posée).
- **ECRANS-*.md (26 pages, toutes lues)** : ouverts trouvés : MA-1 J2 (Mitfahrt absagen sans réseau), J4a/J4b (faux « Monat geschlossen »), MA-3 J1, J8 (« Beleg erhalten » avant l'arrivée), Tankbeleg en 503 ; Teamleiter Stammdaten « Zu den Konditionen » à vérifier (ABNAHME-2) ; Unbestätigt « Als entschieden markieren » introuvable ; QM Urlaub à relancer sans âge ni « Überfällig » (droit) ; 48af4fdcf21, 5661b96ba88, 0031fc403b6 : vérifier en ligne ; `planspiel:bisher_orte_1224` à allumer avec son lot ; « Datum 2026-12-27 » dans Heute. A4 382e91921ca, bb42b4ee4ec, 70caf9f0db4, bc243b80ac3, 15d4559fd90 : vérifier en ligne. Z3 : ses « avant » étaient à refaire avec la carte corrigée. LN-MGMT Rechnungen à 1440 boîte de 558 px → CSS-BUERO.
- **ECRANS-RECETTE** : 731 → 267 ; de vrai restant : « Heute zuerst » (S5), Lohn-Monat à 2 135 (A5), Stundenlöhne en table (A5), Unterkunft en tables (S2), Fuhrpark (A4/Z3) ; R39 : une Baustelle dans la recherche s'ouvre sur la semaine la plus ancienne (S1) ; R37/R38 bloc unique, clé éteinte ; compte à refaire après la file.
- **TETE-B** : 160 migrations aller-retour-aller vertes ; QM verra « 99+ » ; 20261224000400 de e95490ce4d8 seulement ; 652000 défaite → rejouer 149100.
- **MANDAT-FENETRES, AUFTRAG x3, SUITE-1223, DECISIONS-1223, ETAT-COORD4** lus : ordres anciens (22-23.12.), remplacés par ceux du 24. Encore valables : ohne Sperre kein Blockieren (sauf Führerschein échu) ; allemand seul ; Verlauf garde la trace sans la valeur ; 11 h/60 h proposer et dire ; sauvegarde chez un deuxième fournisseur = Chef (argent) ; AU-6.3 dossier d'incident « à redonner si on le veut ».
- **F/COORD2.md** (148 Ko, lu en entier) : « 9 à vérifier » : 03 § 3 A prévision dès la 1re semaine ; h98-typ-unbekannt change 20261224000400 déjà posée → rejouer ses fonctions ; TEAM ONLINE en haut d'Anträge (A1) ; statut Lexoffice doit demander à l'Edge si sa clé existe ; O1-O7 de C2-UEBUNG ; ville : compte sans version gardée 11-12 s à la première ouverture ; `verlauf_seite_brut` rend à l'Einsatzleitung la ligne avec champ de paie (droit : mot du Chef) ; CORS Fahrgemeinschaft ; sim5-t5 session expirée après 408 : `ausstandSenden()` ne rend plus la main ; « 298 cas » dont 234 lohn_ist_abweichung oct./nov. à décompter par le Lohn.
- **F/COORD4.md** (252 Ko) : 23.12., 07:45, l'app écrivait seule quand `app_config` tombait (9 documents, 13 cloches) : corrigé, 84bcfdff1c5 ; `sw.js` ne garde pas les fichiers de la ville, hors réseau elle montre un message ; `mehrere-belege` et `netz-eskalation-1204` n'ont jamais eu de résultat (limite de temps) → Z5.
- **F/ROUGES-C4-1223** : `b55-bout-en-bout` : l'Abzug répond « kein_recht » depuis 009a8d45492 → Z4.
- **F/CLES-ETEINTES-1223** : `dateien:zeiger_1223` attend la copie des fichiers → SRV2.

## 6. Lu en production le 24.12., 12:34, lecture seule, nombres seulement (LECTURES.md, n° 4 à 10)
| N° | Résultat |
|---|---|
| 4 Kaiserlei | 1 LN préparé, 32 lignes ; 24 Schichten au plan, 34 personnes ; **6 Schichten 20:00–06:00 au plan, 0 au LN** (6 personnes) : « Zeile aufnehmen » (train 3) les prend, un clic par jour |
| 5 LN archivés sous Kaiserlei | 0 |
| 6 vieux manque d'heure | 3 LN, les trois d'Offenbach, 3 lignes : 1 se remplit d'un clic, 1 sans heure au plan non plus, 1 dont la personne ou la Schicht a changé |
| 7 LN par modèle | Büro : 4 LNW-INFRAGO « zu ergänzen », avec numéro, 0 signé, 4 avec un champ obligatoire ouvert (1 fois le Sakra). Ordinaires : 146 archivés |
| 8 portes du serveur | 15 sur 15 actives, `e42_40` et `e22_14` aussi ; 0 trou |
| 9 `sonder.vollzugriff` | 2 profils |
| 10 serveur | base 1 333 Mo ; 0 tâche en échec sur 24 h ; sauvegarde de cette nuit 41 Mo, sans preuve hors de la base |
| cron | `waechter-uhr`, `au-fehlt-server`, `ma-fristen-glocken`, `n3-lv-verbrauch`, `abwesenheit-abgleich-server`, `smart-dauerauftraege` : tous actifs |
