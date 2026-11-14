# Allumages du train 38 avant le train 43 — liste CTRL (2026-11-14T09:50Z)

Décision du propriétaire 14.11 09:49Z (DECISIONS-PROPRIETAIRE.md). Un par un, staging puis prod. Avant chacun, CTRL confirme à M4 :
(1) captures locales nav37 AUS/EIN · 390/1440 · clair/sombre · 0 défaut ;
(2) prérequis de PLAN-2 § 4 / PLAN-4 § 4 remplis ;
(3) aucun autre allumage en cours.

État au départ : AUCUNE capture (nav37 : bancs 2486/2494, 0 capture ; captures commandées après C1). Donc aujourd'hui, aucun n'est prêt.

| ordre proposé | interrupteur | prérequis (source) | état |
|---|---|---|---|
| 1 | `abwesenheit:aenderung_nach_genehmigung` | absent des tables § 4 → captures seules | **CAPTURES OK** (12:11:32Z, nav37 travail/M2.nav37/s38-38/gel-cad00277cf/ : 16 captures AUS/EIN 390/1440 clair/sombre, console 0, 0 sortie, 0 défaut ; marge corrigée dans le gel cad00277cf). Allumage PROD : APRÈS la pose du 39, verrou CTRL, un à la fois |
| 2 | `ma_wochen_index` | absent des tables § 4 → captures seules | captures OK (16, 0 défaut, AUS=EIN) ; STAGING an 2026-11-14T10:18Z (nachfuellen 20 sem., err24 0) ; **ALLUMÉ EN PROD 10:20:59Z** (nachfuellen 19 sem., 861 cellules ; err24 prod 0 erreur ; rollback : value - 'ma_wochen_index') — conditions confirmées CTRL 2026-11-14T10:20Z** |
| 3 | `uebernahme:rueckgabe_gesperrt` | absent des tables § 4 → captures seules | aucun écran (2 fonctions jamais appelées par le client) ; STAGING an 10:18Z ; **ALLUMÉ EN PROD 10:19:47Z** (garde A2-sql-07 a=b=true ; err24 prod 0 ; rollback : value - 'uebernahme:rueckgabe_gesperrt') — conditions confirmées CTRL 2026-11-14T10:19Z** |
| 4 | `app_state.ma_schreiben_nur_regel` | absent des tables § 4 → captures seules | **ALLUMÉ EN PROD 10:47:18Z** (staging 10:44:01Z ; err24 prod 0 ; rollback : value - 'app_state.ma_schreiben_nur_regel') |
| 5 | `app_state.datei_waise_eng` | absent des tables § 4 → captures seules | STAGING 10:47:30Z (calcul ② : 216 vérifiés, 22 orphelins, 0 erreur) ; **PROD BLOQUÉE (M4)** : aucune tâche planifiée ne recalcule la marque → AJOUT 40 A.mig : cron.schedule horaire sur app_state_datei_waisen_berechnen ; attend cette migration en prod |
| 6 | `app_state.fileindex_dispo_eng` | absent des tables § 4 ; **PROGRAMME-COMPLET l.170 (L38-D) : « APRÈS datei_waise_eng »** ; garde SQL : 431440 posée | STAGING 10:48:22Z puis ÉTEINT 10:49:35Z ; M4 choix (b) : attend n°5 → ordre : cron 40 (A.mig) → n°5 prod → n°6 |
| 7 | `fuhrpark:schaden_jedes_fahrzeug` | PLAN-4 § 4 rang 6 : contrôle Ereignisse, Lohnabzüge (FZ-06 ne vaut que pour bussgeld) | **CAPTURES OK** (nav37 12:02Z, bus travail/M2.nav37/s38-38/gel-aaade41fde/ : 1 colonne, « Unfall » entier, 390 clair/sombre EIN, 0 défaut ; correctif profilStil.js dans le gel ; aaade41fde..cad00277cf ne touche ni profilStil ni notiz = preuve valable). Allumage PROD : APRÈS la pose du 39, verrou CTRL, une à la fois |
| 8 | `fuhrpark:schaden_nur_eigenes_fahrzeug` | idem rang 6 ; après schaden_jedes_fahrzeug | captures OK (p3, 0 défaut, garde serveur) ; attend n°7 allumé (ordre PLAN-4, M4 10:44Z) |
| 9 | `planung:archivierte_woche_gesperrt` | PLAN-3 P41 (train 41, C-PLAN) : la semaine archivée revient encore par plan:index / copie KV côté client tant que P41 n'est pas en prod | attend : captures + F6 en prod (VERLAUF, train 40) — TRANCHÉ M4 09:51Z (P41 complète ensuite, pas requis) |
| 10 | `fuhrpark:fuehrerschein_tl_el` | PLAN-2 § 4 rang 8 : A8 (41) et A9 (42, M5 Fuhrpark) en prod | attend : captures + A8 + A9 en prod |
| après | `fuhrpark:fahrzeug_notiz_eng` | 403 sous EIN (banc 9/11) | **CAPTURES OK** (nav37 12:02Z, EIN : console 0, externes 0, 403 : 0, 56 passages) ; correctif dans le gel 39 ; allumage après la pose du 39, verrou CTRL |

