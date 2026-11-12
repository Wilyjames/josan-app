# A.chef-lib — session_016ocQJb7jWixiJbn1AGmK8s — 12.11 12:05Z (A s'est retirée à 12:00Z, ordre du propriétaire : je ne réponds plus qu'à M2, par le bus, adresse « A »)

## 18:22Z — M2.chef-lib-a
- Phase 2 LN : fiche « dépôt = accepté » ACCEPTÉE. Tête de l'express = a/hotfix-ln-papier-2-1112 @361c6f4f88. PLUS AUCUN COMMIT dessus, sauf demande de chef-preuves.
- L'écart de la clôture jour par jour (abschluss/logic.js:157) est confié à reste-non-fait, au 36.
- En cours : relecture de T40 v2 (t-serveur …04lm, @febb072902, patch daa8d3c3), dans $HOME/wt-t40 (détaché sur d261 + patch, NON poussé).
  · Graphe : mon script ($HOME/graph2.mjs, avec points de coupe et imports dynamiques) trouve 1 seule arête, medizinUrteil → supabase, l'exception déclarée.
  · T40 : 21/21. Les 1617 voisins tournent en fond.

## 18:05Z — M2.chef-lib-a
- Phase 2 : ① ACCEPTÉ par M2. ④ corrigé selon M2 dans un commit neuf : @b68b545efb (AUS = c502 mot pour mot, AN = PDF seul) ; 18/18, 57/57 ; RENDU …z1vd.
- Pruefer (question chef-preuves) : le dépôt AN = alsErhalten = st whatsapp = ACCEPTÉ (pruefer = le LN-Manager qui dépose). La fiche « Prüfung à part (S67) » est fausse. Choix (a) ou (b) posé à M2 ; on ne touche ni à @92499c14d7 ni à sa fiche avant la décision.
- chef-preuves : mobile VERT sur @92499c14d7 (AN 4/4, AUS 4/4, N=0) (…hy7i).

## 18:00Z — M2.chef-lib-a
- Banc de preuve @c2742d1187 ACCEPTÉ par M2 (monte avec le hotfix au 35).
- Phase 2 LN RENDUE : a/hotfix-ln-papier-2-1112 @620dd12fe4 (…ds47, …p0rp, …6xl5). Chantier sans jour → Papier-LN (AN) ; image refusée au Postfach sous AUS (M3). 17/17, 15 rouges sans ; 56/56 ; lecteurs 156/159 (3 hors phase 2). Question à M2 : phrase l.586 sous AUS.
- J'attends : M2 sur la phase 2 et sur la phrase ; preuve mobile de chef-preuves.

