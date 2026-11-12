# Vollunternehmenstest, troisième lauf : la vie de l'entreprise sur 14 jours, sur l'app d'aujourd'hui

Écrit le 08.10.2026 sur la demande de le propriétaire : « tu te rappelles du dernier test qui simulait la vie de l'entreprise sur 2 semaines ? dès que tout sera planifié on va le lancer, mais avant on doit l'adapter aux nouveaux updates de l'app et utiliser tout ce qui est déjà semé dans le staging, le Gate Sweep et la Seitenabdeckung. Élabore donc sur cette même base un concept de test qui simule toute la vie de l'entreprise sur l'app sur 2 semaines comme la dernière fois. Le test doit être le plus optimisé possible. Le but c'est tester tout, également la transversalité de toutes les fonctions, les interactions, la Richtigkeit des chiffres etc. »

Ce document est un concept. Il ne déclare aucune fonction livrée. Il dit ce qu'on rejoue, ce qu'on ajoute, ce qu'on ne refait pas, et comment on juge. Le cahier de référence reste `docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md` (Run-ID VT2609-V10-360-14T) ; la mécanique reste celle de `docs/AUTOPILOT/VT2609/KAMPAGNE.md` et de `REZEPTE.md`. Ce lauf s'appelle **LAUF 3** (les deux premiers sont ceux des 10 et 11.09.2026).

## 0. Le résumé en dix lignes

1. Même entreprise fictive qu'en septembre : les quinze Mitarbeiter M01 à M15, les sept Baustellen B01 à B07, huit véhicules, quatre logements, huit articles, l'oracle 91 500 / 130 830 / 189 300 / 58 470 € (30,89 %). Tout cela est déjà sur le staging et n'est pas resemé. Décision de le propriétaire du 08.10 : aucune nouvelle donnée n'entre, seuls les compléments des mises à jour (quelques kilo-octets) ; le disque est mesuré au §2 bis.
2. Nouvelle fenêtre de 14 jours, du jeudi 26.11 au mercredi 09.12.2026, en temps compressé par l'horloge de test. Le mois change au sixième jour, novembre se clôt pendant le lauf. Le pourquoi est au §3.
3. Le Drehbuch de septembre (714 gestes) est régénéré sur la nouvelle fenêtre, puis enrichi de tout ce qui est né depuis le 11.09 : trente-deux écrans, 175 recettes du registre, seize profils au lieu de quinze, et quatorze chaînes transversales nommées au §6.
4. La couverture se prouve avant de jouer : chaque fonction du registre des 644 (Seitenabdeckung) a un geste dans le Drehbuch et une recette câblée, ou le lauf ne démarre pas.
5. Trois étages de preuve, chacun joué une seule fois : le banc (Gate Sweep, 633 portes, onze contrôles), l'écran (644 fonctions, par ancre), l'oracle (les chiffres).
6. La Richtigkeit des chiffres se juge par « une valeur, plusieurs lecteurs » : une heure de Schicht doit se lire identique sur huit écrans, un euro de Lohn sur sept. Le tableau est au §7.
7. Six voies de navigateur sur le pool de huit Chrome, un pupitre qui ouvre et ferme la journée, un rouge corrigé le jour même, déployé sur les deux mondes avant le lendemain.
8. À la fin : Seitenabdeckung régénérée à 644 sur 644, Gate Sweep à zéro rouge, oracle à 100 %, même paquet servi par staging et production (clauses 428 et 429).
9. Ce qui n'est pas refait : le semis du J0, les recettes qui existent (684 fichiers), les contrôles de portes au banc, les fonctions déjà vertes par ancre sur un écran que personne n'a touché depuis le 11.09 (une seule passe de régression).
10. Les décisions sont prises au §11, selon ma proposition et sur l'ordre de le propriétaire du 08.10.

## 1. Ce que le LAUF 2 a laissé, et ce qui a changé depuis

Le LAUF 2 (11.09.2026) a joué 1 008 pas sur quatorze jours : 970 PASS, 11 FAIL, 20 BLOCKED, 7 sans verdict ; oracle 491 assertions sur 511 (96,1 %) ; 79 défauts consignés dans `BEFUNDE.jsonl`, 88 lignes aujourd'hui ; Gate Sweep et registre des 191 pages lus à l'écran sous master. Le 13.09, les 80 gestes « frei » ont trouvé leur câblage (0 frei) et le 07.10 rendait 77 sur 77.

Depuis, le registre des ordres est passé de la clause 195 à la clause 443 et l'application a changé de forme. Ce que le lauf de septembre n'a jamais vu, classé par ce que le registre de couverture appelle « les écrans nés après l'Abbildung » (`src/diagnose/schirme-nach-abbildung.json`, 32 écrans, 175 recettes) :

