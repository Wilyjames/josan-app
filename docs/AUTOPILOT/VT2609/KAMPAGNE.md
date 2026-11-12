# VT2609 : la campagne réelle sur le staging, jouée par des agents

Écrit le 10.09.2026 au soir, sur l'ordre de le propriétaire : « je veux le test réel ; tu peux lancer les agents Sonnet et Opus pour gérer le test ; le test doit se faire sur le staging dès que l'autre test est terminé, ensuite on le déploiera sur l'app en production ». Ce document dit comment la campagne se joue, ce qui est déjà en place, ce qui reste à construire avant le premier jour, et comment on juge.

## 1. Le principe

1. Le test se joue sur l'application, sur le staging, avec exactement la version en ligne (build identique à la production au départ). Personne n'écrit dans la base : chaque fait entre par l'écran, sous le compte du profil qui le pose dans la maison.
2. Le temps est compressé (décision de le propriétaire du 10.09 au soir : « commence le test maintenant, le plus vite possible »). Un jour du cahier se joue en une fraction de journée réelle, mais chaque geste est joué « à son heure » : le lanceur décale l'horloge de la page au jour et à l'heure du geste (`JOSAN_V10_UHR`, `window.__josanUhr.setzen`), le serveur reste au temps réel, la bibliothèque d'authentification lit l'heure réelle. Les rappels J+3 et J+7, le TÜV, les Tankbelege de plus de trois jours, le Monatswechsel et le Monatsabschluss se lisent donc au jour du Drehbuch qui les porte, sous l'horloge de ce jour. Preuve : `vt2609-uhr` 9 sur 9 sur un compte de rôle (`docs/AUTOPILOT/V10/VT2609-UHR.json`). Contrat des recettes : `REZEPTE.md`.
3. Le J0 (la veille du premier jour) est le semis : le stock du monde est versé (photographie `WELT-D0-DUMP.json`), les trente comptes de test existent, la Diagnose D0 est prise. Tout le mouvement des 14 jours est joué, jamais semé.
4. L'oracle (`src/__tests__/vt2609/welt/orakel.json`) est dérivé par les moteurs, au banc, à partir du même Drehbuch. Il est relu à l'écran par les sondes `vt2609-*` à quatre jalons : fin de l'acte 1 (28.09.), fin de l'acte 2 (03.10.), fin de l'acte 3 (07.10.), et après le cleanup (zéro résidu). Un écart n'est jamais corrigé dans l'oracle : il est instruit comme défaut ou comme geste mal joué.

## 2. Ce qui est en place le 10.09 au soir

| Pièce | Où | État |
|---|---|---|
| Le cahier sur 14 jours | `CAHIER-V10-14-TAGE.pdf` | livré |
| Le monde exécutable et son oracle | `src/__tests__/vt2609/welt/` | banc maître 22 sur 22 |
| Le Drehbuch, 714 gestes, jour par jour, profil par profil | `DREHBUCH-14-TAGE.md` et `.json` | généré depuis le sol et le cahier |
| La photographie du J0 et celle du monde complet | `WELT-D0-DUMP.json`, `WELT-VOLL-DUMP.json` | générées |
| Le semis du staging | `scripts/v10/balayage/semis-staging.mjs --dump <chemin>` | joué le 10.09 avec le monde complet, pour la répétition |
| Les comptes de test sur le staging | 14 profils `p-rolle-*`, le témoin, 15 Mitarbeiter `p-vt2609-m01…m15` | créés, même coffre de mot de passe |
| Les sondes d'écran contre l'oracle | `scripts/v10/schirm/proben/vt2609-*.schirm.mjs` | neuf sondes, répétition du 10.09 verte sur le monde complet (rapport `docs/AUTOPILOT/V10/VT2609-SCHIRM-STAGING-PROBE.json`) |

## 3. Les voies

Cinq voies de navigateur, chacune avec son profil Chrome dans `C:\Users\wilfr\JosanV10\profil-vt2609-<voie>` et son compte. Une voie est tenue par un agent Sonnet pour la journée ; l'agent joue, dans l'ordre, les gestes de ses profils pour le jour, lit ce que l'écran rend et l'écrit au registre.

| Voie | Profils tenus | Contenu dominant |
|---|---|---|
| 1 | Einsatzleitung | Kasten, heures, Bestätigung, Durchführung, Ersatz, Planungsassistent, Präsenz, Ist |
| 2 | Les quinze Mitarbeiter, un compte après l'autre | Check-in, Bestätigung, Anträge, Tankbelege, Rückgaben, Chat, Tausch, Offline |
| 3 | Lohn, Verwaltung, Statistiker | Büro, Klärungen, Freigaben, Nachweise, DATEV, Dokumente, Schulung, PSA, Kosten, Rentabilität, Zuordnungen |
| 4 | Material, Fuhrpark, Kraftstoff, Unterkunft, Fahrgemeinschaft | QR, Ausgabe, Rückgabe, Verlust, Schaden, Panne, Kfz-Kosten, Anfragen, Belege, Belegungen, Fahrten |
| 5 | Master, Geschäftsführung, Teamleiter, LNB, Projektmanager | Diagnose, Rechte, CAS, Ziele, Aufgaben, Berichte, LN, Nachträge, Rechnungen |

Un agent Opus tient le pupitre : il ouvre la journée (le Drehbuch du jour distribué aux cinq voies, l'ordre des dépendances entre voies), ferme la journée (registre du jour, jalons d'oracle si le jour en porte un), et instruit chaque rouge : geste mal joué, à rejouer, ou défaut de l'application, à corriger dans le code, bancs à l'appui, puis redéployé sur le staging avant le lendemain.

## 4. Les dépendances entre voies dans une journée

1. La voie 1 pose d'abord ce que les autres consomment : les Schichten du jour existent avant que les Mitarbeiter les confirment, avant les Kraftstoff-Anfragen, avant la Durchführung du soir.
2. La voie 2 joue ensuite le matin des Mitarbeiter (Check-in, Bestätigung, Anträge), puis le soir (Feierabend, Tankbelege, Rückgaben).
3. Les voies 3 et 4 jouent en parallèle sur leurs modules ; elles ne se croisent que par les faits que le cahier nomme (une Rückgabe defekt fait un coût, une Freigabe fait un Beleg à venir).
4. La voie 5 ouvre la journée (Morgen-Digest, Ziele, Aufgaben) et la ferme (Berichte, LN du jour, décisions).
5. La voie 1 clôt par la Durchführung de chaque Schicht du jour, à l'heure de fin, jamais avant.

## 5. Les gestes et leurs recettes

Le Drehbuch nomme 714 gestes. Chaque geste appartient à une famille, et chaque famille a une recette d'écran : où aller, quoi remplir, quoi cliquer, quoi relire pour prouver que le geste a pris. Les recettes se construisent une fois, au banc et à l'écran, avant le premier jour, et se rejouent quatorze fois.

