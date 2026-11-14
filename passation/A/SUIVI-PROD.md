# SUIVI PROD — repris par M4 (15:54Z, 13.11)
- Prod : coord/train-ecrans-5 @5e92b454df, bundle index-OgM5kDJN.js. err24 1 h : propre (info seulement) à 15:44Z.
- 13:50Z : josan.arbzg_tor = aus (staging puis prod, OK propriétaire).
- 15:42Z : HOTFIX KW47 (données de plan, 7 Kasten) écrit en prod.
- Prochain : train 37 (GO estimé 16:30–16:45Z), puis allumage (PROGRAMME-ALLUMAGE.md).

# SUIVI PROD (M1.synchro) — mis à jour 13.11 10:15Z
ARCHIVÉES (M1) : s-ki37, s-lohn04, s-rouges37 (08:30Z) ; s-secu37, a2-modules, ba-23, ba-20, a2-gestes, a2-outils, s-lib37, nav37c, a2-plan (jusqu'à 10:10Z). Désarchivée : a3-sql (porte A3-01). Gardées : chef-serveur-2 (perf 13:35Z), nav37, nav37b. LIBRES à archiver proposés : t34-a, a2-sql, ba-17, a2-partiels, a3-app. TRAIN 37 : a/train37-1113 @46d2722ffe (10:06Z), build 140 rc 0 ; GO visé 10:30Z ; chef du train 38 = M1.ba-24 (travail/chef-38/ENTREE-38.md). → 38 sans dérogation : smart-ki, lot 1 s-lohn04, s-wagons37b. T33 et A2-ma-07 : reverts faits dans a/train37 @c499ae7dcf (→ 38). Gardées par M1 (09:57Z) : s-lib37 (porteur A2', relectures src/lib), chef-serveur-2 (relectures serveur, classe C, perf 13:35Z). Hotfix « Quelle fehlt » chez M1 : ne pas toucher storage.js, kvEigen.js, leseFehler.js, OfflineLeiste.jsx, kvLeseRecht.js. Express n°2 lnp3 et n°3 Rechnungsausgang (M3) : OUI. ba-23 T51 @1b1f2a83c7 : chef-37 vérifie 140 assets avec t34-a.
États : EN COURS → RENDU → MONTÉ (37) → EN PROD → ALLUMÉ · BLOQUÉ · → 38. Fermé = EN PROD et ALLUMÉ (ou EN PROD sans interrupteur).
Base : a/train37-1113 (WAGONS.md 07:58Z : 40+ montés). GEL 08:45Z. Prod actuelle = express LN @5899d6dff3 (posée 07:40Z, EN PROD, interrupteur ln:vorbereitet_nur_auf_wunsch AUS → pas ALLUMÉ).