| Domaine | Écrans et fonctions nés depuis le 11.09 | Clauses |
|---|---|---|
| Planung | Wochenplan en lignes (une Baustelle par ligne, Früh, Spät, Nacht alignées, Tag duplizieren, bande « Josan denkt mit »), Baustellenkasten avec sa rangée Schichten, effacer la ligne ou la Baustelle partout, « abgerechnet als » (copie, remplaçant, Austritt), Schicht-Detail source de tous les documents, Nachweis-Panel, Zusatz de cellule, table Material du jour, Kombinationen, Planungsassistent V2 (brouillon de semaine, barème en phrases, corps borné), Machbarkeit prüfen | 231, 234, 241 à 249, 259, 292 à 294, 306, 332, 333, 340, 342, 374 à 379, 420 à 426, 435 à 437 |
| Heures | Zeiterfassung (saisie centralisée, Zeitbefund), Büro-Kalender (heures de bureau par exception), le Lohn-Manager réajuste les heures sous trois regards | 222, 226, 227 |
| Documents | Baustellen-Checkliste automatique par A-Nummer, Baustellenkontrolle sur bouton, Leistungsnachweis par Baustelle et Leistungszeitraum, trois Vorlagen rangées au dépôt, LNW-Vorbereitung (dernier état modifié), LNW bearbeiten, signature par zones dans l'app et sur le papier, Sakra-Mappe, Ma-Dokument, Dokument-Ansicht (PDF vu avant téléchargement, quatre sorties), Leistungsnachweis-Postfach (quatre tris, une Zuordnung), Mappe hors ligne (Unterwegs), Akte, Datencenter K0 et K1 avec le Nachweis-Paket, Prüfungsschein par fonction, Dokumentation en chronique par Abteilung | 189 à 201, 235 à 237, 245, 248, 251, 252, 257, 258, 260, 262, 263, 266, 267, 312 à 314, 410 |
| Argent | Wirtschaft (trois niveaux d'Erlös, complétude avant le mot déficit), une seule vérité salariale avec taux à date d'effet, Lohnsteuerklassen, Unterkunft-Entscheidung (formule, source, économie, urgence) et Tankgeld contre Unterkunft (150 € et 2 jours, 400 € et 5 jours), Unterkunft-Übersicht et cartes des logements, Kraftstoff-Verbrauch par semaine (en cours, 416 et 419) | 219, 224, 269 à 273, 416, 419 |
| Qualité | Le seizième profil Qualitätsmanager, QM-Freigabe de la Kontrolle, QM-Übersicht, Abweichung melden (Mitarbeiter), registre Abweichungen & Maßnahmen en six étapes (R13), Pflichten und Deckung, Audit-Mappe (dette nommée) | 270, 280, 281, 286, 287, 309, 334, 396 |
| Assistant | Josan-Assistent V1 à V5 et SMART version 2 : il parle le premier, répond avec ce qu'il sait, dit qui peut travailler, exécute une délégation, veille ; Prüfassistent ; visible partout | 319 à 334, 353, 380 à 385, 430 |
| Apprendre | Tutorial par profil sur la démonstration (halos, chapitres de tous les profils), quatorze Unterweisungen, Einführung Mitarbeiter en trois langues, démonstration qui couvre toute l'app | 194, 345 à 347, 350, 351, 357, 360, 361, 373 |
| Navigation | Adresse dans le chemin, fil d'Ariane, « Link kopieren », loupe étendue (N3), favoris, raccourcis, passe téléphone (N4 à N6 en cours), menu en tiroir avec pastilles chiffrées, barre mobile, mise à jour de l'app sans perdre la saisie | 293, 294, 305, 407, 417 |
| Stammdaten | Kunden (onglet, Vorlage déduite du Kunde), Mitarbeiter classés par fonction, Import-Vorschau, sortis marqués, sigles renommés (BAE, ATWS BED) lus par code dans la paie | 224, 225, 250, 259, 372 |
| Gouvernance | Bericht-Leser, Kontrolle vorbereiten, Stellungnahme, notation, admin-accounts qui connaît le profil qm | 270, 328, 409 |

L'état du registre de couverture au 02.10 (`src/diagnose/seiten-abdeckung.json`) : 644 fonctions, 470 PASS, 129 FAIL, 45 nicht gespielt, quote 73 %. Les rouges se concentrent là où le lauf de septembre n'est jamais passé : Einsatzleiter 44 FAIL et 8 non joués (tout le Wochenplan en lignes, Zeiterfassung, Akte, Dokument-Ansicht, Checkliste), Master 19 FAIL et 7 non joués (comptes, droits, sauvegardes, Datencenter, R13), Mitarbeiter 15 FAIL et 12 non joués (Ma-Dokument, Sakra-Mappe, Unterwegs, Abweichung melden, Kontrolle vorbereiten), LNB 13 FAIL (LNW bearbeiten, LN-Postfach), Unterkunft 2 FAIL et 12 non joués, Verwaltung 10 (Kunden, Pflichten), Kraftstoff 9, Lohn 6 (Büro-Kalender, Abschluss), QM 6 non joués. Le Gate Sweep au banc du 06.10 : 633 portes, 3 858 verts, 0 rouge, 3 105 « ohne » motivés.

**La leçon qui commande ce lauf** : les sondes U des écrans nouveaux ont été jouées le 01.10 sur un sol qui ne portait pas leurs objets, et 81 sur 130 sont sorties BLOCKED « faute d'un objet à lire ». Une recette d'écran se joue le jour où le monde porte son objet, dans le flux de la journée, jamais isolée sur un sol vide. C'est exactement ce qu'une campagne de 14 jours offre, et c'est la première raison de la rejouer.

## 2. Ce qui est déjà sur le staging, et ce qu'on en fait

Inventaire en lecture seule du 08.10 (`staging-sol.mjs` et une lecture des clefs) :

| Ce que le staging porte | Décision pour le LAUF 3 |
|---|---|
| 18 Mitarbeiter dans `app:stammdaten` : M01 à M15, « BE-Probe Verwaltung », deux personnes U310 | Gardés tels quels. Les quinze sont l'entreprise ; les trois autres restent et ne sont pas touchés. |
| 30 comptes `p-rolle-*` et `p-vt2609-m01…m15` dans auth.users ; 29 profils Chrome connectés sous `C:\Users\wilfr\JosanV10` | Gardés. Il manque le seizième profil : `p-rolle-qm` à créer par `rollen-konten.mjs --staging`, et son profil Chrome par `vt2609-profile.mjs`. Reconnexion vérifiée au J0. |
| 99 clefs `state:*` et `app:*` pleines : durchfuehrung, fuelreq, material, fuhrpark, unterkunft et ses six clefs, dokumentregister, personalakte, lohnexporte, monatsabschluss, bueroabschluss, koordination, projekte, statistik, notation, dokumentationen… | **C'est le passé de l'entreprise.** Septembre est clos (Lohn et Büro), octobre porte les jours 1 à 7 du LAUF 2. Rien n'est effacé ; le lauf s'y appuie : Vormonat, historique, documents, Verlauf. Voir [[donnees-de-test-ne-pas-effacer]]. |
| Plans de semaine : 21.09, 28.09 (LAUF 2), 05.10 (48 Kästen), 12.10 et 19.10 (26 Kästen chacun), 07.09 et 14.09 vides | Gardés. Aucune semaine du 23.11 au 13.12 n'existe : la fenêtre du lauf est vierge. Le J0 lit ce que portent 12.10 et 19.10 (miroir des semaines réelles ou copie) et l'inscrit à la Diagnose D0 sans y toucher. |
| Monde U310 (`U310-WELT.json`, objets nommés U310) et monde de démonstration (289 clefs `demo:*`) | Gardés. Le Tutorial se joue sur la démonstration, sans écriture serveur ; les objets U310 ne servent plus de béquille : les recettes U se jouent sur les objets que le lauf crée. |
| 182 fichiers `file:*` (27 Mo), 286 sauvegardes `backup:*` (63 Mo) | Gardés. Les sauvegardes du semis de septembre restent le chemin de retour. |
| `kundenStammdaten` presque vide (145 octets), `state:projekte` 5 Ko, `state:lohnsaetze` sans date d'effet multiple | **Compléments de stock par fusion**, seuls semis du J0 : sept Kunden avec leur Vorlage (la Vorlage se déduit du Kunde, clause 257), sept Projekte (les gestes « Projekte absents » du LAUF 2 étaient BLOCKED pour cela), un second taux à date d'effet pour deux hommes (E2), contrats de logement couvrant novembre et décembre, dates TÜV et Nachuntersuchung décalées sur la fenêtre. Tout porte l'identifiant `vt2609-*`. |

### 2 bis. Le disque : rien de nouveau n'entre, et le lest peut sortir

le propriétaire, 08.10 : « je ne veux plus que tu surcharges l'app de nouvelles données, Supabase me dit que l'app running out du disque, donc soit on erase complètement le staging pour resemer à zéro, soit tu fais le concept en utilisant tous les semis qui sont déjà là et tu ne resèmes que les updates ». Le concept prend la seconde voie, et la mesure du 08.10 (lecture seule, `pg_database_size`, `pg_ls_waldir`, `pg_replication_slots`, `pg_stat_user_tables`) dit pourquoi effacer ne rapporterait presque rien :

| Mesure | Staging | Production |
|---|---|---|
| Base entière | 85 Mo | 42 Mo |
| Table `app_state` | 34 Mo | 8,5 Mo |
| dont `backup:*` (photos de semis et de sondes) | 286 clefs, 60 Mo | 10 clefs, 2,9 Mo |
| dont `file:*` (fichiers téléversés par les sondes) | 182 clefs, 26 Mo | 3 clefs, 0,9 Mo |
| dont `state:*` (le monde lui-même) | 96 clefs, 6 Mo | 66 clefs, 1,9 Mo |
| WAL sur disque | 128 Mo, 10 segments | 128 Mo, 9 segments |
| Slots de réplication retenant du WAL | aucun | aucun |
| Lignes mortes `app_state` | 122 | 20 |

Le monde du test pèse 6 Mo ; le lest pèse 86 Mo et ce sont des photos de sauvegarde et des fichiers de sonde. Les deux bases ensemble font moins de 160 Mo : l'alerte de Supabase ne vient pas du volume stocké. Elle vient plus vraisemblablement du **débit d'écriture** (chaque acte réécrit des clefs entières : `state:notifv2` 765 Ko, `state:eventlog` 250 Ko, `state:eventlog_archiv` 3,5 Mo ; constat de classe B de septembre dans `BEFUNDE.jsonl`), que le palier gratuit mesure en budget d'entrées et sorties disque. Le texte exact de l'alerte, et le projet qu'elle nomme, restent à lire chez le propriétaire.

Trois règles en découlent pour ce lauf :

1. **Aucun nouveau monde n'entre.** Les seuls semis sont les quatre compléments du tableau ci-dessus (Kunden, Projekte, taux datés, contrats), quelques kilo-octets, fusionnés dans des clefs qui existent. Pas de `WELT-D0-DUMP`, pas de monde U310 supplémentaire, pas de fichiers de sonde : les pièces jointes du lauf sont des images d'un kilo-octet. Tout le reste s'écrit par l'écran, comme la vie réelle l'écrirait.
2. **Le lest sort sur l'ordre de le propriétaire, jamais seul.** Les 286 `backup:*` du staging (60 Mo) sont les photos des semis et des sondes de juillet à octobre ; les plus récentes (`kw41-42-ersetzen`, `semis-staging` du 10.09) gardent un chemin de retour, les autres n'en gardent plus. Un outil `lest-lesen.mjs` (lecture seule) les liste par âge et par poids ; la suppression se fait par SQL staging après son accord, les deux dernières photos de chaque famille gardées. Les 182 `file:*` se jugent de même. La production n'est pas touchée.
3. **Le volume écrit devient une mesure du lauf.** `tag.mjs` relève au début et à la fin de chaque jour la taille de `app_state` et le nombre de versions écrites ; le bilan dit combien de méga-octets quatorze jours de vie d'entreprise coûtent, et quelles clefs réécrivent le plus. La réécriture entière de `state:eventlog_archiv` (3,5 Mo à chaque acte sur le staging) est à corriger avant le J0 : elle est la première candidate à l'alerte.

Le staging sert aujourd'hui le même paquet que la production (clauses 428 et 429, constaté le 07.10). Le lauf démarre sur ce paquet ou sur le suivant que la coordination déploie ; jamais sur un paquet que la production n'a pas.

## 3. La fenêtre : du jeudi 26.11 au mercredi 09.12.2026

Le monde de septembre vivait du 24.09 au 07.10. Ces jours sont passés, et septembre est clos sur le staging. Trois fenêtres ont été pesées :

| Fenêtre | Ce qu'elle garde | Ce qu'elle perd |
|---|---|---|
| 12.10 au 25.10 (KW 42 et 43), la plus proche | Démarrage immédiat ; dix jours ouvrés | Pas de changement de mois, donc ni Monatsabschluss ni Vormonat dans le lauf ; aucun Feiertag ; les semaines 12.10 et 19.10 du staging sont déjà occupées |
| 26.10 au 08.11 (KW 44 et 45) | Changement de mois, Allerheiligen le 01.11 (dimanche, férié en Bade-Wurtemberg et pas en Hesse) | Le Lohn-Monat Oktober mélangerait les jours 1 à 7 du LAUF 2 et les jours du LAUF 3 : l'oracle du mois ne fermerait plus au centime sans retrancher un résidu |
| **26.11 au 09.12 (KW 48 et 49)**, retenue | Même forme de semaine que septembre (jeudi au mercredi, dix jours ouvrés, deux dimanches le 29.11 et le 06.12), changement de mois à la frontière des actes 1 et 2, Monatsabschluss November joué au jour 8, Vormonat AZK repris en décembre, les Lohn-Monate November et Dezember ne portent QUE le LAUF 3 | Aucun Feiertag dans la fenêtre : la majoration FZ de 125 % reste prouvée au banc (`vt2609-welt.test.js`) et par le LAUF 2 du 03.10, elle n'est pas rejouée à l'écran |

Les trois actes gardent leur sens :

| Acte | Jours | Ce qu'il fait |
|---|---|---|
| A1 Construire | jeudi 26.11 au lundi 30.11 | Le plan des trois Leistungsabschnitte posé dans le Wochenplan en lignes, les Bestätigungen, les premières demandes, les premiers documents signés |
| A2 Perturber, et le mois change | mardi 01.12 au samedi 05.12 | Absences, pannes, pertes, refus, Tausch, Nachtrag, la Rechnung stornée de B07, le Monatsabschluss November (Lohn, Büro, Statistik, Unterkunft) le 03.12, ses Rückwege |
| A3 Expliquer et clôturer | dimanche 06.12 au mercredi 09.12 | Les trois Rechnungen, les 21 LN rendus, DATEV, Dokumentation du mois, Wirtschaft et Rentabilität, les décisions de B04 et de B07, le bilan |

Le générateur (`src/__tests__/vt2609/welt/generieren.mjs`) porte la fenêtre en six constantes : `TAGE`, `FEIERTAG`, `SONNTAGE`, les trois actes, les trois Leistungsabschnitte, et les dates de l'Austritt de M15, des TÜV et des Kfz-Kosten. Changer la fenêtre, c'est changer ces constantes, puis rejouer les cinq commandes de `WELT.md` dans l'ordre : l'oracle se **dérive**, il ne se recopie jamais. Le J0 est le mercredi 25.11 ; octobre est clos au J0 sous le profil Lohn (geste de préparation, lui aussi inscrit au registre : il clôt un mois qui porte le LAUF 2 et les semaines miroir, ce qui est en soi une épreuve).

L'horloge de test (`JOSAN_V10_UHR`, `window.__josanUhr.setzen`) décale la page de sept semaines ; le serveur et la bibliothèque d'authentification restent au temps réel, comme en septembre (preuve `vt2609-uhr`). Rappels J+3 et J+7, Tankbelege de plus de trois jours, TÜV, Monatswechsel : tout se lit au jour du Drehbuch qui le porte.

## 4. Les instruments qu'on reprend, et ce qui change dans chacun

| Instrument | État | Ce qui change pour le LAUF 3 |
|---|---|---|
| Le monde et l'oracle, `src/__tests__/vt2609/welt/` | banc maître 22 sur 22 sur la fenêtre de septembre | Nouvelle fenêtre ; stock enrichi (Kunden, Projekte, taux datés, contrats) ; lecteurs de `messung.js` ajoutés pour les nouveaux chiffres (§7) ; `orakel.json` re-dérivé ; `_semis-export.test.js` ne sert qu'aux compléments de stock |
| Le Drehbuch, `drehbuch.mjs` | 714 gestes, 14 jours, 11 profils par jour | Régénéré sur la fenêtre ; seize profils (qm ajouté) ; nouvelles sections par jour pour les quatorze chaînes du §6 ; les 40 gestes BLOCKED « monde contre prose » du LAUF 2 réécrits pour être jouables (AU téléversée au J+3 au lieu de « sans AU » infini, Ausfall de M13 avec sa Schicht, Rechnung stornée B07 posée puis stornée, les sept Projekte au stock) |
| Les recettes, `scripts/v10/schirm/proben/` | 684 fichiers, familles `rz-*`, `rz-frei-<profil>`, sondes `u-*` et `vt2609-*` | Nouvelles familles pour les écrans nés depuis (§5) ; les sondes `u-*` deviennent des recettes de campagne appelées au jour où l'objet existe ; `FAMILIEN` et `FREI_REZEPTE` câblés (la leçon du 13.09 : une recette qui existe et que le joueur ne trouve pas se lit comme absente) |
| Le joueur et l'orchestrateur, `spielen.mjs`, `tag.mjs` | 5 voies, ordre A, B1, B2, C | Six voies ; nouvelles dépendances dans la journée (§8) ; `--trocken` sur les 14 jours avant le premier jour : zéro frei, zéro famille inconnue |
| Le pool, `chrome-pool.mjs`, l'horloge, l'écluse | plafond 8, `JOSAN_V10_KAMPAGNE=1` | Inchangés. Le plancher de mémoire en vigueur commande le nombre d'agents ([[tout-en-fonction-de-la-ram]]). |
| Les registres `BEWEIS-<date>.jsonl`, `BEFUNDE.jsonl` | 14 fichiers de septembre, 88 constats | Les registres de septembre sont archivés dans `PROBE/LAUF-2-2026-09-11/` ; les nouveaux portent les ancres (`be`) pour que la Seitenabdeckung colore par identité, `durchWort` reste à zéro |
| Le registre des 644, `seiten-abdeckung.test.js` | 470 PASS, quote 73 % | Régénéré en fin de lauf ; cible 644 sur 644 ; un `deckung-plan.mjs` nouveau compare AVANT le lauf le Drehbuch aux 644 et aux familles, et imprime les fonctions sans geste |
| Le Gate Sweep, `gate-sweep.mjs` et `gate-sweep.test.js` | 633 portes, 0 rouge | Rejoué au banc à chaque correctif et à la fin ; les portes des lots en cours (403, 405, 410, 416, N4 à N6) entrent avec leur lot ; une seule lecture à l'écran sous master (`rz-master-gate-sweep`) |
| Le jugement, `orakel.mjs`, `bilan.mjs` | neuf sondes, 511 assertions | Sondes ajoutées pour Wirtschaft, Zeiterfassung, Büro-Monat, Tankgeld, taux daté, Nachweis-Paket, Assistant (§7) |

## 5. La couverture : 644 fonctions, chacune un geste, une recette, un jour

La règle : **le lauf ne démarre pas tant qu'une fonction du registre n'a pas son geste.** `deckung-plan.mjs` (à écrire, scripts/v10/kampagne) lit `seiten-abdeckung.json`, le Drehbuch et `FAMILIEN`, et rend trois listes : fonctions sans geste, gestes sans famille, familles sans recette. Les trois doivent être vides au J0.

Les recettes à écrire ou à câbler, par écran nouveau, avec le profil et le jour où l'objet existe :

| Écran (registre) | Recettes | Profil | Premier jour possible | Pourquoi ce jour |
|---|---|---|---|---|
| wochenplan en lignes, zelle-zusatz, material du jour, schicht-detail, nachweis-panel, kombinationen | 4 + 1 + 1 + 4 + 4 + 1 | einsatzleiter | 26.11 | Le plan se pose le premier jour ; Tag duplizieren sur l'acte 1 ; effacer la ligne sur l'acte 2 |
| zeiterfassung | 13 | einsatzleiter | 26.11 au soir | Après la première Durchführung ; la Klärung ouverte apparaît avec le premier écart (A2) |
| buero-kalender | 5 | lohn | 27.11 | Les Bürotage du cahier (30) ; l'exception se saisit par le calendrier |
| akte, dokument-ansicht, baustellen-checkliste, kontrolle-vorbereiten | 11 + 26 + 8 + 9 | einsatzleiter, mitarbeiter | 26.11 | Une Baustelle engendre sa Checkliste ; la Kontrolle se prépare la veille de son Einsatzzeitraum |
| lnw-vorbereitung, lnw-bearbeiten, ln-postfach, ln-unterwegs, ma-dokument, sakra-mappe | 5 + 3 + 9 + 6 + 4 + 4 | lnb, mitarbeiter | 27.11 | Le LNW existe après la première Schicht ; la Sakra signe depuis sa Mappe ; le hors ligne se joue avec la coupure réseau du cahier (AB) |
| kunden, pflichten-deckung, import-vorschau | 7 + 3 + 3 | verwaltung | J0 et 26.11 | Les Kunden au stock ; l'Import-Vorschau sur un classeur de test, lecture seule |
| unterkunft-entscheidung, unterkunft-uebersicht, unterkunft-haeuser | 2 + 4 + 8 | unterkunft | 26.11 | Dix lits occupés au J0 ; la décision se prend sur la première demande de Tankgeld de plusieurs jours |
| wirtschaft, datencenter-nachweis-paket | 3 + 2 | statistiker, master | 30.11, 09.12 | Fin d'acte 1 pour la complétude ; le paquet d'un Kasten après ses signatures |
| nk-register, ma-abweichung, qm-uebersicht | 5 + 6 + 6 | qm, mitarbeiter | 01.12 | Le premier écart est joué par un Mitarbeiter le premier jour de l'acte 2 |
| machbarkeit | 3 | projektmanager | 28.11 | Un Auftrag à planifier avant l'acte 2 |
| bericht-leser, menue, mobbar | 4 + 3 + 2 | teamleiter, mitarbeiter | 26.11 | Le premier Bericht ; le menu et la barre se lisent sous 430 px au téléphone |
| Einsatzleiter BE (44 FAIL) : cockpit, Unbestätigt-Board, Durchführung, Präsenz, Anträge, Freigaben, FG, Brett, Postfach, Aufgaben | recettes existantes `rz-el-*`, `rz-be-einsatzleiter` | einsatzleiter | selon le Drehbuch | Ces fonctions ont des recettes : le FAIL du 02.10 est un câblage ou un sol vide, à juger une à une par `grep origine:` avant d'écrire |
| Master (19 FAIL) : einladen, rollen, passwort-reset, aktivieren, compte supprimer, schreibrecht, sperrregel, backups, werksreset, mois rouvrir | `rz-be-master`, nouvelles pour admin-accounts | master | 26.11 et 09.12 | Les gestes de compte exigent la fonction serveur `admin-accounts` déployée sur le staging (clause 409, sur le mot de le propriétaire) ; le Werksreset ne se joue PAS (décision 217, [[werksreset-portee]]) et reste BLOCKED avec son motif |
| Kraftstoff (9 FAIL), LNB (lnb-rechnung-abgleich, lnb-tankbeleg), Lohn (abzuege-kraftstoff, abschluss), Teamleiter praesenz, Verwaltung sperrregel, Material entfernt, Statistiker zuruecksetzen, GF | existantes | selon profil | selon le Drehbuch | Idem : juger le câblage avant d'écrire |

Les familles de septembre (Schicht, Bestätigung, Durchführung, absences, Büro, Material, Kraftstoff, Vorschuss, Kfz-Kosten, Rechnungen, couche vivante) se rejouent par leurs recettes sans changement, sauf celles dont l'écran a changé : la recette `rz-el-schicht` et `rz-ma-schicht` lisent la nouvelle grille (ancres `wm-zl`, `kasten.spur-F/T/S/N`, `kasten.tag-duplizieren`), `rz-el-durchfuehrung` relit l'Ist dans la Zeiterfassung, `rz-lnb-ln` passe par le Postfach et la signature.

### 5 bis. La structure de toute l'app : 1 300 éléments, chacun un geste ou un motif

le propriétaire, 08.10 : « dans le test de simulation il doit y avoir toutes les nouvelles fonctions, structure toute l'app et vérifie si tu n'as rien oublié ». La couverture des 644 fonctions ne suffit pas : elle ne connaît que ce qu'on lui a déclaré. L'outil `scripts/v10/kampagne/app-struktur.mjs` lit l'app dans six sources indépendantes (vues du menu par profil, onglets du Mitarbeiter, registre P5 des écrans, fonctions de la couverture, composants d'écran, clauses depuis la 195) et écrit `docs/AUTOPILOT/VT2609/APP-STRUKTUR-LAUF-3.json`. Le 08.10 : 1 300 éléments, dont 68 vues, 15 onglets, 51 écrans du registre, 688 fonctions, 183 composants et 295 clauses ; 661 portes au Gate Sweep.

