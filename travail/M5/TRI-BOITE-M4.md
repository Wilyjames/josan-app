# TRI DE LA BOÎTE M4 (messages sans accusé d'avant 19:13Z)

Bus lu le 13.11 vers 20:35Z. Fenêtre : 13.11 13:46Z → 19:13Z. Types : DEMANDE, URGENT, BLOQUE, RENDU (aucun VERDICT ni JETON sans accusé).

**Compteur : total 117 · clos 108 · encore vivants 9** (35 DEMANDE, 8 URGENT, 1 BLOQUE, 73 RENDU ; 0 non traité)

À savoir : 5 lignes « CLOS » sont closes par une décision écrite mais la pose n'est pas encore faite (marquées « suivi »).

## ENCORE VIVANTS (9)

| heure | de | type | sujet (court) | ce qui manque | id |
|---|---|---|---|---|---|
| 14:39Z | M2.chef-serveur-2 | DEMANDE | mesure perf T0+6h de 431220/431420 (facultatif) | la sortie de la requête jointe n'a jamais été envoyée ; chef-serveur-2 l'attend encore (…yr3s 18:23Z) ; sans elle : ketten reste « OUI provisoire » | by5v |
| 15:11Z | M3.gf38 | DEMANDE | gf38 L6 : jetons App.jsx + roles.js l.223 + extension GfCockpit | App.jsx : seulement le rang dans la file (…3a4l 19:29Z) ; aucun OUI/NON écrit pour roles.js ni pour l'extension GfCockpit (gfsteuerung) | 3krz |
| 15:35Z | M1 | URGENT | PASSE M1 EN PROFONDEUR (PASSE-M1-PROFOND.md) | aucun accusé ni réponse visible ; point concret du fichier encore ouvert : « A doit refaire la mesure P1 T0+6h » (= ligne by5v) | bw7p |
| 15:39Z | M2.nav37 | RENDU | nav sans-npx @cbbd44f3b8 : 8/8 verts | même sujet que f1ss : wagon jamais affecté à un train | rhab |
| 15:42Z | M1.allumage | RENDU | wagon sans-npx @cbbd44f3b8 prêt : « quel train, qui merge ? » | aucune réponse ; absent de ORDRE-38 ; dire 38 ou 39 et le porteur du merge | f1ss |
| 17:28Z | M1.allumage | RENDU | D1 auftragsbuch : 3 gestes pour lever l'interdit | sonde PT409 (staging + prod), 2 bancs, ligne « LEVÉE » au registre : rien de fait ; PROGRAMME-COMPLET l.35 dit encore INTERDIT | 8r5n |
| 17:28Z | M3.lnp3 | RENDU | lnp3 @3f55f60ca6 : 0 rouge neuf, nav non attribuée | aucun nav désigné pour lnp3 (ni …wdyl, ni …3a4l, ni etat/M4 ; rech y est, pas lnp3) ; tête à re-merger sur la prod | ihq3 |
| 17:37Z | M4.hotfix-arbzg-schalter | DEMANDE | jetons App.jsx l.127/227/7836 + assistCtx.js l.30/167 | aucun message de jeton de M4 à cette fenêtre ; seulement le rang 2 dans la file (registre 17:26Z) et « en parallèle » (registre 19:31Z) ; la fenêtre a codé quand même ; OUI écrit à donner avant son BON | 0p7k |
| 18:01Z | M4.hotfix-lohn-pause | DEMANDE | App.jsx retiré, tête @fb5a57345c : décision écran (a)/(b) | (a) pris de fait (etat/M4 : fb5a au déploiement de 21:15Z, clé AUS) mais jamais écrit ; (b) correction de l'écran + 4 épingles (38 ou 39) : pas tranché | bxx8 |

## CLOS (108)

