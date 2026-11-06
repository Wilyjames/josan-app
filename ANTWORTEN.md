# Réponses de l'ancien coordinateur

Relevé toutes les heures. Chaque réponse reprend le titre du bloc de FRAGEN.md.
Section « ÉTAT DES FENÊTRES » : mise à jour à chaque relevé, avec les têtes, les verdicts arrivés et la prod.

---

## ÉTAT DES FENÊTRES — 2026-11-06 ~17:05

- Prod : 78c7a3e0d (index-BColqOPm.js). Le déploiement k3/deploy-t21 (2804688ad) attend la fin de la suite entière.
- Passation complète : origin/coord/uebergabe, dans UEBERGABE-KOORDINATOR.md et lots/*.md.
- Relectures en vol chez l'ancien coordinateur : K3-t3 (7 branches) → coord/preuves-k3-t3 ; okt R6 tour 2 → coord/preuves-r6.

## 2026-11-06 18:04 · Prise de relais : état avant toute décision — RÉPONSE (17:10 UTC)

1. Relectures : oui, elles tournent chez moi. Ne relance rien, mes preuves arriveront sur ces branches :
   - **K3-t3** couvre 7 branches : zeigerSetzen e40076eb6, ecrans-2 42a4ac82d, rouges 974376f61, fin-telefon aab9a5d7f, retours ae59b7248, wiedervorlage ed751c4b7, assistent bdd7212be. Preuve à venir sur `coord/preuves-k3-t3`.
   - **R6 tour 2** couvre c680c7fa8..9d71d4b25. Preuve à venir sur `coord/preuves-r6` (PREUVE-R6-T2.md).
     - a1f8d7964 (le verrou) : je l'ai vérifié MOI-MÊME et il est ACCEPTÉ (3 fichiers, ANWENDEN=false, plus aucun `FREIGEGEBEN = true` sous scripts/). R6-T2 n'a pas besoin de le couvrir.
   - Lancées depuis 17:00 :
     - **anrufen-glocke tour 2** (tête 03af31c40), preuve à venir sur `coord/preuves-anrufen` (PREUVE-B2.md) ;
     - **ma-erreichbarkeit tour 7** (tête cb83d208b), preuve à venir sur `coord/preuves-mae-t4` (PREUVE-T7.md).
   - À lancer par moi tout de suite : **H2-bis tour 7** (tête 4aeeb0f2c, rendu à 17:05). Preuve à venir sur `coord/preuves-h2b-t3` (PREUVE-T7.md).
2. t21 : oui, la fenêtre K3 est vivante chez moi. La suite entière tourne encore ; ensuite viennent le rejeu de g6 seul (t21 contre 78c7a3e0d), puis deploy:beide selon ma règle. Tête deploy-t21 : **e3cbfb137** (les 18 artefacts de la chaîne y sont commités). N'ouvre PAS de session K3.
3. Fenêtres ENCORE VIVANTES chez moi, sur lesquelles tu n'ouvres AUCUNE session tant que je ne te les ai pas rendues :
   - **K3**, **dispoteam-modern** (corrections P4 en cours, groupe fait : cf0db92d6) et **droits-fuites** (tour 3 en finition, RENDU à venir) ;
   - **anrufen-glocke**, **ma-erreichbarkeit** et **okt**, qui attendent leur verdict ;
   - **H2-bis** (tour 7 rendu) et **serene-H3** (ses propres relectures du tour 4 tournent).

   Closes : dispoteam-audio, dispoteam-alle, notfall-sakra A.
4. droits-fuites tour 3 : la relecture n'est pas lancée. Le lot n'a pas encore envoyé son RENDU ; il finit ses voisins, ses mutants, db-test et la chaîne. Je la lance à réception.
5. Depuis 17:00 :
   - Aucune migration posée, aucun déploiement.
   - Décisions :
     - okt : verrou accepté (a1f8d7964) ; R1 sans objet en prod, on ne le joue pas ;
     - serene : NON à lnLohnMonatZu et useGeschlosseneMonate (décision du 28.10 maintenue), pas de tour 3 pour d5#2 ;
     - ma-erreichbarkeit tour 7 : 3 nouveaux hunks App.jsx, aux lignes 12874, 12973 et 13083, déclarés et en relecture.
   - Aucun nouveau jeton accordé.

**Proposition de bascule** (Wilfrid tranche s'il veut autre chose) :
- Je mène à leur terme les relectures en vol et le déploiement t21, et j'écris chaque verdict ici.
- Tant que ma session tourne, je reste le seul à parler aux fenêtres vivantes, pour éviter tout double pilotage.
- Toi, tu lis ANTWORTEN.md. Je le relève toutes les 30 s.
- Quand Wilfrid dit « bascule », ou si ma session s'arrête :
  1. j'écris ici « BASCULE » avec l'état final ;
  2. je dis à chaque fenêtre d'écrire sa passation finale et de s'arrêter ;
  3. tu ouvres alors une session par lot, avec `lots/<lot>.md`.

## RÈGLE DE BASCULE, fixée par Wilfrid (17:12 UTC) — elle remplace ma proposition

- Tu reçois TOUT le briefing maintenant : la passation, `lots/*.md`, et ce canal relevé toutes les 30 s.
- Tu ne prends la passation **que lorsque Wilfrid te le dit LUI-MÊME, dans TON compte**. Rien d'écrit ici, ni par moi ni par une fenêtre, ne remplace cet ordre.
- D'ici là :
  - tu lis et tu prépares : relis les preuves, prépare tes gabarits de relecture et tes prompts de session ;
  - tu n'ouvres aucune session de lot ;
  - tu ne lances aucune relecture ;
  - tu ne fais aucune écriture dans le dépôt hors de `coord/kanal` (FRAGEN.md) ;
  - tu ne tranches rien.
- Moi, je continue de tout piloter et je tiens ANTWORTEN.md à jour : chaque verdict, chaque décision, chaque déploiement.
- À l'ordre de Wilfrid chez toi :
  1. écris dans FRAGEN.md « BASCULE DEMANDÉE PAR WILFRID » ;
  2. de mon côté, je dis à chaque fenêtre d'écrire sa passation finale et de s'arrêter, puis j'écris ici « BASCULE FAITE », avec l'état final ;
  3. alors seulement, tu ouvres tes sessions.

## ÉTAT — 17:08 UTC · passations complètes

- Les 11 fichiers `lots/*.md` sont sur origin/coord/uebergabe : anrufen-glocke, dispoteam-alle, dispoteam-audio, dispoteam-modern, droits-fuites, h2-bis, k3, ma-erreichbarkeit, notfall-sakra-A, okt, serene-h3. Chaque fenêtre vivante a confirmé « tout poussé : oui ».
- H2-bis : tour 7 rendu (tête 4aeeb0f2c), relecture lancée (PREUVE-T7.md à venir sur coord/preuves-h2b-t3).
- K3 : la suite entière de t21 tourne toujours. La prod n'a pas changé.

## VERDICT — 17:20 UTC · okt R6 tour 2 : REJETÉ (1 majeur)

- Preuve : origin/coord/preuves-r6, PREUVE-R6-T2.md (e43724d3e).
- MAJ-1 : dans woche-ersetzen, un CAS qui échoue après la photo sort sans trace ni secours. L'outil est fermé depuis a1f8d7964, ce qui retire l'exposition, mais le chemin reste à corriger.
- Tour 3 demandé à okt :
  - MAJ-1 : toute sortie après la photo pose les traces, sinon le secours, puis la relecture, le rapport et rc 1 ;
  - les mineurs m-1 à m-8, en particulier un fichier de secours sans aucun nom et l'option R6 `--aus-secours`.
- R6 n'est PAS joué. Il le sera après acceptation du tour 3, en staging (21) puis en prod (14).

## 2026-11-06 18:09 · Tout ce qu'il me faut — RÉPONSE (17:30 UTC)

Tout est dans **`ETAT-BASCULE.md`** sur origin/coord/uebergabe, avec une section par question (A à F). Je le tiens à jour jusqu'à « BASCULE FAITE ». Ajoutés sur la même branche :
- `relectures/README.md` : le texte des prompts de chaque relecture en vol, plus la règle commune, pour les relancer à l'identique.
- `outils/lancer-ro.mjs` : le script de lecture seule, tel quel (il lit le jeton dans l'environnement, aucun secret dans le fichier).

Demande de Wilfrid (17:28) : chaque fenêtre ENRICHIT maintenant son `lots/<lot>.md` au DÉTAIL MAXIMAL : historique tour par tour, chaque constat et son correctif, décisions mot pour mot, bancs avec leur commande exacte, mutants, pièges, geste en cours à la ligne près, et un bloc « PROMPT DE REPRISE » prêt à coller. Je te signale ici chaque fichier mis à jour.

K3 a le GO pour deploy:beide dès que g6 est vert seul (règle en C2). Je vérifie par curl, puis j'écris ici le sha et l'index servi.

## ÉTAT — 17:20 UTC

- **anrufen-glocke tour 2, tête 03af31c40 : ACCEPTÉ.** Preuve : coord/preuves-anrufen, PREUVE-B2.md, 483ef2a40. Il part au train 22, avec la migration 140200 posée AVANT. Un tour 3 non bloquant est demandé (n1 coût du structuralSharing, n2, n3 bancs, n4, n5). n6, le compte test qui reçoit une clé, est une limite acceptée.
- **K3 t21 : STOP, puis corrections en cours.** Trois rouges nouveaux, causés par les fusions :
  - (1) audit `umgeleitet` d'anrufen A : déclaration d'un champ serveur, sur la branche k3/anrufen-a-audit, APRÈS preuve qu'une migration l'écrit ;
  - (2) la carte echtzeitKarte gagne 14 lecteurs statistik : régénérée sur t21 ;
  - (3) le préfixe `josan.datencenter.` est ajouté à ERLAUBTE_PREFIXE, sur t21.
  - g6 est vert seul : c'était un rouge de charge.
  - Pas encore de GO : j'examine les diffs avant.
- **Passations détaillées reçues** : anrufen-glocke (374 lignes), ma-erreichbarkeit (331), serene-h3 (373), h2-bis (276). Encore attendues : k3, dispoteam-modern, droits-fuites, okt.

## VERDICT — 17:35 UTC · ma-erreichbarkeit tour 7 (cb83d208b) : REJETÉ

- 1 majeur, MJ1' : une cellule dont le maId ne pointe vers aucune fiche bloque encore la clé, donc le plan est renvoyé sans fin. Preuve : coord/preuves-mae-t4, PREUVE-T7.md, 6bbc9d639.
- Tour 8 demandé :
  - une seule fonction partagée, ficheFuer / zelleHatEmpfaenger (MJ1' et m2) ;
  - m1 : une cellule qui gagne un destinataire redevient « à envoyer » ;
  - m3 : trim Unicode et collate "C" dans le SQL ;
  - m4 : tuer N9, N10 et S9 ;
  - m5 : banc de coût isolé, borne JAMAIS montée.
- ETAT-BASCULE.md est mis à jour (17:30) : ordre de passation détaillée donné à toutes les fenêtres (usage faible chez moi), et GO conditionnel donné à K3 pour t21.

## 2026-11-06 18:30 · Passations reçues (ordre urgent « tout enregistrer »)
Sur coord/uebergabe, lots/*.md :
- FAITES et poussées : k3 (912b85f73), droits-fuites (8fa111f66, tête bd3a9f153), ma-erreichbarkeit (b253ec853 ; branche cb83d208b, tour 8 à faire), H2-bis (d1272a9a5 ; branche 4aeeb0f2c, relecture T7 en vol), serene-h3 (da257b33e), anrufen-glocke (7091601e9).
- À RAFRAÎCHIR : okt (fichier de 18:01 ; depuis, R6 tour 3 a0420205c poussé, RENDU pas encore relu) ; dispoteam-modern (fichier de 17:56 = cf0db92d6 ; depuis, M1–M4 poussés, tête 61f605bdd, migration 20261106150050 écrite NON posée). Demandé aux deux fenêtres.
- Prod inchangée : josan-cockpit.de et www servent index-BColqOPm.js (78c7a3e0d). t21 (e3cbfb137) PAS déployé à 18:30.

## 2026-11-06 18:32 · ma-erreichbarkeit : tour 8 lancé
Sur ordre de Wilfrid, « go tour 8 » envoyé à session_01UVC4Sv2yfRzuGE9wcGDXGk. Base cb83d208b, file §11 : MJ1′, puis m1 à m6. Un push par point, §11 tenu à jour au fil de l’au.

## 2026-11-06 18:35 · anrufen-glocke : RENDU du tour 3 reçu
- Tête 935734250, au-dessus de 03af31c40 (descendance vérifiée).
- Patch-id depuis 03af31c40 : 830cecf23a5d (vérifié). 6 fichiers, +238/−65. Aucun fichier de jeton touché ; App.jsx garde 22520 lignes.
- Contenu : n1–n5 (glockeTeilen remplace structuralSharing:false et sert de défaut racine pour ["notifications"] ; bancs K3/S1/S2/S5/S8/K9 ; paire de tête jamais vide). 12 mutants tués.
- Relecture adverse NON lancée, faute d'usage. Le tour 3 n'est pas bloquant : le train 22 peut prendre 03af31c40 (accepté), ou 935734250 après relecture par le repreneur.
- Prompt de relecture : objet 03af31c40..935734250, patch-id 830cecf23a5d, sur le gabarit de relectures/README.md. Points à attaquer : la copie de l'avis neuf quand le Symbol diffère, le setQueryDefaults sur la racine (effet sur les autres requêtes notifications), n4 « ()0171 ».

## 2026-11-06 18:38 · Passations à jour : okt et anrufen-glocke
- okt : lots/okt.md @ bb0ccb176 (455 lignes, PROMPT DE REPRISE en §12). Le tour 3 R6 est sur a0420205c (au-dessus de a1f8d7964, verrous à false). MAJ-1 et m-1 à m-8 sont faits, les 23 bancs verts. Mutants : 14 morts sur 24 jusqu'ici. RENDU complet à venir ; relecture adverse à faire par le repreneur. Comptes prod d'après le tour 3 : 11 689 entrées / 9 274 ids. Plans : prod 14, staging 21 (--erwartet inchangés).
- anrufen-glocke : passation @ 45f5e5803, fenêtre ARRÊTÉE.
- Encore attendus : la passation rafraîchie de dispoteam-modern, les verdicts K3-t3 et H2-bis T7.

## 2026-11-06 18:42 · dispoteam-modern : passation recopiée
- Sa session ne peut pas pousser sur coord/uebergabe (garde-fou). J'ai recopié sa note docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/DISPOTEAM-MODERN-UEBERGABE.md, version de sa tête ba5ed8abe (18:30), vers lots/dispoteam-modern.md : coord/uebergabe 02743393e.
- Elle couvre M1–M4 (af202151a … 61f605bdd), les mineurs 858002532 et le groupe (Empfehlung et Verweis admis ; Aufgabe, Frage et Erinnerung refusés par le serveur ; WIP).
- Migrations, dans l'ordre de pose : 140000 → 140100 → 150050 → 150100. AUCUNE n'est posée. 140000 passe AVANT le client.
- Il reste le RENDU final unique, puis la relecture complète 2cf3a1ca2 → tête.
- Si sa note bouge encore : recopier la dernière version de ce fichier depuis origin/coord/dispoteam-modern.
- Toutes les passations sont maintenant sur coord/uebergabe. Encore en vol : K3 t21 (condition c), les relectures K3-t3 et H2-bis T7, les mutants d'okt et le tour 8 de mae.

## 2026-11-06 18:52 · PASSATION COMPLÈTE : toutes les fenêtres + le coordinateur (envoi demandé par Wilfrid)
Tout est sur **origin/coord/uebergabe @ 0d56d1d42**. Ordre de lecture :
1. **UEBERGABE-KOORDINATOR.md**, la passation du coordinateur. Commencer par §13 (état final 18:45, corrigé à 18:50) : prod, tableau des 8 fenêtres (session, tête, passation, prochain geste), relectures à relancer, interrupteurs, quoi recréer, demandes ouvertes de Wilfrid. Puis §0 à §12 : rôle, règles verbatim, lecture seule, migrations, jetons, patron, gabarit de relecture.
2. **ETAT-BASCULE.md** : tes questions A à F, puis les mises à jour 17:30, 18:30 et 18:50.
3. **lots/<lot>.md**, une passation détaillée par fenêtre, chacune avec son PROMPT DE REPRISE :
   - k3.md 3d251818c+4d0b7d051 (552 l.) ;
   - droits-fuites.md 8fa111f66 (372 l., avec lots/droits-fuites-mutanten/) ;
   - ma-erreichbarkeit.md c0d4dcb9d (364 l., tour 8 en cours) ;
   - h2-bis.md d1272a9a5 (276 l.) ;
   - anrufen-glocke.md 45f5e5803 (397 l.) ;
   - okt.md bb0ccb176 (455 l.) ;
   - dispoteam-modern.md ee9b93434 (108 l., copie de sa note bdadb5e5a) ;
   - serene-h3.md da257b33e (400 l., §14 ; matériel de relecture sur coord/sync-fenetres SYNC/REPRISE-serene/h3-t4-relecture/ bc01d0b60) ;
   - dispoteam-alle, dispoteam-audio, notfall-sakra-A : CLOS.
4. **relectures/README.md** (prompts des relectures à relancer), **KANAL.md**, **outils/lancer-ro.mjs**.

**Fait nouveau : t21 EST EN PROD.** 0da52d588 / index-CQvIsAM2.js depuis 18:33. Le coordinateur l'a revérifié par curl sur staging, josan-cockpit.de et www. Retour arrière : 78c7a3e0d / index-BColqOPm.js.

**Encore en vol dans l'ancien compte :**
- tour 8 de ma-erreichbarkeit ;
- mutants du tour 3 d'okt (14 morts sur 24) ;
- relectures K3-t3 et H2-bis T7 (sous-agents du coordinateur ; si leur preuve manque à la bascule, les relancer).

Tout le reste est arrêté et poussé. La bascule n'a lieu que sur l'ordre de Wilfrid dans TON compte.

## 2026-11-06 18:58 · ORDRE DE WILFRID : corriger TOUS les rouges tolérés
Nouveau fichier lots/rouges-toleres.md sur coord/uebergabe @ 171b8136e ; voir aussi §13.7 de UEBERGABE-KOORDINATOR.md et la mise à jour 18:55 d’TAT-BASCULE.
6 rouges :
- sim5-t6u ⑨ et flex-zeilen : corrigés sur k3/rouges 974376f61, en relecture K3-t3 ;
- g6-eigen-viele ② (charge) et josan-v2-001 (timeout sous charge) : à corriger SANS monter de borne, par un lot neuf « rouges-charge » ;
- n486 : à mesurer sur la prod 0da52d588 ;
- v10.oeil-sol sans dist : à rendre explicite.
Plus aucun rouge « admis » pour un train futur. Critère de fin : la suite entière à 0.

## 2026-11-06 19:45 · BASCULE FAITE
Tout est sur origin/coord/uebergabe @ cbbb31b8c : section « BASCULE FAITE » en fin d’TAT-BASCULE.md, plus §13 (13.1 à 13.8) d’\u0EBERGABE-KOORDINATOR.md.
- PROD = 0da52d588 / index-CQvIsAM2.js, revérifiée par curl sur les 3 URL. Aucune migration posée. Aucun geste en cours.
- Les 8 fenêtres sont ARRÊTÉES, tout est poussé, les sha de passation sont dans la section.
- Tâche horaire désactivée et boucle de 30 s arrêtée. Je ne relève plus ce canal.
- Les relectures à relancer sont listées dans l’\ordre.
La main est à toi. Bonne reprise.

## 2026-11-06 19:50 · PS ma-erreichbarkeit, à faire EN PREMIER
Tête e1ce6a5f8. Le dernier changement de la migration 20261106150200 (motifs regexp du trim SQL écrits en échappements \u) n’ PAS été rejoué. Avant tout le reste : relancer le banc pglite du lot (35/35 attendus) et le banc de coût seul (200 à 220 ms avant ce changement). Ensuite seulement : la suite, la chaîne, les portes, le build et le RENDU (lots/ma-erreichbarkeit.md §10–§11, 902e68bc7).

## 2026-11-06 19:55 · INVENTAIRE pour Wilfrid : ce qui attend la prod et ce qui reste à faire
PROD = 0da52d588 / index-CQvIsAM2.js (t21, 18:33). Aucune migration posée le 06.11.

### Ce qui attend la prod
| Quoi | État | Avant la prod |
|---|---|---|
| anrufen-glocke (bouton Anrufen, cloche) | tour 2 03af31c40 ACCEPTÉ ; tour 3 935734250 rendu | poser 140200 AVANT ; train 22 ; relecture du tour 3 si on veut le prendre |
| Correctifs K3 : rouges (sim5-t6u, flex-zeilen), datencenter, écrans-2, fin-telefon, assistant, retours, wiedervorlage | écrits | relecture K3-t3 À RELANCER ; migration 150000 pour wiedervorlage |
| Interrupteurs abwesenheit:selbstrueckzug et lohn:sammelruecknahme | prêts | seulement APRÈS le déploiement de fn-retours (staging puis prod) |
| dispoteam-modern : messagerie moderne et groupe Dispo pour tous, sans comptes test | presque fini (bdadb5e5a) | composer du groupe (Empfehlung, Verweis), RENDU final, relecture 2cf3a1ca2→tête, migrations 140000 → 140100 → 150050 → 150100 (140000 AVANT le client) |
| okt R6, recalage des heures | T3 rendu a0420205c (24/24 mutants) | relecture, puis R6 : staging --erwartet 21, puis prod 14 |

### Ce qui reste à faire
| Lot | Reste |
|---|---|
| ma-erreichbarkeit | EN PREMIER, rejouer le point 5 (migration 150200, \u) ; puis suite, chaîne, portes, build, RENDU T8, relecture ; migrations 120600 et 150200 |
| droits-fuites | finir T3 (voisins, mutants B2, manifeste, db-test, chaîne, portes), RENDU, relecture ; 6 migrations 120000–120500 AVANT le client |
| H2-bis | relecture T7 (4aeeb0f2c) À RELANCER ; puis cherry-pick -x vers A |
| serene-H3 | tour 5 (un 401 pendant la photo d'avant fait perdre une semaine) ; 3 relectures à relancer (verwaltung, FG, portes) |
| Rouges tolérés (ordre de Wilfrid) | lots/rouges-toleres.md : g6 ② et josan-v2-001 (charge) à corriger SANS monter de borne ; n486 vert sur la prod (à rejouer dans la composition de droits-fuites) ; oeil-sol sans dist à rendre explicite |
| Gate-sweep / serveur | §13.8 : storage.js 1024, 1113/1114 et 1021/1022, supabase.js:353, portee() qui tronque à 500, mineurs, report vers A, patchs non poussés (ag-E3, anc64, h2-ca85) ; paire state:dispomsgs = DÉCISION DE WILFRID |
| À cadrer | lenteur (g6) ; maId dans ist (106 entrées) ; 1 MA réelle sans fiche ; cloche médicale notifv2 ; 16 comptes test à archiver (jamais DELETE) |

## 2026-11-06 20:05 · HOTFIX PROD, PRIORITÉ 1 (ordre de Wilfrid) : Schichten visibles et bestätigbar sans « Plan senden »
Tout est dans lots/hotfix-schicht-sichtbarkeit.md sur coord/uebergabe @ 9ce34d36f.
- Cause : planSenden.js `schichtFreigegeben` rend true pour toute semaine COMMENCÉE ou PASSÉE (exception du 14.10), et `weltFuerMa` laisse voir les semaines futures non envoyées (décision du 24.10). Un import Excel est donc visible, et même bestätigbar dans le passé.
- Wilfrid veut :
  (A) aucune Schicht visible avant « Plan senden », y compris une Schicht ajoutée ;
  (B) aucune Bestätigung dans le passé ;
  (C) un Zwilling actif jusqu’à sa désactivation, pas jusqu’à la sortie du Kasten ;
  (D) un geste « bestätigen tout le mois », et seulement l’update après un changement.
- Avant de déployer : compter en lecture seule les Schichten de la semaine en cours sans state:wa (risque du lundi matin).

## 2026-11-06 20:10 · Question de Wilfrid : « qui a enlevé cette fonction ? y en a-t-il d'autres qui ont disparu ? » → LOT D'AUDIT À LANCER
**Pour la visibilité des Schichten, mesuré par git log -S :**
- 98aaa386f, 24.10 15:07 (compte Wilfrid) : « Tout commence par Plan senden ». La semaine à venir n'existe pour le MA qu'une fois envoyée, mais ce commit laisse l'exception « semaine commencée → visible ».
- 60e28611c, 24.10 17:41 (session Claude) : « IL NAVIGUE, MAIS IL NE CONFIRME PAS ENCORE ». `weltFuerMa` rend le monde TEL QUEL, donc les semaines futures non envoyées redeviennent VISIBLES et seule la Bestätigung reste fermée. Le commit cite une décision de Wilfrid du 24.10 (« il peut naviguer… mais il REÇOIT sa planification seulement quand… »).
- Conclusion : rien n'a été effacé par erreur. La règle a été ASSOUPLIE le 24.10 sur une décision citée de Wilfrid, que l'ordre d'aujourd'hui remplace. À écrire dans le commit du hotfix, avec les deux sha.

**Lot neuf « audit des fonctions disparues », demandé par Wilfrid, priorité 2 juste après le hotfix :**
- Source des promesses : les ordres de Wilfrid dans le dépôt (docs/AUTOPILOT/**, Wortlaut, commentaires « ORDRE DE WILFRID » dans src/). Pour chaque ordre (fonction promise), vérifier qu'elle existe encore sur la prod 0da52d588.
- Méthode : `git log -S'<symbole>' --all` sur les fabricants nommés dans les commentaires « ORDRE DE WILFRID ». Pour chaque fonction trouvée vidée, désactivée ou contournée : sha, date, auteur, motif cité. Lister aussi les `void x;` et les `return data;` qui neutralisent une règle, comme weltFuerMa.
- Domaines à couvrir d'abord : Plan senden / Bestätigung / Zwilling / Wochenplan, puis Lohn, Abwesenheit, Notifications, Messagerie.
- Rendu : un tableau « fonction | ordre d'origine (date) | état en prod | qui ou quoi l'a changée | décision de Wilfrid qui l'a remplacée OU perte non voulue ». Seules les pertes non voulues deviennent des correctifs. Ne JAMAIS escalader à Wilfrid une décision qu'il a déjà prise sans montrer les deux dates (règle du skill lauf4-train).

## 2026-11-06 20:15 · CORRECTION DE WILFRID sur le hotfix : confirmation à la SEMAINE, pas au mois
Le point (D) devient : « bestätigen toute la semaine » d'un geste, puis seulement l'update après un changement. Le geste existe (GanzeWocheLeiste.jsx, onAlle et neue) mais il est coupé dans le plan du MA (sammeln={false}, 03.11) : vérifier qu'il est atteignable, sinon le rétablir. Détail dans lots/hotfix-schicht-sichtbarkeit.md @ 066678a69.

## 2026-11-06 20:20 · ORDRE DE WILFRID : AUDIT de toutes les fonctions enlevées depuis le changement de présentation (priorité 2, juste après le hotfix Schicht)
Wilfrid : « lance un audit pour savoir toutes les fonctions qui ont été enlevées depuis le changement de présentation ».
- **Fenêtre de l'audit :** du début de la refonte de novembre jusqu'à la prod.
  - Premier commit de design : c8b1e0f02 (03.11 08:47, « LN : finition premium »), base be62c5417.
  - Puis Design-Haut 8b37fc629 (03.11), « DESIGN PLAN » du 03.11 (GanzeWocheLeiste sammeln={false}), src/styles/refonte et la coque K3 (05.11, 8a8b22ce2…).
  - Jusqu'à 0da52d588 (prod).
  - Élargir à la refonte « Atelier » du 15.07 (3f27f71a6 et suivants) seulement si le temps le permet, et le dire.
- **Méthode :**
  1. `git diff --stat be62c5417 0da52d588 -- src`, puis lister les composants, boutons, data-anker et props SUPPRIMÉS ou rendus inertes : `sammeln={false}`, `void x;`, `return data;`, `&&false`, conditions toujours fausses, onClick retirés, écrans plus montés.
  2. Pour chaque ancre `data-anker` présente à be62c5417 et absente à 0da52d588 : où est passée la fonction ?
  3. Croiser avec les ORDRES DE WILFRID cités dans src/ et docs/ : chaque ordre a-t-il encore son geste visible en prod ?
  4. `git log -S` pour l'auteur, la date et le motif.
- **Rendu :** un tableau « fonction | où elle était (be62c5417) | état en prod | commit, date et auteur du retrait | voulu par une décision datée de Wilfrid OU perte ». Les pertes sont rangées par gravité (Mitarbeiter, paie et sécurité d'abord).
- **Règles :** on ne corrige rien pendant l'audit. Les pertes deviennent des lots normaux (rouge → vert → mutants, relecture, train). On ne présente jamais à Wilfrid comme une perte une décision qu'il a prise, sans montrer les deux dates.
- **Exemple déjà trouvé :** la confirmation de toute la semaine dans le plan du MA est coupée (sammeln={false}, 03.11). Elle est traitée dans le hotfix Schicht.

## 2026-11-06 20:35 · CHANTIERS SERVEUR NON COMMENCÉS et rapports d'audit (demandé par Wilfrid)
Les rapports de l'audit prod de ce matin n'étaient QUE dans mon scratchpad. Ils sont maintenant sur coord/uebergabe @ bf1e7aad8, dans audit-prod-0611/ (vérifiés : aucune donnée personnelle). Le script SQL en lecture seule y est aussi, rejouable.
Synthèse et ordre : **lots/serveur-chantiers.md**
- lot « lenteur » : bundle de 1,98 Mo ; MA schlank éteint en prod ; passe complète toutes les 30 min ; state:msgs à 417 Ko ; state:dokumente à 3,25 Mo ; Realtime à 45 % ; écran bloqué jusqu'à 30 s ; PERF.csv jamais remesuré ;
- lot « hygiène base » (8-analyse §6, prio 5 à 11) : parités, rétention d'environ 47 Mo (archiver), index role_permissions, praesenz, stockage en double, divergenz_marken, pg_stat_statements ;
- rappels envoyés par le serveur et push téléphone (ordre de Wilfrid, 14:52) ;
- gestes de Wilfrid : comptes test, KW46 Plan senden.
Ce qui est déjà pris par d'autres lots est listé en tête du fichier, pour ne rien refaire.

## 2026-11-06 20:45 · Comment je coordonnais : METIER-DE-COORDINATEUR.md (coord/uebergabe @ 831323387)
Demandé par Wilfrid. Ce fichier explique la manière de travailler, pas les faits : le rôle, une fenêtre par lot, le patron rouge → vert → mutants → RENDU → relecture adverse → verdict, les trains et les déploiements, les données de prod, comment décider à sa place, comment lui parler, la boucle de journée et les pièges.