| Famille | Nombre dans le Drehbuch | Recette |
|---|---|---|
| Schicht au plan, Bestätigung, Durchführung | 162 Schichten, autant de confirmations et de constats | Wochenplan, Kasten, Bestätigung MA, Durchführung |
| Absences : Krank, Urlaub, UP | 45 | Antrag MA, décision GF, Schulung Verwaltung |
| Bürotag saisi et contrôlé | 30 | Büro du Lohn |
| Material : Ausgabe, Rückgabe, Schaden, Verlust | 34 | QR, Rückgabe MA, décision Material, Verlust |
| Kraftstoff : Anfrage, Freigabe, Beleg, Prüfung, Lohnabzug, Rückzahlung, refus | 32 chaînes | Anfrage, Leitstand, Beleg MA, Prüfung |
| Vorschuss demandé, décidé, retenu | 5 | Antrag MA, décision GF, Abzug Lohn |
| Kfz-Kosten et Zuordnung | 23 | Fuhrpark, Statistik |
| Rechnungen de l'acte 3 | 3 | LNB, Rechnung, Leistungszeitraum |
| La couche vivante du cahier | environ 90 | LN, Tausch, FG, Aufgaben, Ziele, Berichte, Rechte, CAS, Offline, Monatsabschluss, Diagnose, Klärungen, Nachträge, Brett, Chat |

## 6. Les registres

1. Un registre par jour, `BEWEIS-<date>.jsonl` : une ligne par geste avec case_id, module, acteur, entrée, attendu, lu, référence au Verlauf, effet aval, statut PASS, FAIL ou BLOCKED. Une page ouverte n'est pas un vert : le geste est vert quand l'entrée, la sortie, le Verlauf et l'aval concordent.
2. Un registre des défauts, `BEFUNDE.jsonl`, avec pour chacun le fichier et la ligne, le correctif proposé, la classe A à D, et le commit qui le clôt.
3. Le registre de couverture des 191 pages (bloc BE), une ligne par fonction, rempli au fil des gestes.
4. Le Gate Sweep des 604 portes et de leurs onze contrôles (bloc BF) : au banc, en vitest, avant le premier jour, et rejoué après chaque correctif.
5. La feuille de validation (annexe B), remplie au dernier jour.

## 7. Ce qui reste à construire avant le premier jour

1. Fait le 10.09 au soir : les neuf sondes `vt2609-*` relisent l'oracle sur le monde complet versé au staging, toutes vertes. Deux leçons de la répétition : le détail du dernier homme du Lohn-Monat se reconnaît par ses lignes `tr.lm-det`, pas par « ce qui suit la ligne » (la ligne Summe suit) ; le Leitstand Kraftstoff somme ce qui est libéré (8 690 €), la somme des Belege (8 400 €) se lit Beleg par Beleg et arrive en Statistik.
2. Les recettes d'écran par famille de gestes, écrites et prouvées une par une sur le staging.
3. Le joueur de journée : lit le Drehbuch JSON du jour pour une voie, joue chaque geste par sa recette, écrit le registre.
4. Le pupitre : distribue la journée aux voies dans l'ordre des dépendances, ferme la journée, instruit les rouges.
5. Le Gate Sweep au banc.
6. Le semis du J0, la veille du premier jour, et la Diagnose D0.

## 8. Après le dernier jour

1. Les sondes relisent l'oracle une dernière fois ; la feuille de validation est remplie.
2. Le cleanup par le manifeste VT2609-* (bloc BG), puis la Diagnose zéro résidu.
3. Le bilan pour le propriétaire : verts, rouges, défauts corrigés, défauts ouverts.
4. Le déploiement en production du build sorti de la campagne, tests verts et build propre.

## 9. Le deuxième lauf (11.09.2026)

Le premier lauf (10.09 au soir, 11.09 au matin) a joué 828 pas sur quatorze jours et porté l'oracle à 93,5 %. Son registre est archivé dans `PROBE/LAUF-1-2026-09-10/` (les quatorze `BEWEIS-<date>.jsonl` et les journaux `LAUF/`). Ce qu'il a appris est dans `BEFUNDE.jsonl` et dans les décisions 11 à 14 de `REZEPTE.md` : le clic qui tombait sur l'emballage, la colonne dédiée du LN-Manager dans le plan, les faux verts « déjà traitée », l'écran qui attend la journalisation.

Ordre de le propriétaire du 11.09 : tout au vert d'abord (carburant, factures, équipes de chantier dans un seul Kasten, covoiturage, logements, caméra QR, oracle, bilan sans rouge), puis le déploiement de tout ce qui est vert, et il ne doit rester qu'un chantier après ce déploiement : le Gate Sweep des 604 portes et le registre des 191 pages à l'écran.

Le monde du deuxième lauf (commit addb020c) : les écarts de Beleg passent par la paie (décision n°7, six Lohnabzüge, 290 €), l'Anfrage nr 16 est portée par M12, les adresses des quinze sont regroupées par ville pour que le covoiturage propose des équipes, dix lits sont occupés dans les quatre logements dès le J0. L'oracle n'a pas bougé : 91 500 / 130 830 / 189 300.

Le lauf se joue par `tag.mjs --von 2026-09-24 --bis 2026-10-07` après le semis du J0 (`WELT-D0-DUMP.json`) et sur le build du commit déployé sur le staging (arbre propre). Trois familles nouvelles s'écrivent pendant qu'il tourne : Fahrgemeinschaft, Unterkunft, chat d'équipe ; la caméra factice porte le scan QR du matériel. Puis les sondes, le bilan, les gestes libres restants, le déploiement, et le dernier chantier.

### 9.1 La chronique du lauf (11.09.2026, mise à jour de 15 h 20)

Le lauf est parti à 10 h 39 (re-semis du J0, jour 1 à trois voies), puis à cinq voies et sur le pool de navigateurs à partir du jour 6 (13 h 33). Les bilans de jour, tels que `tag.mjs` les a imprimés :

