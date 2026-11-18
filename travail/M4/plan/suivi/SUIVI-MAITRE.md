# SUIVI-MAITRE (généré par outils/m4/suivi.mjs depuis ETAPES.json — ne pas éditer à la main)

- R1 Une seule source : ce fichier. Tout le reste (page, SUIVI) en est tiré.
- R2 FAIT exige : heure (date -u), preuve qui existe, contrôle (2e méthode par un autre que celui qui fait).
- R3 Aucune étape ne commence avant que toutes ses étapes « après » soient FAIT.
- R4 Pose prod : md5 de la carte relue AVANT = md5 attendu de la vague d'avant ; APRÈS = md5 de la vague. Sinon retour immédiat.
- R5 Les md5 attendus doivent être ceux de VAGUES-43 (contrôlé par la machine).
- R6 Étape en retard de plus de 30 min = signalée à chaque synchro.
- R7 Toute liste de CTRL a une 2e méthode avant usage ; chaque erreur CTRL est comptée.
- R8 La synchro de 30 min lance le contrôleur ; rouge = message URGENT à M6 et CTRL, la vague s'arrête.
- R9 Voie HOTFIX à part : un hotfix a sa propre file (HF…), en parallèle des vagues. Il ne bloque une vague que s'il touche read_from ; alors CTRL recalcule la chaîne md5 avant la vague suivante.


## Train 43
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| A1 | Gel du 43 sur 4672bbf22b (0 migration) | ASM | CTRL CONFORME | FAIT | 2026-11-16T08:5xZ | travail/M4/controle/VERROU-ALLUMAGE.md |
| A2 | Front du 43 au staging (index-CJ6DBRZy.js) | M4 | err24 staging +2/+15 = 0 | FAIT | 2026-11-16T09:06:35Z | travail/M4/controle/VERROU-ALLUMAGE.md |
| A3 | Front du 43 en production (version 46e06024) | M4 | FEU M6 + err24 prod +2/+15 = 0 | FAIT | 2026-11-16T09:22:08Z | travail/M4/controle/VERROU-ALLUMAGE.md |
| A4 | err24 prod +2 et +15 après le 43 | M4 | M6 relit | FAIT | 2026-11-16T09:37:03Z | travail/M4/controle/VERROU-ALLUMAGE.md |

## Hotfix Stunden
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| H1 | CSS : le nom de Baustelle n'est plus écrasé par le badge (stunden-zeile.css) | M4 | CTRL CONFORME + bancs maDesign2 256/256 | FAIT | 2026-11-16T10:2xZ | branche m4/hotfix-stunden-1116 52ed64d87f |
| H2 | Fusion sur le gel : 8b2c35a640 | ASM | CTRL CONFORME | FAIT | 2026-11-16T10:3xZ | 8b2c35a640 |
| H3 | Staging (index-BEoAD5xm.js, version 2affe730) | M4 | FEU M6 sm6v ; contrôle visuel CTRL 2j3z | FAIT | 2026-11-16T10:34:41Z | travail/M4/controle/VERROU-ALLUMAGE.md |
| H4 | err24 staging +2 et +15 = 0 | M4 | M6 (yul1, o4lt) | FAIT | 2026-11-16T10:49:22Z | travail/M4/pose/logs/hotfix-stunden/staging-p15-M6.txt |
| H5 | Production (version 22c22dae, index-BEoAD5xm.js) | M4 | ligne VERROU avant ; curl du bundle | FAIT | 2026-11-16T10:50:03Z | travail/M4/controle/VERROU-ALLUMAGE.md |
| H6 | err24 prod +2 | M4 | M6 m2cd (1 login refusé = utilisateur) | FAIT | 2026-11-16T10:52:02Z | travail/M4/pose/logs/hotfix-stunden/prod-p2-M6.txt |
| H7 | err24 prod +15 | M4 | M6 relit (m2cd pour +2) | FAIT | 2026-11-16T11:05:06Z | travail/M4/pose/logs/hotfix-stunden/prod-p2-p15-M4.txt |
| H8 | Preuve d'écran du hotfix : empreinte index-BEoAD5xm.js = build NAV37 de 8b2c35a640 ; coup d'œil du propriétaire sur son téléphone (prod, même bundle). Une fenêtre n'ouvre ni staging ni prod. | M4 (empreinte NAV37 + coup d'œil du propriétaire, non bloquant) | M6 im8q relit l'empreinte ; coup d'œil propriétaire demandé | FAIT | 2026-11-16T11:46:17Z | travail/M6.nav37/t43-v1-visuel/ |

## Hotfix (voie parallèle)
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| HF2.a | RETOUR urgent de mae:client (V1) au staging puis en prod : « Versand unvollständig » au clic Plan senden | M4 | journal V1 + relecture carte | FAIT | 2026-11-16T13:45:49Z | travail/M4/controle/journal-allumage/prod-apres-retour-mae.json |
| HF2.b | Cause racine TROUVÉE (DIAG 2trv) : AUS-06 (app_state.lesbar_ohne_else = ein) ferme state:wa_ohne, absente de app_state_lese_rest (oubliée par 432940). Banc PGlite 3/3. Attend la relecture CTRL. | DIAG (via M6) | CTRL qh82 relu (AUS-06 liste state:wa exact) | FAIT | 2026-11-16T14:09:29Z | m6/diag-hf2b-1116 @e62c9597af |
| HF2.c | Migration 1 ligne : insert into app_state_lese_rest ('state:wa_ohne','*',…) on conflict do nothing ; banc e62c9597af ; retour SANS DELETE (règle prod) ; CONFORME CTRL ; branche de hotfix, migration propre | lot hotfix | CTRL qh82 CONFORME | FAIT | 2026-11-16T14:09:30Z | m6/hf2-wa-ohne-1116 @7c9ccd898a |
| HF2.d | Staging : migration posée + mae:client remis (14:08Z) ; essai d'écriture M4 au juge serveur (staging true / prod false) ; err24 staging +2/+15 | M4 | M6 bok9 (+2) ; essai juge staging true | FAIT | 2026-11-16T14:27:52Z | travail/M4/pose/logs/hf2/staging-p2-p15-M4.txt |
| HF2.e | Prod : migration 20261116140100, relecture du juge (true), puis mae:client (AVANT e3d68702b159 → APRÈS 801220a38c1e) ; err24 +2/+15 ; chaîne d'origine remise par CTRL | M4 | CTRL | FAIT | 2026-11-16T14:44:33Z | err24 prod +15 (14:44:14Z, 0.27 h) = 0 erreur d'app (1 ligne info Hook) ; md5 prod 801220a38c1e relu M6 |
| HF2.f | CTRL recalcule la chaîne md5 V2→V6 sans mae:client (prod 565 clés e3d68702b159) AVANT V2.g | CTRL | M6 msd7 2e méthode CONFORME | FAIT | 2026-11-16T13:58:44Z | travail/M4/controle/VAGUES-43.md |

## Contrôle des listes
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| C1 | Inventaire des clés v3 (0 non classée) | CTRL | 2e méthode M4 (contre-m4, 53 trouvées) | FAIT | 2026-11-16T09:5xZ | travail/M4/controle/INVENTAIRE-CLES-43.md |
| C2 | Contrôle Fable 5.2 côté M6 (10 écarts) | M6 | CTRL tranche (p77x) | FAIT | 2026-11-16T10:41Z | travail/M6/T43/FABLE-CONTROLE-39-42.md |
| C3 | Contrôle Fable 5.2 côté M4 (7 écarts en plus) | M4 | CTRL tranche (gie4) | FAIT | 2026-11-16T10:52Z | travail/M4/controle/FABLE-M4-RAPPORT.md |
| C4 | Vagues corrigées + chaîne md5 | CTRL | 2e méthode M6 (5xp7) CONFORME | FAIT | 2026-11-16T11:00Z | travail/M4/controle/VAGUES-43.md |
| C5 | BILAN 39-42 : 426 points (162/180/21/43/13/6/1) | CTRL | Fable M4 + Fable M6 | FAIT | 2026-11-16T10:59Z | travail/M4/controle/BILAN-39-42.md |