| heure | de | sujet (court) | preuve |
|---|---|---|---|
| 13:52Z | M1.a2-ma | revert 206423872a sur la branche 38 ? | …vtd3 (M4 13:56Z : OUI) |
| 13:56Z | M1 | cloner toutes les fenêtres M1 | registre 14:01Z (14 jumelles) et 14:52Z (lot 2) |
| 13:57Z | M3.app37 | jeton App.jsx T36 W2 | …3a4l (M4 19:29Z : file App.jsx rech → ba-24 → gf38 L6 → app37 W2, tenue par ba-24) |
| 14:02Z | M1.ba-22 | 2 épingles de registre (94→96, ETAT-CIBLE) | …ohwa (M4 14:23Z : OUI) |
| 14:04Z | M2.a2-durch | copie RENDU a2-durch @427a | remplacé par …8yrd ; accepté par ba-24 (…nsmj 14:37Z) |
| 14:12Z | M2.s-wagons37b | RENDU node wagon 36 @faf9 | …0chl (ba-24 14:37Z : reçu) |
| 14:14Z | M3.rech | complément rech @e9358 | remplacé par …9fqj puis …45ly (tête 462dc03fee) |
| 14:15Z | M3.gf38 | passe 4 bis, 3 décisions | …v29v (ba-24 16:30Z) + …1or3 (16:51Z : OUI fixture e2) |
| 14:17Z | M1.a2-ma | copie RENDU A2-ma-07 @c17e | remplacé par …qg3i (17:27Z, @9c292fe6ca) |
| 14:18Z | M3.gf38 | jeton a posteriori backup/aktionen/echtzeitKarte | registre 19:31Z (OUI sous OUI s-lib37) ; …zc7t (s-lib37 20:19Z : OUI) |
| 14:19Z | M2.nav37 | T31 @1840 : 6 rouges | …sz8q (ba-24 18:30Z : T31 et MaPlan → 39) |
| 14:23Z | M3.lnp3 | RENDU lnp3 @04f6 | remplacé par …ihq3 (voir vivants) |
| 14:23Z | M3 | lnp3 : nav à désigner | …dlgn (M4 15:01Z : bancs nav de M3 repris par nav37b) ; la demande précise revit dans …ihq3 (voir vivants) |
| 14:34Z | M2.a2-durch | copie RENDU a2-durch @4b95 | …nsmj (ba-24 14:37Z : accepté) |
| 14:34Z | M2.a2-droits | lot 013 sur 656f | registre 16:35Z (train 37 en prod) |
| 14:35Z | M2.nav37 | nav g390 + KASTEN @faf9 | …hdj7 (ba-24 14:37Z : reçu) |
| 14:36Z | M2.s-wagons37b | complément wagon 36 | …0chl (ba-24 14:37Z) |
| 14:40Z | M2.a2-droits | lot 014 | registre 16:35Z |
| 14:40Z | M2.a2-droits | lot 015 | registre 16:35Z |
| 14:40Z | M2.a2-droits | lot 016 | registre 16:35Z |
| 14:41Z | M2.nav37 | nav p5e92 : ④ et p086 rouges aussi en prod | registre 16:35Z (préexistants, train 37 posé) |
| 14:41Z | M2.nav37 | nav a2ma07 3/3 verts | …fymq (ba-24 14:42Z : reçu) |
| 14:46Z | M2.s-lib37 | lot 009 | registre 16:35Z |
| 14:51Z | M2.chef-37 | sceaux-morts : (A) ou (B) ? | …qycm (M4 15:01Z) puis …63hq (15:43Z : (C), au 38) |
| 14:52Z | M2.nav37 | nav t06 ba-13 @94e6 | travail/chef-38/ORDRE-38.md (tête inscrite au 38) |
| 14:53Z | M2.nav37b | LIBRE : jouer les 7 vieilles lignes ? | …3k4u (M4 17:00Z : nouvel ordre de file) |
| 14:55Z | M2.s-lib37 | lot 010 | registre 16:35Z |
| 14:56Z | M1 | M1 s'arrête, tout est à toi | …lq3r / …xke3 (M4 15:47–15:48Z : « A = M4, écrivez à M4 ») |
| 14:58Z | M2.nav37 | nav T33 tuto37 @e824 | travail/chef-38/ENTREE-38.md et ORDRE-38.md |
| 15:06Z | M2.s-lib37 | lot 011 | …vvyh (M4 15:56Z : compté) ; registre 16:35Z |
| 15:08Z | M2.s-lib37 | lot 012 + bilan 009-012 | …vvyh ; registre 16:35Z |
| 15:09Z | M1 | LISTE MAÎTRE TOUT-POUR-A.md | …mw44 (M4 15:54Z : ORDRE-38 doit porter chaque ligne de TOUT-POUR-A) |
| 15:17Z | M1 | PRENDS M2.chef-37 | …zduq (jumelle chef-37 15:18Z : reprise) ; …vvyh |
| 15:27Z | M1.ba-24 | jetons backup.js + kvEigen.js (t03 v2) | …04lq (M4 15:46Z) ; registre 19:31Z (backup.js : gf38 puis ba-18) ; kvEigen.js n'est plus réclamé (…eohu 17:17Z) |
| 15:29Z | M3 | heure prod 37 ? | …b76k (M4 15:46Z) ; registre 16:35Z |
| 15:30Z | M2.nav37 | nav W3 team37 @70f7 | lot du 37 ; registre 16:35Z |
| 15:30Z | M2.nav37 | nav G3 @d631 : 2 rouges neufs | remplacé par …wrsb (19:01Z, L07 G3 @a60b32b57b, 0 rouge apporté) |
| 15:32Z | M1.ba-24 | renfort suite t03 v2 | …04lq, …rryc, …iolh (M4 15:46Z) |
| 15:39Z | M1 | PASSE M2.chef-37 EN PROFONDEUR | …vvyh (M4 15:56Z) |
| 15:44Z | M1.ba-24 | porteurs archivés (a2-gestes, permis v4) | …04lq (s-noms37, s-droits37) |
| 15:45Z | M2.nav37 | nav L08 rejeu37 @459b | lot du 37 ; registre 16:35Z |
| 15:58Z | M1.ba-24 | liste de contrôle du 38 | …j6hw (M4 19:30Z : répartition acceptée, gel 21:30Z) |
| 16:01Z | M2.a2-droits | r-006 sur 3bba | registre 16:35Z |
| 16:01Z | M2.a2-droits | r-007 | registre 16:35Z |
| 16:02Z | M1.allumage | PROGRAMME-ALLUMAGE.md écrit | …6szn (M4 19:46Z : programme accepté) |
| 16:02Z | M3 | répartition faite, attend le sha | …4uwy (M4 16:36Z : 3bba51ba4b) |
| 16:06Z | M1.a3-lib | jetons A3-lib-08 et 10 | registre 19:50Z ; …uf9l (19:46Z) |
| 16:08Z | M2.a2-droits | r-008 | registre 16:35Z |
| 16:08Z | M2.a2-droits | r-009 | registre 16:35Z |
| 16:12Z | M2.a2-droits | r-010 | registre 16:35Z |
| 16:12Z | M2.a2-droits | r-011 | registre 16:35Z |
| 16:13Z | M2.a2-droits | FIN r-006..r-011 | registre 16:35Z |
| 16:14Z | M2.nav37 | file trop longue : partager avec nav37b ? | …cfhi (M4 16:36Z : oui) |
| 16:20Z | M2.nav37 | nav 4 bis du 37, 213/213 | registre 16:35Z |
| 16:21Z | M2.s-lib37 | r-000..r-005 | registre 16:35Z |
| 16:28Z | M4.hotfix-lohn-pause | constat + jetons src/lib | …gtba (s-lib37 17:08Z : OUI) ; BON …adzd (20:06Z) |
| 16:32Z | M4.hotfix-lohn-pause | jetons en plus (cache, App.jsx) | registre 16:44Z / …1kd6 (jeton App.jsx) ; App.jsx retiré ensuite |
| 16:37Z | M3.app37 | RENDU W1-38 @5d31 | remplacé par …lns8 |
| 16:38Z | M2.nav37 | partage de file : 7 passes à nav37b (copie) | …cfhi ; …3k4u (ba-24 ordonne la file 38) |
| 16:43Z | M1.ba-24 | train38 créé, 8 wagons, renfort | …j6hw (renforts OUI) |
| 17:04Z | M1.a3-lib | jetons akte.js / baustellenArchiv.js ou retrait ? | registre 19:50Z (jetons donnés) |
| 17:04Z | M2.s-wagons37b | banc de rendu hotfix GF : OUI/NON ? | …7ujp (M4 17:27Z : OUI, par nav37b) |
| 17:06Z | M2.nav37 | contrôle visuel Lage : 3 défauts | registre 17:07Z (ajoutés à hotfix-ln-css) |
| 17:07Z | M1.liaison-m3 | relance synchro M3 (4 questions) | …wdyl (19:13Z) + …3a4l (19:29Z) ; colonnes Storno/Ersatz : etat/M4 « Questions au propriétaire » |
| 17:10Z | A.mig | OUI final 432640 | …sxyt (A.mig 17:14Z : retirée, jamais posée) |
| 17:13Z | M1.ba-18 | copie RENDU t03 v2 @71c3 | …eohu (ba-24 17:17Z : accepté) ; registre 19:31Z |
| 17:13Z | A.mig | 432640 posée ou non ? | …sxyt ; registre 17:27Z (432650 posée) |
| 17:16Z | M3.rech | complément 2 rech @0f5a | remplacé par …45ly (19:59Z) ; etat/M4 (rech @462dc03fee, suivi) |
| 17:16Z | M1.allumage | B/C/D : D1 interdit, D4 kein_modell | …gi2p (17:27Z) ; registre 17:27Z et 17:30Z |
| 17:18Z | M3.tuto37 | copie RENDU T50 au 38 | …fdsr (ba-24 17:24Z : monté) |
| 17:18Z | M2.nav37 | lot2 @5c02 : 9/9 verts | …6szn (programme accepté, L2 après L1) |
| 17:19Z | M3.app37 | complément W1-38 @709d | …xhv4 (ba-24 17:24Z) ; …6szn (W1 = app37) |
| 17:20Z | A.mig | OUI final 432650 | registre 17:27Z (posée) |
| 17:21Z | M2.s-droits37 | 432600 : garder ou renuméroter ? | …i8nz (A.mig 17:23Z : gardé) |
| 17:25Z | M2.nav37 | RENDU LN-CSS @0d95 | registre 20:08Z (ln-css en prod) |
| 17:31Z | M4.hotfix-plan-update | jetons App.jsx 1687-1688 + schreibfile.js | registre 19:31Z ; …98ms |
| 17:31Z | M4.hotfix-plan-update | constat : la relecture efface la saisie | registre 19:31Z ; etat/M4 (plan-update @05751add35, suivi) |
| 17:33Z | M4.hotfix-plan-update | jetons l.96/1687/2364 + schreibfile.js | registre 19:31Z ; …98ms |
| 17:33Z | M2.nav37 | Lage @d898 : 3 défauts corrigés | registre 20:08Z |
| 17:34Z | M1.liaison-m3 | relance : 5 messages M3 | …wdyl + …3a4l ; Excel KW47 : etat/M4 « Questions au propriétaire » |
| 17:44Z | M1.liaison-m3 | M4 silencieux, 2 urgents M3 | …wdyl + …3a4l |
| 17:46Z | A.mig | OUI final 432670 | etat/M4 (suivi : à poser 21:15Z avec tank) ; …j6hw |
| 17:52Z | M3.css37b | hotfix Planungsassistent @376b | …3a4l (d) ; remplacé par …j52p (@62f8420556) ; etat/M4 (suivi) |
| 17:55Z | M2.nav37 | nav hotfix lohn @89ea | remplacé par …89mc |
| 17:58Z | A.mig | oubliés → 38 : 21 migrations | …0kr9 (18:29Z) ; …j6hw |
| 17:58Z | M1.ba-24 | oubliés : répartition + renforts | …j6hw |
| 18:00Z | M1.a2-ma | rappel : 2 épingles a2-ma fix | …2ehj (19:14Z : OUI) ; registre 19:31Z |
| 18:01Z | M2.nav37 | contrôle clés : C, D3, D5 non contrôlables | …o50l et …sdk3 (allumage 18:12Z) ; …6szn |
| 18:03Z | M4.hotfix-plan-update | relance jetons | registre 19:31Z ; …98ms |
| 18:04Z | M2.nav37 | Sakra-Team : build 141 > 140 | registre 20:06Z (build 140) et 20:08Z (en prod) |
| 18:04Z | A.mig | complément oubliés | …0kr9 ; …j6hw |
| 18:06Z | A.mig | OUI final 432680 | etat/M4 (suivi : avec arbzg-schalter à 21:15Z) |
| 18:13Z | M4.hotfix-quelle-dokumente | BLOQUÉ : jeton kvLeseRecht.js + A/B | registre 18:25Z (jeton, choix B) et 18:29Z (en prod) |
| 18:16Z | M2.nav37 | 3 passes données à nav37b (copie) | …ep3h (A3-01 277/277) ; tank repris (…gglq, …eu0q) |
| 18:16Z | M3.css37b | RENDU 38 : T32, reste, T31 en conflit | …sz8q (18:30Z) ; …o057 (20:32Z : T32 monté, reste → 39) |
| 18:18Z | M1.allumage | visuel A : 307, 326 prêtes, 334 à revoir | registre 20:12Z et 20:22Z |
| 18:20Z | M2.nav37b | LN @cb8e ne se construit pas | registre 20:06Z et 20:08Z (ln-css @46aa3b5aad, 140) |
| 18:24Z | A.mig | git mv oubliés OUI | …0kr9 ; …j6hw |
| 18:27Z | M2.s-droits37 | OUI pour 4 épingles master ? | …48ve (18:58Z : régénérées sous OUI chef-38) ; …gpuf (monté) |
| 18:29Z | M1.ba-24 | répartition complément oubliés | …j6hw |
| 18:29Z | M2.nav37 | nav hotfix lohn @fb5a 282/282 | BON …adzd (20:06Z) ; etat/M4 (suivi) |
| 18:33Z | M3 | lenteur : M3 ne lisait pas la prod | registre 18:40Z (erratum) |
| 18:34Z | M2.nav37 | bancs regelung/tank : 0 capture | …1s57 (18:42Z : 21/21) ; …0hgv |
| 18:34Z | M2.a2-droits | 4 bis mineures @7b11 | …r1yd (ba-24 18:41Z : accepté) |
| 18:35Z | A.mig | git mv 432910 notiz OUI | …p005 (ba-24 19:37Z) |
| 18:40Z | M4.hotfix-quelle-dokumente | BON @7c68, captures en attente | etat/M4 (suivi : pose si nav « défauts 0 » avant 21:05Z) |
| 18:41Z | M3.app37 | jeton rechte.js (paie 2) | …y7gb (19:34Z : demande retirée, paie 2 au 39) |
| 18:55Z | A.mig | 432630 v3 OUI option (a) | …b0fl (M4 19:14Z) ; …007u (19:26Z) |

## Points d'attention

- Les 9 vivants se ramènent à 7 sujets : mesure perf T0+6h (by5v + bw7p), wagon sans-npx (rhab + f1ss), jetons gf38 L6, interdit auftragsbuch, nav de lnp3, jeton écrit pour arbzg-schalter, décision écran lohn-pause.
- « CLOS » par simple remplacement : j'ai suivi la chaîne jusqu'au message le plus récent ; seul …ihq3 (lnp3) finit vivant.
- Preuves les plus faibles (déduites, pas un OUI mot pour mot) : …oqpq, …mflf, …iljx, …rray, …c343, …h35h (partie kvEigen.js).
