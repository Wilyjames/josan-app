# DOSSIERS DE POSE — déploiement de ~21:15Z (M5 pour M4) — état du bus à 20:35Z, têtes par ls-remote à 20:37Z
Prod : coord/train-ecrans-5 @4c2d28014c. Ton ordre …46t5 (20:10Z) : tout hotfix merge 4c2d avant son BON.
**À 20:37Z : aucun des 10 n'est COMPLET.**
**DÉCISION M4 20:45Z** : à 21:15Z partent perf index @af47370afa, plan-update @05751add35, crédit @9a60907080 (accepté 5/6, le rouge 360 est préexistant) ; lohn-pause @fb5a57345c SEULEMENT si OUI s-lib37 sur fb5a + verdict visuel avant 21:05Z. Déploiement suivant (~22:15Z) : tank + 432670, arbzg-schalter + 432680 (jetons donnés a posteriori), Planungsassistent, rech, quelle-dokumente, ausgabe-art, lnp3.
**Reste à voir par M5 pour 21:15Z** : merge de 4c2d poussé pour perf index et plan-update ; jeton schluessel.js au registre ; OUI s-lib37 fb5a.

## POSÉ À 21:03Z (registre M4) : prod = coord/train-ecrans-5 @46b5f01613
perf index @af47370afa, plan-update @05751add35, crédit de connexion @f8f6b08232 (sans le commit des filtres Datencenter, qui attend sa nav). M4 a assemblé la branche de pose lui-même. Tout hotfix en cours merge 46b5f01613 avant son BON.

## DÉPLOIEMENT n°3, ~22:15Z — contrôle de 21:32Z (ls-remote + merge-base dans le dépôt de l'app)
Règle M4 (21:22Z) : BON sur 46b5f01613 + nav « défauts vus : 0 » avant 22:05Z ; sinon déploiement suivant.
| hotfix | tête 21:32Z | contient 46b5 ? | manque à 21:32Z |
|---|---|---|---|
| tank + 432670 | @f47ca6b794 | oui | BON final ; nav37b (1er de sa file) ; 432670 : OUI FINAL A.mig acquis (md5 à revérifier sur f47c) |
| lohn-pause | @e66860e308 | oui | lecteurs CROISÉS du merge verts à 22:00Z (condition M4) ; verdict visuel |
| arbzg-schalter + 432680 | @39de7211fe (M4 cite 999400572e : a bougé) | oui | BON ; nav37b (2e) sur la tête actuelle ; 432680 OUI FINAL acquis (md5 à revérifier) |
| rech v5 | @3a77d3a84e | oui | banc de rendu + banc nav par nav37b (~21:50Z) ; BON complété sur 3a77 |
| filtres Datencenter (suite crédit) | @22c846b7ca (M4 cite 9a60907080 : a bougé) | oui | verdict nav sur la tête actuelle ; BON |
| lnp3 | @d3ca880d6b (d'après M4) | à vérifier (branche pas trouvée sous ce nom par M5) | nav37b après rech ; BON |
| ausgabe-art | @de34455bc7 | oui | BON ; verdict nav |
| quelle-dokumente strict | @aad5897f33 | oui | verdict nav (BON et OUI s-lib37 acquis sur le code, inchangé) |
| Planungsassistent | @d728266d11 | oui | banc de rendu cassé (import welt.mjs) à réparer par M3.css37b ; nav ; captures |
| affichage B5 (prorata) | prêt chez M3.paiea39 | — | réponse du propriétaire (question posée 20:49Z) |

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
