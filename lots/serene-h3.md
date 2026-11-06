# Passation — fenêtre serene-cray (K2) — lot H3, e09 pour B, d5#2 — 06.11.2026, ~18:20 Berlin

> Version détaillée (demande du propriétaire, relayée par le coordinateur à ~18:13 Berlin). Ce fichier se suffit à
> lui-même. Le scratchpad et les refs locales de l'ancienne session sont PERDUS avec son conteneur ; tout ce qui
> compte est sur `coord/sync-fenetres` (`SYNC/REPRISE-serene/`, `SYNC/ETAT-serene-cray.md`) et ici.
> Heures : « Berlin » sauf mention UTC. Une heure suivie de « ~ » est approchée (relevée après coup).

---------------------------------------------------------------------------------------------------------------

## 0000. ÉTAT AU 06.11 ~21:45 Berlin — H3 FINI (RENDU final), POINT 7 ÉTAPES 1 ET 4 LIVRÉES — prime sur tout le reste

### Têtes
- **H3 tour 6 bis** : patchs `coord/sync-fenetres:SYNC/REPRISE-serene/h3-t6b-1..5-*` (commit 8f7e9ac35), base d61b5c158,
  arbre **5c90a1105463a4da34654edd8164f7ca05fdd165**. patch-id --stable (12) : verwaltung 417b9d17c7fa · chat+backup
  d71cae3f8a3a · FG 2c935d482a4e · portes 4bc895a597c8 · épingle dbd983b2a558. Reconstruire : §8.1 avec `grep '/h3-t6b-[0-9]'`.
  (Les `h3-t6-*` sans « b » = tour 6 avant les mineurs de sa relecture : périmés.)
- **Point 7** : patchs `SYNC/REPRISE-serene/p7-lenteur-1..2-*` sur `origin/coord/lenteur` **4940c13b4** (arbre 124d5f070).
  Étape 1 : `lib/bootFrist.js` + ladeplan.js l.13/223/226 + `BOOT_FRISTEN` en fin (zust, lohn) ; délai 8 s, ÉTEINT d'usine
  (`BOOT_FRIST_AB_WERK = false`). Étape 4 : `lib/bootSchreiber.js` + banc de recensement (74 lignes, 108 appels, 0
  window.storage.set). Bancs : point7-etape1-boot-frist (8, 6 rouges sur 4940c13b4), point7-etape4-recensement-ecrivains (4).

### Verdicts
- t6 (relecture adverse, 2 agents, consignes et verdicts dans `SYNC/REPRISE-serene/h3-t6-relecture/`) : verwaltung
  ACCEPTÉ, chat+backup ACCEPTÉ, 2 mineurs chacun. t6 bis : 3 fermés (Freigabe décidée non écrasée A6 ; sortie d'usine
  partielle dite au journal et à la cloche, global.js l.921/929/938/939 ; câblage DiagnoseView l.1075 épinglé R6 ;
  notes l.753/755/756 mesurées). 1 DÉCLARÉ : fenêtre d'une microtâche entre la fin de sGet et h3L (démontrée seulement
  avec un faux réseau qui rend deux réponses dans la même tâche) — la fermer demande de relever l'issue DANS sGet (storage.js).
- Récapitulatif : t1 4 rejets ; t2 FG accepté ; t3 verwaltung+portes acceptés ; t4 FG+portes acceptés ; t5 verwaltung
  accepté, chat+backup rejeté ; t6 les deux acceptés → les 4 grappes ACCEPTÉES.

### Codes bruts (tête t6 bis)
Bancs de la grappe 17/17 = 0 (`h3-t6-auteur/bancs-t6.txt`). Voisins : chat+backup 62 fichiers / 1000 cas, verwaltung 126 /
2044, werksReset+DiagnoseView 83 / 1406 — 0 rouge (r25-r26 ⑥ : délai sous charge, vert seul, rouge aussi sur t5 sous
charge). CHAINE=0 PORTE1=0 PORTE2=0 (0/7487) GATE=0 (40/40). Preuves : branche `coord/preuves-serene-h3` (= 8f7e9ac35).