| Jour | Pas | PASS | FAIL | BLOCKED | Sans verdict | Libres | Durée |
|---|---|---|---|---|---|---|---|
| 24.09 (1) | 91 | 76 | 6 | 2 | 1 | 6 | 36 min |
| 25.09 (2) | 94 | 77 | 8 | 5 | 0 | 4 | 18 min |
| 26.09 (3) | 78 | 57 | 9 | 9 | 0 | 3 | 26 min |
| 27.09 (4) | 65 | 40 | 15 | 6 | 2 | 2 | 39 min |
| 28.09 (5) | 79 | 48 | 22 | 4 | 0 | 5 | 32 min |
| 29.09 (6) | 63 | 45 | 3 | 3 | 4 | 8 | 21 min |
| 30.09 (7) | 81 | 26 | 24 | 20 | 0 | 11 | 24 min |
| 01.10 (8) | 113 | 73 | 24 | 16 | 0 | 3 | coupé, repris |
| 02.10 (9) | 42 | 38 | 2 | 2 | 0 | 10 | 10 min |
| 03.10 (10) | 72 | 62 | 5 | 5 | 0 | 3 | 19 min |
| 04.10 (11) | 64 | 59 | 3 | 2 | 0 | 5 | 15 min |
| 05.10 (12) | 38 | 36 | 0 | 2 | 0 | 6 | 14 min |
| 06.10 (13) | 61 | 50 | 3 | 8 | 0 | 5 | 17 min |
| 07.10 (14) | 77 | 69 | 0 | 8 | 0 | 5 | 16 min |

Bilan des quatorze jours (16 h 49, avant la passe des rouges) : 1 008 pas joués, 831 PASS, 93 FAIL, 80 BLOCKED, 4 sans verdict, 7 non joués, 76 gestes libres à la main ; 56 constats consignés. Oracle : 445 assertions sur 511 au vert (87,1 %) ; material et vier-schirme verts ; les écarts sont ceux des chaînes non closes (constats des 28.09, 30.09 et 01.10 donc paie et Zuschläge, chaînes Kraftstoff nr 15, 18, 19, 22, absences payées, M06 bloqué par son document) que la passe des rouges et les gestes libres doivent fermer sur le build redéployé.

Les jours 5, 7 et 8 sont rouges pour une raison d'instrument, jamais pour un fait de l'app : les constats de l'Einsatzleiter se relisaient « ✓ DURCHGEFÜHRT » à l'écran, mais la page gelait après le clic (vingt-six Chrome ouverts, trois suites vitest d'agents en parallèle, 0,08 Go libre) et la recette rechargeait par-dessus l'écriture en vol (BEFUNDE du 11.09, REZEPTE §7.16). Le jour 7 ajoute sept Kfz-Kosten jugés par un compteur (§7.17), six Schulungen lues trop tôt, huit affectations du Statistiker jouées avant le Fuhrpark (§7.18) et l'Anfrage nr 22 d'un homme en Krankmeldung (§7.19).

À 15 h la session du pupitre s'est relancée et a emporté la campagne (en plein jour 8), le pool et les agents. Depuis : le pool est un processus détaché et plafonné à huit navigateurs (ordre de le propriétaire, « prends en compte la RAM »), la campagne est relancée en détaché (phase C du 01.10 en `--rouges`, puis `lauf2b.sh 2026-10-02`, trois voies), et les agents de l'app ne jouent plus qu'un fichier de banc à la fois. Tous les rouges des huit jours se rejouent dans la passe des rouges (`lauf2-rouges.sh`, séquentielle, dans l'ordre des dépendances), sur le build redéployé avec les correctifs, avant l'oracle et le bilan.

### 9.2 La soirée du 11.09 : les chantiers, les preuves d'écran, la passe des rouges

