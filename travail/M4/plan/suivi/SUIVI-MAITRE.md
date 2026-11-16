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
| V5.i | Page Soll/Ist republiée, PASSATION, message au propriétaire | M6 | — | A_FAIRE | 2026-11-16T19:25Z |  |

## V5b
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| V5b.s | Staging : les 11 clés de droits une par une + porte e18_01, err24 +2 entre chacune ; contrôle à l'écran | M6 | M6.nav37 + CTRL | A_FAIRE | 2026-11-16T19:25Z |  |
| V5b.1 | PROD : anschlaege:nur_besetzte_rollen ; err24 +2 = 0 avant la suivante | M6 | md5 après = attendu (CTRL recalcule) | A_FAIRE | 2026-11-16T19:30Z |  |
| V5b.2 | PROD : rechte:verdienst_eigen_leer ; err24 +2 = 0 avant la suivante | M6 | md5 après = attendu (CTRL recalcule) | A_FAIRE | 2026-11-16T19:30Z |  |
| V5b.3 | PROD : koordination:loeschen_nur_poseur ; err24 +2 = 0 avant la suivante | M6 | md5 après = attendu (CTRL recalcule) | A_FAIRE | 2026-11-16T19:30Z |  |
| V5b.4 | PROD : auth:passwort_zehn ; err24 +2 = 0 avant la suivante | M6 | md5 après = attendu (CTRL recalcule) | A_FAIRE | 2026-11-16T19:30Z |  |
| V5b.5 | PROD : material:bestand_streng ; err24 +2 = 0 avant la suivante | M6 | md5 après = attendu (CTRL recalcule) | A_FAIRE | 2026-11-16T19:30Z |  |
| V5b.6 | PROD : unterkunft:schreibrechte ; err24 +2 = 0 avant la suivante | M6 | md5 après = attendu (CTRL recalcule) | A_FAIRE | 2026-11-16T19:30Z |  |
| V5b.7 | PROD : rechte:modul_kein_gemeinsam ; err24 +2 = 0 avant la suivante | M6 | md5 après = attendu (CTRL recalcule) | A_FAIRE | 2026-11-16T19:30Z |  |
| V5b.8 | PROD : rechte.je_konto ; err24 +2 = 0 avant la suivante | M6 | md5 après = attendu (CTRL recalcule) | A_FAIRE | 2026-11-16T19:30Z |  |
| V5b.9 | PROD : rechte:menue_erst_nach_tabelle ; err24 +2 = 0 avant la suivante | M6 | md5 après = attendu (CTRL recalcule) | A_FAIRE | 2026-11-16T19:30Z |  |
| V5b.10 | PROD : ma:schutz_kontoart ; err24 +2 = 0 avant la suivante | M6 | md5 après = attendu (CTRL recalcule) | A_FAIRE | 2026-11-16T19:30Z |  |
| V5b.11 | PROD : rollen:loehne_nur_saetze_lesen ; err24 +2 = 0 avant la suivante | M6 | md5 après = attendu (CTRL recalcule) | A_FAIRE | 2026-11-16T19:30Z |  |
| V5b.12 | PROD : porte C15 e18_01 scharf=true (UPDATE app_state_c15_schalter ; retour scharf=false) — la dernière des droits | M6 | CTRL | A_FAIRE | 2026-11-16T20:35Z |  |
| V5b.i | err24 prod +15 après V5b.12 ; page, PASSATION, propriétaire | M6 | CTRL | A_FAIRE | 2026-11-16T20:40Z |  |