## V1
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| V1.a | Contrôle visuel NAV37 au staging (2 passes) avec la carte déclarée par son md5 | M6.nav37 | CTRL 6sx4 CONFORME (cartes octet pour octet) | FAIT | 2026-11-16T11:51:37Z | travail/M6.nav37/t43-v1-visuel/ |
| V1.b | Ligne VERROU + journal par clé (ancienne valeur, phrase du propriétaire 07:55:38Z) — 26 clés | M4 | CTRL verrou d'ensemble (6sx4) | FAIT | 2026-11-16T11:51:54Z | travail/M4/controle/journal-allumage/V1.md |
| V1.c | FEU écrit de M6 | M6 | M6 script indépendant (2417) | FAIT | 2026-11-16T12:04:02Z | inbox/M4/20261116T115913Z-M6-M4-2417.md |
| V1.d | Pose STAGING des 26 clés (groupe 1 + écrans sans paie (dont Projekte)) par UPDATE read_from ; relire la carte | M4 | diff de clés par script = patch V1 (26/0/0) | FAIT | 2026-11-16T12:04:37Z | travail/M4/controle/journal-allumage/staging-apres-V1.json |
| V1.e | err24 staging +2 et +15 = 0 | M4 | M6 itug (+2 croisé) | FAIT | 2026-11-16T12:19:10Z | travail/M4/pose/logs/allumage-V1/staging-p2-p15-M4.txt |
| V1.f | Contrôle à l'écran au staging après pose | M6.nav37 | CTRL 6sx4 : même carte ; aucune fenêtre n'ouvre le staging (règle) | FAIT | 2026-11-16T12:19:10Z | travail/M6.nav37/t43-v1-visuel/ |
| V1.g | Pose PROD : md5 relu AVANT = 5aa5ab24732f, md5 relu APRÈS = 801220a38c1e (sinon retour immédiat) | M4 | md5 801220a38c1e = cible ; M6 recalcule (demandé) | FAIT | 2026-11-16T12:19:25Z | travail/M4/controle/journal-allumage/prod-apres-V1.json |
| V1.h | err24 prod +2 et +15 = 0 | M4 | M6 2zf5 (+2) ; +15 M6 attendu | FAIT | 2026-11-16T12:34:56Z | travail/M4/pose/logs/allumage-V1/prod-p2-p15-M4.txt |
| V1.i | Page Soll/Ist republiée, PASSATION, message au propriétaire | M4 | page du plan republiée ; PASSATION § 10 envoyée ; propriétaire informé | FAIT | 2026-11-16T12:35:16Z | travail/M4/PASSATION-M6.md |

## V2
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| V2.a | Contrôle visuel NAV37 au staging (profil GF) avec la carte déclarée par son md5 | M6.nav37 | CTRL bh38 CONFORME (au repos) | FAIT | 2026-11-16T13:50:49Z | travail/M6.nav37/t43-v2-gf-visuel/ |
| V2.b | Ligne VERROU + journal par clé (ancienne valeur, phrase du propriétaire 07:55:38Z) — 8 clés | M4 | CTRL verrou d'ensemble (bh38) | FAIT | 2026-11-16T13:51:38Z | travail/M4/controle/journal-allumage/V2.md |
| V2.c | FEU écrit de M6 | M6 | M6 script indépendant (oim4), 6 conditions | FAIT | 2026-11-16T13:58:44Z | inbox/M4/20261116T135348Z-M6-M4-oim4.md |
| V2.d | Pose STAGING des 8 clés (smart + Plansperre + profil Geschäftsführung) par UPDATE read_from ; relire la carte | M6 | CTRL | FAIT | 2026-11-16T14:47:58Z | pose 14:47:33Z ; 572 ec6b7c6af4b7 → 580 c6f937c23963 ; +8/0 perdue/0 changée ; sonde true×3 ; logs/V2/staging-M6.txt |
| V2.e | err24 staging +2 et +15 = 0 | M6 | CTRL | FAIT | 2026-11-16T15:04:09Z | err24 staging +2 (14:50:42Z)=0 ; +15 lu 15:03:32Z (pose 14:47:33Z, 15 min pleines à 15:02:33Z) = 0 |
| V2.f | Écran : V2.a (même carte, CONFORME) ; geste : V2.f2. AUCUNE fenêtre n'ouvre le staging. | M6 (preuve V2.a + V2.f2) | CTRL (V2.a) + M6 | FAIT | 2026-11-16T14:58:46Z | Écran = V2.a CONFORME (même carte V2) ; geste = V2.f2 9/9 sur carte posée |
| V2.f2 | Essai de GESTE (R9) : les 4 clés serveur de V2 changent une écriture (plan.sperre_serveur, plansperre.je_funktion, funktion.code_normalisieren, smart.auftragsbuch_server) → banc d'écriture sur le gel avec les clés EIN + sonde SQL au staging sur une semaine/fiche témoin (aucune prod) | DIAG (via M6) | M6 relit la sortie DIAG | FAIT | 2026-11-16T14:58:46Z | DIAG zchl 14:54Z : banc rejoué sur la carte posée c6f937c23963, 9/9 VERT |
| V2.g | Pose PROD : md5 relu AVANT = 801220a38c1e, md5 relu APRÈS = 0c3bc821d52a (sinon retour immédiat) | M6 | CTRL (2e méthode demandée) | FAIT | 2026-11-16T15:07:43Z | pose 15:07:21Z ; AVANT 801220a38c1e (566) → APRÈS 0c3bc821d52a (574) = cible CTRL (diff par clé) ; sonde true×3 ; logs/V2/prod-M6.txt |
| V2.h | err24 prod +2 et +15 = 0 | M6 | CTRL | FAIT | 2026-11-16T15:23:37Z | err24 prod +2 (15:10:18Z) = 0 ; +15 lu 15:23:28Z (pose 15:07:21Z, pleines 15:22:21Z) = 0 |
| V2.i | Page Soll/Ist republiée, PASSATION, message au propriétaire | M6 | M6 relit les comptes (34 = 26 V1 + 8 V2) | FAIT | 2026-11-16T15:26:56Z | Page Soll/Ist republiée sur le compte M6 : https://claude.ai/artifact/2m4i9QzLtzS9LupiiUXc8K (cles régénérées sur prod 574 : ALLUMÉ 540→574) ; message au propriétaire 15:27Z |

## B3 staging (demande du propriétaire)
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| B3.a | Cartes B3 : staging revenu à 337c8678b379 (mae:client remis par HF2.d) → les cartes d'origine AUS 337c8678b379 / EIN ec6b7c6af4b7 (CTRL 5h9n) redeviennent valables ; capture NAV37 sur celles-là | M6.nav37 | CTRL q76a (cartes octet, écran 0 diff) | FAIT | 2026-11-16T14:27:52Z | travail/M6.datencenter/B3/carte-EIN-staging-B3.json |
| B3.b | Verrou CTRL (4 conditions 7q6j) + journal 1 ligne | M4 | CTRL verrou q76a ; bornage non attesté (noté) | FAIT | 2026-11-16T14:27:52Z | inbox/M4/20261116T142333Z-M6_ctrl-M4-q76a.md |
| B3.c | Pose STAGING SEUL de datencenter:nur_sichtbare_quellen = "an" ; lecture avant/après (diff 1, 0 perdue) ; err24 staging +2/+15 | M4 | CTRL | FAIT | 2026-11-16T14:47:16Z | err24 staging +15 (14:47:01Z, 0.27 h depuis pose 14:30:21Z) = 0 ; carte ec6b7c6af4b7 572 |

