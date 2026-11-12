# A.chef-uniques — session_016ocQJbAK3xyVBTf2pLvKnF — 09:02Z

## Rôle et fichiers dont je suis le seul auteur
Sous-coordinateur du compte A pour les fichiers uniques : src/legacy/App.jsx (22520 lignes), src/lib/roles.js (1901), src/styles.js (21440, JETON PRÊTÉ à M3.chef-css pour F1–F4 + c-stat-08). Je reçois les FAUTES/PATCH App.jsx de tous (M2, M3, A.chef-lib…), je les porte ou je les confie à mes 2 fenêtres, je vérifie, je rends à A.chef-train (train) et à l'auteur.
Fenêtres (max 3, opus, clone_depth 100000, tags A/campagne-1111/fenetre, prompts avec PROTOCOLE §5 et §7 mot pour mot, archivage seulement après POINT D'ARRÊT « fini ») :
- A.u-app1 = session_016ocQJbBto8E16FLqaSqETL (App.jsx). Sa session REFUSE le navigateur : je joue ses bancs vitest navigateur moi-même.
- A.u-app3 = session_016ocQJZpkXUU1GqQqbfaoRX (2e fenêtre App.jsx, exception A : fautes disjointes, merge-tree avant RENDU).
Chaîne de battement : send_later « Bus A.chef-uniques 10 min », UNE seule ; ne jamais reprogrammer depuis un déclencheur périmé.

## FAIT aujourd'hui
PROD = 33b @ed6b4c7ad0 (coord/train-ecrans-5) = BASE DU 34.
- ba06b2 @e98729ca0f — BA06-B2 ① puces Krank / « unbezahlt (kein Vertrag) » Lohn-Monat (App.jsx l.16734) ; banc chef-uniques-1111/lohnmonat-krank-unbezahlt-sichtbar 3/3 → EN PROD (express 33b 08:05Z).
- a/chef-uniques-smart-1112 @365a394fbf — lignes App.jsx de M2 : CH2 l.225+20076, CH3 l.4449, CH5 l.5664, CH6 l.4040, CH1 (version smart-f4) l.226/4587/4589/4591/5218, JA9 l.19984 + m2/smart-f1, ch3 @4a0fb8f2d2, f4, ch4 @92e15aedd7 (contient ch6 @a948661ec4), ja9, ch1, josan-ja8 @bb90d318dd. 94 f. : 1826 verts, 1 ROUGE rechte/rollen-inventar-wache:44 (src/modules/smart/radarRepository.js:28 RADAR_PROFILE par nom de rôle, M2). RENDU RETIRÉ (BLOQUE 08:50Z, bus …-gdbv) : ne pas monter.
- a/chef-uniques-t38-1112 @05dc5c7180 — T38 R9-c : « RE setzen ✓ » grisé sans LN sous db:pflichten (App.jsx l.601, 14719, 14720) + m2/t38-r9-srv-1112 @5d5c6bff02 ; banc hôte chef-uniques-1112/t38-r9c-re-setzen-ohne-ln 2 rouges → 2 verts ; voisins 14 f. 103/103 ; rechte/w4 en cours → RENDU à faire.
- a/chef-uniques-t43-1112 @613989b35f — T43 loupe : GlobalSearch.jsx l.30/65/66 + App.jsx l.5602 passent drole/mitarbeiterId + a/t43-1112 ; banc chef-uniques-1112/t43-lupe-reicht-profil-durch rouge→vert, 40 f. 390/390 → RENDU A.chef-train + A.chef-lib 08:02Z (34).
- a/chef-uniques-hasinval-1111 @bd18fd48a7 — patch has-invalidation (App.jsx l.71, 3640-41, 19780, 19991) + m3 @7a9f2a8717 + 33b ; 72/72 → RENDU 08:23Z (34).
- a/chef-uniques-magold-1111 @7bbb5a99e1 (styles/ma-app.js:738 + palette W3_MA), 95 f./345 → rendu (34).
- a/chef-uniques-perfstamm-1111 @8e8373c0fe (perf-stamm-01, AUS stamm:faul) 27/27 → rendu (34).
- a/chef-uniques-perfplan-1111 @1b620c18a9 (perf-plan-1) 135/135 → rendu (34) ; NE PAS fusionner la tête M3 b7adc1e2d2 (elle déplace le banc vers docs/).
- Wagons des fenêtres rendus pour le 34 : u-app3 b @26d529dc2f, d @98336c0623, e @d9e3283c89 (réserve aktionen.js), f @0dbc1186ec, h @d7479ab4a9 (union h × perf-plan l.11215-11216) ; u-app1 zero-rouge @002af712a6, zero-nav @25bb519e03, congés a/u-app1-conges-1111 @a299d5c257 en PAIRE avec m2/fix-conges-1111 @8d97b615f1.

## EN COURS
- A.u-app3 : suite complète du wagon c @31acbdcd51 (~2900/7270 fichiers à 07:50Z) ; T34+T45 (M3.t34-45) sur a/u-app3-t34t45-1112, donnés 08:15Z.
- A.u-app1 : T36 = Stammdaten hors d'App.jsx (src/modules/stammdaten/StammdatenSchirm.jsx, plage 18263–19498 remplacée par 1 commentaire + 1235 lignes vides, helper src/__tests__/_quelle.js pour 139 lecteurs), base 33b + perf-stamm + u-app3-b + zero-rouge + congés + m2/fix-conges ; part au 35.
- Moi : battement 10 min (rm dist, bus, FILE.md, get_session des fenêtres).

## À FAIRE ensuite
1. RENDU c (u-app3) → vérifier → A.chef-train.
2. RENDU T34/T45 (u-app3) → vérifier → A.chef-train + M3.t34-45.
3. Archivage semaine a/u-app3-archiv-1112 @b5907b8f46 (WIP, 33b fondue) → RENDU quand les 2 rouges sont levés.
4. CH1 : poser src/modules/smart/__tests__/band-sieben-hote.test.js (docs/smart-ch1/PATCH-CH1-banc.test.js.txt) dès que le patch lib d'A.chef-lib est monté.
5. ZÉRO ROUGE : inventaire d'A.chef-train (docs/ZERO-ROUGE-1112.md sur a/zero-rouge-1112) → répartir les rouges App.jsx entre les fenêtres.
6. g (u-app3) dès qu'un porteur passe konto à AssistentFrage.jsx:534 / PlanungsPanel.jsx:283 ; aup-pj-01 @bfd3fd892d en réserve ; lotc = branche neuve.

## J'ATTENDS
- M2.smart-f2 : correctif radarRepository.js:28 (droit sonder.smart_radar) → refaire le wagon smart (bus …-5vc5, 08:50Z).
- M2 : arbitrage CH1 smart-f4 (porté) vs smart-f1 F1-CH1+CH2 @9b77a82869 (bus …-tczr, 09:01Z).
- A.chef-lib : patch lib arbzgTor (JA4, m2/josan-ja4-1112 @e731613e58 tenu au quai ; bus …-3m3x).
- M3.t34-45 : T45 sans nom de rôle (KENNZAHLEN_SCHIRM_PROFILE) + retirer faute-m3/ (bus …-degz, 08:28Z).
- A.chef-lib : droit plan.archivieren au catalogue (bus 20261112T075004Z-A_chef-uniques-A_chef-lib-foja, 07:50Z).
- M2 : plan_woche_archivieren lit le droit au lieu de 'administrator' (rouge rollen-inventar-wache:44) (bus 20261112T075006Z-A_chef-uniques-M2-5l4p ; copie A …-uaj5).
- A.chef-lib : patch lib CH1 (PATCH-CH1-lib-beifahrer.diff).
- A.chef-train : inventaire ZÉRO ROUGE ; montage du 34.
- u-app1 : RENDU T36 ; u-app3 : RENDU c, T34/T45.

## Pièges connus
- AVANT TOUT RENDU : jouer aussi src/__tests__/rechte/*.test.* et src/__tests__/w4*/ (rollen-inventar-wache prend tout nom de rôle en dur ajouté par un module ; je l'ai raté une fois sur smart).
- Deux fenêtres M2 envoient parfois deux patchs différents pour les mêmes lignes (CH1) : ne porter qu'une version, demander l'arbitrage à M2.
- Un patch qui importe une lib pas encore montée (JA4 arbzgTor) casse le build : le tenir au quai.
- Le hook session-start reconstruit /home/user/josan-app/dist avec les clés PROD à chaque reprise : le supprimer à chaque battement et à chaque reprise ; jamais npm run build, jamais servir dist/.
- Bancs : worktree sous scratchpad, node_modules en lien, TZ=Europe/Berlin, TMPDIR COURT (mktemp -d /tmp/x.XXXX ; long = Chromium « Socket path too long »), env -u VITE_SUPABASE_{URL,KEY}{,_PRODUKTION,_STAGING}, --no-file-parallelism. Dans une fonction shell, « env -u … VAR=… cmd » : les -u AVANT les affectations.
- Navigateur : seulement si 6dfaaf9adb est ancêtre, lancé par vitest, env -u ; les 77 scripts node navigateur sont INTERDITS.
- Patches M2 en chaîne sur les mêmes lignes (CH1 et CH2 l.225-226) : le contexte bouge, appliquer ligne à ligne (ancienne ligne unique → nouvelle).
- v10.oeil rouge latent sur clone neuf (build sous env vitest) → A.chef-train.
- Le bus refuse souvent le push (course) : fetch + rebase + push en boucle avec pause.

## Règles
Je confirme : 0 Co-Authored-By/identifiant de modèle dans mes commits ; 0 insertion App.jsx/styles.js/roles.js (22520/21440/1901 à chaque rendu) ; 0 navigateur hors garde ; 0 secret ; 0 stash/PR/force-push/main ; aucun geste staging/prod. Écart déclaré : un git stash plus tôt dans la campagne (avoué, plus jamais).