| fenêtre | lot | branche@tête | état | prochaine étape | heure prévue | dernier signe de vie |
|---|---|---|---|---|---|---|
| chef-37 | express LN papier | a/express-ln-papier-1113 @5899d6dff3 | EN PROD (AUS) | allumage LN | ? | 07:46Z |
| chef-37 | train 37 | a/train37-1113 | EN COURS (40+ montés) | gel, suite entière, Gate Sweep | 08:45Z | 07:46Z |
| nav37/37b/37c | passes nav | travail/nav37/FILE.md | EN COURS | passes 23, 63… avant 08:40Z | 08:40Z | 07:51Z |
| a2-modules | modules | @a84ff0137c / @7a34054e35 ; mineures @ebd47be25b | MONTÉ ; mineures → 38 | — | — | 08:07Z |
| a2-plan | FAUTES 01-07 | @f9e7818484 | EN COURS | RENDU à chef-37 sans attendre nav 23 (M1 07:54Z) | 08:15Z | 07:46Z |
| a2-gestes | T18 sauvegardes | m1/t18-sicherung-1113 @cb8000f4a5 | EN COURS (→ 38 déjà décidé M1 07:33Z) | 4 bis 1923 | ? | 07:46Z |
| a2-gestes | a2-gestes lot | @9300887d15 | MONTÉ | — | — | 07:46Z |
| s-rouges37 | rouges | @9c6995d749 / p086 @305194620c | MONTÉ ; ARCHIVÉE (LIBRE) | p086 en tête chez nav37/nav37b | — | 08:24Z |
| s-noms37 | noms37 | @a1cdfba2b0 | RENDU (incident navigateur n°1, liste blanche) | nav 30 chez nav37 | avant 08:45Z | 08:14Z |
| s-wagons37a | Plansperre, LN box | @588f00b69f | RENDU | montage chef-37 | avant gel | 07:50Z |
| s-wagons37b | T40, decor, km | @ca94bc5303 | → 38 (RENDU ≈09:40Z, pas de dérogation) | rejeu | 09:40Z | 08:21Z |
| s-droits37 | SICHT-02, lohn-05 | @6a9f4dd36f | MONTÉ ; droits-03 @18fa264373 = DEMANDE (…y4ie) | OUI M1 + numéro | ? | 07:50Z |
| s-lib37 | 01c, A2' | @30551c3e8f | MONTÉ | — | — | ? |
| s-ki37 | smart-ki | @3af1091e43 | → 38 ; fenêtre ARCHIVÉE (incident navigateur n°2) | — | — | 08:25Z |
| s-lohn04 | lot 1 @73b8e70f30, paie @60fd119355, C6 @a5c64b3738 | — | → 38 ; ARCHIVÉE (incident n°2) | — | — | 08:24Z |
| s-maplan37 | maplan | @d7075a634c | MONTÉ | — | — | ? |
| s-secu37 | T24 + banc | @28120c988c | MONTÉ ; nav 49 | nav | — | 07:39Z |
| a2-durch | durch | @8c3519df77 | EN COURS | nav 492 | avant gel | ? |
| a2-partiels | partiels | @983d589c16 | MONTÉ (06 → 38) | — | — | ? |
| a2-droits | droits-01 | @9995e282a6 | MONTÉ | — | — | ? |
| a2-sql | 03-05 | @0bba6453ff | MONTÉ | — | — | ? |
| a2-ma | ma | @51a14a08dc | EN COURS | 16 nav neufs | avant gel | ? |
| a2-outils | outils | fix @4a5d554c54 ; premier tour @9e10e2f557 | EN COURS (4 rouges = ee18) | RENDU chef-37 | 08:25-08:40Z | 07:55Z |
| a3-app | T4-02 → 38 ; wagon @3520804e50 | — | RENDU | montage | avant gel | 08:19Z |
| a3-lib / a3-sql | audit 3 | — | EN COURS | fautes | ? | ? |
| A.mig | migrations | FILE-37 v5 | EN COURS | relectures | ? | ? |
| chef-serveur-2 | relecture | — | ? | — | — | ? |
| allumage | allumages | — | EN COURS | clés classe C | ? | ? |
| ba-12 | T04 v2 | @d1b9158369 | MONTÉ | Gate Sweep chef-37 | gel | ? |
| ba-13 | uk-06/07, t06, T02 | @b7925f6002 | EN COURS | 4 bis/nav | avant gel | ? |
| ba-17 | T47/W2 FZ férié | @5c62902551 | EN COURS (nav 141/144 = ee18) | RENDU | avant gel | 07:51Z |
| ba-20 | G20, T48 v2 | @9e1c2b5e86 (monté) / @4231a7dce1 | G20 MONTÉ ; T48 EN COURS | RENDU T48 | avant gel | ? |
| ba-21 | T05/T09, T51 | @1d9eacaad1 / @7b5ec4de38 | MONTÉ | — | — | ? |
| ba-22 | T10 @15b3c7ea53 RENDU ; T07 @c1418bcfd5 ; T42 @5784412db8 | T10 RENDU ; T07/T42 EN COURS | RENDU T07 ; T42 ; perf b1 → 38 | 08:15-08:30Z | 07:58Z |
| ba-23 | T51 | @263f5914c0 | MONTÉ | — | — | ? |
| ba-24 | T15, T22 ; file:* Dispo | @089c43b328, @d733536472 | MONTÉ ; file:* EN COURS | après 431440 | ? | ? |
| t34-a | pré-vol, pglite | — | EN COURS | — | — | ? |
(Les « ? » seront remplis par les réponses aux demandes d'état.)

- 13.11 16:35Z : TRAIN 37 EN PROD @3bba51ba4b — index-DlNG-Nnx.js — FILE-37 v11 24/24 — err24 propre. Prochain : allumage après err24 16:50Z.

- 13.11 18:29Z : HOTFIX Quelle fehlt Dokumente EN PROD @51b741141d (index-yagW60C1.js).
- 13.11 20:08Z M4 : DÉPLOIEMENT GROUPÉ EN PROD @4c2d28014c = coord/train-ecrans-5 (index-CT8M7O1T.js, 140 assets) : hotfix CSS Leistungsnachweise + Lage + onglets Postfach @46aa3b5aad, Sakra-Kanal dans le Team bureau @8fb128851d, ArbZG GF + PAUSE client @e4e41f4698 (432660 posée 20:06Z). Staging 20:07Z (err24 1 h : 0), prod 20:07Z, 3 URL sur le nouvel index, anon 401, 0 signature.
- 13.11 20:12Z M4 : ACCORD PERMANENT DU PROPRIÉTAIRE (20:11Z, mot pour mot : « Tu as mon accord. Et pour tout, tu as mon accord. Tu auras toujours mon accord. Même pour déployer ») : M4 pose, déploie et allume sans redemander ; les garde-fous restent (staging avant prod, sondes avant/après, contrôle visuel défauts 0, paie par l app, jamais de DELETE). ALLUMAGE L1 EN PROD 20:12Z : ma:plan_nur_echter_storno = an (307), komm:anfragen_nur_mit_recht = an (326), postfach:domaenen = an (334) ; sonde avant : absentes ; après : an ×3, 416 → 419 clés ; staging déjà an. err24 prod 1 h : info seulement + les 2 refus anon de mes sondes.
- 13.11 20:22Z M4 : 326 komm:anfragen_nur_mit_recht REMISE à aus en prod à 20:22Z (allumée 20:12Z sans le rejeu sur 4c2d : sakra-team touche Team ; réserve de M1.allumage lue après coup). 307 et 334 restent an. M5 prêt (20:18Z) : transfert vague 1 en cours, 5 clones lancés.
- 13.11 21:04Z M4 : DÉPLOIEMENT n°2 EN PROD 21:03Z @46b5f01613 = coord/train-ecrans-5 (index-D2HIozVN.js, 140 assets) : hotfix perf index @af47370afa (index 437 → 143 Ko gzip), plan-update @05751add35 (P1 perte de saisie du plan), crédit de l écran de connexion @f8f6b08232. Staging 21:02Z err24 0 ; prod 3 URL, anon 401, 0 signature. e42_40 ARMÉE : staging 20:47Z (266 tables, err24 0), prod 21:01Z (setzen(true) = 266, scharf = true) ; comptage prod : 18 désactivés / 115, 0 sans profil ; retour = scharf false ; rejouer setzen(true) après la prod du 38. Jetons RENDUS : geraete-konto.js, tutorial/lauf.js, tutorial/seiten.js, schluessel.js, schreibfile.js, App.jsx l.96/1687-1688/2364. JETON rechteKatalog.js : a2-durch → s-droits37 (D3 option A) → t40e5. 12 fenêtres d origine archivées (clones chez M5).
- 13.11 21:22Z M4 : 326 komm:anfragen_nur_mit_recht RALLUMÉE en prod 21:21Z (rejeu nav37b sicht-37 28/28 sur la prod, 1 défaut mineur hors clé et préexistant) : L1 complet (307, 326, 334 = an). e42_40 : err24 prod 21:21Z propre. TRAIN 38 GELÉ @4d2b6100ca (21:13Z). JETON rechteKatalog.js → s-droits37 (D3, porte e18_01). JETON src/lib/rechte.js → M3.app37 (D15). Borne 140 : aucune hausse, lot chunk-plan au 39. M1.a3-sql (origine) archivée après PASSÉ.
- 13.11 22:32Z migration 20261113432670 posée prod (staging 22:23Z), sondes v2 vertes ; clé kraftstoff:anfrage_korrektur aus.
- 13.11 22:34Z prod = coord/train-ecrans-5 @dcbc08928a (n°3 : quelle-dokumente, tank).
- 13.11 23:27Z prod = coord/train-ecrans-5 @718cd806cf (n°4 : lohn-pause, Planungsassistent).
- 14.11 00:09Z prod = coord/train-ecrans-5 @4220f6b695 (n°5 : rech v5 AUS, Datencenter 390, lueur connexion).
- 14.11 01:04Z prod = coord/train-ecrans-5 @9af8019d5b (n°6 : rech cartes 390, lohn-pause écran).
- 14.11 01:33Z clé lohn:ohne_pause_schicht = an (staging puis prod).
- 14.11 01:49Z prod = coord/train-ecrans-5 @1c3b16b892 (n°7 : ausgabe-art) ; clé material:ausgabe_ablage_foto = an (01:50Z).
- 14.11 02:03Z prod = coord/train-ecrans-5 @41551759f5 (n°8 : rech Storno) ; clé rechnung.register_v5 = an (02:05Z).
- 14.11 03:04Z FILE-38 v2 posée en prod (24) ; 03:05Z prod = coord/train-ecrans-5 @d1566eb86a (TRAIN 38, squash).
| 14.11 03:24Z | migration 20261113433070 (D8 ①) | staging 03:23Z, prod 03:24Z | sondes v2 @038bb77873 conformes ; AUS |
| 14.11 04:04Z | n°9 : lnp3 + ArbZG | prod 04:01Z @86cba9abef index-1P4MHl57.js | 432680 staging 03:59Z, prod 04:00Z ; anon 401 ; err24 staging 0 |
| 14.11 04:44Z | migration 20261113433080 (D8 ②) | staging + prod 04:44Z | sondes v2 conformes ; AUS |
