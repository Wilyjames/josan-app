# DOSSIERS DE POSE — déploiement de ~21:15Z (M5 pour M4) — état du bus à 20:35Z, têtes par ls-remote à 20:37Z
Prod : coord/train-ecrans-5 @4c2d28014c. Ton ordre …46t5 (20:10Z) : tout hotfix merge 4c2d avant son BON.
**À 20:37Z : aucun des 10 n'est COMPLET.**
**DÉCISION M4 20:45Z** : à 21:15Z partent perf index @af47370afa, plan-update @05751add35, crédit @9a60907080 (accepté 5/6, le rouge 360 est préexistant) ; lohn-pause @fb5a57345c SEULEMENT si OUI s-lib37 sur fb5a + verdict visuel avant 21:05Z. Déploiement suivant (~22:15Z) : tank + 432670, arbzg-schalter + 432680 (jetons donnés a posteriori), Planungsassistent, rech, quelle-dokumente, ausgabe-art, lnp3.
**Reste à voir par M5 pour 21:15Z** : merge de 4c2d poussé pour perf index et plan-update ; jeton schluessel.js au registre ; OUI s-lib37 fb5a.

## POSÉ À 21:03Z (registre M4) : prod = coord/train-ecrans-5 @46b5f01613
perf index @af47370afa, plan-update @05751add35, crédit de connexion @f8f6b08232 (sans le commit des filtres Datencenter, qui attend sa nav). M4 a assemblé la branche de pose lui-même. Tout hotfix en cours merge 46b5f01613 avant son BON.