La règle : chaque élément reçoit dans le Drehbuch un geste (champ `deckt`) ou un motif écrit dans une liste fermée (`prozess`, `banc`, `ausgeschlossen`, `teil-von`). `deckung-plan.mjs` refuse le départ tant qu'un élément n'a ni l'un ni l'autre. La carte, et la liste de ce que ce concept avait oublié (dix-neuf écrans, une centaine de fonctions nées de clauses sans écran inscrit, des vues du menu), est dans `docs/AUTOPILOT/VT2609/APP-STRUKTUR-LAUF-3.md`. Trois ajouts en découlent : la semaine du 30.11 entre dans le Wochenplan par l'import Excel d'un classeur tiré du monde ; une passe d'expérience par profil à l'acte 3 (téléphone vertical, mode sombre, police à 140 %) ; la session de 25 minutes testée une fois au temps réel.

## 6. La transversalité : quatorze chaînes, chacune de bout en bout

Une chaîne est une suite de gestes sous plusieurs profils où **un même fait traverse les modules**, et où chaque maillon se relit chez le suivant. Les douze chaînes K1 à K12 du test ultime (`docs/TEST-ULTIME-KETTEN.md`) restent la carte ; les quatorze ci-dessous les réécrivent pour l'app d'aujourd'hui, avec leur point de mesure.