### Ce qui reste
1. Relecture des livraisons de ce RENDU : chez le compte C (ordre du coordinateur), la ronde suivante chez le compte B.
2. Point 7 étapes 2 (verrou d'écriture des clés en retard : 1 ligne storage.js APRÈS h2-bis, puis allumer
   `bootFristSetzen({ aktiv: true })`) et 3 (jeton App.jsx 1517/1636 : poser la valeur tardive `bootSpaetAnkunft(name)`
   par le même setter AVANT de lever le verrou). Texte du refus décidé : tt("Daten werden noch geladen – bitte kurz warten
   und erneut versuchen"). Limite étape 1 : le repli est celui de BOOT_ZUSTAND, pas le miroir (le miroir demande storage.js).
3. Le mineur déclaré de backup (microtâche) si le coordinateur le veut : option dans sGet (storage.js).
4. d5#2 gelé ; e09 pour B : rien.

### Pièges neufs
- Disque : 6 worktrees complets + ceux des relecteurs = disque plein (ENOSPC → « no tests » faux rouges). Retirer les
  worktrees finis ; relancer un « no tests ».
- Le commit 1 (verwaltung) appelle `sammleBackup({ h3Notiz })` qui n'existe qu'au commit 2 : seul, il retombe sur le
  jugement en fin de photo (t5) — voulu, sans perte.
- `bootVorab(lesungen, fristen = BOOT_FRISTEN)` : BOOT_FRISTEN est défini en fin de ladeplan.js (appel au boot, pas au
  chargement du module).

---------------------------------------------------------------------------------------------------------------

## 000. VERDICTS DU TOUR 5 (arrivés 06.11 ~20:10) — prime sur §00 pour la Tâche 1
- verwaltung (1e96664c9) : **ACCEPTÉ**, 5 mineurs (verdict-verwaltung.json). Le mineur 4 (unterkunft, finanzen,
  dokumentationen, fuelreq, koordination encore réécrits depuis {} dans werksReset, global.js:798-849, préexistant) est
  à TRANCHER par le coordinateur.
- chat+backup (1468889f6) : **REJETÉ** (verdict-chat-backup.json, banc rel5-backup.test.js dans preuves-t5-chat-backup.tgz).
  Bloquant (préexistant, aussi sur base et t4) : une clé tombée pendant la photo puis relue avec succès par un AUTRE
  lecteur avant la fin de la photo remet la version → `h3FotoSicher` (jugé en FIN de photo) ne voit rien → filet creux,
  le retour efface la semaine (cas X1-401, X1-503). Correctif : juger chaque clé AU MOMENT de sa lecture (l'aide h3V
  devient une note de l'ISSUE, posée juste après le sGet sur la même ligne). Mineurs : `H3_VERSUCHT` état de module →
  porter l'ensemble par appel (X2) ; note h3V l.838 (foto:d:) non mesurée (X4).
- → TOUR 6 pour chat+backup seule (rouge X1 → vert, mutants, voisins, chaîne, patchs h3-t6-*, relecture de la seule
  grappe chat+backup). Puis RENDU final.

## 00. REPRISE DU 06.11 ~19:55 Berlin — À LIRE AVANT TOUT (remplace §0, §9, §13, §14 pour l'état)

```
Tu reprends la fenêtre « serene-cray (K2) » / lot serene-H3 (josan-app, LAUF 4). Réponds en français, brièvement.
Coordinateur : session_016ocQJaH35WqXWHrxctauHm (send_message ; RENDU / BLOQUÉ / RECYCLE, 12 lignes max).
Clause 548 LEVÉE par le propriétaire (06.11 ~19:57) : ne t'arrête pas sur le modèle.
Lis ce §00, puis §2 (règles, toutes), §3 (motif), §8 (commandes ; remplace h3-t4 par h3-t5 et l'arbre par 801e5a112).
Tâche 1 : finir H3 — les verdicts de la relecture adverse du TOUR 5 (verwaltung, chat+backup) sont dans
  coord/sync-fenetres SYNC/REPRISE-serene/h3-t5-relecture/ s'ils sont arrivés ; sinon relance-les (§00.3).
  Les 2 acceptent → RENDU final au coordinateur (§00.4). Un rejet → tour 6 sur les seuls constats prouvés.
Tâche 2 : point 7 (démarrage bloqué 30 s), plan APPROUVÉ (§00.5) : étapes 1 et 4 d'abord, banc rouge d'abord.
```

### 00.1 Tête H3 TOUR 5 (patchs coord/sync-fenetres 82ca90b39, `SYNC/REPRISE-serene/h3-t5-*`, reconstruits par git am → arbre identique)
| Grappe | Commit | patch-id (12) | État |
|---|---|---|---|
| verwaltung | 1e96664c9 | 9d0531d0c8c4 | t4 REJETÉ → t5 en relecture |
| chat+backup | 1468889f6 | 19e070316890 | t4 REJETÉ → t5 en relecture |
| Fahrgemeinschaft | d3cea66c2 | 2c935d482a4e | ACCEPTÉ au t4 (inchangé) |
| portes de geste | a1c503de8 | 4bc895a597c8 | ACCEPTÉ au t4 (inchangé) |
| épingle sim5-t6u ⑨ | d3f2e4b0e | dbd983b2a558 | accepté |
Base d61b5c158 ; arbre de la tête **801e5a1124a78b3e896de87e7b75096be94ed23e**. Reconstruire : §8.1 avec `grep '/h3-t5-[0-9]'`.
Codes bruts du t5 : 14 fichiers de bancs h3 = 0 (`SYNC/REPRISE-serene/h3-t5-bancs.txt`) ; voisins 109 (backup/chat) + 134
(verwaltung) + 44 (werksReset) = 0 ; CHAINE=0 PORTE1=0 PORTE2=0 (0/7487) GATE=0 (40/40). RENDU t5 envoyé (~19:45).

### 00.2 Ce que le tour 5 a corrigé (verdicts t4 : `SYNC/REPRISE-serene/h3-t4-relecture/verdict-*.json` + preuves-t4-*.tgz)
- chat+backup (bloquant : 401 pendant la photo d'avant sur une clé que la photo RETIRE → filet creux, le retour efface la
  semaine) : backup.js — `h3V(k)` note chaque clé que sammleBackup TENTE de lire (même ligne que la lecture : l.758, 816,
  820, 824, 838) ; `h3FotoSicher` exige `frischGelesen` pour toute clé tentée ou portée, hors tranches du journal ; le
  Lesefehler n'est plus un critère (ceinture équivalente, mineur 3) ; drapeau de session plus lu. Mineurs : lecture de
  fond hors photo ne refuse plus ; verschiebenAnkuendigen.js ne présente plus « state:chatindex » comme un Kasten.
  Bancs : h3-backup-filet-session-morte (7, neuf ; 6 rouges sur t4), h3-chat ⑦ (2). Banc K6 du relecteur t4 rouge partout
  (attente fausse : b2 vidé après son départ vers b3, identique sur t4) — pas un défaut.
- verwaltung bloquant 1 (régression t3 : `h3RegisterGeprueft()` en tête de mitarbeiterEntfernt jetait AVANT les 9
  branches de la cascade du départ) : l.1099 `h3DokumenteAus` (seule la branche Dokumente saute, l.1101 betroffen=[]),
  annonce FrageHost + « Erneut versuchen » qui rejoue SEUL l'archivage (austrittDokumente.js, neuf) ; retour et Verlauf
  portent `dokumenteNichtLesbar`. Recensement : 38 gestes à refus (au lieu de 39).
- verwaltung bloquant 2 (werksReset, préexistant, hors fichiers ; INCLUS sur décision du coordinateur 06.11 ~19:27) :
  modules/demo/global.js l.22 (import), l.651 `h3WerksResetVorher()` après la photo (refus nommé avant toute destruction
  si state:material/fuhrpark/verwaltung/statistik pas sûrement lu), l.751-774 écriture de chaque magasin mixte seulement
  si sa relecture est sûre, l.950 retour `nichtGelesen`. werksResetSicher.js (neuf). Banc h3-werksreset-magasins-mixtes (5).
- Mineurs t4 NON traités (déclarés au coordinateur) : FG ×2 (banc ⑨ liste sans 401 ; refus de liste non annoncé dans la
  cascade de l'Austritt), portes ×3 (catch Rechnung non épinglé ; `stand` du Verlauf Rechnung dit « wie geschlossen » ;
  course même-tâche du motif H1.3), verwaltung ×3 (dokumentAblaufMelden pas un « lecteur pur » — retire des cloches sur
  lecture tombée, préexistant ; garde neutralisable textuellement pour ~27 gestes ; texte du refus Verfall + compte 6/5).

### 00.3 Relecture adverse du tour 5 (lancée ~19:40, 2 agents, consignes dans `h3-t5-relecture/CONSIGNES-*.md`)
Chaque consigne renvoie aux consignes t4 de la grappe (`h3-t4-relecture/` : prompts-relecture-t4.js + le verdict t4 à
rejouer). Relancer = mêmes consignes, hash : tête t5 d3f2e4b0e, tête t4 3c9db09db (reconstruire depuis h3-t4-*),
grappes t5 1e96664c9 / 1468889f6. FG et portes ne sont PAS à relire (acceptés, inchangés, patch-id identiques).

### 00.4 RENDU final (quand les 2 acceptent)
« RENDU <tête> » au coordinateur : 5 hash + patch-id, verdicts t1-t5, codes bruts ; preuves sur une branche
`coord/preuves-serene-h3` (bancs, verdicts, logs) ; ligne en tête de SYNC/ETAT-serene-cray.md.

### 00.5 Point 7 — démarrage bloqué 30 s (plan APPROUVÉ 06.11 ~19:49 ; `SYNC/REPRISE-serene/plan-point7-demarrage.md`)
Décisions du coordinateur : délai 8 s ; refus par tt() « Daten werden noch geladen – bitte kurz warten und erneut
versuchen » ; la ligne storage.js APRÈS h2-bis ; jeton App.jsx 1517/1636 à demander avec les lignes exactes.
Commencer par les étapes 1 (bootVorab : à 8 s rend repli + Lesefehler, marque la clé « en retard », la vraie lecture
continue) et 4 (recensement statique des écrivains des clés du boot), banc ROUGE d'abord.
ARTICULATION avec le lot lenteur (lu : coord/lenteur 51f14f332, versionsTout.js `BOOT_SCHLUESSEL`, au 1er tic : Lesefehler
ou session morte → alles() ; clé du boot sans version → relue) : les deux se complètent. Lenteur rattrape au 1er tic
(T+2 min) une lecture du boot TOMBÉE pour de bon (pas de version). Mais une lecture « en retard » qui ARRIVE après 8 s
pose sa version (sGet) : au 1er tic elle n'est PAS relue (version connue) alors que l'état React porte encore le
repli — et une écriture depuis cet état passerait le CAS (version égale au serveur). D'où l'étape 3 obligatoire
(la valeur tardive posée par le même setter AVANT de lever le verrou de l'étape 2) ; réutiliser `BOOT_SCHLUESSEL` de
versionsTout.js pour le recensement (étape 4) au lieu d'une seconde liste. Base de travail proposée : origin/coord/lenteur
(8efa2ef21 au 06.11 ~19:50) ; livrer en patchs sur coord/sync-fenetres (pas de branche neuve). À confirmer au coordinateur.
Écrivains App.jsx des clés du boot repérés (grep sSet("state:…") : durchfuehrung ×2, hinweise, brett, brettack, anwesen ;
plus sSeriell ×2 et spiegelSchreiben ×19 à trier).

---------------------------------------------------------------------------------------------------------------

## 0. PROMPT DE REPRISE (à coller tel quel dans la nouvelle session)

```
Tu reprends la fenêtre « serene-cray (K2) » du dépôt josan-app (LAUF 4). Réponds au propriétaire en français,
brièvement. Lis d'abord ENTIÈREMENT `lots/serene-h3.md` sur la branche `coord/uebergabe`
(git fetch origin coord/uebergabe && git show origin/coord/uebergabe:lots/serene-h3.md) puis
`SYNC/ETAT-serene-cray.md` sur `coord/sync-fenetres`.
Ton coordinateur est la session de coordination de la flotte (son identifiant est dans UEBERGABE-KOORDINATOR.md /
KANAL.md de coord/uebergabe). Messages au coordinateur : 12 lignes au plus, « RENDU <tête> », « BLOQUÉ <question> »
ou « RECYCLE ». Toute question « à trancher par le propriétaire » va au coordinateur ; n'attends pas.
Règles : §2 de lots/serene-h3.md, toutes, mot pour mot (ni deploy, ni merge, ni prod/staging, ni base réelle, ni SQL,
ni droit changé ; pas de PR, pas de stash, pas de force-push ; aucun identifiant de modèle dans un fichier ; bancs
ciblés, un fichier vitest à la fois).
Tâche : lot H3. Le tour 4 (tête 0ea37c4cf sur d61b5c158) est livré en patchs ; sa relecture adverse (4 grappes) doit
aboutir. Reconstruis la tête (§8.1), vérifie l'arbre 3f3fdf536, demande au coordinateur si des verdicts du tour 4
lui sont parvenus, sinon relance les 4 relecteurs (§9). 4 acceptent → RENDU final (hash, patch-id, verdicts,
preuves sur une branche coord/preuves-* comme demandé par le coordinateur) + ligne ETAT. Un rejet → tour 5 (§9).
Ne touche PAS à lnLohnMonatZu / useGeschlosseneMonate (décision du 28.10, reconfirmée le 06.11 ~17:57).
Pas de tour 3 pour d5#2 sans ordre du coordinateur.
```

---------------------------------------------------------------------------------------------------------------

## 1. Identité — branches, têtes, bases, patch-id

Les commits de cette fenêtre ne sont PAS sur une branche distante : ils vivent en **patchs** (`git am`) sur
`coord/sync-fenetres`, dossier `SYNC/REPRISE-serene/`. Les refs `refs/serene/*` étaient LOCALES (perdues) ; les
patchs les reconstruisent à l'identique (même ARBRE ; les hash de commit diffèrent par la date de commit).

### 1.1 Têtes en vigueur

| Objet | Commit | Parent | patch-id stable (12) | Patch (`SYNC/REPRISE-serene/`) | Verdict |
|---|---|---|---|---|---|
| H3 t4 · verwaltung | ac6b66b7a | d61b5c158 | 9867821d01b4 | h3-t4-1-H3-verwaltung-….patch | t3 ACCEPTÉ ; t4 en relecture |
| H3 t4 · chat+backup | 90c6a1289 | ac6b66b7a | 7e92b1c0cc84 | h3-t4-2-H3-chat-et-backup-….patch | t3 REJETÉ ; t4 en relecture |
| H3 t4 · Fahrgemeinschaft | 6f008e945 | 90c6a1289 | 2c935d482a4e | h3-t4-3-H3-Fahrgemeinschaft-….patch | t3 REJETÉ ; t4 en relecture |
| H3 t4 · portes de geste | c9a4590e9 | 6f008e945 | 4bc895a597c8 | h3-t4-4-H3-mois-clos-….patch | t3 ACCEPTÉ ; t4 en relecture |
| H3 · épingle sim5-t6u ⑨ | 0ea37c4cf | c9a4590e9 | dbd983b2a558 | h3-t4-5-sim5-t6u-….patch | accepté par le coordinateur (15:05) |
| e09 pour B | 36742e287 | 58a20d623 (coord/train21-wip) | 82cffd32ae22 | e09-b-36742e287-58a20d623.patch | ACCEPTÉ (tour 1) |
| d5#2 (garde) sur a1af | 571b712d5 | a1af85c58 | — | d5-t2-* | t2 REJETÉE ; gelé |
| d5#2 (garde) sur ed97 | 92ad937c9 | ed9777fb2 | — | d5-t2-* | t2 REJETÉE ; gelé |

Arbre de la tête H3 0ea37c4cf : **3f3fdf536f799af116a29f08914952faff1bbe60** (vérifié par `git am` le 06.11 ~18:05).
Base H3 d61b5c158 = « la prod » du lot (refonte : titres de carte en casse normale, 2e passe).
`claude/serene-cray-0ys45e` = 49cd96fea : ne porte PAS H3. Les branches `coord/h3*` (coord/h3, h3-verwaltung,
h3-chat, h3-backup, h3-fahrgemeinschaft, h3-gate-gf1/gf2, h3-appjsx-dup) appartiennent au coordinateur, pas ici.

### 1.2 Historique H3 (tous les tours)

| Tour | Base | verwaltung | chat+backup | FG | portes | Patchs |
|---|---|---|---|---|---|---|
| 0 (abandonné) | cfb9bb5b4 | 4ba2f0923 | f8dc2f661 | 2ff8b2907 | — | (local, refs/serene/h3-cfb9) |
| 1 | d61b5c158 | b38e1d7df (1b8dec16f08d) | 194725065 (ae66d9a97a58) | 268f4644d (e5ec48c5aca0) | 464a3dc9b (ff28b30e8a1c) | h3-d61b-1..4-* |
| 2 | d61b5c158 | 54aafefe8 (46e6a8f9514b) | d3e8001a7 (0d6e0cdad8ea) | db84f76df (6b7c6845f56a) | 7f052456c (b283aaa7467c) | h3-t2-* |
| 3 | d61b5c158 | 04d7193ef (a4f4b2eced04) | 56cb2bf8a (503f196de985) | d25e08b3e (7a1c9f38f669) | d7a347c32 (e5c6d14acaaa) | h3-t3-1..4-* (+5 : 54396fd42 dbd983b2a558) |
| 4 | d61b5c158 | ac6b66b7a (9867821d01b4) | 90c6a1289 (7e92b1c0cc84) | 6f008e945 (2c935d482a4e) | c9a4590e9 (4bc895a597c8) | h3-t4-1..5-* |

Verdicts : t1 = 4 rejets ; t2 = FG accepté, 3 rejets ; t3 = verwaltung + portes acceptés, chat+backup + FG rejetés ;
t4 = relecture en cours (§9).

---------------------------------------------------------------------------------------------------------------

## 2. Mandat, règles, décisions (dans l'ordre)

### 2.1 Mandat H3
Audit prod `SYNC/AUDIT-PROD-ca85b48a4.md`, section H3 (« écritures automatiques des modules ») : une écriture de
fond ou un geste ne doit JAMAIS réécrire une clé depuis un repli après une lecture tombée. Défauts : 1-2 verwaltung
(repository.js:1745 Dubletten, :544 personalakteTrennen), 3 chat (repository.js:1490 bloeckeVerschieben), 4 backup
(backup.js:1693 restauration sans filet), 5 FG (repository.js:57 garde du mois clos fail-open) ; ajout du
coordinateur : les portes de geste du mois clos (durchfuehrung, zeitbefund, ln dossier, ln management).
Méthode : pour chaque défaut, banc ROUGE sur la base → VERT, puis mutant tué ; chaîne au point fixe, deux portes
0/0, ERZEUGEN 40/40 ; RENDU ; puis 4 relecteurs adverses indépendants (un par grappe) ; un rejet → tour de
correction + nouvelle relecture ; les 4 acceptent → RENDU final (hash + patch-id).

### 2.2 Règles permanentes (mot pour mot quand c'est une citation)
- « Ni deploy, ni merge, ni prod, ni staging (n'ouvre AUCUNE app), ni base réelle, ni SQL, ni droit changé. »
- « Pas de PR, pas de stash, pas de force-push, pas de branche neuve. » Pousser seulement sur
  `claude/serene-cray-0ys45e` (avance rapide) et sur `SYNC/ETAT-serene-cray.md` (+ `SYNC/REPRISE-serene/`) de
  `coord/sync-fenetres`. Exceptions données par le coordinateur : `lots/serene-h3.md` sur `coord/uebergabe` ;
  les preuves du RENDU final sur une branche `coord/preuves-*` (06.11 ~17:57).
- Une ligne en tête de `SYNC/ETAT-serene-cray.md` à chaque étape.
- Ne pas toucher : src/lib/storage.js, src/supabase.js, planung.js, src/styles/refonte/, src/legacy/App.jsx (22520).
- Fichiers cités par numéro de ligne : modifier sur la MÊME ligne seulement ; aides en fin de fichier ou dans un
  fichier neuf. Longueurs épinglées : verwaltung/repository.js 3946, fahrgemeinschaft/repository.js 1845,
  App.jsx 22520 ; unterkunft/repository.js 2422 (sim5-t6u ⑨).
- « Aucun identifiant de modèle dans un fichier ; la ligne Co-Authored-By d'un commit dit le vrai modèle. »
- Modèles des agents : clause 548 (voir le brief du coordinateur) ; toute dérogation se demande et se note.
- Propriétaire : « tu n'as pas le droit de modifier un accès » ; aucune action destructive sur les données ; aucune
  donnée de paie personnelle dans le dépôt ; « je veux uniquement ce que j'ai validé ».
- Quota en alerte : bancs ciblés, un fichier vitest à la fois (`TZ=Europe/Berlin npx vitest run <f> --maxWorkers=1`),
  verdict au code de sortie nu.
- Trailer de commit : la ligne Co-Authored-By (le vrai modèle, adresse donnée par le harnais) puis Claude-Session (url de la session).

### 2.3 Décisions reçues (datées)
| Quand | Qui | Décision |
|---|---|---|
| 28.10.2026 | propriétaire | « erlauben, aber verfolgen » pour LN/Rechnung dans un mois clos ; le DOUTE (lecture du registre tombée) NE MARQUE RIEN dans `lnLohnMonatZu` et `useGeschlosseneMonate` (ln/lnMonatSperre.js). |
| 06.11 08:37 UTC | coordinateur | Ordre H3 (priorité), d'abord sur cfb9bb5b4 puis rebasé sur d61b5c158 (la prod). |
| 06.11 10:29 UTC | coordinateur | Feu pour 4 relecteurs adverses. Points ouverts acceptés, renvoyés au train 22 : ① IDEMPOTENCE de chat.bloeckeVerschieben ; ② App.jsx:8598. |
| 06.11 avant 12:05 UTC | coordinateur | (a) lecture pas sûre avant un geste → refus nommé, rien n'est écrit, l'écran garde la saisie (hors ligne / 401 / RLS compris). (b) Monatsabschluss illisible → règle du mois clos AUX GESTES ; message « nicht lesbar … wie geschlossen behandelt », jamais « geschlossen ». |
| 06.11 ~13:30 UTC | coordinateur | Conditions du tour 3 : annonce du chat par un mécanisme existant (FrageHost), aucun écouteur neuf dans App.jsx, marque `angekuendigt` (App.jsx:8556 reste, train 22) ; photo creuse → JAMAIS de retour qui efface ; refus de fahrerZurueck NOMMÉ à l'écran ; Dubletten : 1 lecture serveur par montage comme la base, aucune écriture sans fusion. |
| 06.11 (journée) | propriétaire | « corrige tout mm les défauts mineurs » ; « corrige tout les rouges » ; « écoute le coordinateur ». |
| 06.11 ~15:05 | propriétaire → coordinateur | Le coordinateur tranche et décide à la place du propriétaire ; aucune fenêtre n'attend. Recalage épingle sim5-t6u ⑨ 2420 → 2422 ACCEPTÉ (compte exact, pas une borne). |
| 06.11 ~16:40 | coordinateur | Tour 4 OK. lnLohnMonatZu / useGeschlosseneMonate LAISSÉS (décision du 28.10) ; à citer comme suite possible. |
| 06.11 ~17:57 | coordinateur | NON pour la suite possible : on garde le 28.10, n'y touche pas. d5#2 : pas de tour 3 pour l'instant. Finir les 4 relectures, puis RENDU final avec verdicts et preuves (branche coord/preuves-*). |
| 06.11 ~17:54 et ~18:13 | coordinateur (demande du propriétaire) | Passation sur coord/uebergabe, puis version au maximum de détail. |

Points DÉCLARÉS et acceptés (ne sont pas des bloquants sauf perte prouvée) : ligne sans date → aucun mois demandé
(zeitbefund l.141/150, durchfuehrung l.165) ; la moitié `leseFehlerFuer` des gardes est une ceinture inatteignable
(une lecture réussie efface le Lesefehler) ; personalakteSaen : copie ancienne = cas témoin ; fahrerZurueck refuse
aussi sur mois illisible (refus nommé).

---------------------------------------------------------------------------------------------------------------

## 3. Le motif technique (à comprendre avant tout)

- `sGet` NE JETTE JAMAIS : une lecture tombée rend le repli (`fb`) ou la copie de l'onglet (`MEM`) ou le miroir.
- Certitude d'une lecture = `frischGelesen(key)` (le serveur a répondu, présent ou absent ; vrai en DEMO et hors
  mode équipe) ET `!leseFehlerFuer(key)` (lib/leseFehler.js ; posé par sGet sur une lecture tombée, effacé par une
  lecture réussie).
- Le **401** passe par `sitzungTotMelden` (lib/sitzung-tot.js), PAS par leseFehler ; le drapeau retombe à la
  prochaine lecture réussie (`sitzungWiederDa()`) ; seule la version absente le trahit.
- `sGetPraefix` ne pose AUCUNE version → `frischGelesen` est faux pour toute clé lue par préfixe (piège du tour 3).
- Annonce à l'écran : FrageHost (lib/frage.js, `frage({titel,text,details,okLabel,abbrechenLabel})`,
  `frageHostSetzen` dans les bancs).
- Gate Sweep (src/diagnose/gate-sweep.json, banc gate-sweep.test.js) est un analyseur statique : la lecture
  `sGet(VERWALTUNG_KEY…)` doit rester VISIBLE dans le geste, sinon la garde « DOUBLE CLICK » n'est plus reconnue.

---------------------------------------------------------------------------------------------------------------

## 4. Grappes : constats de chaque relecture et correctifs (fichier:ligne à la tête 0ea37c4cf)

### 4.1 verwaltung (commit ac6b66b7a)
Fichiers : src/modules/verwaltung/repository.js (3946 l.), sichereLesung.js (neuf), montageMeldung.js (neuf),
components/VerwaltungBereich.jsx (l.15 import ; l.246/248/252 montage ; l.1831 report), einsatzsteuerung/saat.js
(l.626 personalakteSaen, l.644 personalaktePurgieren), fuhrpark/repository.js (l.24 import, l.1912).
Fonctions clés : sichereLesung.js:27 `h3SicherGelesen`, :32 `h3AkteZumTrennen`, :51 `h3AkteFuerGeste`,
`h3RegisterGeprueft()` (lève `{verweigert, verwaltungUnlesbar}` avec VERWALTUNG_UNLESBAR =
« Die Verwaltungsdaten konnten nicht sicher gelesen werden — es wurde nichts geändert. … »).
repository.js : 39 gestes portent `const S = norm(await sGet(VERWALTUNG_KEY, null)); h3RegisterGeprueft();` ;
l.116 freigabenEntfallen `if (!h3SicherGelesen(VERWALTUNG_KEY)) return 0;` ; l.540 standardTypen et l.1707
Dubletten rendent `abgebrochen: "verwaltung_unlesbar"` ; deux lecteurs purs sans garde (l.2611
dokumentAblaufMelden, l.2715 einsatzFreigaben) ; l.531 lecture combinée.
- T1 REJET : bloquant = le repli `(await akteLesen()) || LEERE_AKTE()` restait aux 4 sites frères de la Personalakte
  (dokumentSpeichern, dokumentEndgueltigLoeschen, dokumentPruefen, medizinischOeffnen) ; mineurs : banc ne tenait
  aucune moitié de la garde ; abandon du montage muet ; dégradation hors équipe. → T2 : `h3AkteFuerGeste` aux 4
  sites, montageMeldung.js, commentaire PORTÉE.
- T2 REJET : bloquant = dokumentSpeichern gardait la Personalakte mais PAS state:verwaltung (même fonction) ;
  mineurs : 2 gestes non épinglés, personalaktePurgieren (saat.js) nu, Dubletten ne pose plus sa marque, 403 RLS
  refuse, ceinture leseFehlerFuer. → T3 : `h3RegisterGeprueft()` dans 36 gestes, saat.js gardé, konf2-S41 ⑪.
- T3 ACCEPTÉ, 5 mineurs → T4 : (1) seuls 5 gestes épinglés → banc h3-verwaltung-tous-les-gestes (12 gestes de
  toutes les familles + recensement) ; (2) l.664 dokumentTypPflichtUmschalten, l.1356 dokumentAnfordern, l.1756
  medizinischOeffnen disaient « nicht gefunden » → garde sur la même ligne ; (3) commentaire de sichereLesung.js
  fendu → recollé ; (4) VerwaltungBereich l.1831 `.catch(() => {})` → `montageMelden(toast, tt)` sur
  `verwaltungUnlesbar` ; (5) fuhrpark fuehrerscheinInsZiel (branche locale) réécrivait le registre avec la seule
  pièce du permis → `h3RegisterGeprueft()` l.1912.

### 4.2 chat + backup (commit 90c6a1289)
Fichiers : src/modules/chat/repository.js (l.1467 bloeckeVerschieben, l.1469 garde de l'index, l.1487 lecture des
fils, l.1762 h3VerschiebenAbgebrochen), chat/verschiebenAnkuendigen.js (neuf ; `h3KaestenNennen` en fin),
src/lib/backup.js (l.71 et l.83 imports, l.1682 photo d'avant, l.2155 h3OhneRueckweg, l.2192 h3AlteTeileLeeren +
balayeur, l.2234 h3FotoSicher), diagnose/wiederherstellungRueckfrage.js (neuf),
diagnose/components/DiagnoseView.jsx (l.32, l.762, l.886 : seconde confirmation ; l'appel normal reste mot pour
mot pour s13).
- T1 REJET : bloquant = l'arrêt détruisait quand même le filet PRÉCÉDENT (index vidé d'abord) et le refus mentait ;
  mineurs : seconde confirmation inexistante dans le produit ; refus du chat muet. → T2 : morceaux du filet par
  génération (`backup:vor_wiederherstellung:g:<gen>:t:<clé>`), l'index bascule en dernier ; seconde confirmation.
- T2 REJET : bloquants = (1) index state:chatindex lu nu puis réécrit ; (2) FILET CREUX (filet bâti par sammleBackup
  qui ne jette pas). Mineurs : mutant moitié utile, ancienne forme non épinglée, orphelins sans balayeur, scories
  S94. → T3 : garde de l'index, annonce FrageHost (`angekuendigt`), `h3FiletSicherPruefen` (frischGelesen &&
  !leseFehler sur `filet.keys`), balayeur `sGetPraefix(H3_FILET_PRAEFIX)`, `ohneRueckweg` abat l'index d'avant.
