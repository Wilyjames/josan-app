# LAUF 4, agent M2 : la copie figée, le D0 du staging et le reliquat du jour 1 du LAUF 3

Écrit le 11.10.2026 au soir par l'agent local M2, sur la branche `lauf4-m2-phase-e` (partie de `origin/lauf4-phase-a`, worktree `Temp/josan-lauf4-e`). Concept : `docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md`, §8 phases D et E, §12 décisions 2 et 3.

Tout ce qui suit a été mesuré en lecture. Aucune ligne n'a été écrite sur une base, la base de production n'a pas été lue, rien n'a été défait ni déployé. Les seules lectures de la production sont deux pages publiques, `index.html` et les fichiers de `assets/`, lus par GET pour l'empreinte de la copie figée.

## 1. La copie figée

Le dossier `C:\Users\wilfr\AppData\Local\Temp\josan-537\dist` (build `index-B5qs7fIN.js`, construit le 11.10 à 19 h 05 et déployé vers 19 h 06 sur les deux mondes) est copié tel quel vers `C:\Users\wilfr\JosanV10\lauf4-dist-B5qs7fIN`, hors du dépôt. La copie est identique à la source (`diff -r` vide), 51 Mo, dont 250 fichiers dans `assets/` (245 `.js`, un `.mjs`, quatre `.pdf`, 20 520 722 octets).

Relu le 11.10 à 20 h 25 (heure de Berlin) :

| Ce qui est servi | Staging (`josan-app-staging.josan-cockpit.workers.dev`) | josan-cockpit.de |
|---|---|---|
| `index.html` (sha256 `4925caa0a1da8533…`) | identique, nomme `assets/index-B5qs7fIN.js` | identique, nomme `assets/index-B5qs7fIN.js` |
| `assets/index-B5qs7fIN.js` (sha256 `dbd7abfc46c11267…`) | identique | identique |
| `sw.js`, `manifest.webmanifest` | identiques | identiques |
| Les 250 fichiers de `assets/` | 250 identiques, 0 écart | 250 identiques, 0 écart |

L'empreinte de la liste (sha256 de la suite « empreinte, chemin » des 250 fichiers) vaut `7c71d2ae3ed531602449d13093db5d8ec83f7c4c0db067a38949114a1ffac51a`. Le détail, fichier par fichier, est dans `docs/AUTOPILOT/VT2609/LAUF-4/COPIE-FIGEE.json`.

Deux remarques pour qui servira cette copie sous `lauf4.staging.localhost`. La règle d'hôte est bien dans ce paquet : le code compilé rend « staging » pour un hôte qui finit par `.workers.dev` ou qui contient `staging`, donc la copie se branchera sur la base du staging. Le fichier `_headers` (en-têtes du Worker : CSP, droits du micro et de la caméra) n'est pas servi comme un fichier ; le serveur local devra rejouer ces en-têtes pour que la page soit celle du Worker, faute de quoi la CSP ou les droits diffèrent de ceux du staging.

## 2. Le D0 chiffré

Mesuré le 11.10 entre 18 h 29 et 18 h 45 UTC, par la porte de la maison (`scripts/v10/balayage/sql-mondes.mjs`) et une garde qui refuse tout ce qui n'est pas un SELECT unique. Le détail est dans `LAUF-4/D0-LAUF-4.json`.

### 2.1 Le volume

| Mesure | 11.10.2026 | Rappel du 08.10 |
|---|---|---|
| Base entière | 95 Mo (99 290 259 octets) | 85 Mo |
| Table `app_state` | 34 Mo (35 487 744 octets), 1 058 clefs | 34 Mo |
| dont `backup:*` | 327 clefs, 64,8 Mo de texte, 15,6 Mo sur disque | 286 clefs |
| dont `file:*` | 184 clefs, 32,5 Mo de texte, 8,1 Mo sur disque | 182 clefs |
| dont `state:*` | 104 clefs, 7,7 Mo de texte, 1,6 Mo sur disque | 96 clefs |
| dont `plan:*`, `chat:*`, `app:*` | 15, 19 et 3 clefs | |
| Table `notifications` | 7 576 lignes, 9 Mo | |
| Tables `event_log_2026_09` et `_10` | 772 et 1 417 lignes, 2 Mo chacune | |

