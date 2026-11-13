# SUIVI PROD (M1.synchro) — mis à jour 13.11 07:55Z
États : EN COURS → RENDU → MONTÉ (37) → EN PROD → ALLUMÉ · BLOQUÉ · → 38. Fermé = EN PROD et ALLUMÉ (ou EN PROD sans interrupteur).
Base : a/train37-1113 (WAGONS.md 07:58Z : 40+ montés). GEL 08:45Z. Prod actuelle = express LN @5899d6dff3 (posée 07:40Z, EN PROD, interrupteur ln:vorbereitet_nur_auf_wunsch AUS → pas ALLUMÉ).

| fenêtre | lot | branche@tête | état | prochaine étape | heure prévue | dernier signe de vie |
|---|---|---|---|---|---|---|
| chef-37 | express LN papier | a/express-ln-papier-1113 @5899d6dff3 | EN PROD (AUS) | allumage LN | ? | 07:46Z |
| chef-37 | train 37 | a/train37-1113 | EN COURS (40+ montés) | gel, suite entière, Gate Sweep | 08:45Z | 07:46Z |
| nav37/37b/37c | passes nav | travail/nav37/FILE.md | EN COURS | passes 23, 63… avant 08:40Z | 08:40Z | 07:51Z |
| a2-modules | modules | @a84ff0137c / @7a34054e35 | MONTÉ | — | — | 07:45Z |
| a2-plan | FAUTES 01-07 | @f9e7818484 | EN COURS (passe nav 23 attendue) | RENDU avant 08:40Z sinon 38 | 08:40Z | 07:46Z |
| a2-gestes | T18 sauvegardes | m1/t18-sicherung-1113 @cb8000f4a5 | EN COURS (→ 38 déjà décidé M1 07:33Z) | 4 bis 1923 | ? | 07:46Z |
| a2-gestes | a2-gestes lot | @9300887d15 | MONTÉ | — | — | 07:46Z |
| s-rouges37 | rouges | @9c6995d749 | MONTÉ | — | — | 07:46Z |
| s-noms37 | noms37 | m2/s-noms37-1113 @b404d2c3d1 | RENDU? (nouvelle tête, était BLOQUÉ) | revue chef-37 | avant 08:45Z | 07:50Z |
| s-wagons37a | Plansperre, LN box | @588f00b69f | RENDU | montage chef-37 | avant gel | 07:50Z |
| s-wagons37b | T40, decor, km | @c73b739f6a (sans T18) | EN COURS | rejeu | avant gel | ? |
| s-droits37 | SICHT-02, lohn-05 | @6a9f4dd36f | MONTÉ ; droits-03 @18fa264373 = DEMANDE (…y4ie) | OUI M1 + numéro | ? | 07:50Z |
| s-lib37 | 01c, A2' | @30551c3e8f | MONTÉ | — | — | ? |
| s-ki37 | smart-ki | @3af1091e43 | EN COURS | suite à finir | avant gel | 06:22Z (silence?) |
| s-lohn04 | lohn-04 etc. | @3dc6c5b86a | EN COURS | suite à finir | avant gel | ? |
| s-maplan37 | maplan | @d7075a634c | MONTÉ | — | — | ? |
| s-secu37 | T24 + banc | @28120c988c | MONTÉ ; nav 49 | nav | — | 07:39Z |
| a2-durch | durch | @8c3519df77 | EN COURS | nav 492 | avant gel | ? |
| a2-partiels | partiels | @983d589c16 | MONTÉ (06 → 38) | — | — | ? |
| a2-droits | droits-01 | @9995e282a6 | MONTÉ | — | — | ? |
| a2-sql | 03-05 | @0bba6453ff | MONTÉ | — | — | ? |
| a2-ma | ma | @51a14a08dc | EN COURS | 16 nav neufs | avant gel | ? |
| a2-outils | outils | @7f9ff66278 | EN COURS (3 MAJEUR, 4 rouges) | rendre vert | avant gel | ? |
| a3-app | T4-02 | — | BLOQUÉ → 38 (…59ok) | — | — | 07:50Z |
| a3-lib / a3-sql | audit 3 | — | EN COURS | fautes | ? | ? |
| A.mig | migrations | FILE-37 v5 | EN COURS | relectures | ? | ? |
| chef-serveur-2 | relecture | — | ? | — | — | ? |
| allumage | allumages | — | EN COURS | clés classe C | ? | ? |
| ba-12 | T04 v2 | @d1b9158369 | MONTÉ | Gate Sweep chef-37 | gel | ? |
| ba-13 | uk-06/07, t06, T02 | @b7925f6002 | EN COURS | 4 bis/nav | avant gel | ? |
| ba-17 | T47/W2 FZ férié | @5c62902551 | EN COURS (nav 141/144 = ee18) | RENDU | avant gel | 07:51Z |
| ba-20 | G20, T48 v2 | @9e1c2b5e86 (monté) / @4231a7dce1 | G20 MONTÉ ; T48 EN COURS | RENDU T48 | avant gel | ? |
| ba-21 | T05/T09, T51 | @1d9eacaad1 / @7b5ec4de38 | MONTÉ | — | — | ? |
| ba-22 | T07, T10, perf b1 | — | EN COURS | RENDU | avant gel | ? |
| ba-23 | T51 | @263f5914c0 | MONTÉ | — | — | ? |
| ba-24 | T15, T22 ; file:* Dispo | @089c43b328, @d733536472 | MONTÉ ; file:* EN COURS | après 431440 | ? | ? |
| t34-a | pré-vol, pglite | — | EN COURS | — | — | ? |
(Les « ? » seront remplis par les réponses aux demandes d'état.)