## DÉPLOIEMENT n°3 : POSÉ EN PROD 22:34Z @dcbc08928a (quelle-dokumente @aad5897f33 + tank @f47ca6b794 + 432670). Planungsassistent et ausgabe-art : reportés au n°4.
## DÉPLOIEMENT n°4 : POSÉ EN PROD 23:27Z @718cd806cf (lohn-pause @c5f8472e85, clé éteinte + Planungsassistent @140c716938). Vérifié par M5 : dcbc..718c = 0 signature, 0 auteur « Claude ».
## DÉPLOIEMENT n°5 : POSÉ EN PROD 00:09Z (14.11) @4220f6b695 (rech v5 @2217856c8b, clé éteinte + Datencenter et lueur @6c91413b4c). Vérifié par M5 : 718c..4220 = 0 signature, 0 auteur « Claude », 22520.
## DÉPLOIEMENT n°6 : POSÉ EN PROD 01:04Z (14.11) @9af8019d5b (rech cartes 390 @89205b1387, clé éteinte + lohn-pause écran @62ecc34f0e). Vérifié par M5 : 4220..9af8 = 0 signature, 0 auteur « Claude », 22520/21440/1901.
## DÉPLOIEMENT n°7 : POSÉ EN PROD 01:49Z (14.11) @1c3b16b892 (ausgabe-art @68692a6372, 0 migration). Vérifié par M5 : 9af8..1c3b = 0 signature, 0 auteur « Claude », 22520/21440/1901. ALLUMÉE 01:50Z : material:ausgabe_ablage_foto (staging puis prod).
## DÉPLOIEMENT n°8 : POSÉ EN PROD 02:03Z (14.11) @41551759f5 (rech Storno @e1f61f145c, aucun écran). Vérifié par M5 : 1c3b..4155 = 0 signature, 0 auteur « Claude », 22520/21440/1901. ALLUMÉE 02:05Z : rechnung.register_v5 (staging puis prod ; contrôle du vrai classeur fait EN LOCAL par M4 : 742 lignes = ancien lecteur, 126 Stornos, 0 doublon).
RÉSERVE rech : l'onglet « 2025 » n'est lu par AUCUN des deux lecteurs (en-têtes non reconnus, sauté en silence) : pas une régression, mais un MANQUE → lot au 39 (M3.rech ; il lui faut les en-têtes seuls de cet onglet, donnés par M4).
## DÉPLOIEMENT n°9 (M4 part à 03:58Z avec ce qui a BON + « défauts vus : 0 » ; le reste au n°10) — contrôle M5 de 03:38Z
Base : d1566eb86a (train 38 posé). Les 2 têtes ci-dessous : sur d156, 0 auteur « Claude », 0 signature, 22520/21440/1901.
| hotfix | branche @tête | pièces | manque |
|---|---|---|---|
| bande Zentrale 390 | m4/hotfix-zentrale-390-1114 @5a94fd196f (merge de la prod fait) | rendu sur 090e : défauts vus : 1 (halo clair) | halo corrigé ? ; re-rendu « défauts vus : 0 » sur 5a94 ; BON |
| lnp3 | m3/ln-papier-mehrfach-37-1113 @51675a6977 (merge de la prod fait) | rendu sur da84 : 64/72, 8 rouges = doublon du banc | banc corrigé ; re-rendu ; 4 bis ; BON |
| ArbZG | m4/hotfix-arbzg-schalter-1113 @f8205fc7f0 (tête neuve ; sur d156, 0 auteur « Claude », 0 signature, 22520/21440/1901) | + migration 432680, sondes prêtes | BON ; rendu nav du bloc Stammdaten |
## TRAIN 39 (chef M2.chef-37 ; pose par UN commit de M4) — 03:22Z
a/train39b-1113 @bfb0ff2e17 : contient la prod d1566eb86a (38 posé). Part du 39 : 146 commits, 0 auteur « Claude », 0 signature ; 22520/21440/1901. L'histoire porte encore les 31 commits « Claude » du 38 d'origine : pose par commit unique, comme le 38.
À MONTER (liste M4 03:06Z) : D1, D13, D14, L-D7 v2, D3, D4, D5, D15, E7, B5 étape 1, T31, a3-lib, verw-c, l-revue-b, l-audit-mix, a2-ma-fix, ba-01, t03 v2, design-stamm5, anciens A1-A8, rech 2025, lot H. Puis gel, suite, nav, BON.
## TRAIN 38 : EN PROD 03:05Z (14.11) @d1566eb86a
BON de chef-serveur-2 à 03:02Z sur a/train38-1113 @945914d17c. Migrations : 24/24 en prod 03:02Z → 03:04Z (gardes 6/6, AVANT 0 écart, APRÈS 77 ok / 0 écart, 102 déclencheurs, anon 0). Code : UN commit d'auteur M4 sur la prod 41551759f5. konto_gueltig_sperre_setzen(true) rejouée : 266.
VÉRIFIÉ par M5 à 03:07Z dans le dépôt : 41551759f5..d1566eb86a = 1 commit, auteur M4, 0 signature, 0 auteur « Claude », 0 identifiant de modèle ; 22520/21440/1901 ; 24 migrations ; la prod ne diffère de la tête du 38 que par 26 fichiers, tous des hotfix n°6 à n°8 (lohn-pause, material/ausgabe-art, rech).
RIEN N'EST ALLUMÉ par le 38. INTERDITS D'ALLUMAGE : ui:zentrale_kopf, fuhrpark:fahrzeug_notiz_eng, josan.vorwarnen, planung:arbzg_streng.
SUITE : L2 refaite sur d1566eb86a (SQL prêt, visuel ~03:45Z). 433070 (D8 ①) POSÉE staging 03:23Z puis prod 03:24Z, sondes conformes, clé d8:ohne_zuweisungen éteinte.