Quatre chantiers décidés par le propriétaire dans la journée sont entrés dans le build C8sNuizA (commit 65fda8a6, suite complète 20 343 cas verte dans l'arbre propre, staging publié à 19 h 07) : le Prüfungsschein qui ferme par fonction (Wortlaut 190 ; puis onze types au lieu de treize, Sakra et Arbeiter couvrant leur variante Weiche, ordre de 17 h 50 ; dérivation des exemplaires au semis pour que personne ne se réveille bloqué ; migration SQL appliquée sur le staging par la porte SQL de la maison), la documentation par Abteilung (Wortlaut 189 ; « Abgerechnet als » strict, confirmé deux fois à 17 h 40 ; documentation annuelle en résumé), l'examen général (trois instruments), les deux défauts d'écran de la capture (pastille et menu fixe). S'y sont ajoutés : les motifs des cinquante boutons désactivés, la reprise d'une acceptation LN reçue per WhatsApp, un Tankbeleg direct qui n'atteignait jamais la corbeille (n436), et la date des Tankbelege dans l'inventaire du Postfach.

Preuves d'écran sur ce build, toutes vertes : Prüfungsschein (registre des onze types, dossier de M02 ouvert comme SI et fermé comme HIB avec le motif exact, radar et matrice, cellules du Wochenplan acceptée puis refusée « nicht planbar als HIB », contre-épreuve Pflicht, formulaire de type), CSS (barre latérale à sa place après 1 184 px de défilement, pastille sur une ligne), documentation (Material, Einsatzleitung avec « Abgerechnet als » posé puis documenté, Kraftstoff sur l'année, envoi à la Geschäftsführung et cloche de la chefin, les deux Postfächer en ZIP avec inventaire daté, langue, retrait et remise du droit). Deux vrais défauts trouvés PAR ces preuves et corrigés le soir même : un overflow-x hidden sur body qui neutralisait le sticky du menu (le banc statique du matin n'avait rien vu), et la pastille qui tenait encore sur trois lignes.

Les gestes libres : quatre agents, 89 inscriptions au registre, dont les renouvellements des documents de M06 (30.09) et M12 (04.10) décidés au §7.20. Deux gestes restent pour la fin : le Monatsabschluss de septembre (2026-10-04|lohn|0, à jouer quand septembre est complet) et le droit kraftstoff retiré en session vivante (2026-09-29|gf|5, deux navigateurs, seul sur le pool).

La passe des rouges (`lauf2-rouges.sh`, séquentielle, dans l'ordre des dépendances) a démarré à 19 h 08 sur C8sNuizA ; l'oracle et le bilan la concluent.

### 9.3 La passe des rouges, le Monatsabschluss et la fin de la campagne (11.09, 19 h 08 à 22 h 25)

La passe des rouges a rejoué, jour après jour et dans l'ordre des dépendances, tout ce qui n'était pas vert au registre, sur le build C8sNuizA. Elle a fini à 21 h 26 : l'oracle est passé de 87,1 % à 95,9 % (490 assertions sur 511), le bilan de 831 à 962 PASS. Deux gestes libres réservés ont ensuite été joués, puis les faux rouges rejoués une dernière fois. Compte final, à 22 h 20 : 1 008 pas, 970 PASS, 11 FAIL, 20 BLOCKED, 7 sans verdict ; oracle 491 sur 511 (96,1 %) ; 89 gestes libres inscrits, 34 PASS, 38 BLOCKED, 1 FAIL, 15 non joués (des lignes « FREI » de la voie mitarbeiter). Le nombre de défauts consignés est de 79 (BEFUNDE.jsonl).

| Jour | joués | PASS | FAIL | BLOCKED | reste | libres |
|---|---|---|---|---|---|---|
| 24.09 | 92 | 88 | 0 | 2 | 1 | 6 |
| 25.09 | 95 | 92 | 0 | 3 | 0 | 4 |
| 26.09 | 83 | 78 | 2 | 3 | 0 | 3 |
| 27.09 | 69 | 66 | 0 | 2 | 1 | 2 |
| 28.09 | 77 | 69 | 3 | 3 | 0 | 5 |
| 29.09 | 55 | 53 | 0 | 1 | 0 | 8 |
| 30.09 | 70 | 65 | 3 | 1 | 0 | 11 |
| 01.10 | 113 | 111 | 2 | 0 | 4 | 3 |
| 02.10 | 42 | 42 | 0 | 0 | 0 | 10 |
| 03.10 | 72 | 71 | 1 | 0 | 1 | 3 |
| 04.10 | 64 | 63 | 0 | 1 | 0 | 5 |
| 05.10 | 38 | 37 | 0 | 1 | 0 | 6 |
| 06.10 | 61 | 60 | 0 | 1 | 0 | 5 |
| 07.10 | 77 | 75 | 0 | 2 | 0 | 5 |

**Le Monatsabschluss de septembre (2026-10-04|lohn|0) est PASS**, joué en six lancements et quatre passages entre 21 h 36 et 21 h 53 (REZEPTE §7.23). Fermer : le Lohn-Monat (« 59 offen », bouton « Trotzdem schließen », mot SCHLIESSEN, photo « 15 Mitarbeiter, 824:29 h, Brutto 51 302,34 €, Auszahlung 51 042,34 € ») puis le Büro-Monat (même mot). Les sept corrections tentées, toutes refusées ou sans porte : Büro (carte et boutons disparus), Lohnabzug (M13, 50 €, « Monat 2026-09 ist abgeschlossen — zuerst den Monat wieder öffnen »), Ist (Präsenz-Kontrolle du 28.09, la boîte « Korrektur in einem abgeschlossenen Monat », puis « dieses Profil darf eine abgeschlossene Schicht nicht ändern »), Statistik Kosten (position de paie datée du 30.09, « dieser Betrag ist bezahlt und bleibt stehen »), Rechnung Zeitraum (RE-VT2609-9007, même refus, ligne restée « Vorschlag (auto) »), Unterkunft (« Zahlung löschen nicht mehr möglich »), Fuhrpark (par absence d'objet : aucun protocole de septembre, seule porte que la clôture verrouille). Le sol, lu avant et après les tentatives : aucune entrée de journal qui prétende un changement, aucune cloche hors l'échéancier que la recette Unterkunft fabrique pour elle-même. Rouvrir avec motif (les deux mois), retirer la Lohn-Freigabe de M01 avec motif, corriger ses Büro-Stunden du 29.09 (4 h à 4,5 h, motif, revalidées), redonner la Freigabe, Nachweis PDF, DATEV (Lohn-Monat et Büro), Wochenbilanz, refermer les deux mois. Septembre 2026 est clos sur le staging ; le geste Unterkunft du 06.10 (verrou du mois) est passé vert dans la foulée.

Trois choses apprises en le jouant. Le segment Büro a sa propre barre des mois (un champ type month, pas la barre du Lohn-Monat). La porte de correction des Büro-Stunden préfère « oder Std. » aux heures von/bis, et une Büro-Stunde ne se corrige pas sous une Lohn-Freigabe (« erst Freigabe zurücknehmen (mit Grund) ») : c'est la maison qui a raison, la recette l'a appris. Et un vrai défaut, petit : le Kostenmodell peignait le refus de la clôture dans un toast neutre, de la couleur d'un succès ; cinq catch de StatistikBereich.jsx passent maintenant « err », avec le banc n437, dans le build final.

Un incident d'instrument est consigné (BEFUNDE, instrument) : les deuxième et troisième passages ont rejoué les deux portes du Statistiker pendant que septembre était rouvert, une position d'essai est née deux fois (remise à la corbeille par la recette) et le Leistungszeitraum de RE-VT2609-9007 a été accepté deux fois, annulé deux fois avec motif. Rien ne change au centime (le Zeitraum accepté était celui de la proposition), deux positions « VT2609 Sperrprobe Lohn 09 » restent au Papierkorb Statistik.

**Le droit retiré en session vivante (2026-09-29|gf|5) est PASS** : sous la Geschäftsführung, la case Kraftstoff de la matrice retirée puis restaurée ; sous le Kraftstoff, sur un autre navigateur du pool et sans rechargement, « ✓ Annehmen » présent, disparu, revenu (témoins : les deux Anfragen « eingereicht » de M11).

Ce qui reste rouge, et pourquoi. Le chat de groupe (9 FAIL, 2 BLOCKED) : l'app fragmente le fil par bloc et par jour, le coéquipier d'un autre bloc manque, la lecture côté Einsatzleiter ne rend pas « groupe lu » (défaut B consigné, non corrigé). Les chaînes Kraftstoff (Beleg nr 5, 9, 14, 3, 12 ; retenues M03, M05, M11, M13) : les Anfragen nr 9 et 13 dont le cahier et le monde ne disent pas le même montant, nr 12 de M11 jamais libérée, le Beleg nr 5 posé sur la mauvaise Anfrage, et la retenue de M13 qui existe en double (une confirmée, une proposée en trop par un rejeu). Les six Fahrgemeinschaften de B06 et B02 (le refus de M15 met l'équipage en « Problem », défaut C ; l'équipage B02 de M06 jamais créé). Un constat de Durchführung du 28.09 (page gelée), une reprise d'Auszug (ligne non relue), et sept pas sans verdict (recettes gelées). Côté oracle, vingt assertions : les mêmes chaînes Kraftstoff (Belege 25 sur 27, retenues 5 sur 6, Kfz de B02 et B03), la paie de M06 et M15 (le sol de l'oracle paie des jours de Krankmeldung sans AU que l'app, par règle, ne paie pas : 355,20 € et 691,20 €, ce qui fait aussi la Summe DATEV), et une lecture de l'oracle sur le toast DATEV (« Ersetzt die Datei vom 02.10.26 » est un fichier produit, pas une erreur).

Ce qui suit : les deux registres de la Diagnose régénérés, le commit, le déploiement du staging, la migration et le déploiement de la production sur le même build, le Gate Sweep à l'écran en dernier.

### 9.4 Le déploiement et le Gate Sweep à l'écran (11.09, 22 h 20 à 22 h 35)

Le commit 039ba2a5 porte tout ce que la soirée a produit. Le staging a été reconstruit dans l'arbre propre (build peDuA1LZ), la suite complète a rendu 20 356 cas verts (1 546 fichiers, 2 sautés), le garde-fou a relu les deux mondes dans le bundle, et le staging sert peDuA1LZ. La migration SQL du Prüfungsschein par fonction a ensuite été appliquée sur la production par la porte SQL de la maison (idempotente, 1,5 s) et relue : les quatre fonctions, les deux colonnes, l'épreuve « 375 HIB » rend « 375 ». La production a reçu le même dist, après refus possible si le staging n'avait pas servi ce hash : josan-cockpit.de sert peDuA1LZ (version 46440dbe).

Le dernier chantier, le Gate Sweep et le registre des 191 pages lus à l'écran sous le Master (rz-master-gate-sweep, Diagnose du Master), est vert, 15 assertions sur 15, sur le build servi (garde de build : servi = page = peDuA1LZ). L'écran rend les compteurs du registre des portes : 464 portes, 1 686 contrôles verts, 1 137 rouges, 2 281 sans objet, onze contrôles en colonnes, la date de production, et le filtre de module « kraftstoff » rend ses 32 portes. Il rend aussi le registre de couverture des 191 pages, régénéré au banc avant le commit à partir des BEWEIS de la campagne : 469 fonctions, 94 PASS, 67 FAIL, 308 non jouées, taux 20 % (11,9 % au matin), 771 gestes ; le filtre « kraftstoff » et « PASS » rendent 28 et 9 fonctions, comme le registre. Le premier chargement après le déploiement est resté indécis 310 s sur la page de garde (contexte détruit à répétition, le renouvellement du service worker), le second a rendu la Diagnose en 0 s : c'est la forme déjà consignée du premier chargement après un build neuf.

Les 1 137 contrôles rouges du Gate Sweep sont le compte du banc, tel que src/__tests__/gate-sweep.test.js le produit : ils disent quelles portes de repository ne satisfont pas encore lequel des onze contrôles du cahier (bloc BF). Ils sont lisibles porte par porte dans la Diagnose et restent au pupitre.

Le pool de navigateurs a été fermé à 22 h 33 (huit Chrome, puis le démon). Restent au sol du staging, documentés : deux positions « VT2609 Sperrprobe Lohn 09 » au Papierkorb Statistik, cinq Belege directs orphelins déposés le 02.10 par les agents, quatorze Maßnahmen en double, la retenue de M13 proposée en trop, et septembre 2026 clos (Lohn-Monat et Büro-Monat).

## 10. LAUF 3 : l'orchestre

Écrit le 08.10.2026, agent orchestre du LAUF 3 (concept docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md, §4, §5, §8). Sur scripts/v10/kampagne/ seulement (tag.mjs, spielen.mjs, bilan.mjs, orakel.mjs), sans toucher aux recettes ni au monde, le Drehbuch v3 restant le travail d'un autre agent.

La fenêtre n'est plus en dur. tag.mjs lit la période (periode) et les jours (tage) dans DREHBUCH-14-TAGE.json, et refuse tout jour qui n'y figure pas plutôt que de deviner : un registre BEWEIS d'un ancien lauf ne se relit jamais sous un jour qui n'est pas le sien. spielen.mjs et bilan.mjs faisaient déjà de même.

Les quatorze registres BEWEIS-2026-09-24.jsonl à BEWEIS-2026-10-07.jsonl, et les journaux du lauf 2, sont archivés par git mv dans docs/AUTOPILOT/VT2609/PROBE/LAUF-2-2026-09-11/ ; aucun appelant ne les lisait ailleurs (vérifié par grep). abschluss-eintragen.mjs, qui visait un registre clos de ce lauf-là, suit l'archive.

tag.mjs joue désormais six voies (§8) : qm rejoint le paquet parallèle (gf, lohn, verwaltung, material, kraftstoff, fuhrpark, lnb, master, teamleiter, projektmanager, fahrgemeinschaft, unterkunft, qm, statistiker — statistiker reste dernier, leçon du 30.09), et l'Assistant est joué sous chaque profil déjà orchestré (famille `assistant`, encore vide sur le Drehbuch de septembre). Deux vagues de fin de journée s'ajoutent dans l'ordre du concept : la vague documentaire (LNW-Vorbereitung, signature de la Sakra, Postfach et Zuordnung, Nachweis-Paket), après les Durchführungen et avant la vague parallèle ; la vague Statistiker, déjà en place, reste après la voie Fuhrpark. Les noms de famille de la vague documentaire (lnw-vorbereitung, sakra-unterschrift, postfach-zuordnung, nachweis-paket) suivent la convention du code existant mais restent à confirmer par l'agent qui écrira le Drehbuch v3 : sur le Drehbuch de septembre, ces appels ne jouent rien (aucun geste de cette famille n'existe encore), ce qui est le comportement attendu, pas un défaut.

Le volume devient une mesure. tag.mjs lit, en lecture seule sur le staging (scripts/v10/balayage/sql-mondes.mjs), la taille de public.app_state, la somme par préfixe de clef et les dix clefs les plus lourdes, au début et à la fin de chaque jour, et écrit docs/AUTOPILOT/VT2609/LAUF/VOLUMEN-<jour>.json. Une lecture qui échoue s'écrit comme une erreur, jamais comme un zéro. bilan.mjs en imprime une ligne par jour et le delta sur les jours mesurés.

scripts/v10/kampagne/deckung-plan.mjs est nouveau. Il croise seiten-abdeckung.json, le Drehbuch, FAMILIEN et FREI_REZEPTE de spielen.mjs, et écrit DECKUNG-PLAN-LAUF-3.json avec quatre listes : fonctions sans geste (à la maille du profil, faute d'une clé commune entre l'ancre d'une fonction et le nom de la recette qui la joue — décision écrite dans le fichier, motif à sa place), gestes sans famille, familles sans recette existante sur disque, et les exclusions motivées (le Werksreset, décision 217 ; le gel du paquet MSIX). Il vérifie en outre les 1 300 éléments d'APP-STRUKTUR-LAUF-3.json : chacun doit porter un geste (champ `deckt`) ou un motif dans DECKUNG-MOTIVE-LAUF-3.json (prozess, banc, ausgeschlossen, teil-von, liste fermée, refusée si un autre nom apparaît) ; sinon il ressort dans la quatrième liste « sans geste ni motif ». Code de sortie non nul si une liste n'est pas vide. Joué sur le Drehbuch de septembre pour prouver le câblage : 8 fonctions sans geste (toutes du profil qm, qui n'existe pas encore dans ce Drehbuch), 0 geste sans famille, 0 famille sans recette, 1 299 éléments sur 1 300 sans geste ni motif — attendu, puisque ce Drehbuch n'écrit pas encore `deckt` et que DECKUNG-MOTIVE-LAUF-3.json reste à peupler par l'agent du Drehbuch v3.

Bancs : scripts/v10/kampagne/__tests__/orchestre-lauf3.test.mjs, parties pures seulement (lecture de la période, ordre des vagues, deckung-plan sur un petit exemple construit dans le banc), chaque fait avec un témoin positif et un témoin négatif.

## 11. LAUF 3 : le Drehbuch version 3

Écrit le 08.10.2026, agent Drehbuch du LAUF 3 (concept §5, §5 bis, §6, §9 phase 0 point 3 ; APP-STRUKTUR-LAUF-3.md §2 et §4). Le cahier `CAHIER-V10-14-TAGE.md` n'est pas modifié.

### 11.1 Ce que la version 3 porte

1. **La fenêtre du monde**, du jeudi 26.11 au mercredi 09.12.2026, J0 le mercredi 25.11. La prose du cahier suit la fenêtre au lieu de la deviner : les mois sont novembre et décembre, les semaines KW 48, 49 et 50, le Monatsabschluss November tombe au 03.12, la clôture d'octobre est un geste de préparation au J0, et il n'y a aucun Feiertag dans la fenêtre (la majoration FZ de 125 % est prouvée au banc `wortlaut-479-fz-125-die-nacht-auf-dem-feiertag.test.js`). Le samedi 05.12 prend la place du Feiertag du 03.10 comme jour de pointe de l'acte 2.
2. **Seize profils** au lieu de quinze : le Qualitätsmanager entre avec ses gestes, et son nom vit chez l'écrivain du Drehbuch, pas dans le sol, parce que le monde ne change pas d'un centime en l'accueillant.
3. **Quatorze chaînes transversales T1 à T14**, 130 maillons, chacun sous son profil et au jour où son objet existe, avec son rang dans la chaîne (`maillon`), son ancre attendue (`anker`) et, quand il sonne, le profil chez qui sa cloche doit arriver (`glocke`).
4. **Le champ `deckt`** sur chaque geste qui joue un élément de l'app, sous la forme `art:id` : 998 des 1 300 éléments de l'inventaire sont couverts par un geste, les 302 autres par un motif écrit dans `DECKUNG-MOTIVE-LAUF-3.json`, et aucun n'est sans l'un ni l'autre. Quatre gestes couvrent en plus des clauses nées APRÈS la photo de l'inventaire (489, 490, 494, 495) ; le générateur les nomme pour qu'elles ne se comptent pas dans les 1 300 sans qu'on le sache.
5. **Les trois ajouts du §4** : l'import Excel de la semaine du 30.11 au 06.12 par un classeur tiré du monde, une passe d'expérience par profil à l'acte 3, et la session de 25 minutes jouée une fois au temps réel.
6. **Les gestes « monde contre prose » de septembre deviennent jouables** : l'AU de M10 est téléversée au J+3 (sa Krankmeldung est du 27.11, le palier tombe le 30.11), l'Ausfall de M13 porte la Schicht que le sol lui donne vraiment le 05.12, la Rechnung stornée de B07 est POSÉE puis stornée avant qu'on essaie de la rattacher, et les sept Projekte sont au stock du staging.
7. **Le chat d'équipe se dérive du sol** au lieu d'être écrit en dur : huit lignes nommaient la Baustelle et les deux hommes du plus grand Kasten de chaque jour de septembre, et le plan a bougé depuis.

### 11.2 Le compte

| Mesure | Valeur |
|---|---|
| Jours, profils, gestes | 14, 16, 1 153 |
| Maillons de chaîne | 130 (T1 14, T2 11, T3 11, T4 7, T5 9, T6 8, T7 10, T8 11, T9 9, T10 8, T11 8, T12 9, T13 9, T14 6) |
| Éléments couverts par un geste | 998 sur 1 300 |
| Éléments couverts par un motif | 302 (`prozess` 102, `teil-von` 188, `banc` 6, `ausgeschlossen` 6) |
| Éléments sans geste ni motif | 0 |
| Plan de couverture, liste 1 (fonctions sans geste) | 0 sur 688, plus une exclue par une décision écrite : `BE\|master\|master-werksreset` (décision 217) |
| Plan de couverture, liste 2 (gestes sans famille) | 0 |
| Plan de couverture, liste 3 (familles sans recette sur disque) | 3, nommées : `rz-frei-mitarbeiter`, `rz-frei-qm`, `rz-frei-statistiker` |

### 11.3 Les ancres se vérifient, et celles qui n'existent pas se disent

Un maillon de chaîne porte l'ancre attendue à l'écran. Une ancre écrite à la main est une promesse : si elle n'existe pas dans l'app, la recette la cherchera sans la trouver et le rouge accusera l'application d'un défaut qui est dans le Drehbuch. Le générateur construit donc l'ensemble des ancres que l'app écrit vraiment, en trois sources indépendantes (la colonne `anker` du registre de couverture, les `tueren[].anker` du registre P5, et les littéraux du code de l'application), puis il sépare les ancres confirmées des ancres seulement proposées. Résultat : 685 ancres de geste confirmées, 138 seulement proposées, écrites dans `DREHBUCH-ANKER-VORSCHLAEGE.json` sous le champ `ankerVorschlag` et jamais sous `anker` ; aucune recette ne cherchera ce qui n'existe pas.

Deux garde-fous trop larges ont été resserrés en écrivant cet outil, et les deux cachaient un manque. Le premier avalait toutes les valeurs du registre P5 et non les seules clefs `anker` : il déclarait connues les identifiants d'écran. Le second balayait `src` en entier, donc `src/__tests__` : il lisait les littéraux de ce Drehbuch-ci et confirmait mes propres inventions. Six ancres formées par moi sortaient ainsi « confirmées » à tort. Un instrument qui se relit lui-même ne prouve rien.

### 11.3 bis Les gestes par jour, et la charge de l'acte 1

| Jour | Gestes |
|---|---|
| 26.11 jeudi | 181 |
| 27.11 vendredi | 138 |
| 28.11 samedi | 109 |
| 29.11 dimanche | 81 |
| 30.11 lundi | 104 |
| 01.12 mardi | 89 |
| 02.12 mercredi | 55 |
| 03.12 jeudi | 87 |
| 04.12 vendredi | 49 |
| 05.12 samedi | 52 |
| 06.12 dimanche | 56 |
| 07.12 lundi | 48 |
| 08.12 mardi | 46 |
| 09.12 mercredi | 58 |

Par profil : einsatzleiter 256, mitarbeiter 293, kraftstoff 81, gf 69, lohn 68, fahrgemeinschaft 52, master 49, verwaltung 48, statistiker 47, fuhrpark 47, material 41, lnb 31, teamleiter 27, unterkunft 21, qm 12, projektmanager 11.

L'acte 1 est lourd, et c'est voulu : la passe de régression du concept §10 point 5 (« une fonction verte dont l'écran n'a pas changé se rejoue une fois dans l'acte 1 et pas davantage ») y concentre les 688 fonctions. Le pupitre doit le savoir avant de partir : les cinq premiers jours portent 613 des 1 153 gestes, et le 26.11 en porte 181 à lui seul.

### 11.3 ter Ce que le banc a trouvé, et qui n'était pas dans le banc

Trois reds du banc `drehbuch-v3.test.js`, tous corrigés à leur cause.

1. **La passe de couverture emportait le Werksreset.** Elle balaye les fonctions d'un écran en bloc, et celle du groupe « master, Diagnose » emportait « Werksreset ausführen » : le Drehbuch demandait donc de jouer la sortie d'usine, irréversible et exclue depuis le premier lauf. Un balayage ne doit pas défaire une décision. La fonction sort de la couverture et reçoit son motif `ausgeschlossen` avec sa décision 217 ; c'est la seule fonction des 688 qui n'ait pas de geste, et le plan de couverture la compte à part au lieu de la confondre avec un trou.
2. **Une cloche de Wächter se renvoyait à elle-même.** Le maillon de la Prüfung de l'Unterkunft portait une cloche vers le profil Unterkunft, le sien. Les cloches de la clause 477 se jugent sur leur ROUTE, et une cloche qui ne sort pas du profil ne prouve rien de cette route. Ce que ce maillon prouve est autre chose, et c'est maintenant écrit dans son texte : l'alerte paraît sans que personne ait ouvert l'écran.
3. **Deux faux rouges de mon propre banc.** La précédence du test qui cherche le Werksreset dans un texte était fausse, et l'exemption de la phrase qui le dénie ne s'appliquait qu'à une branche. Le test est réécrit avec son témoin contraire. L'un des deux rouges, cependant, n'était pas faux : c'est lui qui a fait trouver le point 1.

### 11.4 Trois décisions, avec leur motif

1. **La liste à couvrir est `APP-STRUKTUR-LAUF-3.json`, pas `src/diagnose/seiten-abdeckung.json`.** Motif : le registre de couverture bouge. Mesuré le 08.10, la photo dont l'inventaire a été tiré portait 688 fonctions, celle de ce worktree 600, et la tête de la branche du lot H 765. Si la liste à couvrir était le registre local, le Drehbuch dirait « tout est couvert » en ignorant 88 fonctions que le plan de couverture, lui, rendrait « sans geste ». Deux lecteurs, deux listes : la forme exacte d'une valeur à deux écrivains. L'inventaire est donc la liste, et le registre n'est plus qu'un enrichisseur (il donne l'ancre et l'écran quand il connaît la fonction).
2. **`deckung-plan.mjs` passe de la maille du profil à la maille de la fonction, et lit `deckt` comme une LISTE de `art:id`.** Motif : l'approximation de la veille rendait zéro quoi qu'il arrive dès que les seize profils étaient orchestrés, et l'ancienne lecture prenait un tableau de huit identifiants pour un seul élément, en silence.
3. **Trois recours manquaient à `FREI_REZEPTE` et cela ne se voyait pas.** 86 gestes du Drehbuch v3 sortaient « frei » sans aucun pas, donc sans verdict possible, chez le mitarbeiter (52), le statistiker (22) et le qm (12). Les trois lignes sont ajoutées : le plan nomme maintenant trois fichiers de recette manquants au lieu de 86 gestes anonymes, et la fenêtre des recettes sait quoi écrire.

## 12. LAUF 3 : le câblage des recettes

Écrit le 08.10.2026 au soir, concept §5 et §9 phase 0 points 4 et 5. Le Drehbuch version 3 était posé ; il restait à ce que chacun de ses 1 153 gestes trouve la recette qui le joue.

### 12.1 Ce que la mesure a trouvé avant d'écrire une ligne

1. 441 gestes sur 1 153, soit 38 %, n'étaient reconnus par aucun motif de `FAMILIEN` : les 130 maillons des quatorze chaînes transversales, et les gestes des trente-deux écrans nés depuis le 11.09.
2. Pire que « sans recette » : treize de ces profils ont un recours écrit pour septembre, qui cherche son geste par son identifiant exact (`2026-09-25|fahrgemeinschaft|0`), mort dans la fenêtre du 26.11 au 09.12. Le joueur trouvait la recette, la recette ne trouvait pas le geste, et le registre inscrivait « la recette n'a pas rendu de verdict ». C'est la leçon du 13.09 prise à l'envers.
3. Trois profils sur seize n'avaient aucun recours sur le disque : mitarbeiter, qm, statistiker. 86 gestes sans aucun pas.
4. Les 25 sondes `u-*` ne rendent que des verdicts de recette d'écran. Le joueur de campagne, lui, ne lit qu'une chose : la mesure `geste:<id>`. Conduites telles quelles, elles auraient rendu « la recette n'a pas rendu de verdict » pour chacun des gestes du Drehbuch qui les nomment.

### 12.2 Le câblage, en quatre voies et dans cet ordre

| Voie | Ce qui la déclenche | Qui joue | Gestes |
|---|---|---|---|
| Les familles nommées de `FAMILIEN`, inchangées | un motif de prose reconnu | le compte du geste | 712 |
| ① La sonde de l'écran | le `deckt` du geste nomme un écran du registre P5 qui a sa sonde `u-<id>` sur le disque | master, concept §10 point 2 | 23 |
| ② La lecture par ancre | le geste porte au moins une ancre confirmée | le compte du profil du geste | 350 |
| ③ Le recours de septembre, inchangé | ni ancre ni écran sondé | le compte du profil du geste | 67 |

Zéro geste sans pas, zéro recette nommée qui n'existe pas sur le disque. Les 224 lancements à blanc (14 jours fois 16 profils, `spielen.mjs --trocken`) sortent tous en code 0, et aucun n'écrit de ligne « FREI » au registre.

### 12.3 Le routage se fait par les champs du Drehbuch, pas par sa prose

Écrire 441 motifs de prose aurait fabriqué 441 valeurs à deux écrivains : le Drehbuch réécrit sa prose à chaque régénération (sept des quatorze chaînes avaient déjà changé de rang le 08.10 au matin), et un motif dérive en silence dès qu'une phrase bouge. Le Drehbuch v3 porte des champs faits pour cela, et c'est l'agent qui l'a écrit qui le dit dans son rapport : `kette` et `maillon` sont une clef plus sûre que le texte. Le routage lit donc `anker`, `deckt`, `kette` et `maillon` ; les motifs de prose de `FAMILIEN` passent toujours les premiers, parce qu'une recette d'acte pose puis relit, et qu'un acte vaut plus qu'une lecture.

### 12.4 Ce que la lecture par ancre prouve, et ce qu'elle ne prouve pas

Elle ouvre l'écran que le geste nomme, sous le compte du profil qui pose le geste, et relit les ancres que le geste attend. Elle prouve donc : cet écran se rend chez ce profil, et il porte ces ancres, avec le texte qu'elles portent. Elle ne prouve pas l'acte métier, qui reste le travail des familles nommées. Un PASS d'ici est un PASS de lecture, et son `lu` le dit. Les onze contrôles de porte se prouvent au banc sur les 633 portes du Gate Sweep.

Une proposition d'ancre n'est jamais lue comme une ancre : les 138 `ankerVorschlag` du Drehbuch ne routent rien, et le recours rend BLOCKED en nommant la proposition à résoudre. Aucune recette ne cherchera ce qui n'existe pas.

### 12.5 Le plan de couverture compte maintenant une cinquième chose

« Couvert » n'est pas « touché ». Le champ `deckt` est une déclaration du Drehbuch ; il ne dit pas que la recette vers laquelle le geste est routé touche vraiment la fonction nommée. Une fonction nommée par un geste dont la recette ne la touche pas est pire qu'une fonction sans geste : elle sort du compte des trous en se déclarant couverte. `deckung-plan.mjs` mesure donc le lien, fonction par fonction, et par identité seulement.

| Mesure du 08.10 au soir | Valeur |
|---|---|
| Fonctions sans geste | 0 sur 688 |
| Fonctions exclues par une décision écrite | 1, le Werksreset, décision 217 |
| Gestes sans famille | 0 sur 1 153 |
| Familles sans recette sur le disque | 0 |
| Éléments des 1 300 sans geste ni motif | 0 |
| Lien geste et fonction prouvé par l'ancre | 635 |
| Lien prouvé par l'écran sondé | 0 |
| Lien dans une recette d'acte, non lisible statiquement | 0 |
| Faux couverts possibles | 0 |
| Fonctions couvertes que le registre de couverture ne connaît pas, donc sans ancre à confronter | 52 |

Les quatre dernières lignes ferment avec la sixième : 635 plus 52 font les 687 fonctions couvertes par un geste. Le code de sortie du plan est désormais 0.

### 12.6 Trois décisions, avec leur motif

1. **Le routage se fait par les champs, et les motifs de prose gardent la main.** Motif au 12.3. Prix du retour : une ligne de `klassifizieren` à retirer, et les 441 gestes retombent au recours.
2. **~~Le recours de septembre n'est pas réécrit, et il reçoit un repère.~~ — REPRISE, 08.10 au soir : les treize recours sont réécrits et s'aiguillent sur le sous-fait du geste.** Motif de la décision initiale : les treize recours s'aiguillaient sur la date du geste, et plusieurs portaient dans leur corps des dates de septembre en dur, comme les cinq jours de l'Abschnitt 1 dans `rz-frei-lnb` ; les aiguiller sur le jour équivalent du LAUF 3 aurait fait entrer leur corps dans la fenêtre de novembre en lui faisant écrire des dates de septembre. Le champ `tagLauf2` donnait le jumeau de septembre à qui les réécrirait.

   Ce qui a changé, et pourquoi. La décision tenait tant qu'un seul des deux défauts était traité. Les deux l'ont été ensemble. L'aiguillage ne lit plus un jour mais le SOUS-FAIT du geste, nommé par son texte dans une table de motifs sans aucune date (`scripts/v10/schirm/proben/_vt2609-l3-recours.mjs`) — la même mécanique que `FAMILIEN`, qui classe déjà 1 086 gestes par la prose du cahier. Et les objets que les corps nommaient en dur viennent du SOL : les jours d'un Leistungsabschnitt de `datensatz.json#abschnitte`, les deux mois de la campagne de `periode.monate`, les numéros et montants des Rechnungen de `datensatz.json#rechnungen`, la Schicht d'un homme du `kalender`. Quatre corps écrivaient une date de l'ancienne fenêtre DANS l'application — un Wochenbericht « KW 39 », une Notiz « bestanden am 05.10.2026 », une Schulung au 10.11 et un mois « September 2026 » cherché à l'écran — et aucun ne le fait plus.

   Les soixante-sept gestes sortent désormais avec un pas réel : soixante-trois atteignent un corps écrit, quatre sont NOMMÉS sans corps (`rz-frei-master/monat-wieder-oeffnen` et les trois de la Verwaltung, phrases nées avec le Drehbuch v3) et rendent un refus qui dit lequel manque. Aucun ne rend plus « jour X non couvert ». `tagLauf2Von` reste exporté pour qui compare les deux laufs, mais plus aucun pas ne porte `tagLauf2` : rien ne s'aiguille sur le jumeau de septembre. Deux gardes le tiennent, jamais une : le banc `scripts/v10/schirm/proben/__tests__/l3-recours-datiert.test.mjs` (la table nomme les 67, et aucune date de l'ancienne fenêtre ne subsiste dans le code des recours vivants) et le jeu à sec des quatorze jours. `rz-frei-unterkunft` et `rz-frei-fahrgemeinschaft`, que le Drehbuch v3 n'alimente plus, gardent leur corps de septembre derrière une garde de fenêtre qui refuse avant la première écriture : leur code daté est inatteignable, et le banc le prouve par la position de la garde.
3. **Le pont vers le registre de campagne vit dans `_u-beweis.mjs`, pas dans les vingt-cinq sondes.** Motif : les vingt-cinq passent toutes par cette porte unique pour rendre un verdict. Un pont écrit là l'est une fois pour les vingt-cinq, aucune des vingt-cinq n'est touchée, et hors campagne il ne fait rien. Le verdict du geste est l'agrégat strict de l'écran : PASS seulement si chacune des recettes que le registre P5 donne à cet écran a rendu PASS, et `be` ne porte que les recettes relues.

### 12.7 Un défaut corrigé à sa cause dans le plan de couverture

Le rapport de l'agent de l'orchestre nommait le risque le matin même : une recette nommée par un gabarit d'exécution resterait invisible aux deux méthodes de détection du plan. Le câblage du soir en a créé vingt-huit. La cause n'était pas le gabarit, c'était la source : on sondait le classeur avec de faux gestes alors que les vrais gestes sont sous la main, et déjà relus juste à côté pour la deuxième liste. Le plan classe maintenant les 1 153 gestes réels et nomme exactement les recettes que le lauf va lancer. La sonde à faux match et la relecture des littéraux restent : elles couvrent les familles qu'aucun geste du Drehbuch d'aujourd'hui ne réveille.

### 12.8 Un sélecteur mort, trouvé par balayage

`rz-ma-schicht` nommait trois classes dans le motif de son refus, `.mwk-h`, `.mplan-h` et `.mday-h` ; les deux premières sont absentes de toute la source de l'application, et la troisième est l'en-tête d'une colonne de jour, pas celui de la semaine. Le motif disait « en-tête ? » sans que personne ne sache pourquoi. L'en-tête de semaine de la vue Mitarbeiter est le bandeau `.bst-woche` de `GanzeWocheLeiste.jsx`. Le motif nomme maintenant les deux, et dit lequel il a lu.
