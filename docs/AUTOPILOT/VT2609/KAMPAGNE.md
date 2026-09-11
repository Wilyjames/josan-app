# VT2609 : la campagne réelle sur le staging, jouée par des agents

Écrit le 10.09.2026 au soir, sur l'ordre de Wilfrid : « je veux le test réel ; tu peux lancer les agents Sonnet et Opus pour gérer le test ; le test doit se faire sur le staging dès que l'autre test est terminé, ensuite on le déploiera sur l'app en production ». Ce document dit comment la campagne se joue, ce qui est déjà en place, ce qui reste à construire avant le premier jour, et comment on juge.

## 1. Le principe

1. Le test se joue sur l'application, sur le staging, avec exactement la version en ligne (build identique à la production au départ). Personne n'écrit dans la base : chaque fait entre par l'écran, sous le compte du profil qui le pose dans la maison.
2. Le temps est compressé (décision de Wilfrid du 10.09 au soir : « commence le test maintenant, le plus vite possible »). Un jour du cahier se joue en une fraction de journée réelle, mais chaque geste est joué « à son heure » : le lanceur décale l'horloge de la page au jour et à l'heure du geste (`JOSAN_V10_UHR`, `window.__josanUhr.setzen`), le serveur reste au temps réel, la bibliothèque d'authentification lit l'heure réelle. Les rappels J+3 et J+7, le TÜV, les Tankbelege de plus de trois jours, le Monatswechsel et le Monatsabschluss se lisent donc au jour du Drehbuch qui les porte, sous l'horloge de ce jour. Preuve : `vt2609-uhr` 9 sur 9 sur un compte de rôle (`docs/AUTOPILOT/V10/VT2609-UHR.json`). Contrat des recettes : `REZEPTE.md`.
3. Le J0 (la veille du premier jour) est le semis : le stock du monde est versé (photographie `WELT-D0-DUMP.json`), les trente comptes de test existent, la Diagnose D0 est prise. Tout le mouvement des 14 jours est joué, jamais semé.
4. L'oracle (`src/__tests__/vt2609/welt/orakel.json`) est dérivé par les moteurs, au banc, à partir du même Drehbuch. Il est relu à l'écran par les sondes `vt2609-*` à quatre jalons : fin de l'acte 1 (28.09.), fin de l'acte 2 (03.10.), fin de l'acte 3 (07.10.), et après le cleanup (zéro résidu). Un écart n'est jamais corrigé dans l'oracle : il est instruit comme défaut ou comme geste mal joué.

## 2. Ce qui est en place le 10.09 au soir

| Pièce | Où | État |
|---|---|---|
| Le cahier sur 14 jours | `CAHIER-V10-14-TAGE.pdf` | livré |
| Le monde exécutable et son oracle | `src/__tests__/vt2609/welt/` | banc maître 22 sur 22 |
| Le Drehbuch, 714 gestes, jour par jour, profil par profil | `DREHBUCH-14-TAGE.md` et `.json` | généré depuis le sol et le cahier |
| La photographie du J0 et celle du monde complet | `WELT-D0-DUMP.json`, `WELT-VOLL-DUMP.json` | générées |
| Le semis du staging | `.codex_staging_sync/_verif/vt10f/semis-staging.mjs --dump <chemin>` | joué le 10.09 avec le monde complet, pour la répétition |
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
3. Le bilan pour Wilfrid : verts, rouges, défauts corrigés, défauts ouverts.
4. Le déploiement en production du build sorti de la campagne, tests verts et build propre.

## 9. Le deuxième lauf (11.09.2026)

Le premier lauf (10.09 au soir, 11.09 au matin) a joué 828 pas sur quatorze jours et porté l'oracle à 93,5 %. Son registre est archivé dans `PROBE/LAUF-1-2026-09-10/` (les quatorze `BEWEIS-<date>.jsonl` et les journaux `LAUF/`). Ce qu'il a appris est dans `BEFUNDE.jsonl` et dans les décisions 11 à 14 de `REZEPTE.md` : le clic qui tombait sur l'emballage, la colonne dédiée du LN-Manager dans le plan, les faux verts « déjà traitée », l'écran qui attend la journalisation.

Ordre de Wilfrid du 11.09 : tout au vert d'abord (carburant, factures, équipes de chantier dans un seul Kasten, covoiturage, logements, caméra QR, oracle, bilan sans rouge), puis le déploiement de tout ce qui est vert, et il ne doit rester qu'un chantier après ce déploiement : le Gate Sweep des 604 portes et le registre des 191 pages à l'écran.

Le monde du deuxième lauf (commit addb020c) : les écarts de Beleg passent par la paie (décision n°7, six Lohnabzüge, 290 €), l'Anfrage nr 16 est portée par M12, les adresses des quinze sont regroupées par ville pour que le covoiturage propose des équipes, dix lits sont occupés dans les quatre logements dès le J0. L'oracle n'a pas bougé : 91 500 / 130 830 / 189 300.

Le lauf se joue par `tag.mjs --von 2026-09-24 --bis 2026-10-07` après le semis du J0 (`WELT-D0-DUMP.json`) et sur le build du commit déployé sur le staging (arbre propre). Trois familles nouvelles s'écrivent pendant qu'il tourne : Fahrgemeinschaft, Unterkunft, chat d'équipe ; la caméra factice porte le scan QR du matériel. Puis les sondes, le bilan, les gestes libres restants, le déploiement, et le dernier chantier.