La base a pris 10 Mo depuis le 08.10 ; `app_state` n'a pas bougé (même nombre d'octets que la mesure de début du 26.11 dans `LAUF/VOLUMEN-2026-11-26.json`). La croissance tient pour l'essentiel à la table `notifications`, remplie par la reprise de la cloche du 10.10 (7 143 lignes reprises selon la mémoire du lot 532).

### 2.2 L'interrupteur `app_config.read_from`

Quatre domaines lisent les tables : `planung`, `notifications`, `verwaltung` (fiches) et `lohn` (Stundenlöhne). Les quinze autres lisent le KV : `ln`, `chat`, `buero`, `kaskade`, `verlauf`, `antraege`, `finanzen`, `material`, `notation`, `personal`, `sicherung`, `anschlaege`, `kraftstoff`, `unterkunft`, `fahrgemeinschaft`.

### 2.3 Les clefs du monde VT2609

80 clefs hors sauvegardes et fichiers portent le monde (elles contiennent « vt2609 »), 1,6 Mo sur disque. Les plus chargées : `state:eventlog_archiv` (10 211 occurrences), `state:notifv2` (2 438), `state:material` (861), `state:conf2` (340), `state:eventlog` (336), `state:fahrgemeinschaften` (281), `state:verwaltung` (280), `state:fuelreq` (271), `state:dokumente` (238), `state:personalakte` (225), puis les six semaines de plan du 21.09 au 25.10 et `plan:week:23.11-29.11.26`. La liste entière, avec la taille et l'heure d'écriture de chaque clef, est au D0.

Les compléments du J0 du LAUF 3 sont en place : les sept Projekte B01 bis B07 du 26.11.2026 au 09.12.2026 (budgets 45 000, 38 000, 32 000, 29 000, 26 000, 41 000 et 19 000), les contrats de logement `vt2609-l3-vertrag-01` bis `04` du 01.11 au 31.12, les TÜV de SB-VT 2604 au 03.12 et de KL-VT 2607 au 07.12 (KA-VT 2603 au 31.12), septembre et octobre clos au Lohn et au Büro, novembre et décembre ouverts.

### 2.4 Ce que le staging porte pour la fenêtre du 25.11 au 16.12.2026