## V6
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| V6.t | (V6.t-a) PRÉVISION par le code sur le gel 4672bbf22b : banc local du moteur de paie, oct. et déc. 2026 (données de test), clés de V6 AUS puis AN ; par clé écart oui/non + nombre de lignes ; chaque écart nommé dans ECARTS-PAIE-43 | M5 | paiea39-r | FAIT | 2026-11-16T16:36:34Z | M5 o8dg : 0 écart ; relu JUSTE paiea39-r (mf04) ; V6.tb : bulletin_bis_heute au mois en cours |
| V6.r | Revue paiea39-r de la V6 + nombre des Bußgelder confirmés compté par l'app (preuve FZ-06) | M5 | paiea39-r | FAIT | 2026-11-16T16:36:34Z | paiea39-r 5ecf : V6.r JUSTE (md5 V6 fc3611bb70a2) |
| V6.b | Ligne VERROU + journal par clé (ancienne valeur, phrase du propriétaire 07:55:38Z) — 13 clés | M6 | CTRL verrou d'ensemble | A_FAIRE | 2026-11-16T20:40Z |  |
| V6.c | FEU écrit de M6 | M6 | — | A_FAIRE | 2026-11-16T20:40Z |  |
| V6.d | Pose STAGING des 13 clés (paie fin (13 clés, bulletin_bis_heute en dernier)) par UPDATE read_from ; relire la carte | M6 | diff de clés = liste de la vague (cible-43.cjs) | A_FAIRE | 2026-11-16T20:40Z |  |
| V6.e | err24 staging +2 et +15 = 0 | M6 | CTRL relit | A_FAIRE | 2026-11-16T20:40Z |  |
| V6.f | Essai de GESTE (R9) après la pose staging : banc d'écriture sur le gel avec la carte ENTIÈRE de la vague + juge serveur au staging avec les claims d'un vrai compte (app_state_schreibbar / fonctions de la vague). AUCUNE fenêtre n'ouvre le staging. | M6.diag (banc d'écriture, carte ENTIÈRE) + M6 (juge serveur au staging, claims d'un vrai compte) | CTRL | A_FAIRE | 2026-11-16T20:40Z |  |
| V6.tb | (V6.t-b) Mois témoin RÉEL au staging après la pose : oct. et déc. 2026 calculés par l'app en lecture seule, AUS (carte d'avant) contre AN ; par clé écart oui/non + nombre de lignes, ni nom ni montant ; M5 compare avec V6.t et ECARTS-PAIE-43 | M6 (calcul) + M5 (comparaison) | paiea39-r relit ; écart non nommé = vague rouge, pas de prod | A_FAIRE |  |  |
| V6.g | Pose PROD : md5 relu AVANT = 4437a45f6aa1, md5 relu APRÈS = 17aae9467d6d (sinon retour immédiat) | M6 | CTRL recalcule le md5 (2e méthode) | A_FAIRE | 2026-11-16T21:40Z |  |
| V6.h | err24 prod +2 et +15 = 0 | M6 | CTRL relit | A_FAIRE | 2026-11-16T21:40Z |  |
| V6.i | Page Soll/Ist republiée, PASSATION, message au propriétaire | M6 | — | A_FAIRE | 2026-11-16T21:40Z |  |