| Chaîne | Maillons, dans l'ordre et par profil | Ce qu'on mesure au bout |
|---|---|---|
| T1 Une Schicht, un chiffre, huit écrans | Einsatzleiter pose la Schicht (Wochenplan en lignes) › Mitarbeiter confirme › Check-in, Feierabend › Einsatzleiter constate (Durchführung) › Zeiterfassung (Ist, écart, Klärung) › Nachweis-Panel › LNW-Vorbereitung (dernier état) › Sakra signe depuis sa Mappe › LN-Postfach, Zuordnung › Datencenter Nachweis-Paket › Lohn-Monat › Statistik › Rechnung (LNB) › DATEV | Les heures et le nom « abgerechnet als » identiques sur chaque écran ; le paquet « vollständig » seulement sans lacune |
| T2 Le plan qui se corrige | Planungsassistent « Woche vorschlagen » › brouillon › accepté › Kasten › Tag duplizieren › un Material modifié › la Bemerkung du LNW suit › la Checkliste recalculée › effacer une ligne (cette semaine) puis une Baustelle partout (cascade par liste) › Machbarkeit d'un Auftrag (Projektmanager) | Rien ne se ressaisit : LNW, Checkliste et Kontrolle suivent le plan ; la cascade dit ce qu'elle efface (clause 435) |
| T3 Le carburant, du plan à la paie | Mitarbeiter demande depuis sa Schicht (motif planning ou hors planning) › estimation de la semaine (416, si livré) › Kraftstoff libère › Beleg › Prüfung › écart › Lohnabzug proposé › Lohn confirme › Lohn-Monat › Statistik Kosten › Tankgeld de plusieurs jours › Unterkunft-Entscheidung › alerte Prüfassistent | Σ Belege en Statistik (8 400 €), Σ libéré au Leitstand (chiffre distinct, lu aussi), six Lohnabzüge 290 € dans la paie, les seuils 150 € et 2 jours, 400 € et 5 jours |
| T4 Le matériel ne ment pas | Ausgabe par QR (caméra factice) › Checkliste ligne par article, Eigentum › Rückgabe, Teilrückgabe › Schaden (n'est pas Verlust) › Verlust › coût › Statistik › double Ausgabe stornée | 5 950 € de coût physiquement généré ; stock et mouvement d'une seule source (F1) |
| T5 L'absence qui cogne partout | Krankmeldung sans AU › AU au J+3 › Einsatzleiter décide › le Planungsassistent propose un remplaçant (abgerechnet als = le remplaçant) › Lohn bezahlt ou unbezahlt selon Vertragsart › Zuschläge › Urlaub, UP, Schulung › Vorschuss demandé, décidé, retenu | 45 absences du cahier ; chaque euro d'absence payée au centime ; la retenue de Vorschuss au bon mois |
| T6 Le document obligatoire | Verwaltung : radar J-60, J-30, J-7 › Prüfungsschein par fonction › Pflichten und Deckung › un titre expire pendant le lauf › la personne n'est plus planifiable (dokumentRegel) › renouvellement › Akte › Personalakte trennen › Unterweisung lue par le Mitarbeiter › Einführung | Le plan refuse et DIT pourquoi ; la Deckung passe de rouge à vert le jour du renouvellement |
| T7 La qualité, de l'écart à l'efficacité | Mitarbeiter signale un écart (Abweichung melden) › registre NK en six étapes (R13) › Maßnahme › Wirksamkeit vérifiée à part › Kontrolle préparée, jouée, QM-Freigabe › QM-Übersicht › Audit-Mappe si livrée | Celui qui signale ne voit que le sien ; la clôture se refuse sans les six étapes ; un registre non lu n'est pas vide |
| T8 Le mois qui se ferme | Octobre clos au J0 › novembre vit › 03.12 : Lohn-Monat, Büro-Monat (Büro-Kalender), Statistik et Rechnung verrouillés, Unterkunft Monatssperre › une correction après coup : retirer la Freigabe avec motif, corriger, redonner › rouvrir le mois (master) › DATEV › décembre reprend le Vormonat AZK › un taux change au 01.12 avec date d'effet | Le Lohn-Monat November ne porte QUE le lauf ; le taux daté coupe au bon jour ; chaque porte « mois clos » refuse avec son motif |
| T9 Le lit, le contrat et le trajet | Unterkunft-Entscheidung (formule, source, économie, urgence) › Vertrag › Belegung (double lit avertit) › Zahlung du reste du mois › Kosten › Fahrgemeinschaft Startpunkt = Unterkunft › adresses privées disparaissent après confirmation › Auszug | 6 500 € ; l'économie estimée jamais « −0 » ; le temps de trajet non payé (272) |
| T10 Le véhicule qui traverse tout | Fuhrpark : Zuordnung, Protokoll signé, Kfz-Kosten › Statistiker affecte le même jour (vague séparée) › Panne : gemeldet, geschätzt, an Leitung, erledigt › TÜV radar et Wächter › Versicherung › Postfach ADAC | 4 910 € ; chaque Kfz-Kosten affecté à sa Baustelle ; la panne visible à chaque étape |
| T11 Diriger et documenter | GF : Digest, 20 Ziele › Teamleiter : Aufgaben pour 16 comptes › Berichte, Bericht-Leser › Schwarzes Brett (gelesen, verstanden) › Notation, Schuldfrage › Dokumentation du mois (Lohnbuch, Bautagebuch) envoyée aux trois destinataires › Dokument-Ansicht avant de partir | Le Teamleiter reçoit la fassung sans montants, numérotée ; le Bautagebuch porte sept chantiers |
| T12 Josan comprend et agit | Chaque profil ouvre l'Assistant : le briefing est là › dix questions dont la réponse est un nombre (Lohn de B03, qui peut travailler demain, Tankbelege de plus de trois jours, LN ouverts, lits libres) › une délégation (« schlage die Woche vor ») › le Kasten existe › « Verbunden » › Prüfassistent | Chaque nombre de l'Assistant égal au nombre de l'écran et à l'oracle : l'Assistant est un second lecteur gratuit |
| T13 Apprendre, naviguer, survivre | Tutorial de chaque profil sur la démo (halos comptés, zéro écriture serveur) › adresse dans le chemin : un Kasten rouvert au rechargement, « Link kopieren » ouvert sous un autre profil refusé proprement › loupe, favoris, raccourcis › mise à jour de l'app pendant une saisie › Mappe hors ligne : signer sans réseau, le réseau revient, conflit nommé › push | Rien de « gespeichert » hors ligne ; la saisie survit à la mise à jour ; le lien profond respecte les droits |
| T14 Seize paires d'yeux | Chaque nouvelle porte sous le mauvais acteur, droit retiré en session vivante, mois clos, sans motif, double clic, version périmée (les onze contrôles du Gate Sweep) : au banc pour les 633 portes, à l'écran UNE fois par famille nouvelle sous master › la paie lit les sigles par code (BAE, ATWS BED) | Zéro rouge au banc ; le refus à l'écran dit son motif ([[refus-motif-obligatoire]]) |

Chaque chaîne a un propriétaire au pupitre et une ligne de bilan : nombre de maillons PASS, maillon rompu, défaut ou geste mal joué.

## 7. La Richtigkeit des chiffres : une valeur, plusieurs lecteurs

L'oracle de septembre juge 511 assertions sur neuf sondes (statistik, lohn-monat, nachweis, kraftstoff, material, rechnungen, datev, zuschlaege-absenzen, vier-schirme). Le LAUF 3 garde ces neuf et ajoute la règle **« même nombre partout »** : une valeur du monde se relit sur tous les écrans qui la montrent, et les lectures doivent être égales entre elles et à l'oracle. Un écart entre deux écrans est un défaut de classe A même quand l'un des deux dit vrai.

| Valeur | Lecteurs (écrans) | Oracle |
|---|---|---|
| Heures d'une Schicht (Soll, Ist) | Wochenplan, Schicht-Detail, Durchführung, Zeiterfassung, Nachweis-Panel, LNW, Lohn-Monat (détail `tr.lm-det`), Statistik, Assistant | `nachweis`, `lohnEinsatzJeMitarbeiter` |
| Lohn d'un homme, Lohn d'une Baustelle | Lohn-Monat, Statistik Kosten, Wirtschaft, Rentabilität, Datencenter, DATEV, Lohnbuch PDF, Assistant | 91 500 € ; matrice §5 I au centime |
| Zuschläge (SZ 50 % les 29.11 et 06.12, Nacht 25 %) et absences payées | Lohn-Monat, zuschlaege-absenzen, Lohnbuch | `zuschlaege`, `absenzenBezahlt` |
| Kraftstoff | Leitstand (Σ libéré), onglet Belege (Σ Belege), Rückzahlungen, Lohnabzüge dans la paie, Statistik, estimation de la semaine (416) | 8 400 €, 290 € de Lohnabzug |
| Material, Fuhrpark, Unterkunft, Verwaltung, Statistiker | Leur module, Statistik Kosten par source, Kostenzuordnung, Wirtschaft | 5 950, 4 910, 6 500, 7 290, 6 280 € |
| Erlös et résultat | Rechnung (Leistungszeitraum, pro-rata), Statistik, Wirtschaft trois niveaux, Rentabilität par Baustelle, Assistant | 189 300 € ; B04 à −1 943,72 € ; B07 « unvollständig » avant « defizitär » |
| Le mois | Lohn-Monat November (Lohn, Büro), Monatsabschluss, Vormonat AZK en décembre, taux daté | `lohnTotal` par mois, dérivé |
| Tankgeld contre Unterkunft | Unterkunft-Entscheidung, Prüfassistent, Kosten | Dérivé des seuils 150 € et 2 jours, 400 € et 5 jours |
| Nachweis-Paket | Datencenter, Deckung | 30 Nachweise, delta 0 |

Règles de lecture héritées, et qui restent : le détail du dernier homme se reconnaît par `tr.lm-det` ; la somme des Belege n'est pas au Leitstand ; les montants se lisent par ancre, pas par mot ([[couverture-par-ancre-pas-par-mot]]) ; une sonde ne change pas le monde qu'elle mesure ([[sonde-efface-sa-propre-preuve]]) ; `zahl(null)` ne rend plus zéro, et une source absente se distingue d'un zéro ([[une-source-absente-et-un-zero-disent-deux-choses]]) ; l'oracle ne se corrige jamais, un écart est instruit.

Les lecteurs à ajouter dans `messung.js` et leurs sondes : `vt2609-wirtschaft`, `vt2609-zeiterfassung`, `vt2609-buero-monat`, `vt2609-tankgeld`, `vt2609-satz-datiert`, `vt2609-nachweis-paket`, `vt2609-assistent` (dix questions, dix nombres), et la sonde transversale `vt2609-gleich-ueberall` qui prend dix valeurs et les relit sur tous leurs écrans.

## 8. L'organisation d'une journée

Six voies sur le pool de huit Chrome (plafond de mémoire respecté) :

| Voie | Profils | Dominante nouvelle |
|---|---|---|
| 1 | Einsatzleitung | Wochenplan en lignes, Zeiterfassung, Checkliste, Kontrolle, Akte, Dokument-Ansicht |
| 2 | Les quinze Mitarbeiter, un compte après l'autre | Sakra-Mappe, Ma-Dokument, Unterwegs, Abweichung melden, Kraftstoff depuis la Schicht |
| 3 | Lohn, Verwaltung, Statistiker | Büro-Kalender, taux daté, Kunden, Pflichten, Wirtschaft, Monatsabschluss |
| 4 | Material, Fuhrpark, Kraftstoff, Unterkunft, Fahrgemeinschaft | Entscheidung, Übersicht, Tankgeld, Verbrauch |
| 5 | Master, GF, Teamleiter, LNB, Projektmanager | LNW, Postfach, Datencenter, Bericht-Leser, Machbarkeit, comptes |
| 6 | Qualitätsmanager, et l'Assistant sous chaque profil | NK-Register, QM-Freigabe, QM-Übersicht, dix questions par profil |

L'ordre des dépendances dans la journée, hérité de `tag.mjs` et complété :

1. La voie 1 pose les Schichten du jour (Wochenplan en lignes). Rien d'autre avant.
2. La voie 2 joue le matin : Bestätigung, Check-in, puis seulement les Kraftstoff-Anfragen (une Schicht confirmée est obligatoire), les Anträge, les signatures de Mappe de la veille.
3. Les voies 3, 4, 5 et 6 jouent en parallèle sur leurs modules.
4. La voie 2 joue le soir : Feierabend, Tankbelege, Rückgaben, Abweichung melden.
5. La voie 1 constate les Durchführungen à l'heure de fin, puis la Zeiterfassung.
6. **Vague documentaire**, après 5 : LNW-Vorbereitung (LNB), signature de la Sakra (voie 2), Postfach et Zuordnung (LNB), Nachweis-Paket (master). Elle ne peut pas se jouer dans la vague 3.
7. **Vague Statistiker**, après la voie 4 : les Kfz-Kosten posés le jour même s'affectent après qu'ils existent (leçon §7.18 du LAUF 2).
8. Le pupitre ferme la journée : bilan de `tag.mjs`, jalons d'oracle (30.11, 05.12, 09.12), chaque rouge instruit (geste mal joué, à rejouer ; défaut, à corriger au banc, déployé sur les deux mondes avant le lendemain ; monde, à réécrire dans le générateur).

Le pupitre est un agent Opus, les voies des agents Sonnet, comme en septembre, sous l'exception explicite de le propriétaire du 10.09 à [[pas-d-agents]] ; sans cette exception renouvelée, tout se joue en série depuis cette fenêtre. Une seule suite complète à la fois sur la machine, annoncée avant (clause 387).

## 9. Le déroulé, en six phases

**Phase 0, la préparation (avant le J0).** Dans l'ordre :

1. Fenêtre tranchée (§3). Générateur sur les nouvelles constantes, `loesung.json` supprimé, les cinq commandes de `WELT.md`, banc maître vert, `orakel.json` re-dérivé et fermé au centime.
2. Compléments de stock (Kunden, Projekte, taux datés, contrats, TÜV) dans le générateur, exportés par `_semis-export.test.js` en `WELT-D0-ERGAENZUNG.json`, fusionnés sur le staging par `semis-staging.mjs --welt … --anwenden`, sauvegarde automatique. Rien d'autre n'est semé.
3. Drehbuch régénéré, enrichi des quatorze chaînes et des 40 gestes rendus jouables. `DREHBUCH-14-TAGE.json` version 3, `.md` relu par le propriétaire s'il le souhaite.
4. `deckung-plan.mjs` : zéro fonction sans geste, zéro geste sans famille, zéro famille sans recette. Puis `spielen.mjs --trocken` sur les 14 jours et les 16 profils : zéro frei.
5. Recettes nouvelles et câblages (§5), chacune prouvée une fois sur le staging sur un objet U310 ou du passé, puis rangée ; sondes d'oracle nouvelles (§7) prouvées sur le monde de septembre encore présent.
6. Compte et profil `p-rolle-qm` ; fonction serveur `admin-accounts` sur le staging (sur le mot de le propriétaire, clause 409) ; reconnexion des 30 profils Chrome ; vérification du paquet servi (staging = production).
7. Le J0, mercredi 25.11 à l'horloge de test : Diagnose D0 (`_vt2609-schnappschuss.mjs`, lecture seule), lecture des semaines 12.10 et 19.10, clôture d'octobre sous Lohn (Lohn et Büro), registre ouvert.

**Phase 1, les 14 jours** par `tag.mjs --von 2026-11-26 --bis 2026-12-09`, trois actes, pupitre, un rouge ne passe pas la nuit. Les durées du LAUF 2 (15 à 40 minutes par jour, jours 1 à 14) donnent l'ordre de grandeur : les quatorze jours tiennent en une journée de travail sans les rouges.

**Phase 2, les jalons d'oracle** le 30.11, le 05.12 et le 09.12 : `orakel.mjs`, écarts instruits, jamais corrigés dans l'oracle.

**Phase 3, la passe des rouges** : rejeux dans l'ordre des dépendances (`lauf3-rouges.sh`), oracle et bilan rejoués ; le Monatsabschluss et les gestes à deux sessions joués seuls sur le pool.

**Phase 4, la fin** : `seiten-abdeckung.test.js` puis `gate-sweep.test.js` régénérés un à un ([[deploiement-regenerer-les-json-de-l-ecran]]) ; `rz-master-gate-sweep` à l'écran ; `bilan.mjs --md` ; KAMPAGNE §10 ; BEFUNDE ; FREIE-GESTEN.

**Phase 5, le déploiement** du paquet sorti du lauf sur les deux mondes, par la coordination seule, suite complète verte, arbre propre, `&&` seulement ([[deploiement-toujours-moi]], [[un-point-virgule-deploie-l-ancienne-tete]]).

**Phase 6, après** : le cleanup VT2609-* n'est PAS joué sans l'ordre de le propriétaire ([[donnees-de-test-ne-pas-effacer]]) ; la mémoire ; les décisions qui restent, listées pour lui.

## 10. Ce qui fait « le plus optimisé possible »

1. **Rien n'est resemé.** Le stock et le passé de septembre servent ; seuls quatre compléments entrent par fusion. Le J0 coûte une lecture, pas un semis de 97 Mo.
2. **Chaque fonction se prouve une fois, à l'étage qui lui convient.** Les onze contrôles de porte (mauvais acteur, mois clos, sans motif, double clic…) se prouvent au banc sur 633 portes ; l'écran les lit une fois par famille sous master. L'écran prouve ce que seul l'écran voit : l'ancre, le libellé, le chiffre affiché.
3. **La couverture est prouvée avant de jouer**, par `deckung-plan.mjs` et `--trocken`. En septembre, 80 gestes « frei » et 81 sondes BLOCKED ont été découverts APRÈS. Ici le lauf ne démarre pas avec un trou connu.
4. **Une recette se joue au jour où le monde porte son objet.** Les sondes U du 01.10 cessent d'être des sondes isolées sur sol vide et deviennent des recettes de journée.
5. **Régression économe.** Une fonction PASS par ancre au 02.10, dont l'écran n'a pas changé depuis le 11.09 (`git diff 039ba2a5..HEAD -- src/modules/<module>` vide), se rejoue une fois dans l'acte 1 et pas davantage. Les écrans touchés ou nouveaux reçoivent la recette complète.
6. **Six voies en parallèle, série dans une vague.** Le pool de huit plafonne ; la mémoire commande ; une suite complète à la fois.
7. **Le registre nourrit la couverture tout seul.** Les ancres (`be`) écrites par `spielen.mjs` colorent la Seitenabdeckung par identité ; aucune tenue manuelle, `durchWort` à zéro.
8. **L'Assistant est un second lecteur gratuit** de dix valeurs par profil : une question posée coûte moins qu'une sonde écrite, et son écart avec l'écran est un défaut de l'un ou de l'autre.
9. **Un rouge ne passe pas la nuit**, et ne se corrige jamais dans l'oracle ni dans la recette pour « passer » : bancs d'abord, déploiement sur les deux mondes, lendemain sur le nouveau paquet. Même protocole qu'en septembre, qui a fait passer l'oracle de 87,1 % à 96,1 % en une soirée.
10. **Ce qu'on ne rejoue pas est dit** : FZ au banc, Werksreset BLOCKED, cleanup non joué. Un BLOCKED qui dit pourquoi vaut mieux qu'un vert menteur ([[un-pass-qui-commente-le-desastre]]).

## 11. Les critères de fin, et les décisions

Le lauf est fini quand les sept lignes suivantes sont vraies, ou qu'un BLOCKED porte un motif accepté par le propriétaire :

| Critère | Mesure |
|---|---|
| Tous les pas du Drehbuch joués | `bilan.mjs` : 0 FAIL, 0 sans verdict, BLOCKED motivés et acceptés |
| L'oracle ferme | `orakel.mjs` : 100 % des assertions, neuf sondes anciennes et sept nouvelles |
| « Même nombre partout » | `vt2609-gleich-ueberall` : dix valeurs, zéro écart entre écrans |
| La couverture est complète | `seiten-abdeckung.json` : 644 sur 644 PASS, `durchWort` 0, `nichtGespielt` 0 |
| Les portes tiennent | `gate-sweep.json` : 0 rouge, portes des lots nouveaux comprises ; lecture à l'écran sous master |
| Les quatorze chaînes sont closes | une ligne par chaîne au KAMPAGNE §10 : maillons PASS, maillon rompu, défaut ou geste |
| Les deux mondes servent le même paquet | témoin de build, versions lues sur staging et production |

Les décisions, prises le 08.10 selon ma proposition. le propriétaire : « tu dois lancer les agents Sonnet 5 et Opus 5 pour le test, le maxi qu'il te faut », puis « s'il y a des décisions à prendre tu les prends selon ton Vorschlag ». Chacune porte son motif pour pouvoir se défaire en une phrase.

1. **La fenêtre : du 26.11 au 09.12.2026.** Motif au §3 : la seule qui garde le changement de mois sans mêler les résidus du LAUF 2 à l'oracle d'un mois.
2. **Les agents : oui, Sonnet 5 pour le mécanique, Opus 5 pour le jugement.** Lancés par un Workflow (l'outil Agent ne sait pas choisir Opus 5), chacun dans son worktree. Leur nombre est commandé par la mémoire libre ([[tout-en-fonction-de-la-ram]]) : deux agents locaux à la fois, jamais sous 500 Mo, et aucun agent pendant qu'un jeu d'écran mesure. Les preuves d'écran se jouent en série, un seul jeu à la fois sur la machine.
3. **Le Statistiker reçoit le coût AGRÉGÉ de la main d'œuvre par chantier**, sans accès aux fiches de paie individuelles : une porte serveur étroite qui ne rend que la somme par Baustelle et par mois. Motif : c'est le seul chiffre dont son métier a besoin, et l'écran disait jusqu'ici 77 % de marge au lieu de 30,89 %. Elle se construit et se prouve sur le staging ; la migration en production suit la chaîne habituelle, par la coordination et sur le mot de le propriétaire, parce qu'elle touche au droit d'accès à la paie.
4. **Le gel du paquet.** Le lauf part sur le paquet que la coordination sert au J0 sur les deux mondes. Un lot qui n'y est pas est exclu de la couverture de ce lauf, nommé dans `DECKUNG-PLAN-LAUF-3.json` avec son motif ; un lot qui atterrit pendant le lauf entre par la chaîne du pupitre, comme un correctif.
5. **La fin.** Les données du lauf restent sur le staging après le bilan. Le cleanup VT2609 n'est pas joué.
6. **Le lest n'est PAS supprimé.** Motif : supprimer est irréversible, le test n'en a pas besoin (§2 bis), et l'alerte de Supabase ne vient pas du volume. Il reste à le propriétaire, avec le texte exact de l'alerte.

Ce qui reste à la main de le propriétaire, parce que ce sont des gestes sur des comptes ou sur la production : créer le compte de test `p-rolle-qm` (`node scripts/v10/oeil/rollen-konten.mjs --staging`), déployer la fonction serveur `admin-accounts` sur le staging (clause 409), et la migration de production du point 3.

## 12. Les documents de ce lauf, et où ils vivent

| Document | Chemin |
|---|---|
| Ce concept | `docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md` |
| Le cahier (inchangé) | `docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md` |
| Le monde, l'oracle, le Drehbuch v3 | `src/__tests__/vt2609/welt/`, `docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.{json,md}` |
| Le plan de couverture avant le lauf | `docs/AUTOPILOT/VT2609/DECKUNG-PLAN-LAUF-3.json` (sortie de `deckung-plan.mjs`) |
| Les registres du lauf | `docs/AUTOPILOT/VT2609/BEWEIS-2026-11-26.jsonl` à `BEWEIS-2026-12-09.jsonl` ; septembre archivé dans `PROBE/LAUF-2-2026-09-11/` |
| Les jalons d'oracle | `ORAKEL-2026-11-30.json`, `ORAKEL-2026-12-05.json`, `ORAKEL-2026-12-09.json` |
| Le récit et les décisions | `KAMPAGNE.md` §10, `REZEPTE.md` §9, `BEFUNDE.jsonl`, `FREIE-GESTEN.md` |
| Les JSON de l'écran Diagnose | `src/diagnose/seiten-abdeckung.json`, `src/diagnose/gate-sweep.json` |

Liens de mémoire : [[vollunternehmenstest-v10-21-tage]], [[vt2609-07-10-complet]], [[vt2609-gestes-libres-cables]], [[gate-sweep-tout-vert]], [[couverture-par-ancre-pas-par-mot]], [[sol-staging]], [[banc-nest-pas-navigateur]], [[bancs-deux-etages]], [[objectif-100-pour-cent-de-pass]].
