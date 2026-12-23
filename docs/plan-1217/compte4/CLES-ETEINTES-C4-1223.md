# Compte 4 : les clés livrées éteintes, et les migrations à poser (K7, 23.12., 17:55)

Demandé par COORD4 (14:12). Complète `planspiel-direkt-1223/CLES-ETEINTES-1223.md` de C2-REGISTRE, qui reste la liste générale.
Lu dans `registre/stand-prod.json` de 17:15 : 32 des clés de cette liste générale sont allumées depuis, et n'apparaissent plus ici.

**Qui allume : COORD2 seule, à la pose.** « Décidé » = une ligne « oui » dans `DECISIONS-1223.md` ou dans COORD4.md. « BON » = verdict de RECETTE écrit. Je n'ai trouvé **aucun BON écrit clé par clé** pour les lignes ci-dessous, sauf où c'est dit : c'est ce qui manque le plus.

## 1. Pour le bureau (dans `c4/app-gesamt-1223`)

| Clé | Ce que la personne voit | Décidé | Il manque |
|---|---|---|---|
| `urlaub:dezember_korrektur_1223`, `urlaub:volles_jahr_1223` | le report de congé est juste après une correction, et après une première année incomplète | oui | **avant le premier « Jahreswechsel buchen »** ; BON d'A6 sur le calcul ; ordre dans A3-CONGES-AVANT-0101 |
| `urlaub:uebertrag_minus_1223` | un report négatif est accepté et expliqué | oui | avec les deux d'avant |
| `verlauf:personendaten_ohne_wert_1223` | « Telefon geändert », sans le numéro | oui | migration 20261223520300 d'abord |
| `ressourcen:info_1223` | Fuhrpark, Material, Unterkunft : une cause = une ligne | oui, après le BON | BON |
| `personal:lage_zuerst_1223` | Personal, Abwesenheiten, Stammdaten : la situation en une phrase, puis cinq causes au plus | oui, après le BON | BON |
| `durchfuehrung:lage_zuerst_1223` | Durchführung : pareil | **pas trouvé** | un oui, BON |
| `zeiterfassung:lage_zuerst_1223` | Zeiterfassung : pareil | oui, après le BON | BON |
| `controlling:info_standard_1223` | « Rentabilität » commence par ce qui compte, le plus cher d'abord ; aucun montant calculé autrement | **pas trouvé** | un oui, BON |
| `projekte:info_standard_1223` | Projekte et Projektierung : la situation en une phrase, puis quoi faire | oui, après le BON | BON |
| `projekte:nachtrag_gruppe_1223` | plusieurs Schichten d'une Baustelle deviennent un seul Nachtrag | oui, après le BON | BON |
| `fix:nachtrag_quelle_1223` | le Zwilling voit enfin les Nachträge qui attendent | oui | migration 20261222181100 d'abord |
| `glocke:info_standard_1223` | la cloche dit qui, quoi, quand, et ce qui arrive sinon | oui, après le BON | BON |
| `glocke:erledigt_sieben_1223` | une cloche réglée se ferme chez tout le monde | oui (C2-REGISTRE) | BON |
| `komm:ohne_antwort_1223` | Team › Chats : qui attend encore une réponse | oui, après le BON | BON |
| `komm:reiter_sichtbar_1223` | « Kommunikation » garde ses onglets : un appui de moins | oui, après le BON | BON |
| `ln:postfach_je_baustelle_1223` | Baustellen-Postfach : une ligne par Baustelle, plus une par jour | oui, après le BON | BON |
| `suche:tippfehler_1223` | la loupe pardonne une faute de frappe | oui, après le BON | BON |
| `suche:info_standard_1223` | la loupe dit combien de résultats, et de quelle sorte | **pas trouvé** | un oui, BON |
| `ui:direkt_zu_1223` | « Direkt zu » : les fonctions cachées à trois clics en demandent deux | oui, après le BON | BON |
| `ui:tastatur_1223` | les fenêtres au clavier et avec Esc | oui, après le BON | R21 : dans la cloche, Tab part encore derrière le panneau |
| `fix:v2_tuev_je_tag_1223` | une voiture reste utilisable jusqu'au dernier jour de son TÜV | oui | BON |
| `sicherung:ohne_dateien_1223` | rien à l'écran : la copie de secours est plus légère | la fiche dit oui | migration 20261223650000 : déjà posée |
| `fix:403_cockpit_1223` | rien à l'écran : un refus en trop disparaît | la fiche dit oui | migration 20261223631000 d'abord |

## 2. Zwilling et Josan (dans `c4/app-gesamt-1223`)

| Clé | Ce que la personne voit | Décidé | Il manque |
|---|---|---|---|
| `zwilling:nach_planspiel_1223` | les écrans du Zwilling ressemblent au nouveau Planspiel | oui, après la réception | migrations 200000 à 213000 ; verdict d'ABNAHME-3 (« pas encore » sur 93e6b82d1a0) |
| `zwilling:entscheidungen_einsatzleitung_1223` | l'Einsatzleitung ouvre « Entscheidungen » | oui, avec la précédente | contrôle de Z3 : ni paie, ni médical, ni motif privé |
| `josan:zwilling_eins_1223` | Josan et la ville donnent le même nombre | à la pose | migrations 300000 à 361000 ; ABNAHME-2 : 41 bonnes réponses sur 44 chez la direction |
| `fix:netz_schritt_eins_1223` | deux tâches qui attendent comptent pour 2, plus pour 14 | oui, après le BON | BON |
| `fix:vorwarnung_eine_zeile_1223` | un cas et son avertissement ne comptent plus double | oui | **dire au Chef que les nombres du menu baissent** |
| `zwilling:wege_folge_1223` | le même « meilleur Weg » partout | oui | la page du Planspiel (`seite/rechner.js`) doit d'abord suivre la même règle : COORD2 |