| Objet | Ce qui existe |
|---|---|
| Semaines de plan | KW 48 (23.11 bis 29.11) : 13 Kästen, dans les tables (version 3) et en KV. KW 49 (30.11 bis 06.12) : une semaine vide en KV seulement, sans ligne dans les tables. KW 50 et KW 51 : rien |
| Schichten | Le seul jeudi 26.11 : 13 Kästen, 20 lignes de personnes, toutes au statut « Erfolgreich ». Aucun autre jour de la fenêtre n'a de Schicht |
| Bestätigungen | 5 Bestätigungen de Schicht (`state:conf2`) et une Wochenbestätigung (`state:conf`), toutes du 26.11. Les tables `schicht_bestaetigungen` et `wochen_bestaetigungen` n'ont rien dans la fenêtre |
| Présence et Durchführung | 4 statuts de déplacement (`state:anwesen`) ; aucun Check-in, aucune Durchführung, aucune heure IST dans la fenêtre (`state:durchfuehrung` et `state:ist` n'ont pas bougé depuis le 07.10) |
| Vorschüsse | Un seul : M01, 300 €, « beantragt », du 26.11 |
| LN | Aucun LN dans `state:ln` ni dans la table `leistungsnachweise`. 45 versions de documents dérivés du plan, datées du 26.11 (37) et du 30.11 (8), dont 17 Leistungsnachweise dont le Leistungszeitraum va désormais du 24.09.2026 au 26.11.2026 |
| Cloche | 42 avis datés du 26.11 et du 30.11, soit 174 lignes ouvertes dans la table |
| Journal | 252 entrées datées du 26.11 et du 30.11 (162 dans le journal vif, 81 et 9 dans les archives du jour) |

## 3. Les tables du lot 532 contre leurs copies KV

Chaque comparaison suit la règle que l'app applique elle-même à la lecture, avec les fonctions de l'app importées telles quelles : `gleichwertig(ohneStand(unpackWeek(…)))` pour le plan (la semaine des tables reconstruite exactement comme `plan_woche_lesen`), la clef `source_id` ou `quelle_id` pour la cloche, `ficheGleich(ficheAusZeile(ligne), fiche)` pour les fiches (`fichenAbgleichen`), et la carte des taux « depuis toujours » pour les Stundenlöhne (`lohnAbgleichen`).

| Domaine | Tables | Copie KV | Écart |
|---|---|---|---|
| Planning, KW 48 | 13 Kästen, 91 Schichten, 147 lignes, version 3 | 13 Kästen | 0 : identiques, à la règle de l'app et même avec les dates de Schicht |
| Planning, KW 43 (hors fenêtre, témoin) | 26 Kästen, 182 Schichten, 238 lignes | 26 Kästen | 0 |
| Planning, KW 49 | aucune ligne | semaine vide | aucun : une semaine sans Schicht n'a pas de ligne, l'app lit alors le KV |
| Cloche, fenêtre | 174 lignes pour les 42 avis | 42 avis | 0 dans les deux sens |
| Cloche, hors fenêtre | 2 345 sources, 7 576 lignes | 2 311 avis | 31 avis KV sans ligne (octobre : 29 `dokument_ablauf`, un `tausch_anfrage`, un `stellungnahme_offen`) ; 65 sources de la table sans avis KV (110 lignes de septembre et octobre). Déjà connu de la reprise du 10.10, rien dans la fenêtre |
| Fiches | 193 lignes avec clef | 120 fiches | 119 identiques ; une fiche diffère (`4m474fm`, champ `tel` : 7 caractères au bloc, vide à la ligne) ; 73 lignes sans fiche, toutes inactives, que la règle ne touche pas |
| Stundenlöhne | 18 taux et 13 Funktionszusätze | 18 et 13 | 0 (les taux datés `zuschlaege` et `vma` du bloc restent hors de la règle, comme prévu) |

Les quinze fiches M01 bis M15 sont identiques à leurs lignes.

Deux faits sur les tables, hors de la question « tables contre KV » mais à savoir avant le comparateur :

1. **La fiche `4m474fm` écrira à la première lecture.** Elle n'appartient pas au monde VT2609. Le premier profil qui a `mitarbeiter.write` (master, verwaltung, teamleiter) et qui lit les Stammdaten déclenchera `fichenAbgleichen` : la ligne est réécrite depuis le bloc et le journal reçoit `stammdaten_tabellen_nachgezogen`. C'est une écriture que le Drehbuch ne joue pas.
2. **Les dates des tables du planning sont décalées d'un jour.** `plan_wochen.monday` porte le dimanche (2026-11-22 pour la KW 48) et `schichten.datum` porte la veille de chaque Schicht (les Schichten du jeudi 26.11 sont datées du 25.11), pour toutes les semaines. La cause est dans `plan_woche_schreiben` (migration `20261010100000`, l. 221 et 350) : l'heure ISO « 2026-11-22T23:00:00.000Z » (minuit à Berlin) est convertie en date dans le fuseau UTC de la session. Aujourd'hui l'app relit les Schichten par `source_key`, pas par `datum`, et l'écran n'en est pas touché. Mais tout lecteur SQL qui date une Schicht par cette colonne se trompe d'un jour, y compris le déclencheur `trg_12_kein_doppelter_tag` de `buero_zeiten` (migration `20260912170000`, l. 859), inactif tant que le Büro lit le KV. Le comparateur et l'instantané du LAUF 4 ne doivent pas lire `schichten.datum` ; le défaut est à consigner (même fait partout).

## 4. Le reliquat du jour 1 du LAUF 3, et le Rückweg de chaque objet

`BEWEIS-2026-11-26.jsonl` porte trois courses et non deux : la première (08.10, 21 h 39 bis 21 h 58 UTC, 16 pas Einsatzleiter et un pas de M01), une course intermédiaire (22 h 23, 11 pas Einsatzleiter), et la seconde (22 h 28 bis 22 h 56, les 22 pas que le concept nomme, 18 PASS et 4 FAIL). S'y ajoute la sonde d'horloge du 30.11 (profil master). Le Vorschuss de 300 € n'existe qu'une fois ; il est à l'heure de la ligne 46 du registre, donc de la seconde course, et non de la première comme le dit la mémoire du LAUF 3.

Les heures ci-dessous sont celles de l'horloge du test, en heure de Berlin. Le détail de chaque objet, avec ses clefs et ses valeurs, est dans `LAUF-4/RELIQUAT-JOUR-1.json`.

| Objet | Où | Valeur | Heure | Rückweg dans l'app |
|---|---|---|---|---|
| Plan du 26.11 | tables du planning et `plan:week:23.11-29.11.26` | 13 Kästen, 20 lignes : les 16 Schichten du Drehbuch et 4 lignes qui n'y sont pas (M01 sur B05 de 06:00 à 18:00, ce qui lui donne deux Schichten le même jour et les marques « DOPPEL » et « >10H » ; M03 et M05 sur B01 de 06:00 à 12:00 ; M06 dans un Kasten B02 sans heure ni fonction). Tous les Kästen au statut « Erfolgreich » dès 06:00 | 05:00 bis 06:02 | Ligne en trop : la corbeille de la cellule (`delP`, App.jsx l. 9567 bis 9590, einsatzleiter, trace `schicht_entfernt` et cloche de retrait à la personne ; la position de la ligne est gardée, les Bestätigungen ne bougent pas). Statut : le sélecteur du Kasten (trace `schicht_status_geaendert`). Un jour entier d'un Kasten : la suppression de la Schicht (App.jsx l. 8203, trace `schicht_geloescht`, cascade du matériel du jour). « Kasten löschen » (l. 8430) est une cascade dans toute l'app, réparable par backup seulement : à ne pas employer. Aucune porte pour une semaine |
| Bestätigungen de Schicht | `state:conf2` | M01 (Kasten 3), M02 (Kasten 0), M03 (Kasten 4), M04 (Kasten 1, ligne 2), M05 (Kasten 4), toutes « bestätigt » ; 6 lignes `schicht_bestaetigt` au journal | 06:00:07 bis 06:00:19 | « Bestätigung zurücknehmen » (App.jsx l. 12423, `bestaetigungRepository.zuruecknehmen`, repository l. 349), master, chefin ou einsatzleiter, motif obligatoire ; efface `conf` et `conf2` de la personne pour la semaine |
| Wochenbestätigung | `state:conf` | M02 | 06:00:18 | La même porte |
| Statuts de déplacement | `state:anwesen` | M01 « vorort », M02 « vorort », M03 « unterwegs », M04 « feierabend » | 05:00 bis 13:00 | Aucune porte : ces trois statuts restent à l'ancienne plume (`mutiereAnwesen`, App.jsx l. 2090 bis 2130), sans Verlauf ; seul le bouton suivant de la personne les remplace |
| Vorschuss de M01 | `state:sonstige_antraege`, id `i50wzu2` | 300 €, « beantragt » | 06:00:28 | « Ablehnen » avec motif (SonstigeAntraegeBereich.jsx l. 224, `antragBearbeiten`, repository l. 447), gf ou teamleiter ; l'objet reste au statut « abgelehnt ». Le Mitarbeiter n'a pas de bouton de retrait pour un Vorschuss ; `antragLoeschen` existe dans le hook sans aucun bouton |
| Documents dérivés | `state:dokumente` | 37 versions le 26.11 (17 LN, 20 Checklisten), 8 Checklisten le 30.11 | 05:00 bis 06:02, puis 30.11 18:00 | Aucune porte ne retire une version : le planFolger en relie une neuve quand le plan change, les anciennes restent dans la chaîne. « archivieren » avec motif (ablage.js l. 1484) sort un document |
| Cloche | table `notifications`, copie `state:notifv2` | 42 avis, 174 lignes ouvertes (Einsatzleitung, matériel de septembre non rendu, tâches escaladées, besoins de logement, affectations), plus 10 lignes à l'heure réelle du 08.10 (affectations de M01, M03, M04, M05, M06) | 05:00 bis 13:00, 30.11 | L'avis se retire seul quand sa cause disparaît ; le destinataire le lit ou le quittance ; `statusKorrigieren` (notifications/repository.js l. 548) avec motif |
| Journal | `state:eventlog`, archives du 26.11 et du 30.11 | 252 entrées | 26.11 et 30.11 | Aucun, par construction |
| Semaine vide KW 49 | `plan:week:30.11-06.12.26`, `plan:index` | 0 Kasten, index à 9 semaines | 30.11, 23:59 | Aucune porte ; créée au chargement par la règle de la semaine courante (`src/lib/laufendeWoche.js`), sans ligne `woche_angelegt` au journal. Le LAUF 4 créera la même |
| Lohnkosten | `state:lohnkosten` | Lohnkosten 2026, réécrites ensuite le 10.10 par la session de le propriétaire | 30.11, 18:00 | Ressaisir l'ancienne valeur dans l'écran de la Statistik |

Un constat sur le Vorschuss, qui dépasse le reliquat : l'objet existe sans sa trace. Aucune ligne `antrag_gestellt` (ni dans le journal vif, ni dans les archives du jour, ni dans le monolithe, ni dans la table `event_log`), et aucun avis `antrag_neu` (l'avis part à la Verwaltung ; aucun n'a été créé après le 07.10, ni dans la table ni dans la copie KV). Le code écrit le magasin, puis la trace et l'avis à la Verwaltung, tous deux « best-effort » (`antragStellen`, repository l. 363, 367 et 381). Le constat 93 de `BEFUNDE.jsonl` dit que la session de M01 est morte pendant cette course et qu'il restait « 2 warten auf dein OK » sur son téléphone : la trace et l'avis attendent peut-être dans la file du profil, ou sont perdus. C'est à instruire comme un défaut possible des contrôles AUDIT et NOTIFICATION.

Ce que la décision 3 demande se lit ainsi sur ce relevé : les quatre lignes en trop, les six Bestätigungen (cinq de Schicht, une de semaine) et le Vorschuss ont un Rückweg d'écran propre, qui comptera comme preuve de RÜCKWEG ; les statuts de déplacement, les versions de documents, le journal et la semaine vide n'en ont pas et vont dans l'oracle avec leur note. Reste un choix que je ne tranche pas, parce qu'il appartient à la coordination : les 16 Schichten du Drehbuch et les 13 Kästen sont exactement ce que le jour 1 du LAUF 4 écrira lui-même. Les défaire par la corbeille de la cellule produit 16 retraits, autant d'avis et de nouvelles versions de LN ; les garder demande que le jour 1 parte d'une semaine déjà planifiée.

## 5. Ce qui empêcherait de jouer l'écran sur ce staging

1. **La KW 48 n'est pas vierge.** Le jour 1 du LAUF 4 rejoue les mêmes gestes sur les mêmes Kästen : sans décision sur le reliquat, les recettes de l'Einsatzleiter trouveront 13 Kästen déjà posés, M01 en double journée, et des Bestätigungen et statuts déjà clés aux positions qu'elles vont écrire.
2. **Le monde a grandi de 102 personnes.** Le staging portait 18 fiches au J0 du LAUF 3 ; il en porte 120. L'import FIT ELBA (clause 529) a été joué sur le staging le 09.10 à 12 h 21 et 13 h 19 UTC (photos `backup:fit-elba-import:2026-10-09T12-21-27-580Z` et `backup:fit-elba-nachtrag:2026-10-09T13-19-39-744Z`, la première contient les 18 fiches d'avant), et le nettoyage du soir (20 fiches retirées, FIT 2026 au 31.12) n'a été joué qu'en production. Les 102 fiches sont actives et planifiables, 84 portent un `elbaId` ; `state:verwaltung` porte 556 pièces de Mitarbeiter, dont 227 aux quinze, et 7 pièces de ces nouvelles personnes expirent dans la fenêtre. L'oracle ne connaît que quinze personnes : les listes de candidats, les comptes de la Statistik, les alertes d'échéance de la Verwaltung et la cloche différeront. Cela contredit la clause 480 (aucun monde nouveau) ; la décision (retirer ces fiches du staging par l'outil du 09.10, ou les inscrire dans l'oracle) revient à le propriétaire.
3. **Une écriture non jouée à la première lecture des Stammdaten** (§3, fiche `4m474fm`).
4. **Les outils du D0 et de l'instantané ne mesurent pas ce staging.** `diagnose-d0.mjs` lit `plan:week:KW42` et `plan:week:KW43`, des clefs qui n'existent pas : son « porteUnPlan: false » est faux, les deux semaines portent 26 Kästen sous `plan:week:12.10-18.10.26` et `plan:week:19.10-25.10.26`. La phrase du LAUF 3 « KW 42 et 43 sans plan » venait de là. Il ne lit ni la fenêtre du LAUF 4 ni les tables. `_vt2609-schnappschuss.mjs` n'existe que dans l'arbre de le propriétaire (`scripts/v10/tmp/`, ignoré par git, sur aucune branche) ; il lit 23 clefs KV et le monolithe `state:eventlog_archiv`, dont l'entrée la plus récente porte l'heure du 09.10 à 07 h 00 UTC, mais ni les tables du lot 532 (planning, cloche, fiches, taux), qui font foi, ni les archives par jour. L'instantané de fin de journée du §4.2 doit être réécrit avant la phase F.
5. **Les dates des tables du planning** (§3) : un lecteur SQL du comparateur qui lirait `schichten.datum` mettrait chaque Schicht la veille.
6. **La file d'écritures en attente des profils M01 et M02** (constat 93 de `BEFUNDE.jsonl`, non remesuré : je n'ai ouvert aucun navigateur). Si l'état de session Playwright est pris de ces profils Chrome, la file viendrait avec ; une confirmation écrirait dans le LAUF 4 des gestes du 08.10.
7. **Le passé du 26.11 est déjà au journal et à la cloche** : 252 entrées et 174 avis ouverts. Les contrôles AUDIT et NOTIFICATION du jour 1 (« l'avis existe pour le bon destinataire, et pour lui seul ») les compteront si le comparateur ne les soustrait pas.
8. **Les Leistungsnachweise couvrent déjà du 24.09 au 26.11.** Le planFolger a étendu le Leistungszeitraum des LN de septembre jusqu'au 26.11 : la chaîne des LN du LAUF 4 partira de documents aux versions 2 bis 9, pas de documents neufs.

Rien de ce que j'ai lu n'empêche de servir la copie figée elle-même : le paquet est bien celui des deux mondes et sa règle d'hôte branche `lauf4.staging.localhost` sur le staging.

## 6. Comment c'est mesuré

1. Chaque script lancé a été lu avant. `diagnose-d0.mjs` et `_vt2609-schnappschuss.mjs` n'envoient que des SELECT par `sql-mondes.mjs`. Le premier a été lancé avec `--staging` ; il écrit à une place fixe, sa sortie est rangée sous `LAUF-4/DIAGNOSE-D0-OUTIL.json` et la `DIAGNOSE-D0.json` du LAUF 3 est restée intacte. Le second a été copié depuis l'arbre de le propriétaire (lecture) dans le dossier ignoré `scripts/v10/tmp/` de mon worktree, et sa sortie est restée hors du dépôt : elle porte des adresses de comptes. Son résumé sans entrées (heure, empreinte et compte par clef) est au D0.
2. Mes propres lectures passent par une garde qui refuse toute requête qui n'est pas un SELECT unique ou qui contient un verbe d'écriture, et qui refuse si l'adresse du staging égale celle de la production. Aucune fonction serveur n'a été appelée : la semaine des tables est reconstruite en Node à partir des lignes, selon le corps de `plan_woche_lesen`.
3. Aucune valeur de fiche, aucun nom de personne réelle et aucune adresse ne sont écrits dans les fichiers du dépôt ; les personnes du monde VT2609 y sont nommées M01 bis M15.

## 7. Les fichiers

| Fichier | Contenu |
|---|---|
| `docs/AUTOPILOT/VT2609/LAUF-4/COPIE-FIGEE.json` | La copie figée : source, empreinte de chacun des 250 fichiers, comparaison aux deux mondes |
| `docs/AUTOPILOT/VT2609/LAUF-4/D0-LAUF-4.json` | Le D0 complet : volume, `read_from`, clefs du monde, fenêtre, comparaisons du lot 532, journal depuis le J0, résumé de l'instantané |
| `docs/AUTOPILOT/VT2609/LAUF-4/RELIQUAT-JOUR-1.json` | Le reliquat du jour 1, objet par objet, avec son Rückweg |
| `docs/AUTOPILOT/VT2609/LAUF-4/DIAGNOSE-D0-OUTIL.json` | La sortie brute de `diagnose-d0.mjs --staging` |