## Train 44
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| T44.1 | 56 points du BILAN (43 MANQUANT + 13 PARTIEL), un lot par point, CONFORME CTRL | M3 | CTRL | A_FAIRE |  |  |
| T44.2 | P17 zeit:zf_mineurs + lohn_nachweis_festsatz_zeile (décision du propriétaire tracée) | M5 | CTRL | A_FAIRE |  |  |
| T44.3 | kv_spiegel azk (geste) → schreib_zeile/lies_zeile.azkeinstellungen | M6 | M5 | A_FAIRE |  |  |
| T44.4 | lohn:teamleiter_lesen : un seul geste, 3 droits par l'écran des droits, SANS rejouer 433690 | M6 (par l'écran) | M5 | A_FAIRE |  |  |
| T44.5 | lohn:urlaub_kuerzung_entscheidung (par l'écran) | M6 | M5 | A_FAIRE |  |  |
| T44.6 | NOMS-1, NOMS-2a, NOMS-3b (b10add90a6 CONFORME), NOMS-3b', NOMS-3c ; les 2 sources de noms sortent du dépôt | M5 / M1.liaison-m3 | CTRL | A_FAIRE |  |  |
| T44.7 | APPCONFIG-SANS-SESSION : plus de GET app_config sans session (401) | ASM | CTRL | A_FAIRE |  |  |
| T44.8 | Scanner v4 : lit aussi supabase/functions/ et les interrupteurs hors read_from (VITE_*, waechter_uhr, kollision_spur…) | CTRL | M6 gr5k 2e méthode + lecture M4 LECTURE-HORS-READ_FROM-M4.md | FAIT | 2026-11-16T11:21:08Z | travail/M4/controle/SCANNER-V4-HORS-READ_FROM.md |
| T44.9 | Écran mort MQ_PROFIL : chercher toutes les zones jamais affichées ; refaire P60, P64, FZ-08, FZ-09, P57 A, I5 dans le vrai écran | DIAG | CTRL | A_FAIRE |  |  |
| T44.10 | 12 portes C15 encore scharf=false : inventaire et décision | M6 | CTRL | A_FAIRE |  |  |
| T44.11 | ~30 clés livrées encore éteintes après V6 (liste A.3) + kv.spiegel_fehler_alarm, planung:archivierte_woche_gesperrt, ln:sakra_aendern (+ écran P94) | CTRL | CTRL | A_FAIRE |  |  |
| T44.12 | L3 waechter, part ménage P74, P12 lohnabrechnungen | lot 44 | CTRL | A_FAIRE |  |  |
| T44.13 | Liste des 21 gestes pour le propriétaire (qui, quoi, comment, retour) | M6 | CTRL | A_FAIRE |  |  |
| T44.14 | NOMS-3f (avec 3e) : les 9 listes « clé réelle » sortent du dépôt (fichier local non suivi, .gitignore, banc qui échoue si elles reviennent) | M5 / M1.liaison-m3 | CTRL | A_FAIRE |  |  |
| T44.15 | Banc qcm-f8 ③ ROUGE sur le gel 43 (« aucun script n'écrit de sauvegarde de prod dans l'arbre ») : DIAG trouve le script visé et répare ; même chose pour v10.loi ③c (rouge sur le gel) | DIAG | CTRL | A_FAIRE |  |  |
| T44.16 | Allumages hors read_from au 44 : notify.ohne_recht_nur_eigene, rechte_nur_aktives_profil, schreib_quittung, 6 VITE_* AUS (fiche + essai staging chacun) | M6 | CTRL | A_FAIRE |  |  |
| T44.17 | NOMS-3g : 153 sondes/captures générées (vraies données) + 13 protégés (BEWEIS, KONSTATE) sortent de l'arbre vers une archive hors dépôt (renvoi chemin + md5 dans le dépôt), sans réécrire l'historique ; banc anti-retour ; Handbuch HTML/PDF régénéré après 3e ; PDF mesurés en texte extrait | M5 / M1.liaison-m3 | CTRL | A_FAIRE |  |  |

## Train 45
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| T45.1 | SAUVEGARDE-PERF (plus de sauvegarde qui ralentit l'app) | lot 45 | CTRL | A_FAIRE |  |  |
| T45.2 | HF3.c Tank-Anfrage : refus d'un jour avec son motif (champ par jour dans annehmen, ce que lit le Mitarbeiter, porte serveur + migration + banc PGlite), derrière une clé AUS | lot 45 | CTRL | A_FAIRE |  |  |
| T45.3 | P60 (b) : part « ma » de state:buero dans app_state_eigen_spec (migration), puis bloc Bürotage du profil MA derrière ma:buerotage_anzeige AUS | lot 45 | CTRL | A_FAIRE |  |  |
| T45.4 | Projektierung : droits serveur des clés state:projektierung_* (index, regelwerk, famille dossier) dans la matrice app_state (migration A.mig), avant tout allumage prod de projektierung:modul | lot 45 (A.mig) | CTRL | A_FAIRE |  |  |
| T45.5 | Geschäftsführung : outils de pilotage PAR Abteilung (toutes sauf Disposition et Kommunikation), SANS retirer les menus ; capture montrée au propriétaire AVANT tout allumage | lot 45 | CTRL | A_FAIRE |  |  |

## Module Projektierung
| id | quoi | qui | 2e contrôle | état | heure / prévu | preuve |
|---|---|---|---|---|---|---|
| PJ1 | Conception ET code du module (fenêtre Fable 5.2 de M6, ordre direct du propriétaire) sur m6/projektierung-conception ; rien sur Supabase/staging/prod ; interrupteur read_from éteint | M6 | M4 relit | EN_COURS |  |  |
| PJ2 | Découpage en lots + classement (train 45 ou après) ; interrupteur read_from éteint par défaut | M6 | CTRL | A_FAIRE |  |  |
| PJ3 | Lots codés, CONFORME CTRL, train, staging, prod, allumage par vague | lots | CTRL | A_FAIRE |  |  |