- T3 REJET : bloquants = (1) RÉGRESSION : `frischGelesen` faux pour les tranches du journal (sGetPraefix) → toute
  maison saine avec plus d'un jour d'histoire refusée, poussée vers la restauration SANS retour ; (2) clés RETIRÉES
  de la photo (semaines backup.js:778-784, fils/fichiers/photos :815-836) invisibles au contrôle → le retour
  effaçait la semaine. Mineurs : boîte du chat sans liste ; comptes du message faux.
  → T4 : `h3FotoSicher(lesen)` : t0 ; photo ; inquiets = tout Lesefehler `am >= t0` (n'importe quelle clé) + clés
  du filet avec Lesefehler + clés du filet sans version HORS préfixes `EVENTLOG_TAG_PRAEFIX` /
  `EVENTLOG_ARCHIV_TAG_PRAEFIX` + session morte née pendant la photo → `throw` « Stand vor der Wiederherstellung
  nicht vollständig lesbar (<clés>) » → `h3OhneRueckweg` refuse « … Es wurde nichts überschrieben. ».
  Boîte du chat : `details` = « Betroffene Kästen: <ids> » (ou « unbekannt — die Kastenliste (Index) selbst war
  nicht lesbar »). Comptes rectifiés (h3-chat 5/11 rouges au t2, h3-backup 4/10).

### 4.3 Fahrgemeinschaft (commit 6f008e945)
Fichiers : fahrgemeinschaft/repository.js (1845 l. ; l.23 imports ; l.54 monatGeschlossen `{hintergrund}` rend
"unlesbar" ; l.61-65 monatSperrePruefen lève `{monatUnlesbar}` ; l.393-395 et l.1043-1045 mitarbeiterEntfernt des
deux magasins), monateZu.js (neuf ; l.22 `h3MonateZu`, l.47 `h3ListeSicher`), kaskadeRefus.js (neuf ;
`fgKaskadeRefusMelden` par FrageHost), durchfuehrung/repository.js (SEULES l.32, 102, 103, 108, 109 :
`hintergrund: true` + annonce).
- T1 REJET : bloquants = cascade de la Durchführung (fahrerAusgefallen/fahrerZurueck) oubliée ; la l.716 est un
  GESTE (FgVorschlaege), pas un écrivain de fond. → T2 corrigé.
- T2 ACCEPTÉ ; mineurs (catch non tué, ③ textuel, commentaires faux, refus avalé) → T3 : bancs comportementaux,
  annonce FrageHost, mitarbeiterEntfernt garde les mois clos/passés illisibles.
- T3 REJET : bloquant = le MOIS EN COURS (filtre `m < jetztMonat`) : au magasin seul le futur est impossible
  (abschluss/repository.js:92 zukunftFehler) ; un trajet du mois en cours, mois clos et bien lu, était réécrit.
  Mineurs : la LISTE FG n'était pas gardée (copie de l'onglet réécrite, trajets d'un autre poste perdus) ; ceinture
  `catch { g = true }` non épinglée ; comptes ; import mort. → T4 : `m <= jetztMonat` ; `h3ListeSicher(key)` rend
  `{fahrten:0,…, abgebrochen: FG_LISTE_UNLESBAR}` sans lever (la cascade de verwaltung l.1200-1214 sert l'autre
  magasin) ; cas ⑨ ; import mort retiré.

### 4.4 portes de geste — mois clos (commit c9a4590e9)
Fichiers : abschluss/monatUnlesbar.js (neuf ; l.26 `monatSicherGelesen`, l.32 `alsGeschlossenUnlesbar`,
`MONAT_UNLESBAR`, `ABSCHLUSS_SCHLUESSEL`), durchfuehrung/repository.js (l.152 korrekturKontext, l.515
alleDurchgefuehrt), zeitbefund/repository.js (l.147 abschlussKontext, l.975 abrechnungNachtragen), ln/dossier-
Repository.js, ln/managementRepository.js (l.18 import, l.202 lnMonatVerriegelt, l.231 lnMonatVerriegeltFuer),
ln/rechnungRepository.js (l.23 import, l.108 geschlosseneMonate, l.116 vermerk, fin : h3ZweifelVermerk),
verlauf/aktionen.js (libellé `zeitbefund_korrigiert_monat_unlesbar`).
- T1 REJET : bloquants = alleDurchgefuehrt (geste de masse) avait sa propre copie fail-open ; `nachMonatsabschluss:
  true` laissé sur le chemin illisible. → T2 corrigé.
- T2 REJET : bloquant = 4e porte ln lnMonatVerriegelt (case RE, la facture) fail-open. → T3 : `zu = "unlesbar"` sur
  exception ou lecture pas sûre.
- T3 ACCEPTÉ ; 3 mineurs → T4 : hinweis « … bitte erneut versuchen, sobald der Monatsabschluss gelesen werden kann »
  (plus de renvoi au Nachtrag) ; banc ⑩ bis comportemental ; z1 à 9 codes ; ln Rechnung : la panne ne refuse rien
  (28.10) mais le Verlauf porte `monatUnlesbar: [mois]` + `stand` — le doute vit dans une WeakMap, JAMAIS dans le
  tableau (sinon il fuit dans `nach_abschluss` : n465 l'a montré). lnLohnMonatSperre.js:43/67 LAISSÉS (28.10).

### 4.5 Commit 5 (0ea37c4cf) — hors grappe
src/modules/verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js ⑨ : épingle de longueur de
unterkunft/repository.js 2420 → 2422 (les 2 lignes viennent de 7aed5e9b6, 05.11, W6) ; rouge déjà sur la base.

---------------------------------------------------------------------------------------------------------------

## 5. Bancs (src/__tests__/h3-module/ sauf mention ; état à 0ea37c4cf : TOUS VERTS)

| Banc | Prouve | Cas | Rouges sur t3 |
|---|---|---|---|
| h3-verwaltung-montage-schreibt-nur-nach-sicherer-lesung.test.js | migrations du montage, Personalakte, registre, Dubletten 1 lecture | 27 | — |
| h3-verwaltung-tous-les-gestes.test.js | 12 gestes (catalogue, pièces, congés, argent, EPI, fonctions, libérations), C1-C3 messages vrais, recensement (exactement 2 lectures nues), permis fuhrpark, refus de fond annoncé | 18 | 5 |
| h3-chat-bloecke-verschieben.test.js | index et fils gardés, 401, annonce une fois, Erneut versuchen / Später, Kästen nommés | 11 | 1 |
| h3-backup-ohne-filet-keine-wiederherstellung.test.js | sans filet pas de restauration, filet d'avant intact, ancienne forme, balayeur, photo creuse | 10 | — |
| h3-backup-zweite-bestaetigung.test.js | seconde confirmation (wiederherstellungRueckfrage) | 5 | — |
| h3-backup-filet-toutes-formes.test.js | ① ② maison saine à tranches = AVEC retour ; ③ ④ semaine / fil tombés = refus nommé, rien écrit ; ⑤ 401 | 5 | 4 |
| h3-fahrgemeinschaft-kaskade-wie-geschlossen.test.js | cascade de fond = mois illisible clos, deux magasins, chaîne durchfuehrung réelle, mitarbeiterEntfernt (clos, passé illisible, à venir, mois en cours ⑨, porte qui jette ⑨, liste ⑨ ×2) | 20 | 4 |
| h3-fahrgemeinschaft-unbekannter-monat-ist-zu.test.js | monatGeschlossen hintergrund | 5 | — |
| h3-mois-illisible-traite-comme-clos.test.js | 4 portes, messages, argent, Verlauf, ⑩ bis, ⑪ hinweis, ⑫ Rechnung | 28 | 2 |
| src/modules/zeitbefund/__tests__/z1-befehle-eine-tuer-eine-matrix.test.js | 9 codes ont un libellé | 36 | — |
| src/__tests__/n465-der-monatsriegel-wies-eine-wiederholung-ab.test.js | Rechnung : `nach_abschluss` exact | 6 | — |
Bancs existants modifiés (raison écrite dans le commit) : gs0-d3 ④, agenten-konf2-S41 (⑤-⑩ `nurSchreiben`,
⑪ 401/RLS/hors ligne), q310 ⑦, n403 ⑥, S94, S041-8, agenten-nachspiel-sain-speicher-und-spur,
agenten-speicher-kollision-und-wiederherstellung, r10-a5, e3-lndossier, sim5-t6u ⑨.
Commande : `TZ=Europe/Berlin npx vitest run <fichier> --maxWorkers=1; echo $?` (un fichier à la fois).
Voisins : 901 fichiers (tests qui importent les modules touchés + h3-module + fuhrpark/ln/abschluss) : 901/901
verts à 0ea37c4cf (rejouer la liste : `grep -rl` des modules touchés dans src --include=*.test.js*).

---------------------------------------------------------------------------------------------------------------

## 6. Mutants (tous TUÉS par les bancs de la grappe ; « équivalent » = non tué mais sans effet)

- T2 (10) : garde du chat `sicher: frischGelesen && !leseFehler` ; 4 gardes h3SicherGelesen de verwaltung ;
  `if (!fusionen.length)` ; `if (!ohneRueckweg)` ; 3 gardes `hintergrund` FG.
- T3 (16) : verrou de l'index chat ; refus sans annonce ; fil sans frischGelesen ; ohneRueckweg sans abattre
  l'index ; filet creux ; lnMonatVerriegelt ; Nachtrag ; Verlauf illisible ; etc. (renforcement G2 : lecture sûre
  avant l'espion).
- T4 : backup M1 (Lesefehler nés pendant la photo ignorés) → 2 rouges ; M2 (frischGelesen hors tranches retiré) →
  ⑤ rouge ; M3 (préfixes du journal non exemptés) → ① ② rouges ; tête t3 → 4 rouges. FG : `<` au lieu de `<=` →
  2 ; `catch { g = false }` → 1 ; liste non gardée → 2. verwaltung : M6 du relecteur (retirer
  `h3RegisterGeprueft()` l.3222) → 2 ; tête t3 → 5. portes : marque durchfuehrung retirée → ⑩ bis rouge ; hinweis
  t3 → ⑪ rouge ; Rechnung t3 → ⑫ rouge. chat : texte t3 → ⑥ rouge.
- Équivalents déclarés : la moitié `leseFehlerFuer` des gardes (ceinture, une lecture réussie l'efface).

---------------------------------------------------------------------------------------------------------------

## 7. Limites connues (déclarées)

- Backup : un 401 sur une clé que la photo RETIRE (semaine), suivi d'une lecture réussie qui relève le drapeau de
  session, n'est vu que si la clé est dans le filet ; en pratique la pose du filet échoue alors (session morte).
- Hors mode équipe / démo : `frischGelesen` rend vrai ; un `localStorage.getItem` qui jette rend le repli sans
  signal (pas de serveur à écraser).
- lnLohnMonatZu / useGeschlosseneMonate : le doute ne marque rien (décision 28.10, à NE PAS changer).
- App.jsx:8556 avale l'erreur du chat (la boîte s'annonce elle-même) ; App.jsx:8598 ; idempotence de
  bloeckeVerschieben : train 22.

## 8. Commandes exactes

### 8.1 Reconstruire la tête H3 depuis les patchs
```bash
cd /home/user/josan-app
git fetch origin coord/sync-fenetres
git worktree add --detach ../h3W d61b5c158
ln -s "$PWD/node_modules" ../h3W/node_modules
cd ../h3W
for p in $(git ls-tree --name-only origin/coord/sync-fenetres SYNC/REPRISE-serene/ | grep '/h3-t4-' | sort); do
  git show "origin/coord/sync-fenetres:$p" | git am -q; done
git rev-parse HEAD^{tree}     # attendu : 3f3fdf536f799af116a29f08914952faff1bbe60
git format-patch --stdout d61b5c158..HEAD | git patch-id --stable | cut -c1-12   # = patch-id du §1.1
```
(`git am` affiche des avertissements « new blank line at EOF » : sans effet, l'arbre est identique.)
Même recette pour e09 (`e09-b-36742e287-58a20d623.patch` sur 58a20d623) et d5#2 (`d5-t2-W-a1af85c58.patch` sur
a1af85c58, `d5-t2-W97-ed9777fb2.patch` sur ed9777fb2).

### 8.2 Chaîne (depuis l'arbre reconstruit)
```bash
for i in 1 2 3 4 5; do node scripts/v10/lauf4/kontrollen.mjs; git diff --quiet -- '*.kontrolle.json' && break; done
node scripts/v10/lauf4/liens.mjs; node scripts/v10/lauf4/liens.mjs --plan; node scripts/v10/lauf4/liens.mjs --tabellen
node scripts/v10/lauf4/liens.mjs --ancres; node scripts/v10/lauf4/profil-tage.mjs; node scripts/v10/lauf4/joubar.mjs
node scripts/v10/lauf4/ecran/leseplan.mjs; node scripts/v10/lauf4/leser-anker.mjs --tabelle
node scripts/v10/lauf4/leser-anker.mjs --lots v3 --tabelle; node scripts/v10/lauf4/leser-anker.mjs --lots kontrolle --tabelle
node scripts/v10/lauf4/leser-anker-poser.mjs
node scripts/v10/lauf4/liens.mjs --plan --controle; echo PORTE1=$?      # 0 attendu
node scripts/v10/lauf4/refus-motif-leer.mjs; echo PORTE2=$?              # 0 attendu (0 violation sur 7487 gestes)
ERZEUGEN=1 TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js   # 40/40
git checkout -- docs src/diagnose/gate-sweep.json                          # la chaîne réécrit ces tables
```

### 8.3 Livrer
- Patchs : `git format-patch -o <dir> d61b5c158..HEAD` ; renommer en `SYNC/REPRISE-serene/h3-t<N>-<i>-….patch`
  (GARDER l'extension `.patch` entière — piège du 06.11 : un `cut` l'avait tronquée en `.pa`).
- Sur un worktree détaché de `origin/coord/sync-fenetres` : copier les patchs, ajouter UNE ligne en tête de
  `SYNC/ETAT-serene-cray.md` (après le titre), commit, `git push origin HEAD:coord/sync-fenetres`.
- Message au coordinateur : « RENDU <tête> », hash + patch-id par grappe, verdicts.

---------------------------------------------------------------------------------------------------------------

## 9. Geste en cours, file, état des relecteurs

- **(Voir §14 : arrêt à ~18:25, un verdict rendu, trois à relancer.)**
- **Geste en cours (06.11 ~18:20)** : relecture adverse du TOUR 4, lancée ~17:00 dans l'ancienne session : un
  workflow de 4 agents (un par grappe), chacun dans son worktree détaché complet, bancs ciblés, avec mission :
  (1) le diff ne change que ce qu'il annonce, aucune ligne décalée ; (2) ≥ 3 variantes neuves de panne, aucune
  n'écrit ; (3) chemin normal identique à la base ; (4) bancs rouges sur la base, verts sur la tête, 2 mutants de
  leur cru ; (5) bancs modifiés ne perdent rien ; (6) messages allemands vrais ; (7) chaque bloquant ET mineur du
  tour 3 de sa grappe fermé (preuves rejouées) et rien de cassé par le tour 4.
  État relevé à ~18:15 : 2 relecteurs actifs (verwaltung, chat+backup), aucun verdict rendu. L'ancienne session
  envoie les verdicts au coordinateur dès réception. Si elle s'est arrêtée avant : RELANCER les 4 (mêmes consignes,
  le §4 donne pour chaque grappe la liste des constats du tour 3 à rejouer ; joue sur 0ea37c4cf, sur 54396fd42
  (tête t3) et sur d61b5c158).
- **File** : (1) verdicts t4 → RENDU final (hash, patch-id, verdicts, preuves sur `coord/preuves-*`) + ligne ETAT ;
  ou tour 5 sur les seuls constats prouvés (rouge → vert → mutant, chaîne, voisins, patchs h3-t5-*, relecture des
  grappes touchées). (2) d5#2 : gelé (verdict t2 dans SYNC/REPRISE-serene/d5-relecture-t2-verdict.json :
  3 bloquants — `rendu()` ne voit pas un parent qui jette ses enfants (9 évasions vertes), faux rouge
  `aria-pressed={Boolean(…)}` non annoncé, garde réécrite sans rejeu des familles N/E/R/L du tour 1 ; 1 mineur).
  (3) e09 pour B : rien.
