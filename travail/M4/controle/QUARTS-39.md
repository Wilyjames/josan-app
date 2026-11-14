# Bancs complets du candidat gel 39 (e4e81dda84) — 4 quarts (+ q3 A/B)

| quart | fenêtre | état | fichiers | rouges (fichiers / tests) | neufs (pas rouges en prod) |
|---|---|---|---|---|---|
| 1/4 | PERF | en cours | | | |
| 2/4 | DIAG | en cours | | | |
| 3A | DATENCENTER | partiel 2/9 paquets (fin ≈ 11:35Z) | 1000 | 2 / 5 | 3 tests (1 fichier) |
| 3B | VERLAUF | RENDU (4/4 paquets) | 4050 fichiers ; 38701 tests : 38587 V / 4 R / 110 S | 4 rouges (3 fichiers) | 3 neufs (w2-datenschicht ×2, m02) + 1 déjà en prod (stamm-oeffnen-browser) |
| 4/4 | RAPPELS | RENDU 2026-11-14T10:39Z | 2025 | 8 / 14 | 7 fichiers |

## Quart 4/4 (RAPPELS) — rouges
| # | fichier > test | rouge en prod (train-ecrans-5 @86cba9abef) ? | à corriger (M5 B) ? |
|---|---|---|---|
| 1 | css-planung-1111/planung-lesbar (plan@768, quartal@768, bilanz@1440 gf/dunkel) | OUI | non (dette prod) |
| 2 | hygiene-base/c-eventlog-stand-ohne-transition-pglite ⑤ 103≠102 déclencheurs | non | OUI |
| 3–5 | lauf4/befunde-01-auszug-monat-geschlossen ③ (680≠693, 743≠759, 847≠863) | non | OUI |
| 6 | lauf4/kontrollen ① drehbuch 2026-11-26 diffère | non | OUI |
| 7 | lauf4/kontrollen ⑦ « Beschreibung ist Pflicht. » absent unterkunft/repository.js:2455 | non | OUI |
| 8 | m2-t12/t12-etat-cible-pglite : 154 clés au lieu de 155 (garde absente d'ETAT-CIBLE.json) | non | OUI |
| 9 | t36/e1-maplan-gleicher-text (sha) | non | OUI |
| 10 | t36/e1-stammdaten-gleicher-text (sha) | non | OUI |
| 11–14 | t36/e2-stammdaten-gleiches-dom (+2090 octets ; seul : 8 rouges dans le fichier) | non | OUI |
Rejeu isolé sur le gel : les 8 fichiers restent rouges (déterministes). Logs chez RAPPELS.

## Quart 3A (DATENCENTER) — partiel 2026-11-14T10:44Z
| fichier > test | rouge en prod ? | à corriger ? |
|---|---|---|
| allumage-37-rendu/notiz-rendu-browser > notiz-ma-anfrage, notiz-fuhrpark (erreur console sous EIN) | OUI | non (dette ; = défaut 403 de fahrzeug_notiz_eng, item 40 C6a) |
| anciens-39/a1-stamm-konten-404 ①②③ (window.__start is not a function) | fichier absent en prod (banc neuf du 39, 5de75eb6a8) | OUI — correctif A1 absent du gel ou banc qui attend un montage absent |

## Quart 3B (VERLAUF) — partiel 2026-11-14T10:44Z
| fichier > test | rouge en prod ? | à corriger ? / porteur |
|---|---|---|
| w2-datenschicht P04 (2) : carte echtzeit-karte engendrée ≠ dépôt ; clé state:gfleitlinien nommée sans lecteur | non | OUI — porteur gfleitlinien (GF-02, gf38 L5) ; echtzeitKarte.js régénérée |
| w2/m02-manifest-rekonstruktion-pglite (1) : 6 écarts hors manifest-abweichungen.json (d8_ohne_zuweisungen ×2, presence_genehmigt_pruefen, push_nicht_stoeren_lage, schicht_storno_benachrichtigen, schicht_version_sync) | non | OUI — A.mig (registre manifeste ; lié à 433070/433080 remis au dépôt) |

## Quart 1 (PERF) — RENDU 2026-11-14T10:58Z, sur e4e81dda84, prod de réf. 86cba9abef
| fichier > test | rouge en prod ? | suite |
|---|---|---|
| anciens-39/a1-stamm-konten-404 ①②③ | fichier absent | = 3A ; M5 B |
| k4/quelle-fehlt-lesematrix ⑤ (miroir en retard, voulu par 0290b1bb68) | test absent en prod | NEUF → M5 B : corriger le miroir ou sortir le test avant gel |
| lauf4/sceaux-morts-aucun-de-plus ② (12 sceaux) | OUI, mêmes 12 | dette, pas au gel |
| q6-app-1112/kraftstoff-adressen-freigegeben (2 imports rechte.js dans App.jsx l.227/289) | fichier absent, défaut présent en prod | App.jsx = lignes ; porteur à nommer par M4 |
| parcours-015-1111/tl-abwesenheiten-schirm, tl-antraege-schirm : REFUS de garde (lanceur-sur.sh absent du gel, vit sur m2/piege-proxys-1112 @497c453ffc) | — | ÉCART E52 : à inscrire au train (rien ne se perd) |

## Quart 3B — RENDU complet 2026-11-14T11:14Z
- paquet 4 : src/modules/stammdaten/__tests__/perf-stamm-1111/stamm-oeffnen-browser « EIN · requêtes Büro ≤ 4, GF ≤ 3 » : ROUGE AUSSI EN PROD (même message, 4e requête rpc/app_state_eigen_viele_lesen[state:buerokonfig]) → dette, pas au gel.

## Rouges signalés hors quarts (2026-11-14T11:14Z)
| fichier > test | source | sur le candidat | prod | suite |
|---|---|---|---|---|
| preuves-1111/p068-azk-ungueltig | SOCLE (balayage voisin) | rouge, en-tête « ROUGE VOULU » (P068 AZK-Korrektur, zone Lohn) | à vérifier | M4 : banc rouge voulu dans la base = porte du gel ? porteur Lohn (M3) |
| m2-t12/t12-etat-cible ③ | a2-droits | rouge sur la base nue (ETAT-CIBLE porte read_from d8:ohne_zuweisungen, aucune migration du candidat ne la lit) | à vérifier | A.mig (lié à m02 / 433070) |
| hygiene c-eventlog ⑤ (103 déclencheurs app_state / 102 attendus) | A.mig (2026-11-14T11:15Z) | rouge sur la base nue | à vérifier | E60 : acte de registre dans le gel 39 |