## V3
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| V3.t | (V3.t-a) PRÉVISION par le code sur le gel 4672bbf22b : banc local du moteur de paie, oct. et déc. 2026 (données de test), clés de V3 AUS puis AN ; par clé écart oui/non + nombre de lignes ; chaque écart nommé dans ECARTS-PAIE-43 | M5 | paiea39-r | FAIT | 2026-11-16T14:58:46Z | M5 fpq8 V3T-A.md md5 1a4f92e0883c : 0 écart non nommé ; relu JUSTE par paiea39-r (5ecf) |
| V3.b | Ligne VERROU + journal par clé (ancienne valeur, phrase du propriétaire 07:55:38Z) — 37 clés | M6 | CTRL (2e méthode demandée) | FAIT | 2026-11-16T15:25:56Z | journal-allumage/V3.md + V3-patch.json (37 ajouts, 0/0) ; prod+patch = cible V3 par script |
| V3.c | FEU écrit de M6 | M6 | CTRL | FAIT | 2026-11-16T15:27:29Z | FEU M6 travail/M6/msg/feu-v3.txt (15:27Z) ; CTRL V3.b CONFORME 1tdj |
| V3.d | Pose STAGING des 37 clés (paie 1/2/4/5) par UPDATE read_from ; relire la carte | M6 | CTRL (attendu calculé avant, 1tdj) | FAIT | 2026-11-16T15:33:10Z | pose 15:32:56Z ; 580 c6f937c23963 → 617 c974a14f12b0 = attendu CTRL (comparaison clé par clé) ; +37/0/0 ; logs/V3/staging-M6.txt |
| V3.e | err24 staging +2 et +15 = 0 | M6 | CTRL | FAIT | 2026-11-16T15:49:06Z | err24 staging +2 (15:35:48Z) = 0 ; +15 lu 15:48:48Z (pose 15:32:56Z, pleines 15:47:56Z) = 0 |
| V3.f | Essai de GESTE (R9) après la pose staging : banc d'écriture sur le gel avec la carte ENTIÈRE de la vague + juge serveur au staging avec les claims d'un vrai compte (app_state_schreibbar / fonctions de la vague). AUCUNE fenêtre n'ouvre le staging. | M6.diag (banc d'écriture, carte ENTIÈRE) + M6 (juge serveur au staging, claims d'un vrai compte) | M6 (juges) + DIAG (banc) | FAIT | 2026-11-16T15:39:29Z | banc DIAG m6/diag-v3f-1116 @4ed365c344 67/67 (carte entière) + juges serveur staging J0–J4.b VERTS (logs/V3/juge-serveur-M6.md) ; J4.c/J4.d non mesurés, couverts par le banc |
| V3.tb | (V3.t-b) Mois témoin RÉEL au staging après la pose : oct. et déc. 2026 calculés par l'app en lecture seule, AUS (carte d'avant) contre AN ; par clé écart oui/non + nombre de lignes, ni nom ni montant ; M5 compare avec V3.t et ECARTS-PAIE-43 | M6 (calcul) + M5 (comparaison) | M5 + paiea39-r | FAIT | 2026-11-16T16:18:31Z | Calcul staging M6 (V3TB-resultat.md) ; M5 4ptk CONFORME (0 non nommé) ; #209 prouvé par banc, JUSTE paiea39-r (904q) ; prod nurBestaetigt=true → sens attendu : Nachweis baisse, Brutto égal ; écarts hors paie nommés (planning, Statistik, LN, Tank-Anfrage) |
| V3.g | Pose PROD : md5 relu AVANT = 0c3bc821d52a, md5 relu APRÈS = aaab743c486c (sinon retour immédiat) | M6 | CTRL (2e méthode demandée) | FAIT | 2026-11-16T16:22:11Z | pose 16:21:59Z ; AVANT 0c3bc821d52a (574) → APRÈS aaab743c486c (611) = cible CTRL ; logs/V3/prod-M6.txt |
| V3.h | err24 prod +2 et +15 = 0 | M6 | CTRL | FAIT | 2026-11-16T16:38:05Z | err24 prod +2 (16:24:35Z) = 0 ; +15 lu 16:37:45Z (pose 16:21:59Z, pleines 16:36:59Z) = 0 (3 lignes info Hook) |
| V3.i | Page Soll/Ist republiée, PASSATION, message au propriétaire | M6 | M6 relit les comptes | FAIT | 2026-11-16T16:38:56Z | Page Soll/Ist republiée 16:38Z (https://claude.ai/artifact/2m4i9QzLtzS9LupiiUXc8K) : ALLUMÉ 574→611 (37 = V3) ; message au propriétaire |

## V4
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| V4.t | (V4.t-a) PRÉVISION par le code sur le gel 4672bbf22b : banc local du moteur de paie, oct. et déc. 2026 (données de test), clés de V4 AUS puis AN ; par clé écart oui/non + nombre de lignes ; chaque écart nommé dans ECARTS-PAIE-43 | M5 | paiea39-r | FAIT | 2026-11-16T16:36:34Z | M5 o8dg V4T-V6T-A.md md5 511fbe8c9422 : 0 non nommé ; relu JUSTE paiea39-r (mf04) ; liste V4.tb : C/⑦ nuit 24→25.10 Berlin, F montant |

## HF3
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| HF3.a | HOTFIX demandé par le propriétaire (16:20Z) : Tank-Anfrage groupée — le Kraftstoff-Manager répond pour 1 seul jour ou 2, au choix. Recherche : la fonction existe-t-elle éteinte ? (agent M6, lecture seule) | M6 | M6 relit le code (2e lecture de l'agent) | FAIT | 2026-11-16T16:23:32Z | Fonction EXISTANTE en prod depuis le 09.11 (cs4n, 419539034c), sans clé : FreigabeFahrten.jsx:14-46, LeitstandAnfragen.jsx:539-541 (visible après « Annehmen »), repository.js annehmen l.1282-1345 ; vérifié par M6 dans 8b2c35a640 |
| HF3.b | Train 44 (pas en urgence) : rendre le choix des jours VISIBLE sur la carte de la Tank-Anfrage avant le clic « Annehmen » (interface seule, LeitstandAnfragen.jsx l.411/539), derrière une clé AUS ; option : vrai refus par jour avec motif | M3 (lot 44) | CTRL + visuel NAV37 | EN_COURS |  |  |
| HF4 | Hotfix ZahlFeld : une saisie illisible (« 7:30 ») ne doit plus garder le préfixe ni rouvrir le bouton (AZK-Korrektur buchait +7 h) ; clé AUS zahlfeld:illisible_zurueck | DIAG | CTRL | EN_COURS |  |  |
| HF5 | Hotfix Planung : jeton « Änderung nicht gesendet » + heure barrée sur chaque ligne alors que le plan a été envoyé (prod) ; le jeton vient du chemin mae:client (nichtGesendet) | DIAG puis M6 | CTRL | EN_COURS |  |  |
| HF6 | Hotfix Planung : jeton « Änderung nicht gesendet » + heure barrée sur chaque ligne alors que le plan a été envoyé (prod) ; le jeton vient du chemin mae:client (nichtGesendet) | DIAG puis M6 | CTRL | EN_COURS |  |  |
| HF6.0 | Hotfix Planung : jeton « Änderung nicht gesendet » + heure barrée sur chaque ligne alors que le plan a été envoyé (prod) ; le jeton vient du chemin mae:client (nichtGesendet) | DIAG puis M6 | CTRL | EN_COURS |  |  |
| HF6.1 | Hotfix Planung : jeton « Änderung nicht gesendet » + heure barrée sur chaque ligne alors que le plan a été envoyé (prod) ; le jeton vient du chemin mae:client (nichtGesendet) | DIAG puis M6 | CTRL hf/1116 CONFORME 22:53Z ; carte à mesurer | FAIT | 2026-11-16T23:14:34Z | code hf/1116 b99658daee prod 23:12:00Z ; ui:teamdispo_premium_basis + _postfach prod 23:14:18Z → 829 5cfa759c6af9 ; staging 22:51:46Z + err24 +15 0 |
| HF6.2 | Hotfix Planung : jeton « Änderung nicht gesendet » + heure barrée sur chaque ligne alors que le plan a été envoyé (prod) ; le jeton vient du chemin mae:client (nichtGesendet) | DIAG puis M6 | CTRL | EN_COURS |  |  |
| HF6.3 | Hotfix Planung : jeton « Änderung nicht gesendet » + heure barrée sur chaque ligne alors que le plan a été envoyé (prod) ; le jeton vient du chemin mae:client (nichtGesendet) | DIAG puis M6 | CTRL | EN_COURS |  |  |
| HF6.4 | Hotfix Planung : jeton « Änderung nicht gesendet » + heure barrée sur chaque ligne alors que le plan a été envoyé (prod) ; le jeton vient du chemin mae:client (nichtGesendet) | DIAG puis M6 | CTRL | EN_COURS |  |  |
| HF6.5 | Hotfix Planung : jeton « Änderung nicht gesendet » + heure barrée sur chaque ligne alors que le plan a été envoyé (prod) ; le jeton vient du chemin mae:client (nichtGesendet) | DIAG puis M6 | CTRL | EN_COURS |  |  |
| HF6.6 | Hotfix Planung : jeton « Änderung nicht gesendet » + heure barrée sur chaque ligne alors que le plan a été envoyé (prod) ; le jeton vient du chemin mae:client (nichtGesendet) | DIAG puis M6 | CTRL | EN_COURS |  |  |
| HF7 | Hotfix Planung : jeton « Änderung nicht gesendet » + heure barrée sur chaque ligne alors que le plan a été envoyé (prod) ; le jeton vient du chemin mae:client (nichtGesendet) | DIAG puis M6 | CTRL : attendu 830 7e315c6336ad identique ; R9 accepté | FAIT | 2026-11-17T06:15:33Z | PROD 05:59Z : code 47facd2c81, migration 20261116100000 (2/1/3), projektierung:modul=an → 830 7e315c6336ad ; err24 +2/+15 = 0 erreur d'app (3 lignes info Hook) ; logs/HF1117-prod-M6.txt |
| HF7b | Hotfix Planung : jeton « Änderung nicht gesendet » + heure barrée sur chaque ligne alors que le plan a été envoyé (prod) ; le jeton vient du chemin mae:client (nichtGesendet) | DIAG puis M6 | CTRL CONFORME 1f48 | FAIT | 2026-11-17T06:15:33Z | hf/1117 47facd2c81 en PROD 05:59:18Z (version 94d45ef9) |
| HF8 | Hotfix Planung : jeton « Änderung nicht gesendet » + heure barrée sur chaque ligne alors que le plan a été envoyé (prod) ; le jeton vient du chemin mae:client (nichtGesendet) | DIAG puis M6 | CTRL | EN_COURS |  |  |
| HF9 | Hotfix Planung : jeton « Änderung nicht gesendet » + heure barrée sur chaque ligne alors que le plan a été envoyé (prod) ; le jeton vient du chemin mae:client (nichtGesendet) | DIAG puis M6 | CTRL | EN_COURS |  |  |

## V4
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| V4.b | Ligne VERROU + journal par clé (ancienne valeur, phrase du propriétaire 07:55:38Z) — 33 clés | M6 | CTRL (2e méthode demandée) | FAIT | 2026-11-16T16:38:20Z | journal-allumage/V4.md + V4-patch.json (33 ajouts, 0/0) ; prod+patch = cible V4 par script |
| V4.c | FEU écrit de M6 | M6 | CTRL | FAIT | 2026-11-16T16:39:23Z | FEU M6 travail/M6/msg/feu-v4.txt (16:39Z) ; CTRL V4.b CONFORME |
| V4.d | Pose STAGING des 33 clés (paie D14 + n°54) par UPDATE read_from ; relire la carte | M6 | CTRL (fichier attendu) | FAIT | 2026-11-16T16:44:42Z | staging 16:44:26Z 617→650 4f0a3000a558 = attendu CTRL, 0 écart |
| V4.e | err24 staging +2 et +15 = 0 | M6 | M6 (err24) | FAIT | 2026-11-16T16:59:49Z | err24 staging +2 = 0 (16:47:20Z) ; +15 = 0 (16:59:40Z, 0.27 h) |
| V4.f | Essai de GESTE (R9) après la pose staging : banc d'écriture sur le gel avec la carte ENTIÈRE de la vague + juge serveur au staging avec les claims d'un vrai compte (app_state_schreibbar / fonctions de la vague). AUCUNE fenêtre n'ouvre le staging. | M6.diag (banc d'écriture, carte ENTIÈRE) + M6 (juge serveur au staging, claims d'un vrai compte) | DIAG + M6 (juges serveur) | FAIT | 2026-11-16T17:00:59Z | DIAG banc 17/17 @5eb5460e70 (16/16 sur cartes staging) ; juges serveur M6 au staging J0-J3 VERTS, J2 = 0 objet SQL ; C devant ⑦ : nuit 24→25.10 = 450 min, NZ 6 h |
| V4.tb | (V4.t-b) Mois témoin RÉEL au staging après la pose : oct. et déc. 2026 calculés par l'app en lecture seule, AUS (carte d'avant) contre AN ; par clé écart oui/non + nombre de lignes, ni nom ni montant ; M5 compare avec V4.t et ECARTS-PAIE-43 | M6 (calcul) + M5 (comparaison) | M5 (63gr) | FAIT | 2026-11-16T17:08:42Z | témoin réel staging (travail/M6/T43/V4TB-resultat.md) : 0 non nommé ; M5 63gr CONFORME (fixgehalt forme nommée, ECARTS précisé ; F non exercé, ne bloque pas) |
| V4.g | Pose PROD : md5 relu AVANT = aaab743c486c, md5 relu APRÈS = 6ec8b969c1db (sinon retour immédiat) | M6 | CTRL (2e méthode demandée) | FAIT | 2026-11-16T17:12:20Z | prod 17:12:07Z 611 aaab743c486c → 644 6ec8b969c1db = cible ; CTRL CONFORME 17:20Z (2e méthode) |
| V4.h | err24 prod +2 et +15 = 0 | M6 | M6 (err24) | FAIT | 2026-11-16T17:27:50Z | err24 prod +2 = 0 (17:14:54Z) ; +15 = 0 (17:27:37Z) |
| V4.i | Page Soll/Ist republiée, PASSATION, message au propriétaire | M6 | M6 (relu dans l'artifact) | FAIT | 2026-11-16T17:29:46Z | Soll/Ist republiée 17:29Z : ALLUMÉ 644, À ALLUMER 186, HORS 61, RETIRÉ 0 ; texte M6 |

## V5
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| V5.a | Grille visuelle « est-ce qu un écran casse ? » (pas de bissection) : AUS = carte après V4 (6ec8b969c1db) contre EIN = carte V5 (eed6182cfd61), écrans principaux, 2 passes, 390/1440, clair/sombre ; causes clé par clé seulement pour les écrans qui bougent | M6.nav37 | NAV37 (2 passes, ordres inversés) | FAIT | 2026-11-16T17:29:46Z | NAV37 phyi : 21 écrans, 0 cassé, 368 captures ; Postfach −7 actions (attribution en cours avant V5.d) ; QM +18 boutons ; verwaltung à mesurer avant V5.d |
| V5.b | Ligne VERROU + journal par clé (ancienne valeur, phrase du propriétaire 07:55:38Z) — 165 clés | M6 | CTRL (bfdu) | FAIT | 2026-11-16T17:29:46Z | journal V5.md + V5-patch.json ; RÉVISÉ 17:31Z : 164 clés sans ln:postfach_tafel ; prod cible 808 565c9943092c ; staging attendu 811 5191adca2029 ; CTRL à reconfirmer |
| V5.c | FEU écrit de M6 | M6 | M6 | FAIT | 2026-11-16T17:36:51Z | FEU travail/M6/msg/feu-v5.txt ; staging annoncé pour 17:41Z |
| V5.d | Pose STAGING des 164 clés (écrans, sans ln:postfach_tafel) par UPDATE read_from ; relire la carte | M6 | CTRL (fichier attendu) | FAIT | 2026-11-16T17:42:21Z | staging 17:42:09Z 650→811 5191adca2029 = attendu CTRL |
| V5.e | err24 staging +2 et +15 = 0 | M6 | M6 (err24) | FAIT | 2026-11-16T17:57:56Z | err24 staging +2 et +15 : 0 erreur d'app (1 ligne = requête de juge M6 mal découpée 17:43Z) |
| V5.f | Essai de GESTE (R9) après la pose staging : banc d'écriture sur le gel avec la carte ENTIÈRE de la vague + juge serveur au staging avec les claims d'un vrai compte (app_state_schreibbar / fonctions de la vague). AUCUNE fenêtre n'ouvre le staging. | M6.diag (banc d'écriture, carte ENTIÈRE) + M6 (juge serveur au staging, claims d'un vrai compte) | DIAG + M6 (juges staging) | FAIT | 2026-11-16T18:00:36Z | DIAG banc 13/13 @cc2f26ab57 ; juges staging J0-J5 verts ; J6 expliqué DIAG 0de0 : schreibbar = verdict d'avant par construction, enveloppe {value,version} normale, pfade 4 → 14 |
| V5.g | Pose PROD : md5 relu AVANT = d2b98aed4eaa, md5 relu APRÈS = 4437a45f6aa1 (sinon retour immédiat) | M6 | CTRL (2e méthode demandée) | FAIT | 2026-11-16T18:04:44Z | prod 18:04:31Z 641 d2b98aed4eaa → 805 4437a45f6aa1 = cible |
| V5.h | err24 prod +2 et +15 = 0 | M6 | M6 (err24) | FAIT | 2026-11-16T18:19:55Z | err24 prod +2 = 0 (18:07:24Z) ; +15 = 0 (~18:19:50Z) |
| V5.i | Page Soll/Ist republiée, PASSATION, message au propriétaire | M6 | 2e méthode : compte Soll/Ist 804 = carte-md5 prod 804 68eb27a5cd9e | FAIT | 2026-11-16T18:44:18Z | Soll/Ist republié 19:42 Berlin : 892 clés, 804 ALLUMÉ = prod 68eb27a5cd9e, 4 RETIRÉE (3 gf interdites + mae:client HF5), 24 À ALLUMER, 60 HORS, 0 foto/chat:konv ; err24 prod +15 = 0 |

## V5b
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| V5b.s | Staging : les 11 clés de droits une par une + porte e18_01, err24 +2 entre chacune ; contrôle à l'écran | M6 | 2e méthode : md5 carte-md5 comparé à la liste CTRL ubr8 à chaque geste | FAIT | 2026-11-16T19:10:45Z | staging 11 clés une à une 18:43:49Z→19:06:02Z + porte e18_01 19:08:15Z ; chaque carte = attendu CTRL ubr8 ; err24 +2 = 0 après chaque clé ; log travail/M4/pose/logs/V5b/staging-M6.txt |
| V5b.1 | PROD : anschlaege:nur_besetzte_rollen ; err24 +2 = 0 avant la suivante | M6 | CTRL ubr8 + vu 19:25Z | FAIT | 2026-11-16T19:31:33Z | prod 19:23:29Z → 805 b42de388979d = attendu ; err24 +2 0 |
| V5b.2 | PROD : rechte:verdienst_eigen_leer ; err24 +2 = 0 avant la suivante | M6 | CTRL ubr8 | FAIT | 2026-11-16T19:31:33Z | prod 19:25:43Z → 806 8d2c006eaa5a = attendu ; err24 +2 0 |
| V5b.3 | PROD : koordination:loeschen_nur_poseur ; err24 +2 = 0 avant la suivante | M6 | CTRL ubr8 | FAIT | 2026-11-16T19:31:33Z | prod 19:27:56Z → 807 dfde6516fd7c = attendu ; err24 +2 : 1 avertissement auth hors app (ECARTS) |
| V5b.4 | PROD : auth:passwort_zehn ; err24 +2 = 0 avant la suivante | M6 | CTRL ubr8 | FAIT | 2026-11-16T19:54:29Z | prod 19:34:09Z → 808 510cdc23cfa9 = attendu ; err24 +2 0 |
| V5b.5 | PROD : material:bestand_streng ; err24 +2 = 0 avant la suivante | M6 | CTRL ubr8 | FAIT | 2026-11-16T19:54:29Z | prod 19:36:22Z → 809 8159325296dc = attendu ; err24 +2 0 |
| V5b.6 | PROD : unterkunft:schreibrechte ; err24 +2 = 0 avant la suivante | M6 | CTRL ubr8 | FAIT | 2026-11-16T19:54:30Z | prod 19:38:35Z → 810 8bc15c277d60 = attendu ; err24 +2 0 |
| V5b.7 | PROD : rechte:modul_kein_gemeinsam ; err24 +2 = 0 avant la suivante | M6 | CTRL ubr8 | FAIT | 2026-11-16T19:54:30Z | prod 19:40:48Z → 811 23af7012de8b = attendu ; err24 +2 0 |
| V5b.8 | PROD : rechte.je_konto ; err24 +2 = 0 avant la suivante | M6 | CTRL ubr8 | FAIT | 2026-11-16T19:54:30Z | prod 19:43:02Z → 812 39625a4d5f3d = attendu ; err24 +2 0 |
| V5b.9 | PROD : rechte:menue_erst_nach_tabelle ; err24 +2 = 0 avant la suivante | M6 | CTRL ubr8 | FAIT | 2026-11-16T19:54:30Z | prod 19:45:16Z → 813 5e659c4d5b2c = attendu ; err24 +2 0 |
| V5b.10 | PROD : ma:schutz_kontoart ; err24 +2 = 0 avant la suivante | M6 | CTRL ubr8 | FAIT | 2026-11-16T19:54:30Z | prod 19:47:29Z → 814 c3a2fe516bb8 = attendu ; err24 +2 0 |
| V5b.11 | PROD : rollen:loehne_nur_saetze_lesen ; err24 +2 = 0 avant la suivante | M6 | CTRL ubr8 | FAIT | 2026-11-16T19:54:30Z | prod 19:49:42Z → 815 070b40f4bbfb = attendu ; err24 +2 0 |
| V5b.12 | PROD : porte C15 e18_01 scharf=true (UPDATE app_state_c15_schalter ; retour scharf=false) — la dernière des droits | M6 | CTRL : porte hors read_from | FAIT | 2026-11-16T19:54:30Z | porte e18_01 scharf=true prod 19:51:56Z ; carte 815 070b40f4bbfb inchangée ; err24 +2 0 |
| V5b.i | err24 prod +15 après V5b.12 ; page, PASSATION, propriétaire | M6 | CTRL V5b.g attendu (2e méthode journal) | FAIT | 2026-11-16T20:07:32Z | err24 prod +15 (20:07Z) : 0 erreur d app (1 info Hook) ; prod 815 070b40f4bbfb ; page republiée ; propriétaire informé |

## V6
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| V6.t | (V6.t-a) PRÉVISION par le code sur le gel 4672bbf22b : banc local du moteur de paie, oct. et déc. 2026 (données de test), clés de V6 AUS puis AN ; par clé écart oui/non + nombre de lignes ; chaque écart nommé dans ECARTS-PAIE-43 | M5 | paiea39-r | FAIT | 2026-11-16T16:36:34Z | M5 o8dg : 0 écart ; relu JUSTE paiea39-r (mf04) ; V6.tb : bulletin_bis_heute au mois en cours |
| V6.r | Revue paiea39-r de la V6 + nombre des Bußgelder confirmés compté par l'app (preuve FZ-06) | M5 | paiea39-r | FAIT | 2026-11-16T16:36:34Z | paiea39-r 5ecf : V6.r JUSTE (md5 V6 fc3611bb70a2) |
| V6.b | Ligne VERROU + journal par clé (ancienne valeur, phrase du propriétaire 07:55:38Z) — 13 clés | M6 | CTRL 4pmm : 13 clés = V6-patch.json, 0 existante changée | FAIT | 2026-11-16T20:08:16Z | journal par clé dans journal-allumage/V6.md (13 clés, toutes absentes avant) + ligne VERROU |
| V6.c | FEU écrit de M6 | M6 | — | FAIT | 2026-11-16T20:08:16Z | FEU écrit dans V6.md : staging ; prod après V6.e/f/tb + capture V6.4 |
| V6.d | Pose STAGING des 13 clés (paie fin (13 clés, bulletin_bis_heute en dernier)) par UPDATE read_from ; relire la carte | M6 | CTRL 4pmm 831 3288451ab1ca | FAIT | 2026-11-16T20:13:21Z | staging 20:13:08Z 12 clés (830 d87e365ff859) puis bulletin_bis_heute 20:13:11Z → 831 3288451ab1ca = attendu CTRL ; log pose/logs/V6/staging-M6.txt |
| V6.e | err24 staging +2 et +15 = 0 | M6 | CTRL relit | FAIT | 2026-11-16T20:28:44Z | err24 staging +2 (20:15Z) = 0 ; +15 (20:28Z) = 0 |
| V6.f | Essai de GESTE (R9) après la pose staging : banc d'écriture sur le gel avec la carte ENTIÈRE de la vague + juge serveur au staging avec les claims d'un vrai compte (app_state_schreibbar / fonctions de la vague). AUCUNE fenêtre n'ouvre le staging. | M6.diag (banc d'écriture, carte ENTIÈRE) + M6 (juge serveur au staging, claims d'un vrai compte) | CTRL | FAIT | 2026-11-16T20:48:34Z | DIAG qmng banc carte entière 16/16 vert (@1118004709), 13 verdicts OK, serveur ne lit aucune clé ; juge staging M6 : J1 0, J2 831, J3 0 (pose/logs/V6/juge-serveur-M6.md) ; 831 vs 828 = écart de base staging/prod (818 vs 815), attendu |
| V6.tb | (V6.t-b) Mois témoin RÉEL au staging après la pose : oct. et déc. 2026 calculés par l'app en lecture seule, AUS (carte d'avant) contre AN ; par clé écart oui/non + nombre de lignes, ni nom ni montant ; M5 compare avec V6.t et ECARTS-PAIE-43 | M6 (calcul) + M5 (comparaison) | paiea39-r via M5 | FAIT | 2026-11-16T20:51:43Z | calcul M6 V6TB-resultat.md + M5 b2y4 CONFORME (0 non nommé, 3 précisés dans ECARTS-PAIE-V6) |
| V6.g | Pose PROD : md5 relu AVANT = 070b40f4bbfb (815, après V5b), md5 relu APRÈS = cef7a7c4e5fc (sinon retour immédiat) | M6 | CTRL à recalculer (prod-apres-M6.json) | FAIT | 2026-11-16T21:10:48Z | prod 21:10:33Z 12 clés (827 f7b7134b9020) + bulletin_bis_heute 21:10:37Z → 828 cef7a7c4e5fc = attendu ; log pose/logs/V6/prod-M6.txt |
| V6.h | err24 prod +2 et +15 = 0 | M6 | CTRL relit | FAIT | 2026-11-16T21:26:00Z | err24 prod +2 (21:13Z) 0 ; +15 (21:25Z) 0 d app (1 info Hook) |
| V6.i | Page Soll/Ist republiée, PASSATION, message au propriétaire | M6 | — | FAIT | 2026-11-16T21:26:00Z | V6 close : prod 828 cef7a7c4e5fc (CTRL CONFORME 21:15Z), puis HF8 → 827 3713d651f5b9 ; page republiée ; propriétaire informé |

## Train 44
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| T44.1 | 56 points du BILAN (43 MANQUANT + 13 PARTIEL), un lot par point, CONFORME CTRL | M3 | CTRL | EN_COURS |  |  |
| T44.2 | P17 zeit:zf_mineurs + lohn_nachweis_festsatz_zeile (décision du propriétaire tracée) | M5.paiea39-r (via M3) | CTRL | EN_COURS |  |  |
| T44.3 | kv_spiegel azk (geste) → schreib_zeile/lies_zeile.azkeinstellungen | M6 | M5 | A_FAIRE |  |  |
| T44.4 | lohn:teamleiter_lesen : un seul geste, 3 droits par l'écran des droits, SANS rejouer 433690 | M6 (par l'écran) | M5 | A_FAIRE |  |  |
| T44.5 | lohn:urlaub_kuerzung_entscheidung (par l'écran) | M6 | M5 | A_FAIRE |  |  |
| T44.6 | NOMS-1, NOMS-2a, NOMS-3b (b10add90a6 CONFORME), NOMS-3b', NOMS-3c ; les 2 sources de noms sortent du dépôt | M5 / M1.liaison-m3 | CTRL | EN_COURS |  |  |
| T44.7 | APPCONFIG-SANS-SESSION : plus de GET app_config sans session (401) | M6.socle-reseau | CTRL | EN_COURS |  |  |
| T44.8 | Scanner v4 : lit aussi supabase/functions/ et les interrupteurs hors read_from (VITE_*, waechter_uhr, kollision_spur…) | CTRL | M6 gr5k 2e méthode + lecture M4 LECTURE-HORS-READ_FROM-M4.md | FAIT | 2026-11-16T11:21:08Z | travail/M4/controle/SCANNER-V4-HORS-READ_FROM.md |
| T44.9 | Écran mort MQ_PROFIL : chercher toutes les zones jamais affichées ; refaire P60, P64, FZ-08, FZ-09, P57 A, I5 dans le vrai écran | M6.nav37 | CTRL | EN_COURS |  |  |
| T44.10 | 12 portes C15 encore scharf=false : inventaire et décision | M6 | CTRL | A_FAIRE |  |  |
| T44.11 | ~30 clés livrées encore éteintes après V6 (liste A.3) + kv.spiegel_fehler_alarm, planung:archivierte_woche_gesperrt, ln:sakra_aendern (+ écran P94) | M6.verlauf (1re passe) + CTRL | CTRL | EN_COURS |  |  |
| T44.12 | L3 waechter, part ménage P74, P12 lohnabrechnungen | M6.a11y-tuto | CTRL | EN_COURS |  |  |
| T44.13 | Liste des 21 gestes pour le propriétaire (qui, quoi, comment, retour) | M6.rappels | CTRL | EN_COURS |  |  |
| T44.14 | NOMS-3f (avec 3e) : les 9 listes « clé réelle » sortent du dépôt (fichier local non suivi, .gitignore, banc qui échoue si elles reviennent) | M5 / M1.liaison-m3 | CTRL | EN_COURS |  |  |
| T44.15 | Banc qcm-f8 ③ ROUGE sur le gel 43 (« aucun script n'écrit de sauvegarde de prod dans l'arbre ») : DIAG trouve le script visé et répare ; même chose pour v10.loi ③c (rouge sur le gel) | M6.asm-40 | M6 relit le RENDU (autre que l'auteur) | FAIT | 2026-11-18T23:52:32Z | RENDU M6.asm-40 rg1c 23:48Z : qcm-f8 22/22, v10.loi 8/8, sur e27d61b295, aucun commit |
| T44.16 | Allumages hors read_from au 44 : notify.ohne_recht_nur_eigene, rechte_nur_aktives_profil, schreib_quittung, 6 VITE_* AUS (fiche + essai staging chacun) | M6 | CTRL | EN_COURS |  |  |
| T44.17 | NOMS-3g : 153 sondes/captures générées (vraies données) + 13 protégés (BEWEIS, KONSTATE) sortent de l'arbre vers une archive hors dépôt (renvoi chemin + md5 dans le dépôt), sans réécrire l'historique ; banc anti-retour ; Handbuch HTML/PDF régénéré après 3e ; PDF mesurés en texte extrait | M5 / M1.liaison-m3 | CTRL | A_FAIRE |  |  |
| T44.18 | NOMS-3g : 153 sondes/captures générées (vraies données) + 13 protégés (BEWEIS, KONSTATE) sortent de l'arbre vers une archive hors dépôt (renvoi chemin + md5 dans le dépôt), sans réécrire l'historique ; banc anti-retour ; Handbuch HTML/PDF régénéré après 3e ; PDF mesurés en texte extrait | M5 / M1.liaison-m3 | CTRL | A_FAIRE |  |  |

## Train 45
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| T45.1 | SAUVEGARDE-PERF (plus de sauvegarde qui ralentit l'app) | lot 45 | CTRL | A_FAIRE |  |  |
| T45.2 | HF3.c Tank-Anfrage : refus d'un jour avec son motif (champ par jour dans annehmen, ce que lit le Mitarbeiter, porte serveur + migration + banc PGlite), derrière une clé AUS | lot 45 | CTRL | A_FAIRE |  |  |
| T45.3 | P60 (b) : part « ma » de state:buero dans app_state_eigen_spec (migration), puis bloc Bürotage du profil MA derrière ma:buerotage_anzeige AUS | lot 45 | CTRL | A_FAIRE |  |  |
| T45.4 | Projektierung : droits serveur des clés state:projektierung_* (index, regelwerk, famille dossier) dans la matrice app_state (migration A.mig), avant tout allumage prod de projektierung:modul | lot 45 (A.mig) | CTRL | A_FAIRE |  |  |
| T45.5 | Geschäftsführung : outils de pilotage PAR Abteilung (toutes sauf Disposition et Kommunikation), SANS retirer les menus ; capture montrée au propriétaire AVANT tout allumage | lot 45 | CTRL | A_FAIRE |  |  |
| T45.6 | Geschäftsführung : outils de pilotage PAR Abteilung (toutes sauf Disposition et Kommunikation), SANS retirer les menus ; capture montrée au propriétaire AVANT tout allumage | lot 45 | CTRL | ANNULE |  |  |

## Module Projektierung
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| PJ1 | Conception ET code du module (fenêtre Fable 5.2 de M6, ordre direct du propriétaire) sur m6/projektierung-conception ; rien sur Supabase/staging/prod ; interrupteur read_from éteint | M6 | M4 relit | EN_COURS |  |  |
| PJ2 | Découpage en lots + classement (train 45 ou après) ; interrupteur read_from éteint par défaut | M6 | CTRL | A_FAIRE |  |  |
| PJ3 | Lots codés, CONFORME CTRL, train, staging, prod, allumage par vague | lots | CTRL | A_FAIRE |  |  |

## HF
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| HF14 | Allumer dokument:akte_mit_checkliste en prod (Akte sur la Checkliste) | M6 | CTRL | FAIT | 17:37Z | bus 7d632fa8af, carte 885 d72eb1b52868 = attendu CTRL |
| HF1125e | hf/1125e : rattrapage train 44 + Kraftstoff chronologique (72bf) + recalage kontrollen | ASM | CTRL cmp IDENTIQUE 21:29Z | FAIT | 2026-11-17T21:52:09Z | 788bb2dd00 prod 21:27:45Z ; carte 885 puis kraftstoff chrono an 886 9ba1f1fea808 = attendu |
| HF1126 | hf/1126 : LOHN (C3→2305, d407, A2, C2 bulletin, A1 fond), fz-bedarf cdad, PROJ jusqu à 6c10 + Sipla 5c9d, HF22 LN drehen (→8fdb), HF13 b5a3+d18b, 7 fiches de faits | ASM | CTRL CONFORME 21:28Z (réserve App.jsx) ; M5 CONFORME paie | FAIT | 2026-11-17T21:52:09Z | 6dec7195ca prod 21:45:53Z ; migration A2 (seule lnAbgleichRegeln) ; carte 886 inchangée ; clés neuves AUS |
| HF22 | Outil Leistungsnachweis drehen (clé ln:drehen) | AGENT | CTRL | EN_COURS |  |  |
| HF13b | HF13 dokumente:archiv_nachholen : correctif ohne_version (DIAG b5a3+d18b) | DIAG | CTRL | EN_COURS |  |  |
| HF1127 | hf/1127 : Gate Sweep complet + 21 cellules sceaux-morts + PROJ l.110 (AVANT tout allumage de lnDrehen, antwortDurchIstzeit, projektierungRepository.*) ; eslint PROJ f37c ; Sonstiges 35d2 ; Lageplan | ASM | CTRL carte attendue 893 IDENTIQUE | FAIT | 2026-11-17T22:40:50Z | prod 22:39Z c046ac6de7 index-5zla04P6.js, 7 clés an, carte 893 30c7c853e4fb/52676ebbeb95 (logs/HF1127-prod-M6.txt) |
| HF-CMD | Tout sur commande : une pièce née ne suit plus le plan seule (dokument:nachfuehren_auf_kommando) | DIAG | CTRL | EN_COURS |  |  |
| HF-LAGE | Lageplan : symboles maison, étiquettes sans chevauchement, symboles dans le PDF | PROJEKTIERUNG | CTRL | EN_COURS |  |  |

## Nuit 17.11
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| SURV-LESUNG | projektierung:lesung_erweitert : au 1er Sipla lu en prod, valeurs 1.1/1.7/2.4-2.7/3.3 à PROJ ; 1er écart → clé AUS | M6 | CTRL | EN_COURS |  |  |
| SURV-FEIERTAG | lohn:feiertag_alteditor_kalender_1117 : au 1er clic + Feiertag réel en prod, relire l année (calendrier + jour, sans doublon) ; écart → AUS | M6 | CTRL | EN_COURS |  |  |
| DETTE-LIENS5 | Banc liens-format ⑤ rouge (NOMS-3g 165057080d) : dette nommée, sans code d app ; ligne de classement M5/DIAG à poser dans hf/1129c | M6.asm-40 | M6 relit le RENDU | FAIT | 2026-11-18T23:52:32Z | RENDU M6.asm-40 rg1c : lauf4/liens-format 10/10 sur e27d61b295 |
| DETTE-SEITENABD | Banc seiten-abdeckung rouge depuis hf/1127 (en prod) : registre de l écran couverture Master non dérivé ; aucune donnée touchée ; remède ERZEUGEN=1 dans la chaîne de hf/1129c | M6.asm-40 | M6 relit le RENDU | FAIT | 2026-11-18T23:52:32Z | RENDU M6.asm-40 rg1c : seiten-abdeckung 39/39 sur e27d61b295 (régénéré dans la chaîne 1129l) |
| DETTE-P90-RPC | R9 P90 échec : renommage MA en équipe (RPC mitarbeiter_umbenennen, md5 f554d280 identique staging/prod) ne renomme pas la cellule plan:week, wa_ohne ne suit pas, state:wa copié non déplacé ; défaut déjà en prod, pas une régression hf/1129 ; DIAG diagnostique et corrige en 1129c/d avec banc | M6.hors-ligne | CTRL | A_FAIRE |  |  |
| PFLICHTTYP | ln:pflicht_liste_typ = an en prod (R9 k2 PASS sur staging 1b38) | M6 | CTRL | FAIT | 2026-11-18T00:55:18Z | carte 899 dc4ec4702537 IDENTIQUE CTRL ; err24 +18 = 0 |
| DOKKOMMANDO | dokument:nachfuehren_auf_kommando = an en prod (R9 lot3 c PASS) | M6 | CTRL | FAIT | 2026-11-18T01:03:01Z | carte 900 25598922b5c7 IDENTIQUE CTRL ; err24 +17 = 0 |
| DETTE-OKT-PGLITE | Banc okt-pruefen-pglite rouge né de c3f0 (NOMS-A, hf/1129a) : texte IMPORT_KONFIG_SQL des outils d import opérateur, l app ne le joue pas ; dette nommée non bloquante (CTRL) ; correction demandée à M1 | M1 | CTRL | A_FAIRE |  |  |
| PAIE4-D5 | lohn:monat_export_geldspalten_1117 = an en prod | M6 | CTRL | FAIT | 2026-11-18T02:42:34Z | carte 901 IDENTIQUE CTRL ; err24 +16 = 0 |
| POSE-1129B | hf/1129b 1b38179e1e en prod + ses clés neuves allumées dans la même séance (R9 écran/CSS) | M6 | CTRL | EN_COURS |  |  |
| POSE-1129B2 | hf/1129b2 (FA Telefon 517bef32c0) en prod + projektierung:fa_telefon_merken an après R9 A/B | M6 | CTRL cmp 923 18aaf9072957 | FAIT | 2026-11-18T03:53:39Z | 20db504b1e prod 03:42:21Z D9Xd7aos ; clés 02-04 921-923 IDENTIQUES ; FA attend R9 |
| POSE-LOHN1118 | hf/lohn-1118 (1129b2 + e7ee barre des mois) en prod + lohn:monat_liste_lueckenlos_1118 an après R9 | M6 | CTRL | A_FAIRE |  |  |
| POSE-1129C | hf/1129c (P90, ma-b, bancs, docs) en prod + clés neuves allumées (umbenennen_plan_nachziehen, ma-b) | M6 | CTRL | A_FAIRE |  |  |
| POSE-1129D-ESLINT | train eslint PROJ c313 après 1129c, global + passe App.jsx | M6 | CTRL | A_FAIRE |  |  |
| PAIE4-RESTE | D6, nachweis_pause, B4 an en prod (une à la fois, carte CTRL, err24) | M6 | CTRL | EN_COURS |  |  |
| PAIE-G3 | groupe 3 (11 clés) an en prod, doppelzeile en dernier ; idéalement après clic ÜZ z-sa du propriétaire | M6 | CTRL | FAIT | 2026-11-18T02:46:15Z | 10 étapes 02:36-02:45Z, cartes 905-915 IDENTIQUE CTRL ; z-sa false tout du long |
| PAIE-ECRITURE | lohn:ist_schritte_schreiben_1117 + lohn:ln_versionen_marke_1117 : runbook LOHN au staging puis an | M6 | CTRL | A_FAIRE |  |  |
| MA-CLES | ma:heute_karte_lesung, ma:startpunkt_meldung_lesung, ma:startpunkt_meldung_profil : R9 compte MA de test à 390 puis an | M6 | CTRL | EN_COURS |  |  |
| VAGUES-1-4 | vagues CTRL LISTE-VAGUES-0218 : V1 affichage, V2 protection, V3 écriture (netz:app_config_wache seule en dernier), V4 envoi — R9 écran/CSS puis an | M6 | CTRL | A_FAIRE |  |  |
| PAIE4-B4-PAUSE-D6 | D6 02:28:41Z, B4 02:28:55Z, pause 02:30:43Z en prod, cartes 902-904 IDENTIQUE ; err24 +15 à faire | M6 | CTRL | EN_COURS |  |  |

## Journée 18.11
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| J18-LM01 | lohn:ln_versionen_marke_1117 = an en prod | M6 | CTRL | FAIT | 13:24:00Z | carte 957 cmp IDENTIQUE, COMPTAGE inchangé; travail/M4/pose/logs/LOTLM-journal.txt |
| J18-1129J | hf/1129j 4f6ef93bc3 en prod (DIAG 1d6c, LOHN 751b/255e, bestand b24e), index-Bog-EKi6.js | M6 | CTRL | FAIT | 15:00:30Z | travail/M4/pose/logs/HF1129J/ |
| J18-1129K | hf/1129k fa3a655cc0 en prod (FUHRPARK a237/db49/09db/e5f1/1051 ; clés fuhrpark:* AUS), index-Dqi0v-Xy.js | M6 | CTRL | FAIT | 16:04:43Z | travail/M4/pose/logs/HF1129K/ ; carte 957 6cc347a925a8 ; +5 0,203 s |
| J18-1129L | hf/1129l e27d61b295 en prod (fa3a + FUHRPARK 4f27, motif du bouton de signature), index-BolgA_75.js | M6 | CTRL | FAIT | 18:38:02Z | travail/M4/pose/logs/HF1129L/ (journal + prod-apres.json) ; cmp 957 IDENTIQUE ; +5 0,269/0,297 s ; ASM tranche 2 : 1 rouge de chrono hors lot ; CTRL CLOS 18:51:52Z |
| J18-LOTFA | fuhrpark:fahrzeug_akte = an en prod (R9 staging + état mixte, carte CTRL lotFA-1936-01) | M6 | CTRL | FAIT | 19:54:00Z | carte 958 516c6ad99518 cmp IDENTIQUE ; err24 0 ; +5 0,194/0,269 s ; travail/M4/pose/logs/LOTFA/ ; R9 travail/M6/R9-1118/R9-FUHRPARK-CLES-1118.txt |
| J18-ZB-STAGING | Zeitbefunde lecture : 150000 (bda757016af7), 150100 (acce3ee963a0), 150200 (89e5da22ac0e) posées au STAGING | M6 | CTRL | FAIT | 20:54:34Z | 150000 13:33:59Z ; 150100 14:16:54Z ; 150200 20:54:34Z ; travail/M6/R9-1118/zb/ ; REGISTRE-MIGRATIONS-SQL-DIRECT.md |
| J18-ZB-PROD | FUITE ZEITBEFUNDE OUVERTE : poser 150000 → 150100 → 150200 en prod (SQL direct, registre, functiondef), puis clé lohn:sakra_zeitbefunde_server_1118 sur minute pleine, porte MA ≤ 88 ms ET octets ≪ 442 017, +5 | M6 | CTRL | EN_COURS |  |  |
| J18-MZ-STAGING | Garde mois clos LOHN (cf82d43dca / 7d8db9f44d) : 140000, 140500, 140600 posées au STAGING ; R9-C SQL PASS ; harnais écran PASS | M6 | CTRL | FAIT | 15:33:18Z | 140500 14:05:33Z ; 140600 15:33:18Z ; travail/M6/R9-1118/R9-C-1118.txt, POSE-STAGING-140500.txt |
| J18-MZ-PROD | Garde mois clos en prod : 140000, 140500, 140600, functiondef sans pg_trigger_depth, 4 triggers, puis clé lohn:monat_zu_conf2_durchfuehrung_1118 | M6 | CTRL | EN_COURS |  |  |
| J18-ZB-SCHREIBEN-HF | HOTFIX écriture d'équipe zeitbefunde (M3 dfga, risque paie réel par le repli sans sid) : un MA ne change ni person.name, ni maId, ni ort, ni la clé d'une entrée qui n'est pas la sienne ; clé neuve AUS + bancs | LOHN | CTRL | EN_COURS |  |  |
| J18-ANTRAEGE | LOHN train suivant (m6/lohn-zug-naechster-1118, tête 6e56646971) : garde serveur state:antraege (160000, clé lohn:monat_zu_antraege_1118) + ordre Bestätigung (clé bestaetigung:erfassen_nach_conf2_1118) | LOHN | CTRL | EN_COURS |  |  |
| J18-MAID | Ticket 4 ma_id : LOHN 8ccc0fea61 (m6/lohn-sakra-zb-ma-id-1118), migration 150300 (0a3ea6632b86), clé lohn:zb_ma_id_1118 AUS : poser au staging, R9, carte | M6 | CTRL | A_FAIRE |  |  |
| J18-JOSAN-PDF | fuhrpark:protokoll_josan_formular reste AUS : corriger le pied de page de josanPdf.js (chevauchement) + protokollAnsicht lit la clé Josan avant josanPdfLaden ; puis R9 + carte | DIAG | CTRL | A_FAIRE |  |  |
| J18-LNMARKE-SURV | Surveillance lohn:ln_versionen_marke_1117 : au 1er vrai clic Lohn « supprimer une version », la marque lnAbgleichRegeln doit apparaître dans app:stammdaten, sinon AUS | M6 | CTRL | EN_COURS |  |  |
| J18-UEBERGABE | Transfert de M6 et de toutes ses fenêtres vers un autre compte (ordre du propriétaire 18.11 ≈23:00Z) | M6 | M6 (nouveau compte) ; cmp brut carte = lotFA-1936-01-CTRL | FAIT | 2026-11-18T23:30:32Z | REPRIS 23:11:15Z (rsiv/r6iy/ce4j) ; annuaire 64cab14ed8 (17 fenêtres) ; kit travail/M6/KIT-REPRISE-NOUVEAU-COMPTE.md 8c2869d95c ; prod lue 23:10:55Z 958 516c6ad99518, index-BolgA_75.js, err24 bruit |

## Train 44
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| T44.P1 | Inventaire CTRL : chaque T44.x = DÉJÀ EN PROD (preuve sha/clé) / PARTIEL / PAS FAIT, contre e27d61b295 et carte 958 516c6ad99518 (demande esuz) | CTRL | M6 | EN_COURS |  |  |
| T44.P2 | Liste des lots du 44 à embarquer : seulement des lots CONFORME CTRL (+ OUI M3 si paie), un par point restant ; les clés neuves AUS | M6 | CTRL | A_FAIRE |  |  |
| T44.P3a | Assemblage asm/t44-cand1 depuis e27d61b295 avec les lots DÉJÀ CONFORMES : chaîne mois clos cf82d43dca, c560 (c5608f7868 + 09931d76b8), M3.css b0932ff497 sans PNG ; c-eventlog 112 ; banc 2 tranches | ASM | CTRL | EN_COURS |  |  |
| T44.P3 | Assemblage asm/t44-cand2 : cand1 + les lots de la liste T44.P2 ; PNG 0, 0 trailer, banc 2 tranches | ASM | CTRL | A_FAIRE |  |  |
| T44.P4 | CTRL CONFORME sur la candidate + carte prod-attendu de chaque clé | CTRL | M6 | A_FAIRE |  |  |
| T44.P5 | Staging : migrations (SQL direct, registre) + deploy:staging + R9 390/1280 + err24 ; OUI M3 pour la paie | M6 | CTRL | A_FAIRE |  |  |
| T44.P6 | PROD du code (deploy, index noté) + migrations ; cmp carte, err24, vitesse +5 sur josan-cockpit.de | M6 | CTRL | A_FAIRE |  |  |
| T44.P7 | Allumage des clés du 44 : une par minute pleine, règle 05:33Z (lecteurs, R9, écriture 2×, vitesse AN/AUS, carte CTRL, err24, +5) | M6 | CTRL | A_FAIRE |  |  |

## Train 45
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| T45.P1 | Attribution des 5 lots du 45 : T45.1 → M6.perf ; T45.2 → M6.diag ; T45.3 → M6.a-mig + M6.diag ; T45.4 → M6.a-mig + M6.projektierung ; T45.5 → M6.a2-droits (capture au propriétaire AVANT allumage) | M6 | CTRL | EN_COURS |  |  |
| T45.P2 | Lots codés (clé AUS, banc rouge→vert, voisins) et CONFORME CTRL (+ OUI M3 si paie) | lots 45 | CTRL | A_FAIRE |  |  |
| T45.P3 | Assemblage asm/t45-cand1 sur la tête prod APRÈS le 44 ; banc 2 tranches | ASM | CTRL | A_FAIRE |  |  |
| T45.P4 | Staging + R9 + err24, puis PROD du code + migrations ; cmp, err24, +5 | M6 | CTRL | A_FAIRE |  |  |
| T45.P5 | Allumage des clés du 45, une par minute pleine (règle 05:33Z) ; T45.5 seulement après la capture vue par le propriétaire | M6 | CTRL | A_FAIRE |  |  |

## Journée 18.11
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| HF1129M | hf/1129m : Lf Abschnitt 1 (21a22ba7e3, clé projektierung:lf_abschnitt1) + fuhrpark-pdf a1bae575c4 si CONFORME ; staging + R9 390/1280 Betra inventée ; prod ; puis clé sur minute pleine | ASM puis M6 | CTRL | EN_COURS |  |  |
| HF-GEBURTSTAG | Hotfix vœu d anniversaire : plus d envoi direct d un texte fixe ; saisie préremplie d un vœu court varié (≥ 12 variantes, 3 propositions), modifiable ; clé chat:glueckwunsch_selbst_1119 ; dans hf/1129m | M6.a11y-tuto | CTRL | EN_COURS |  |  |