- Hotfix de la cascade (ca85b48a4) : n'est plus chez cette fenêtre depuis l'ordre H3 ; état et reprise dans
  SYNC/REPRISE-serene-cray.md si le coordinateur le redonne.

## 10. Jetons et migrations

Aucun jeton tenu. Aucune migration écrite ni posée. Aucune base, aucun staging, aucune prod touchés.

## 11. Pièges

- refs/serene/* (h3-d61, h3-d61-t4, h3-d61b, h3-cfb9, e09-b-fix, d5-garde-a1af, d5-garde-ed97) : LOCALES, perdues ;
  reconstruire par §8.1. Les hash de commit reconstruits DIFFÈRENT (date de commit) : comparer ARBRE et patch-id.
- `sGetPraefix` sans version ; 401 hors Lesefehler ; drapeau de session qui retombe ; faux magasins de banc qui
  stockent "null" au lieu d'effacer.
- Gate Sweep : `sGet(VERWALTUNG_KEY…)` visible dans le geste (la garde sur la même ligne).
- Import ajouté sur une ligne qui finit par un commentaire : AVANT le commentaire (sinon il est commenté ; une
  fonction non définie avalée par un try — vécu au chat l.16).
- agenten-chat-cloche-zentral interdit `titel:` dans chat/repository.js (d'où verschiebenAnkuendigen.js).
- s13 épingle le texte exact de l'appel normal `backupWiederherstellen(vorMonat, …)` dans DiagnoseView.
- vitest avale console.log : mesurer par writeFileSync.
- Écritures asynchrones en vol qui fuient d'un cas au suivant (konf2-S41 ⑪ : describe à part, avant KETTE).
- Ne jamais attacher une propriété à un tableau qui part au magasin (n465 / nach_abschluss).
- Les scripts de lot lancés depuis un autre dossier : chemins ABSOLUS (une passe de voisins a tourné à vide).
- Rouges attendus : sur la BASE d61b5c158 seulement (bancs h3-*). À 0ea37c4cf : aucun.

## 12. Arbre propre, tout est poussé

Oui. Tour 4 : patchs sur coord/sync-fenetres (ae2ec40c9), ligne ETAT posée ; ce fichier sur coord/uebergabe.
Rien de local qui ne se reconstruise depuis les patchs.

## 13. Prochain geste

1. Demander au coordinateur si des verdicts du tour 4 lui sont parvenus.
2. Sinon : §8.1 (arbre 3f3fdf536), puis relancer les 4 relecteurs (§9).
3. 4 acceptent → RENDU final + preuves sur `coord/preuves-*` + ligne ETAT. Un rejet → tour 5.

## 14. ARRÊT 06.11 ~18:25 — RELECTURE DU TOUR 4 : ÉTAT EXACT ET « À RELANCER »

Ordre du propriétaire (usage presque épuisé) : la relecture du tour 4 a été ARRÊTÉE après 1 verdict sur 4.
Tout est sur `coord/sync-fenetres`, dossier `SYNC/REPRISE-serene/h3-t4-relecture/` (commits b4845ed89, bc01d0b60) :
`verdict-chat-backup.json` (verdict complet, preuves), `prompts-relecture-t4.js` (le script de relecture EXACT :
consignes communes + une consigne par grappe ; prendre les modèles de la clause 548), `verdicts-t3.md` (constats du
tour 3), `preuves-*.tgz` (bancs et relevés partiels des relecteurs).

- **chat+backup : REJETÉ** (rendu). Bloquant : un 401 (session morte) pendant la photo d'avant sur une clé que la
  photo RETIRE (semaine) laisse un filet creux — le drapeau de session retombe à la lecture réussie suivante, donc
  `h3FotoSicher` (backup.js:2234-2246, test `!totVorher && sitzungTotSchonGemeldet()`) ne le voit pas, et le retour
  efface la semaine ; le message de commit affirme le contraire. Mineurs : (1) tout Lesefehler né pendant la photo
  refuse, même sur une clé hors photo (lecture de fond concurrente) ; (2) quand l'INDEX du chat tombe, la boîte dit
  « Betroffene Kästen » d'une liste qui n'est pas un Kasten ; (3) `leseFehlerFuer(k) ||` redondant dans la boucle
  du filet. → TOUR 5 pour cette grappe. Piste : enregistrer chaque clé que `sammleBackup` TENTE de lire et exiger,
  pour chacune hors préfixes du journal, `frischGelesen` (le 401 ne pose pas de version), sans dépendre du drapeau
  de session ; restreindre les Lesefehler aux clés tentées ; « (Index) » nommé comme tel. Banc rouge d'abord
  (rejouer le cas du relecteur, dans verdict-chat-backup.json), puis mutants, voisins, chaîne, patchs h3-t5-*.
- **verwaltung : À RELANCER** (relecteur interrompu, pas de verdict ; relevés partiels dans preuves-verwaltung.tgz).
- **Fahrgemeinschaft : À RELANCER** (pas de verdict).
- **portes de geste : À RELANCER** (pas de verdict).
Relancer = le script `prompts-relecture-t4.js` tel quel (args `{ "scratch": <scratchpad> }`), ou ses consignes en
4 agents indépendants ; pour chat+backup, relancer APRÈS le tour 5, avec ce verdict comme liste à rejouer.
refs/serene/* : toutes ont leurs patchs poussés (h3-t1..t4, e09, d5-t2) ; `refs/serene/h3-cfb9` et `h3-d61b`
pointaient en dernier sur un commit de main (96c9acc95), pas sur un travail de cette fenêtre : rien à sauver.