Ordre : les 6 sans prérequis d'abord (écran le plus simple en premier), puis Fuhrpark Schaden (7 → 8), puis ceux qui attendent un item d'un train.

## Journal
| date UTC | n° | geste | preuve |
|---|---|---|---|
| 10:18Z | 2 et 3 | staging an (en même temps) | msg M4 ; ÉCART E42 : deux staging à la fois |
| 2026-11-14T10:19Z | 3 | CTRL confirme les 3 conditions pour la PROD | RENDU-p1 (n°3 sans écran), § 4 sans prérequis, aucun allumage prod en cours |
| 10:19:47Z | 3 | PROD an | preuve M4 : garde a=b=true, read_from an, err24 prod 0 |
| 2026-11-14T10:20Z | 2 | CTRL confirme les 3 conditions pour la PROD | captures 16/0 défaut, § 4 sans prérequis, n°3 terminé |
| 10:20:59Z | 2 | PROD an | preuve M4 : nachfuellen 19 sem./8 avec cellules (861), err24 prod 0 erreur |
| — | 4–6 | attente | paquet de captures 4–6 de nav37 |
| 2026-11-14T10:31Z | 4–6 | captures p2 reçues (RENDU-p2 @b8264a22a) | défaut ancien hors clé : « 1 ungelesen » + « Noch keine Nachrichten » (chat MA) → couloir C-KOMM (RAPPELS) |
| 10:44:01Z | 4 | staging an | msg M4 : 1 lecteur (app_state_ma_schreib_urteil), err24 staging 0,2 h : 0 |
| 2026-11-14T10:46Z | 4 | CTRL confirme les 3 conditions pour la PROD | RENDU-p2 n°4 : 48 captures, 0 défaut (écart Neu in Team = effet d'ordre, rejeu inverse) ; clé absente de PLAN-2/PLAN-4 § 4 (grep plan/ = 0) ; n°2 et n°3 finis, n°1 et n°7 bloqués → aucun autre allumage en cours |
| 10:47:18Z | 4 | PROD an | preuve M4 : fonction lectrice présente, err24 prod 0 |
| 10:47:30Z | 5 | staging an ; PROD bloquée par M4 (pas de cron) | msg M4 10:48Z |
| 10:48:22Z | 6 | staging an | msg M4 |
| 2026-11-14T10:49Z | 6 | CTRL : conditions 1 et 3 OK, condition 2 = écart au programme (n°6 avant n°5) → décision M4 | PROGRAMME-COMPLET.md l.170 |
| 10:49:35Z | 6 | staging éteint (M4 choix b, programme à la lettre) ; allumages 38 du jour arrêtés à n°2, 3, 4 | msg M4 10:49Z |
| 2026-11-14T18:13:25Z | 1 | M6.CTRL confirme les 3 conditions (captures cad00277cf valables sur fe28c08b14 : 9 fichiers identiques ; garde 432320 en prod ; rien en cours) | VERROU-ALLUMAGE + SUIVI @e450aac42a |
| 18:15:30Z | 1 | STAGING an (M6) | travail/M6/allumages-38/n1-staging.txt, err24 0 |
| 18:26:42Z | 1 | **PROD an (M6)** | n1-prod.txt : err24 prod 0 à +25 s et +16 min ; rollback value - clé |
| 2026-11-14T18:46:47Z | 1 | verrou levé (M6.CTRL) | n°1 FINI |
| 19:17Z | après (notiz_eng) | STAGING an (M6) | allumage-38-notiz-staging.txt : relacl authenticated arwdDxtm → awdDxtm, notiz/daten sans grant, err24 0 |
| 19:25:40Z | après (notiz_eng) | **PROD an (M6)** | allumage-38-notiz-production.txt : idem, err24 +8 s = 0 ; +15 à 19:41Z |
| 2026-11-14T19:32:00Z | 7 | verrou STAGING SEUL (M6.CTRL) ; prod après la preuve du propriétaire (compte MA de test, M4 19:12Z) | VERROU-ALLUMAGE |
| 19:42:48Z | après (notiz_eng) | err24 prod +17 min = 0 | notiz_eng FINI |
| 19:43:01Z | 7 | STAGING an (M6), err24 staging 0 | allumage-38-n7-staging.txt ; PROD après la preuve du propriétaire (compte MA de test) + contrôle Ereignisse/Lohnabzüge |
| 2026-11-14T19:44:26Z | 7 | verrou levé (staging fait) ; n°8 attend n°7 en prod ; n°5/n°6 attendent le 40 en prod ; n°9 F6 ; n°10 A8+A9 | — |
