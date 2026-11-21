# File de nuit 21.11 — tenue par M6 (ordre de passage)

| # | lot | tête | genre | état |
|---|---|---|---|---|
| 1 | T45.5 GF par Abteilung | m6/t45-5-gf-abteilung-1120 @3858760959 | app + migration 191000 | EN PROD 00:29:01Z (Ccg612Db) ; +5 en cours ; clé AUS |
| 2 | L3 Wächter-Uhr | m6/l3-waechter-uhr-1120 @fc7d8170ae | migration 20261120233000 | suite entière en cours (M6 1-2, ASM 3-4, Proj 5-6, CTRL 7-8) |
| 3 | 2 clés ob01 (konto_verwaist, miete_ende_projekt) | — (prod read_from) | interrupteurs | EN PROD 00:49:00Z, carte 1021 abe497730558 ; lesefehler RETIRÉE (inerte) |
| 4 | CONF2-1 Bestätigung hors position | m8/nuit-conf2-1-1121 (à venir) | app, PAIE (M3 pz6c/aqdm) | en codage chez M8.conf2 ; passe SEUL |
| 5 | schaden-fg-fahrer | m8/nuit-schaden-fg-fahrer-1121 @0cc6512497 (arbre 21ca2c173805) | client + migration 20261121000100 | rendu ; garde conducteur+passager PROUVÉE 27/27 (vvs1) ; migration AVANT le client ; SEUL |
| 6 | material-nichterhalten | m8/nuit-material-nichterhalten-1121 @e467cc4555 | app, App.jsx 2+/2− | rendu ; nouvelle tête (instant au jugement) attendue ; SEUL |
| 7 | chat-ruecknahme-glocke | m8/nuit-chat-ruecknahme-glocke-1121 @4bd82a5c31 | app | rendu ; banc hors ligne attendu ; train d'app |
| 8 | uk-glocke-datum | m8/nuit-uk-glocke-datum-1121 @b7d5f36118 | app (texte de cloches) | rendu ; train d'app |
| 9 | verbandbuch-tag | m8/nuit-verbandbuch-tag-1121 @b4a4e47f60 | app (1 ligne, PDF) | rendu ; train d'app |
| 10 | vw17-lesefehler | m8/nuit-vw17-… (à venir) | app | règle du miroir décidée ; en codage |
| 11 | css-m-treffpunkt | m8/nuit-css-m-treffpunkt-1121 @c9d58db8eb | CSS 1 ligne (maPlanFein.js) | rendu ; train d'app |
| 12 | nachtrag-glocken | m8/nuit-nachtrag-glocken-1121 @5c52a5b983 | app 1 ligne | rendu ; banc hors ligne attendu ; train d'app |
| 13 | css-d-plan-ist-gold (train App.jsx 13+14 ACCEPTÉ CTRL 04lj) | m8/nuit-css-d-plan-ist-gold-1121 @33c3c5467d (arbre 9bd71131acbc) | app, App.jsx 1+/1− l.11774 (couleur) | rendu (pveb) ; SEUL (App.jsx) sauf avis CTRL ; fusion avec L3 et 14 propre |
| 14 | uk-datum-reste | m8/nuit-uk-datum-reste-1121 @6ac87f8270 (arbre 9bd72ddd330e) | app, App.jsx 1+/1− l.20167 + repository.js | rendu (lcv6) ; SEUL (App.jsx) sauf avis CTRL ; LAUF 4 jouée ; fusion avec 8 et 12 propre |
| 15 | DURCH-1 constat sur position périmée | m8/nuit-conf2-rouges-1121 @d3ebb8649e (banc rouge seul) | app, PAIE | décidé : APRÈS CONF2-1, SEUL, OUI M3 ; mesure anwesen/ist/psaq d'abord |
| 16 | ersetzt-hinweis (affichage remplacement d'un confirmé) | à venir | app, App.jsx, clé neuve planung:ersetzt_hinweis_1121 AUS | OUI M6 ; captures pour le propriétaire avant allumage ; SEUL |
| 17 | css-m-chatname | m8/nuit-css-m-chatname-1121 @b26c4f3315 (arbre dbd8006ea14c) | CSS 1 ligne komm12-ma-premium.css | rendu (6j6d) ; train CSS |
| 18 | CONF2-3 confirmation qui revit | m8/nuit-conf2-rouges-1121 @73f2e78aa0 (banc rouge seul) | app, Bestätigung | APRÈS CONF2-1, SEUL, OUI M3 ; fréquence à mesurer |
| 19 | ANWESEN-1 garde présence = occupant | à venir | app, PAIE | APRÈS CONF2-1, SEUL, OUI M3 |
| T | train des bancs : p084-05 | m8/nuit-p084-05-1121 @eec4a46546 | banc seul | CTRL CONFORME sur le fond (07y3) |

NOUVELLE BASE depuis 00:29Z : 3858760959 (T45.5). Train d'app : conditions CTRL aotf (a)-(j) ; revue de code CTRL de chaque lot AVANT l'entrée.

APRÈS (pas cette nuit) : netz:app_config_wache — en dernier, SEULE, après 4 passes de staging (34ce).
MESURE (egyd) : novembre anwesen/ist/psaq = 0 hors position.