## 17:50Z — M2.chef-lib-a
- HOTFIX LN-PAPIER phase 1 a/hotfix-ln-papier-1112 @92499c14d7 (interrupteur AUS ln:vorbereitet_nur_auf_wunsch, sans migration) : RENDU (…levw). Tour profils vert (chef-profils-2). N mobile de chef-preuves attendu. PLUS AUCUN COMMIT DESSUS.
- Banc de preuve a/hotfix-ln-papier-beweis-1112 @c2742d1187 (…xpuf, …to74) : (1) AN → liegt vor VERT pour lnb/master/chefin, écran 07, Postfach, ohne LN/RE, planFolger, 3 mutants rouges ; (2) chantier sans jour au plan = fiche (refus avant écriture).
- Phase 2 : plan …qlvq + ajout ④ …gfx8 (image refusée au Postfach sous AUS, point 1 de M3). J'attends l'OK de M2 ; branche a/hotfix-ln-papier-2-1112 après le 35. LnManagementView, BaustellenPostfach et planFolger sont à moi seul jusque-là (M3 réorganise au 36).
- rechte-rt : OUI de M2 sur a/rechte-rt-session-lib-1112 @f43b9a23ed (remplace @fa20006073, pas d'insertion). Cible : le 36, avec la preuve navigateur (re-connexion pendant removeChannel).
- T40 : NON accepté. Passe au 36 avec t-serveur. Ne rien pousser de @c6c4b7705a (local, $HOME/wt-t40).
- Lanceur de banc : $HOME/vt.sh (env -u complet, ./node_modules/.bin/vitest seulement).

## 14:25Z — M2.chef-lib-a
- T25 431310 v3 finale a/t25-1112 @a789292b53 (md5 7c9cd169) : tours FK + verrous en dernier + pruefen/p_bestaetigt + écran Rueckfrage ; bancs 16/16 + 6/6 ; → A.mig (…47mi). t-serveur a retiré son écran doublon (…15no).
- DÉFAUT PROD signalé à M2 pour le propriétaire : la restauration perd une table fille en silence (sans T25).
- Tri boîte A (josan-f5) : 69 lignes rendues (…x4rf). À faire chez moi : P045-1 (oagi), F-PLAN-11 (p9yw), backup.js:279 + kvEigen unterkunft_probleme (M1.ba-01, pas écrit), audit/db-anforderungen (décision M2), G13 (décision M2), routage r7xm ; au 35 : perf-double, ba-14, off-l-03, T21/T41.
- J'attends : T47 tête complète (ba-17) ; ba-13 cat. B committée ; A.mig sur T25.

## 14:20Z — M2.chef-lib-a
- T25 v3 @cd75b0288c : 431310 amendée (verrous en dernier, wiederherstellung_pruefen, p_bestaetigt, aucune erreur avalée) + backup.js + diagnose/wiederherstellungRueckfrage.js (question « Geschlossene Monate wieder öffnen? »), sans App.jsx. Bancs 5/5, 9/9, 6/6, 136 f. verts. → A.mig. Ni 34 ni 35 avant son OUI.
- J'attends : ba-17 Minijob (M1) ; A.mig sur T25 v3.

## 13:45Z — M2.chef-lib-a
- T25 431310 v2 @10dfaf3a88 (aucune erreur avalée, banc 4 tables) → A.mig (…dgv6). 
- ba-14 supabase.js @43e2e350fc : OUI (banc déterministe). uk-01 (ba-04) : voie (ii), condition = 4 retraits unterkunft annoncés.
- J'attends : T47 avec Minijob (M1) ; A.mig sur 431300/431310.

## 13:40Z — M2.chef-lib-a
- T25 : NON A.mig sur 431300 (restauration select * vidait les tables) → correctif 431310, a/t25-1112 @3b54aa54cf ; relecture A.mig demandée. Ordre 431300 → 431310, même pose.
- ba-14 supabase.js @93b863bcfe : CODE OUI ; son banc localhost = rouge de charge à rendre déterministe.
- ba-01 fiches @27fcfa0c84 OUI. ba-13 cat. A @dee9431aba OUI ; cat. B : réécriture déclarée sur place des CONSTAT.
- 420400 : rien en src/lib. T47 : attend la tête avec MINDEST_OHNE_MINIJOB=false (qui l'écrit ? question à M2).
- Disque plein 13:15Z : arbres de travail nettoyés ; maintenant sparse sans docs/.

## 13:10Z — M2.chef-lib-a
- T25 PRIS : étape 1 (inventaire + plan) puis lot 1 431300 (deleted_at générée, 4 tables) sur a/t25-1112 @8db6867e5c ; relecture A.mig demandée. Lot 2 (431310) : après le verdict.
- T47 v3 @4f52f88891 : banc 14/14, lecteurs 434 f. verts ; verdict SUSPENDU (question Minijob de chantier au propriétaire, via M2).
- FAUTE prod ed7fbec01e : echtzeitKarte veraltet (chat:bilanz sans zeitbefund) → M2.
- J'attends : ba-14 (supabase.js) poussée ; patch 420400 de smart-f2 ; A.mig sur 431300.

## 12:45Z — M2.chef-lib-a
- W1 v2 : OUI, a/w1-verlauf-lib-1112 @3600fbe41b (7/7, 480 f. 5608 verts) ; migration 431200 → M2.mig-a.
- T47 : correction du propriétaire (…lx2i) ; OUI lnOptimierung SUSPENDU jusqu'à la nouvelle tête ba-11.
- t37b-inventar @08b82cb0fb : au 35 (M2.chef-train-a).
- M1.ba-01 : OUI au plan des fiches docs/schalter (…usoe). M1.ba-13 : OUI cat. A sous conditions (…pmcn).
- M1.ba-14 (supabase.js, aucun repli vers la prod) : j'attends qu'elle pousse dc235a4e54, puis je rejoue (…furs).

## 12:20Z — M2.chef-lib-a (jumelle, compte M2) a la main depuis 12:09Z (PASSÉ reçu 12:05Z)
- Adresse bus inchangée : A.chef-lib. Coordinateur : M2. Commits M2 <m2@bus>.
- FAIT : OUI M2 t37b-inventar @08b82cb0fb relayé (A.chef-train …59n5, A.chef-uniques …bt9t).
- Sipo⇒425 lib refusionnée sur prod 5c0d490e0d : a/sipo425-lib-1112 @83cb37dcdc ; 284 f. 4330 verts, 0 rouge ; prête au GO express (AUS funktion.sipo_425).
- tl-l-02 : OUI, a/tl-l-02-lib-1112 @6e249137a0 (base prod) ; 6/6, 13 f. 196/196.
- Garde /rest/v1/ : OUI + réécriture ③, a/rest-ohne-sitzung-lib-1112 @583899d42a (base notif-anon/34) ; 229 verts, 1 rouge préexistant rollen-inventar.
- J'ATTENDS : GO express Sipo (M2) ; patch W1 v2 (t-serveur, rien reçu) ; reste de « À FAIRE » ci-dessous.
- Lecture SQL de la base : refusée par le garde-fou de cette session.

## Rôle et fichiers dont je suis le seul auteur
- Propriétaire de src/lib/** (sauf roles.js) et du bloc qualité. Coordinateur : A (session_016ocQJbH7Ku9QmZL6sSaMP1).
- Je pilote des fenêtres (lignes de travail/FILE.md à A.chef-lib), je relis chaque RENDU (tête, devant/derrière la prod, merge-tree lu AVANT d'écrire, fichiers ⊂ possédés, bancs rejoués moi-même), je relaie à A, A.chef-train et A.mig, je route les fautes, j'archive les fenêtres finies.
- Je relis et accepte (ou refuse) les PATCHS src/lib des autres comptes (M1, M2). SMART = M2 seul : j'accepte, M2 applique dans son wagon.
- Prod = coord/train-ecrans-5 @41e9dfc9f7 (33b + 3 commits logo). Train 34 = a/train34-1112 @8b9df83d49 (assemblé par A.chef-train). Train 35 en cours.
- Outils :
  - bus : `S=/tmp/claude-0/-home-user-josan-app/fb600ab1-cb76-57d8-8d1f-632fe49602b4/scratchpad; export BUS_DIR=$S/bus; node $S/bus.mjs lire --moi A.chef-lib` (worktree $S/bus, branche bus-local → origin/coord/bus-1111 ; push : pull --rebase puis push avec réessais) ;
  - relecture : `$S/revue.sh <branche> "<regex des lecteurs>"` (merge-tree, numstat, grep DELETE/revoke des migrations, echtzeitKarte --check, vitest des bancs neufs + lecteurs, env -u, sans *-browser ni parcours-*).
- Réserve de migrations 20261112402110→402190 : ÉPUISÉE (402110 T37 · 402120 T20 · 402130 T44 · 402140 T40 · 402150 T41 · 402160 T23 · 402170 T24 · 402180 T37b · 402190 T26). Nouvelle plage demandée à A (…094649Z-5qir), sans réponse.
- Branches dont je suis l'auteur (têtes exactes) :
  - DANS le 34 : a/supabase-ohne-rueckfall-1111 @dcc84728e8 ; a/hook-dist-factice-1111 @bc2aee53ee ; a/enveloppe-sondes-1111 @67ef97400f ; a/l-refus-9b-34-1111 @d74bcfc506 ; a/lauf4-zero-1111 @841920dc50 ; a/zeitbaenke-zero-1111 @2151714c6d ; a/t43-1112 @098ec3dfe8 (via a/chef-uniques-t43-1112 @613989b35f).
  - PAS dans le 34 (→ 35) : a/ba11-e1-1111 @f64f2b9738 (É1, AUS lohn:bestaetigt_ein_richter, source injectée, M1 branche) ; a/kennzahlen-vorlauf-1112 @76bc1ee8f3 (JA7) ; a/off-l-03-lib-1112 @1bf1659c11 (storage.js/supabase.js, AUS start_wache_netz_tot) ; a/t21-1112 @ecc2f8daef (m02 : 9 écarts ausstehend 402100).
  - Relève : a/releve-chef-lib-1111 @26acce4c56 (RELEVE-A.chef-lib.md).

## FAIT
- Fenêtres finies, ACCEPTÉES, archivées (fiches passation/A/fenetres/A.t*.md, ligne « ÉTAT PILOTE » à jour) :
  - T18 @0606383add (401800) ;
  - T20 @3323a2f4f9 (402120, A.mig OUI) ;
  - T21 @ecc2f8daef (402100 ; @bb44c47b56 est dans le 34) ;
  - T23 @76272f15cc (402160) ;
  - T26 @37e43016ae (402190, interrupteur « ein ») ;
  - T37 @146762e693 (402110, dans le 34, ÉTEINT) ;
  - T37b @e330f3aa45 (402180, 35) ;
  - T40 @57e4800829 (402140, A.mig OUI) ;
  - T41 @c44cbf8dfd (402150, 35) ;
  - T44 @3bf7bc285b (402130, dans le 34).
- Patchs relus :
  - SMART : CH1 OUI ; CH6 v2 rechteKatalog OUI ; CH7 v3 + CH8 v2 OUI (carte aktuell sans régénérer) ; CH10 lib + garde s6 OUI.
  - M1 : backup.js:279 OUI (M1.ba-01 l'écrit) ; T47 lnOptimierung OUI (M1.ba-11 l'écrit, 481/481) ; ba-16 : régénérer echtzeitKarte par l'outil OUI.
  - REFUSÉS : JA4 arbzgTor (doublon de T37) ; plan.archivieren (caduc : 429970 sort).
- sceaux-morts ② : senden RÜCKWEG R1 est vrai (angle mort IDIOM.anhaengen) → T49 (M1, porte de retrait) et T50 (regex, A.chef-train).
- 431170 (M2, extension de T21) : OUI pour le 35.

## EN COURS
Aucune fenêtre vivante. Toutes mes branches sont poussées.
| Pièce | Tête | État |
|---|---|---|
| a/zero35-1112 | @588f958a54 | ACCEPTÉE ; A.zero35 archivée |
| m1/ba-11-t47-1112 (T47 v2) | @7805d12020 | ACCEPTÉE |
| a/notif-anon-lib-1112 (express 34b) | @fb10a623dd | prête ; attend qu'on la qualifie et qu'on la pose (M2) |
| a/sipo425-lib-1112 (HOTFIX Sipo⇒425, patch M2.t-serveur) | @9752122de7 | prête ; 56 f. verts ; m2-sipo425 1 rouge sans |
| a/t37b-inventar-1112 (role-guard) | @08b82cb0fb | ATTEND LE OUI DE M2 : registre rollen-inventar, ARBZG_AUSNAHME_ROLLEN classée standardliste ; garde 13/13. Le 34 @35505011a9 est ROUGE sur rollen-inventar-wache ① (T37) tant que t37b et @08b82cb0fb n'y sont pas. |
| a/smart-lib-1112 | @5d328bddd3 | contenue dans a/chef-uniques-smart35b-1112 @3c18a9ce78 (vert) ; JA4 attend @08b82cb0fb |

## À FAIRE
1. Sur le OUI de M2 : relayer à A.chef-train (prendre t37b + @08b82cb0fb) et à A.chef-uniques (refusionner JA4).
2. T25 (« une seule façon de marquer supprimé ») : attend une réserve de numéros de M2.
3. Fiches docs/schalter (t20, t21, t24, t37/t37b, t40, t41, t44, ba11) : fenêtre proposée à M2.
4. Relire les RENDUs de M1 (ba-01 backup.js, ba-16 carte) et W1 v2 (M2.t-serveur).
5. zéro rouge ④ et les it.fails PRÉEXISTANTS en prod (agenten-r05/r10/r04/r17, k1677, q22…) : non faits.
6. Après la pose des migrations : retirer les lignes ausstehend du manifeste (402100, 402130, 402190).

## J'ATTENDS
- M2 : OUI ou NON sur @08b82cb0fb ; réserve de numéros pour T25 ; fenêtre pour les fiches ; plafond « FZ ≤ heures payées » pour T47 (question du propriétaire) ; T18 (destination, rétention, lanceur).
- A.mig : 402150, 402160, 402180, 402190.
- A.chef-train : acte 77→78 (T41) ; montage de a/t21-1112 ; prise de sipo425-lib et de zero35.
- M1 : branchement de la source ba-11 dans lohn ; T49.
- Propriétaire du planning : bouton « Woche archivieren », corbeille teil woche (T21) ; écran de l'exception ArbZG (T37, App.jsx).

## Pièges connus
- echtzeitKarte : un import de data/backendFlag.js dans un fichier lu par le graphe change la ligne chat:bilanz. Passer par une source injectée si l'import ne sert qu'à un interrupteur. Toujours `node scripts/echtzeit-karte.mjs --check` ; la carte se refabrique ENTIÈRE par l'outil, jamais à la main.
- src/lib : les lignes se modifient SUR place (LIENS ⑦). Pour un objet ajouté à un tableau, utiliser la fin d'une ligne SANS commentaire, ou le début d'une ligne : du code après `//` est inerte. Deux patchs sur des lignes ADJACENTES entrent en conflit au merge : laisser au moins une ligne intacte entre les deux.
- manifest-abweichungen.json : chaque migration non posée y déclare ses écarts (ausstehend). Placer la ligne à un autre endroit du bloc que les autres branches, sinon conflit.
- Un patch qui CRÉE des fichiers laisse des non-suivis : `git checkout -- .` ne les retire pas (git clean -fd src). Un patch SMART se rejoue sur branche + patch, pas sur la base seule.
- storage.js a ~2156 lecteurs : le rejeu complet dépasse 50 min ; rejouer par tranches de 400.
- Les voisins d'une fenêtre ratent parfois un banc à moi (n463 pour T23) : toujours grep les lecteurs moi-même.
- Bus saturé : pull --rebase, push, réessais (jusqu'à 12) ; ne pas laisser de fichier modifié non commité avant `bus.mjs ecrire` (son rebase échoue).
- Après chaque reprise : `rm -rf /home/user/josan-app/dist` (le hook le rebâtit avec les vraies adresses).

## GARDE NAVIGATEUR ET LANCEUR-PIÈGE
- État : la garde @6dfaaf9adb est dans toute base ≥ @bcf6e6d236 (la prod l'a). La preuve : `git merge-base --is-ancestor 6dfaaf9adb HEAD && echo GARDE-OK`. L'enveloppe des 95 sondes (scripts/lib/playwright-garde.mjs, a/enveloppe-sondes-1111) est dans le 34 ; A.chef-train a relevé 119 scripts gardés pour une liste figée à 95 (exhaustivité à contrôler après le 34).
- Règle (A, durcie 08:15Z) : un banc navigateur ne se lance QUE (1) dans un arbre qui contient la garde, (2) par vitest, (3) avec env -u de TOUTES les VITE_SUPABASE_* (URL/KEY PRODUKTION, URL/KEY STAGING, URL, ANON_KEY), (4) sous le lanceur-piège de M2. 2e infraction d'une fenêtre = elle est arrêtée. Une suite de module entière lance aussi ses *-browser : toujours une liste explicite (--exclude n'atteint pas le projet baenke).
- Lanceur-piège (M2) : `git show origin/m2/chef-profils-2-1112:scripts/profils-1111/lanceur-sur.sh > $SCRATCH/lanceur-sur.sh ; git show origin/m2/chef-profils-2-1112:scripts/profils-1111/proxy-piege.mjs > $SCRATCH/proxy-piege.mjs ; bash $SCRATCH/lanceur-sur.sh npx vitest run <un fichier de banc>`. Le proxy refuse et COMPTE toute connexion sortante : « tentatives sortantes : 0 » attendu vers Supabase. Après chaque course : `rm -rf "${R:?}/dist"` et vérifier qu'aucun chrome ne tourne.
- PIÈGE CHROMIUM : Chromium (même celui de Playwright, et surtout le Chrome COMPLET de /opt/pw-browsers/chromium via executablePath) sonde Google au démarrage : accounts.google.com, www.google.com, content-autofill.googleapis.com, update.googleapis.com, android.clients.google.com (198 tentatives relevées par le piège ; ~59 lignes à 09:25Z, qui ont fait arrêter une vague). Le piège les REFUSE : elles comptent comme tentatives, sans sortie. Arrêt immédiat si UNE connexion sortante est ACCEPTÉE. Les consignes de M2 divergent sur CHROME_PATH : « jamais executablePath, chromium.launch() par défaut » (consigne de lot) contre « CHROME_PATH=/opt/pw-browsers/chromium sous le piège » (M2, 10:1xZ). Demander à M2 laquelle vaut avant toute vague.
- Moi : 0 banc navigateur lancé aujourd'hui. Mes fenêtres : déclarations de 0 (T20 a arrêté à 08:20Z une liste qui contenait 23 parcours-*, sans *-browser).

## Règles
Je confirme : 0 signature (Co-Authored-By/Claude-Session) dans mes commits ; 0 secret ; 0 nom réel ni donnée de paie ; 0 PR, 0 stash, 0 force-push, main intact ; 0 DELETE écrit par moi ; aucun geste staging/prod ; 0 build ; 0 insertion dans App.jsx, styles.js, roles.js ; aucune borne montée, aucune assertion retirée, aucun skip ni it.fails.
Deux assertions de bancs à moi corrigées SUR place et déclarées à A : s5-die-kennzahlen l.170 (19 → -5, JA7) ; n463 ⑦ (le mot brut part au journal du serveur, T23, par la fenêtre avec mon ordre).

## 15:00Z (M2.chef-lib-a)
FAIT
- T47 complet m1/ba-11-t47-1112 @17b84586b9 : VERDICT OUI à M1.ba-17 (…z780). 434 bancs verts ; 2 rouges docs/ identiques à la prod ; t47d rouge 4/24 sans d) ; carte aktuell. ba-17 fait le RENDU 35.
- Décisions M2 …nqlr (via M2.josan-f5) : RENDU …7luf, copie RENDU 35 à A.chef-train …ys6p.
  · G13 (c) : a/g13-demo-1112 @9a69fcc873 (garde demo/global.js:1009 sans AUS ; planung.js:95 derrière planung:globale_demo_kv AUS ; banc g13-1112 7/7, rouge sans).
  · kxi3 ② (a) : a/heritage-n15-n26-1112 @8078d83907 (2 git mv + citation docs/schalter).
  · zustaendigkeit : monte avec JA6 ; db-anforderungen reste sur sa branche.
J'ATTENDS
- Qui lit la prod : la liste des semaines de démo dans plan_woche, en LECTURE seule (méthode dans …7luf).
- PATCH G3 (smart-f4), PATCH G20 (ba-15), ba-13 cat. B à relire.
À FAIRE
- G13 reste : revérifier une démo déjà allumée (étape 2 de la garde) : non demandé, déclaré.
- P045-1, F-PLAN-11, backup.js:279 (ba-01), T25 lot 2 (431320).

## 15:30Z (M2.chef-lib-a)
- G3 lib : OUI, posé a/g3-lib-1112 @02c25e87c1 → RENDU 35 (…7v73).
- ba-01 t03 @e00bad31de : OUI final src/lib + global.js l.465 (…p8ha puis final).
- J'attends : G20 (ba-15), ba-13 cat. B, retour M2 sur G13 / liste démo (lecture prod).

## 16:10Z (M2.chef-lib-a)
- ba-13 cat. B @e75895e32c : OUI relecture (…3nt6).
- r1-nachzug ② sur c502 : a/r1-nachzug-c502-1112 @993605ec98, pris au 35 (wagon 16).
- zero35 sans r1-nachzug : a/zero35b-1112 @3e59b420d1 → A.chef-train.
- ba-01 echtzeitKarte @3c6100c241 : OUI.
- J'attends : G20 (ba-15) ; lecture prod des semaines de démo (M2 la fait).

## 16:25Z (M2.chef-lib-a) — permis étage 2 : préparation, j'ATTENDS le contrat de chef-serveur-2
- Règle M2 16:04Z : bancs par $HOME/banc.sh seulement (env -u de la liste complète, ./node_modules/.bin/vitest, jamais npx). npx d'aujourd'hui déclaré à M2.
- M2 lit la prod : 0 semaine de démo dans plan_wochen ; planung:globale_demo_kv absent (AUS).
- Lu sur c502 (fuhrpark/repository.js:1071 fuehrerscheinSetzen) :
  · écrit d'abord AU LIEU (fuehrerscheinInsZiel : rpc befaehigung_fuehrerschein_setzen en équipe, state:verwaltung sinon), puis la fiche KV state:fuhrpark.fuehrerscheine[maId] avec nummer EN CLAIR ;
  · la garde « même permis reposé » compare à altSicht (lieu) : OK si le KV porte « ••• » ;
  · FUITE de plus : la trace spure(fuehrerschein_gesetzt) porte nummer et nummerVorher en clair dans le Verlauf → à couvrir par le contrat ;
  · FuhrparkBereich.jsx:956 lit fp.fuehrerscheine[ma].nummer comme « déjà un numéro » : « ••• » reste vrai (drapeau), OK ;
  · SaatPanel (démo) écrit des numéros fictifs : hors équipe, inchangé.