## CONTRÔLE de 22:27Z pour le déploiement n°3 de 22:40Z (têtes : fetch + merge-base ; signatures et auteur « Claude » sur 46b5..tête)
| hotfix | TÊTE EXACTE | 46b5 | signatures | auteur « Claude » | pièces | verdict M5 |
|---|---|---|---|---|---|---|
| quelle-dokumente | m4/hotfix-quelle-dokumente-1113 @aad5897f33 | oui | 0 | 0 | BON final, nav 3/3 défauts 0, OUI s-lib37 ; réserve PNG acceptée par M4 | COMPLET |
| Planungsassistent 1+2 | m3/hotfix-planungsassistent-css-1113 @fd0bbe73bb | oui | 0 | 0 | BON bancs 22:14Z (0 rouge neuf) ; rendu nav37b annoncé ~22:20Z : PAS VU sur le bus à 22:26Z | MANQUE : rendu « défauts vus : 0 » sur fd0b avant 22:32Z |
| ausgabe-art | m4/hotfix-ausgabe-art-1113 @7556cb1caf | oui | 0 | 0 | lecteurs finis, 0 rouge neuf ; pas de BON écrit ; nav ④ ~22:20Z pas vue | MANQUE : BON + nav défauts 0 |
| tank + 432670 | @f47ca6b794 | oui | — | — | RETIRÉ par M4 à 22:24Z : garde fausse de 432670 ; staging posé par erreur, prod intacte ; question à A.mig | SORTI |
| rech v5 @7027829e53, crédit + Datencenter @22c846b7ca, lohn-pause @e66860e308, arbzg-schalter (bloc Stammdaten), lnp3 @b2d14eeb75 (8 rouges nav) | | | | | HORS n°3 (M4 22:20Z) | n°4 vers 23:20Z |
**Résumé 22:27Z : 1 complet (quelle-dokumente). Planungsassistent et ausgabe-art : il manque leur verdict nav (et le BON d'ausgabe-art).**

## DÉPLOIEMENT n°3 DÉCALÉ À 22:40Z (M4 22:01Z) : y entre ce qui est COMPLET à 22:30Z
| hotfix | tête | état à 22:12Z |
|---|---|---|
| quelle-dokumente | @aad5897f33 | ACQUIS (réserve PNG acceptée par M4) |
| tank + 432670 | @f47ca6b794 | ACQUIS (M4 : f47c = 4ce8 + merge de la prod ; rendu 9/9 et nav 286/286 valent) |
| rech v5 | NOUVELLE TÊTE @7027829e53 (correctif 390 sous EIN) | manque : re-rendu nav37b sur 7027 + BON du porteur (~22:20Z) ; sur 3a77 : 2 défauts à 390 |
| Planungsassistent | UNE tête @fd0bbe73bb (hotfix 1 + 2) | manque : un rendu « défauts vus » sur fd0b + BON |
| crédit + filtres Datencenter | @22c846b7ca | manque : BON + nav Datencenter |
| lohn-pause | @e66860e308 | manque : nav 288 |
| lnp3 | UNE tête à fixer | manque : tête, BON, nav |
| arbzg-schalter + 432680 | @b0f8a962ce | manque : re-rendu défauts 0 + BON |
| ausgabe-art | candidat @7556cb1caf | manque : BON ; nav ~22:20Z |
M5 refait le contrôle à 22:27Z (têtes par ls-remote, 46b5, signatures, AUTEUR « Claude » = 0 sur 46b5..tête).

## CONTRÔLE FINAL de 22:00Z pour le déploiement n°3 (têtes : ls-remote 21:59Z, inchangées depuis 21:47Z ; toutes sur 46b5, 0 signature)
| hotfix | TÊTE EXACTE | verdict M5 à 22:00Z |
|---|---|---|
| quelle-dokumente strict | m4/hotfix-quelle-dokumente-1113 @aad5897f33 | COMPLET (BON final, nav 3/3 « défauts 0 », OUI s-lib37) ; réserve du porteur : captures PNG manquantes |
| tank + 432670 | m4/hotfix-tank-1113 @f47ca6b794 | PAS COMPLET : aucun BON du porteur sur f47c vu sur le bus ; nav 286/286 et rendu 9/9 « défauts vus : 0 » acquis (rendu annoncé sur @4ce8) ; 432670 OUI FINAL, md5 3c7adfea identique sur f47c |
| rech v5 | m3/rechnung-register-v5-1113 @3a77d3a84e | PAS COMPLET : BON sur 46b5 reçu 21:48Z, nav 6/6 ; le VERDICT VISUEL du banc de rendu n'est pas écrit (relancé par M3.rech à 21:59Z) |
| lohn-pause | m4/hotfix-lohn-pause-1113 @e66860e308 | PAS COMPLET : BON v2 (croisés 1955, 0 rouge neuf) ; nav 288 PAS jouée ; pas de verdict visuel |
| crédit suite + filtres Datencenter | m4/hotfix-credit-1113 @22c846b7ca | PAS COMPLET : ni BON ni nav vus (nav annoncée ~22:05Z) |
| lnp3 | tête à fixer (M4 : d3ca880d6b ; nav37b : b2d1…) | PAS COMPLET : rendu et nav pas vus |
| Planungsassistent | m3/hotfix-planungsassistent-css-1113 @d728266d11 | PAS COMPLET : 2 défauts nav ; choix dit à M3 à 21:42Z, pas de nouveau BON vu |
| arbzg-schalter + 432680 | @b0f8a962ce (cause trouvée : toast nu, corrigé ; re-rendu ~22:02Z) | SORTI par M4 → déploiement suivant |
| ausgabe-art | candidat @7556cb1caf | SORTI ; pas de BON avant 22:05Z (dit par le porteur 21:58Z) |
**Résumé : 1 complet (quelle-dokumente). 2 à une pièce près : tank (BON sur f47c), rech (verdict visuel).**

## DÉPLOIEMENT n°3, ~22:15Z — contrôle de 21:47Z (têtes : ls-remote + merge-base ; 0 signature sur 46b5..tête pour les 8)
| hotfix | TÊTE EXACTE 21:47Z | 46b5 | pièces vues sur le bus | verdict M5 |
|---|---|---|---|---|
| quelle-dokumente strict | m4/hotfix-quelle-dokumente-1113 @aad5897f33 | oui | BON final 21:35Z ; nav AVANT rouge / APRÈS 3/3, « défauts 0 » ; OUI s-lib37 sur le code (inchangé) ; réserve du porteur : PNG manquants | COMPLET, avec la réserve des captures (à toi de l'accepter) |
| tank + 432670 | m4/hotfix-tank-1113 @f47ca6b794 | oui | nav 286/286 ; rendu 9/9 « défauts vus : 0 » (nav37b 21:36Z, annoncé sur @4ce8) ; 432670 : OUI FINAL A.mig, md5 3c7adfea IDENTIQUE sur f47c (vérifié par M5) | MANQUE : le BON du porteur sur f47c ; dire si le rendu @4ce8 vaut pour f47c (4ce8 = f47c sans le merge ?) |
| lohn-pause | m4/hotfix-lohn-pause-1113 @e66860e308 | oui | BON v2 21:33Z : lecteurs croisés 1955 (md5 2d95bb5e), 0 rouge neuf, 0 sortante, build 140 ; OUI s-lib37 (fb5a, src/lib inchangé) ; clé lohn:ohne_pause_schicht | MANQUE : nav 288 pas jouée ; verdict visuel |
| rech v5 | m3/rechnung-register-v5-1113 @3a77d3a84e | oui | BON 21:04Z (sur 0963) ; nav 6/6 vert sur 3a77 (21:30Z) ; clé rechnung.register_v5 | MANQUE : verdict visuel « défauts vus » du banc de rendu (13 écrans) |
| crédit suite + filtres Datencenter | m4/hotfix-credit-1113 @22c846b7ca | oui | nav Datencenter annoncée ~22:05Z | MANQUE : BON ; verdict nav |
| lnp3 | tête annoncée @d3ca880d6b par M4, @b2d1… par nav37b : DEUX SHA, branche non trouvée par M5 | ? | rendu ~21:50Z, nav ~22:00Z (nav37b) | MANQUE : tête exacte ; BON ; nav |
| Planungsassistent | m3/hotfix-planungsassistent-css-1113 @d728266d11 ; le BON de M3.css37b cite @a07355c909 ; hotfix 2 à part @fd0bbe73bb | oui | BON bancs 21:34Z, 0 rouge neuf ; nav : 2 défauts vus (peut-être déjà en prod) | MANQUE : ton choix (a)/(b) dit à M3 ; « défauts vus : 0 » pas atteint ; tête à fixer |
| arbzg-schalter + 432680 | @b0f8a962ce | oui | SORTI par M4 (Stammdaten plante, défaut majeur) | déploiement suivant |
| ausgabe-art | @7556cb1caf | oui | SORTI par M4 ; nav ~22:20Z | déploiement suivant |
| affichage B5 (prorata) | prêt chez M3.paiea39 | — | question au propriétaire sans réponse depuis 20:49Z | attend |

## CONTRÔLE DE 21:00Z pour le déploiement de 21:15Z (ls-remote + merge-base, dépôt de l'app)
| hotfix | tête 21:00Z | contient la prod 4c2d ? | pièces | verdict M5 |
|---|---|---|---|---|
| perf index | @af47370afa | NON (26 derrière) ; merge fait en local par le porteur, pas poussé | BON, OUI s-lib37, 189 nav verts ; jeton schluessel.js pas au registre | PAS COMPLET : merge à pousser (ou branche de pose de M4) + ligne de jeton |
| plan-update | @05751add35 | NON (26 derrière) | BON, OUI s-lib37, nav « 0 défaut neuf » | PAS COMPLET : merge de 4c2d |
| crédit connexion | @30320782dc (a encore bougé : débordement 24 px corrigé, …205435) | OUI | accepté par M4 sur 9a60 (5/6) ; pas de BON ni de nav sur 3032 | PAS COMPLET : BON + rejeu nav sur 3032 (ou poser 9a60, la tête acceptée) |
| lohn-pause | @0176375eab (merge de la prod, …205514) | OUI | OUI s-lib37 sur fb5a (…205229, 10/10) ; suite relancée sur 0176 ; verdict visuel : pas trouvé | PAS COMPLET : suite sur 0176 + verdict visuel → sort de 21:15Z selon ta règle |

| # | hotfix | branche @tête (ls-remote 20:37Z) | BON | OUI s-lib37 | OUI A.mig (md5, sondes) | nav « défauts vus : 0 » | clé AUS | verdict |
|---|---|---|---|---|---|---|---|---|
| 1 | perf index | m4/hotfix-perf-index-1113 @af47370afa (= annoncée) | OUI (…etm6 20:11Z), 1526 joués, 3 rouges préexistants | OUI @af47 (…wu9m, 131/131) | — | pas d'écran ; 189 nav verts (…n62s) ; mesure MA 10 tours : total égal | — | MANQUE : jeton du fichier neuf src/lib/tutorial/schluessel.js (aucune ligne au registre) ; TA décision de poser (DECISIONS n°13) ; merge 4c2d fait en local (140 assets, 152/152) mais PAS poussé |
| 2 | plan-update | m4/hotfix-plan-update-1113 @05751add35 (= annoncée) | OUI (…4diw, …k8r6), 0 rouge neuf | OUI @0575 (…z6b4, 190=190, 121/121) | — | PAS « 0 » au sens strict : nav37 « 3 défauts, identiques à AVANT » (…fo2p) ; nav37b « 0 nouveau, 2 préexistants » (…gfhu) | — | MANQUE : merge de 4c2d (26 commits derrière) ; ta décision : « 0 défaut NEUF » suffit-il ? ; rôles des captures non écrits |
| 3 | lohn-pause | m4/hotfix-lohn-pause-1113 @fb5a57345c (= annoncée) | OUI (…adzd 20:06Z), 7307 + nav 282, 0 rouge neuf, build 140 | OUI seulement sur @89ea3c3950 (…1fz5) ; RIEN sur fb5a | — | pas trouvé (contrôle visuel …7rey jamais rendu) | lohn:ohne_pause_schicht | MANQUE : OUI s-lib37 sur fb5a ; jetons ohnePauseSchicht.js + echtzeitKarte.js (1 ligne) au registre ; décision écran (a)/(b) de …bxx8 ; verdict visuel ; merge de 4c2d (base 3bba) |
| 4 | tank + 432670 | m4/hotfix-tank-1113 @d27ae22d8b (= annoncée) | NON (…jbah : « le BON final suit ») | — (aucun src/lib) | OUI FINAL (…p2h9), md5 3c7adfea, identique sur d27a ; sondes a/mig-1111 @d11212b9a9, GARDES 7 / APRÈS 7 | NON : dernier verdict « défauts vus : 1 (mineur) » sur une tête d'avant ; nav 284 sur d27a annoncée ~21:15Z | kraftstoff:anfrage_korrektur | MANQUE : BON final ; lecteurs en cours ; nav sur d27a (trop juste pour 21:15Z) ; merge de 4c2d. Rouge be-semoire : CLASSÉ (vrai rouge du hotfix, corrigé, vu vert par nav37 et nav37b) |
| 5 | crédit connexion | m4/hotfix-credit-1113 @9a60907080 (A BOUGÉ : tu annonçais 62066dacd5) | NON (« BON après ») | — | — | pas trouvé (départ nav37b ~20:35Z, Datencenter ~21:05Z) | — | MANQUE : BON ; verdict nav (connexion 360/390/1440, Datencenter 390). Acquis : base 4c2d |
| 6 | Planungsassistent | m3/hotfix-planungsassistent-css-1113 @62f8420556 (= annoncée) | RENDU « 0 rouge neuf » (…j52p), pas le mot BON | — | — | pas trouvé (captures « non faites faute de temps ») ; 187 bancs nav non joués | — | MANQUE : verdict nav + captures ; merge de 4c2d |
| 7 | rech | m3/rechnung-register-v5-1113 @0963a84c22 (A BOUGÉ : tu annonçais 462dc03fee ; 0963 = merge de 4c2d) | RENDU sur 462d seulement (3803/3806, 0 rouge neuf) | OUI geld.js sur une tête ancienne ; md5 de geld.js inchangé sur 0963 | — | pas trouvé (attendu : 3 écrans, AUS et EIN, sombre, chaque rôle) | rechnung.register_v5 | MANQUE : complément de RENDU sur 0963 (~20:55Z) ; verdict visuel nav37b |
| 8 | arbzg-schalter + 432680 | m4/hotfix-arbzg-schalter-1113 @190919a84c | NON (suite entière en 8 morceaux en cours) | OUI @6ebece7197, valable jusqu'à 1909 (seul le banc de rendu change) | OUI FINAL 432680 (…pvnc), md5 daa37edd, identique sur 1909 ; sondes a/mig-1111 @65b9497d11, GARDES 5 / APRÈS 5 | OUI « Défauts vus : 0 », 21/21 (…tduj) ; mais grille incomplète (390 sombre du plan, 1440 sombre des Stammdaten manquent ; rôles chefin, einsatzleiter) | planung:arbzg_streng (aus) ; droit neuf sonder.arbzg_regelung | MANQUE : BON ; jetons App.jsx l.127/227/7835 + src/lib au registre ; merge de 4c2d ; 1 point métier nav (sous « an », chefin ne voit aucune marque ArbZG) |
| 9 | quelle-dokumente (strict) | m4/hotfix-quelle-dokumente-1113 @849783e1d7 (A BOUGÉ depuis le BON @7c68ea95f2 : 2 fichiers de banc navigateur en plus) | OUI @7c68 (…u9h3, 531/531) | OUI @7c68 (…0i2s, 113=113) | — | pas trouvé : 0/3 sur une tête d'avant, banc corrigé, rejeu ~20:40Z | — | MANQUE : verdict nav sur 8497 ; merge de 4c2d |
| 10 | ausgabe-art | m4/hotfix-ausgabe-art-1113 @0bf6d3de2c (A BOUGÉ) | NON | — (aucun src/lib) | — | NON : « défauts vus : 4 » sur une tête d'avant, corrigés depuis ; captures ~20:50Z | material:ausgabe_ablage_foto | MANQUE : BON ; lecteurs sur la tête finale ; verdict nav ; merge de 4c2d |

## À savoir avant de poser
- lauf4/liens ⑦ est un rouge NEUF de la prod 4c2d (registre des liens en retard après le hotfix ArbZG de 20:08Z). Remède indiqué par M4.hotfix-ln-css : relancer scripts/v10/lauf4/liens.mjs. À porter au gel du 38.
- Pronostic pour 21:15Z : atteignables si les pièces arrivent : 1 (ta décision + jeton schluessel.js), 2 (merge 4c2d), 9 (nav ~20:40Z), 5 (nav ~21:05Z), 7 (RENDU ~20:55Z + visuel). Trop justes : 4 (nav 284 à ~21:15Z), 3, 6, 8, 10.