## 3. La ville (`c4/h97-direkt-1223`)

| Clé | Ce que la personne voit | Décidé | Il manque |
|---|---|---|---|
| `planspiel:ville_prognose_1222` | « Was eingetroffen ist » et « Versprochen und gehalten » | oui | la pose |
| `zwilling:aussetzen_1222` | après deux erreurs de suite, une action ne fait plus que proposer | **attend un oui** | migration 20261222180700 d'abord |
| `planspiel:ville_modi_netz_1223` | ancienne ville seulement : ce qui dépend de quoi | **attend un oui** | rien d'autre |
| `planspiel:ville_autopilot_bild_1222` | un dessin de l'ancienne ville | — | rien : l'ancienne ville est remplacée. Proposition : la laisser éteinte |

## 4. Pas encore dans une version réunie

| Clé | Ce que la personne voit | Branche | Il manque |
|---|---|---|---|
| `ma:zeiten_nach_schicht_1223` | la Schicht finie, « Heute » mène aux heures | `neuer-ma-1223` | réunir ; décidé oui, après le BON |
| `stammdaten:austritt_schichten_1223` | qui part libère ses Schichten | `ma-geht-1223` | réunir ; un oui |
| `perf:start_lesen_1223` | l'app s'ouvre plus vite | `app-start-lesen-1223` | réunir avec Z4 |
| `perf:start_motoren_1223`, `perf:app_start_spaeter_1223` | l'écran d'abord, les nombres du menu après | `app-start-tete-1223` | grande série de Z4 ; un essai sur un vrai téléphone |
| `josan:oeffnung_buendel_1223` | l'ouverture part en une demande | `smart-josan-lage-1223` | migration 20261223632000 ; après les deux clés du Zwilling |
| `fix:ueberholt_neu_lesen_1223` | si un collègue a déjà décidé, l'écran se met à jour | `app-ma-1223c` | BON de MA-RECETTE |
| `qm:lage_zuerst_1223`, `arbeitsunfall:lage_zuerst_1223` | QM et Verbandbuch : la situation d'abord | `app-a2-terrain-1223` | un oui, BON |
| `ln:mail_einzeln_1223` | les LN en ordre partent, même si un autre de la semaine attend | `ln-mail-einzeln-1223` | réunir ; Edge `ln-mail` à déployer ; décidé oui |

`netz:wieder_lesen_1223` est déjà dans l'app en production : décidé oui, mais après la correction de son bandeau (COORD4).

## 5. Paie : huit clés, en production, éteintes

`lohn:austritt_abwesenheit_1223` et `lohn:nach_austritt_unbezahlt_1223` (toujours **ensemble**), `lohn:vertrag_ab_datum_1223`, `lohn:buero_kondition_monat_1223`, `lohn:vorschuss_grenze_monat_1223`, `lohn:nachweis_buero_euro_1223`, `lohn:datev_stunden_bezahlt_1223`, `fix:controlling_jahreslohn_1223`.
COORD2 attend la requête de lecture « combien de cas changent, de combien » (nombres seulement). Pour P7. Je n'y touche pas.

## 6. Les migrations du compte 4 pas encore posées

| Migration | Pour | Remarque |
|---|---|---|
| 20261222180700 | la ville | attend un oui |
| 20261222181100 | Nachträge du Zwilling | avant sa clé |
| 20261223200000 à 204000, 206000 à 213000 | écrans du Zwilling et Stopp | dans l'ordre ; 205000 est déjà posée. Elles ouvrent aussi `planspiel:fassung_stopp_1223` |
| 20261223300000 à 305000, 360000, 361000 | Josan | avec `josan:zwilling_eins_1223` |
| 20261223520300 | Verlauf sans numéros | avant sa clé |
| 20261223631000, 632000, 633000 | refus en trop, ouverture groupée, lecture du Verlauf | avant leurs clés |

**À ne pas faire revenir en réunissant :**
- **20261223630000** est encore dans `app-a2-terrain-1223` et `app-a4-ressourcen-1223`. COORD2 l'a retirée : 643000 la remplace, et elle est posée.
- **20261223420000** est encore dans `neuer-ma-1223`. P3 l'a retirée (518f59c49bb) : 205000 la remplace, et elle est posée.

## Z5, 23.12. au soir

| Clé | Ce que la personne voit | Décidé | Il manque |
|---|---|---|---|
| `ketten:ersatz_plan_senden_1223` | après le remplacement, le remplaçant reçoit son plan et peut confirmer | oui (COORD4, 20:01) | rien, BON d'ABNAHME-2 |
| `fahrgemeinschaft:fahrer_abwesend_1223` | le conducteur est absent : ses passagers et la Dispo l'apprennent | **pas trouvé dans mes notes** | un oui ; BON de MA-RECETTE donné |
| `fahrgemeinschaft:handfahrten_heute_1223` | « Neue Fahrt » du bureau se voit au téléphone | oui, après le BON | rien, BON donné |
| `planung:absage_im_plan_1223` | « Kann nicht » se voit au Wochenplan | oui (COORD4, 23:14) | la pose |
| `antraege:ersatz_oben_1223`, `ma:krank_heute_1223` | ce qui a besoin d'Ersatz en haut ; « Krank gemeldet » sur Heute | oui, après le BON | BON |
