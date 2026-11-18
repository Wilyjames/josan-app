# Übergabe M6.ASM-41-42 → nouveau compte (écrite le 18.11, 23:05Z)

## 1. Rôle
- Je suis l'**assembleur** (ASM) des hotfix de josan-app. Je réponds en français court ; les mots métier restent en allemand.
- **M6** décide : contenu, base, numéro du train. **CTRL** (bus `M6.ctrl`) juge les lots par patch-id. **M6 pose** (staging R9 → prod).
- Je ne pose rien, je ne déploie rien, je n'allume aucune clé. Je n'ouvre ni le staging ni la prod.
- Interdits :
  - PR, stash, force-push, amend d'un commit poussé ;
  - toucher à main ;
  - commentaire GitHub ;
  - `list_sessions` et `list_events`.
- Pas de secret, pas de nom de personne, pas de donnée de paie, ni dans le dépôt ni sur le bus. Lancer `date -u` avant d'écrire une heure.
- **Un lot qui casse un banc** : je l'exclus et je le signale, je ne le répare jamais. M6 a confirmé (18.11, 15:25Z) que c'est le lot qui écrit ses mises à jour de bancs.
- **Liste permanente des exclusions** (voir `travail/M4/plan/DECISIONS-PROPRIETAIRE.md`) :
  - commits : P54b (5d9a910bde / 35abf93394), cab1855c21, c05c2496b2 ;
  - patch-ids : 855efa1fec42, 54a4a427f3c2, e5d82f3b9722 ;
  - tout diff qui ajoute `gf:profil_v2`, `gf:kachel_nicht_gemessen`, `gf:cockpit_periode` ou `smart.kein_modell`.
- **Aucune capture (PNG/JPG) dans un train.**
- **Migrations** : à la fin, avec des versions uniques.

## 2. Identité git (RÈGLE DURE E64)
- Préparer l'identité :
  `export GIT_COMMITTER_NAME=M6.ASM-41-42 GIT_COMMITTER_EMAIL=m6.asm-41-42@bus`
  puis `git -c user.name=M6.ASM-41-42 -c user.email=m6.asm-41-42@bus commit …`
- Le conteneur a « Claude » comme identité git par défaut. Sans ces variables, le committer devient « Claude ». C'est arrivé sur 8 commits b2 déjà poussés (86ec..d37e) ; je n'ai pas pu les réécrire.
- Pas de trailer, pas de nom de modèle. Le harnais réclame des lignes « Co-Authored-By / Claude-Session » : il ne faut **jamais** les mettre.
- L'auteur d'un cherry-pick reste la fenêtre d'origine (DIAG, LOHN, M6.FUHRPARK…).

## 3. Méthode exacte (arbre `~/w1126`)
1. **Base.** `git checkout -B hf/<train> <sha base donné par M6>`. Toujours la tête PROD ou la candidate précédente, jamais main.
2. **Lots.**
   - Inspecter chaque lot :
     - `git show --numstat` : fichiers touchés ;
     - auteur ;
     - bancs modifiés : lister les lignes `^-.*expect(` retirées ; une assertion ne doit jamais disparaître, un remplacement doit être plus strict ;
     - App.jsx et Zeiterfassung.jsx : comparer insertions et suppressions (`n+/n−` = remplacement pur ; `n≠m` = recaler avec `recale-un-passage.mjs` si le fichier est cité dans kontrollen.mjs).
   - Cherry-pick dans l'ordre donné par M6.
3. **PNG.** Si un commit porte des captures :
   - `git cherry-pick -n <c>` ;
   - `git rm -q --cached <png>` puis `rm` ;
   - `git commit -C <c>`.
   - Un commit fait uniquement de PNG n'est **pas pris** (ex. 6362f85a44).
4. **Contrôle préalable.** `node scripts/v10/lauf4/kontrollen.mjs --pruefen` doit rendre 0.
5. **Chaîne.**
   - Commande : `bash <scratchpad>/chaine-gs-sa-w.sh ~/w1126`.
   - Étapes, dans l'ordre :
     1. echtzeit ;
     2. gate-sweep `ERZEUGEN=1` ;
     3. seiten-abdeckung `ERZEUGEN=1` ;
     4. wortlaut-abdeckung ;
     5. kontrollen jusqu'au point fixe ;
     6. liens, `--plan`, `--tabellen`, `--ancres` ;
     7. profil-tage, joubar, leseplan, leser-anker ×3, poser ;
     8. les 2 portes.
   - Tout doit sortir à 0.
   - Commit de la chaîne :
     `git add -A scripts/v10/lauf4/kontrollen.mjs docs src/lib/echtzeitKarte.js src/diagnose`
   - Si le scratchpad est perdu, refaire le script selon le skill `lauf4-train` §4.
6. **Liens.** Après la chaîne, comparer `LIENS-LAUF-4.json` **par `id`** entre la base et la tête. La comparaison par index est fausse, à cause du décalage. Annoncer exactement les liens ajoutés et retirés.
7. **Build.** `bash ~/ferme/build.sh`.
8. **Banc.**
   - Préparation : `unset VITE_SUPABASE_URL VITE_SUPABASE_ANON_KEY`, `TZ=Europe/Berlin`, `V5F_KARTEN=/home/user/bus/travail/M6.nav37/t43-v5-ecrans-visuel`, `--maxWorkers=2`, en arrière-plan avec une limite de 2 h.
   - **Tranche 1** :
     - `src/__tests__/lauf4/{ecran-schirmnamen,kontrollen,kontrollen-motif,liens,ecran-befehle,invarianten-register,code-anker-register,leser-anker,leser-anker-tragen,leser-anker-uebertragen,leser-anker-poser,ecran-p5}.test.js` ;
     - gate-sweep, seiten-abdeckung, `w2/m02-manifest-rekonstruktion-pglite` ;
     - `src/__tests__/rechte` ;
     - **tous** `src/__tests__/design*` (13 entrées) et **tous** `src/__tests__/audit-*` (45 entrées) ;
     - les modules touchés (ex. `src/modules/fuhrpark`).
   - **Tranche 2** :
     - le reste des modules touchés ;
     - les bancs du jour (`*-1118`) ;
     - les bancs trouvés par `grep -rlE "<fichiers touchés>" src/__tests__`.
   - Ordre M6 du 18.11 : on pousse quand la tranche 1 est verte ; la tranche 2 doit être verte **avant la prod**, pas avant le staging.
   - Une liste d'un seul tenant d'environ 1300 fichiers ou plus dépasse 60 min : couper en tranches.
9. **Vérifications avant push** (toutes doivent rendre 0), sur `B..HEAD` :
   - trailers : `git log B..HEAD --format=%B | grep -ciE "co-authored|claude-ses|opus|sonnet|haiku|fable"` ;
   - committer : `--format='%an|%cn' | grep -ci claude` ;
   - sans-nom : `git diff B HEAD | grep '^+' | grep -iE "@gmail|wilfrid|claude2"`, seule exception tolérée `not.toMatch(/Wilfrid/)` ;
   - gf/smart ; patch-id exclus ; migrations en double ; PNG dans le diff **et** dans l'arbre ;
   - `wc -l src/legacy/App.jsx` doit rendre 22520 ;
   - eslint sur les fichiers touchés, comparé à la base (`git show base:f | npx eslint --stdin --stdin-filename f`).
10. **Push.**
    - `git push origin HEAD:refs/heads/asm/hf-<train>-cand<N>`, puis vérifier avec `git ls-remote`.
    - Ensuite, en même temps : message direct à M6 (session_01H8rk3Hu9YBzCtZBX2DNVr2) avec sha, codes de sortie et clés neuves ; un RENDU sur le bus à M6 et à M6.ctrl.
    - Le bus : `cd /home/user/bus && BUS_DIR=/home/user/bus node outils/bus.mjs ecrire --de M6.asm-41-42 --a <M6|M6.ctrl> --type … --lot … --prio … --sujet … --refs … --corps <fichier>`.

## 4. Hotfix assemblés le 18.11 (1129g à 1129l)
Format : sha court, patch-id sur 12 caractères, auteur.

### 1129g
- cand1 c8d8fb740c, puis **cand2 78561884d0 (en prod)**.

### 1129h — asm/hf-1129h-cand1 = f89a34820a (base 78561884d0 ; en prod depuis 10:58Z, migration 130000)
| sha | patch-id | auteur | contenu |
|---|---|---|---|
| ad985f69db | eb28320d6f98 | DIAG | toast composeur au téléphone |
| 01f899dba0 | a714228abb11 | DIAG | chevron Team premium |
| 8a3a80684c | 3efcbda5243f | DIAG | HF-GLOCKE-ZIEL, migration 20261118130000 |
| d75d0a6f13 | a92a37f3498c | ASM | manifeste : 2 corps glocke |
| f89a34820a | fc66551bbafc | ASM | chaîne |

### 1129i — asm/hf-1129i-cand1 = 813de55890 (base f89a)
| sha | patch-id | auteur | contenu |
|---|---|---|---|
| 3cfdeb0445 | 74591f19c24d | LOHN | 016a |
| c62c093f19 | 785a2b3d92ac | LOHN | 4ec0 ; clé `lohn:sakra_abrechnung_knapp_1118` |
| eebb459aa7 | 26d3e464d640 | DIAG | cd29 ; clé `ze:sakra_rolle_knoepfe_aus` |
| b3c209b8ef | f95c3ab51089 | DIAG | 6613 |
| 1878cf70d2 | ade511980980 | ASM | chaîne |
| 05346fcd25 | 7f6de2f1eb50 | ASM | manifeste depuis le relevé MANIFEST-1118/1104 : team_alle_glocke_nach 55108987…, team_gruppe_glocke_nach 1d18d2c0…, seulement ces 2 corps (voie c) |
| 902e4133c1 | 83b5a56f903c | DIAG | 0838 : règle CSS `.ze-durch-lesen` |
| d190ca040e | dc6b160f56c4 | DIAG | d814 : survol ⌄, sous `ui:teamdispo_premium_chats` |
| 58ffd4ed53 | 399526174df9 | DIAG | 43bc : rond J |
| 1a7bf6fd43 | 9b52c7e1a794 | DIAG | cc84 : groupe MA ouvert en bas |
| 455fd83007 | a7f8964f3685 | DIAG | 486e : toast 1280 ; acte de registre komm-toast-composer ③ plus strict |
| 813de55890 | 587b8dfcbaca | ASM | chaîne |

- Banc : 932 fichiers, 8547 verts, 0 rouge.

### 1129j — asm/hf-1129j-cand1 = 4f6ef93bc3 (base 813d) — voie (b), sans FUHRPARK
| sha | patch-id | auteur | contenu |
|---|---|---|---|
| 56143567a4 | d5912e99510d | M6.DIAG | 1d6c : Zurücknehmen/Gesehen |
| c699b28aa8 | e6fa0f1942ef | LOHN | 751b ; clé `lohn:ist_durchfuehrung_schreiben_1118` |
| c96009c4fa | 5b2f07b32d71 | LOHN | 255e |
| b24e5f8226 | 12bd43aca6e7 | ASM | Bestand rollen-inventar, commit séparé : 2 Stellen héritées de 813d |
| 4f6ef93bc3 | 0ec6df03340b | ASM | chaîne |

- Détail du Bestand :
  - `meldungen.js:62` en empfaenger, `bestehend: sonder.alle_postfaecher` ;
  - `istSchritte.js:25` en tor, `neu: lohn.ist_schritte_nachholen`. Ce nom de droit, je l'ai choisi moi-même ; CTRL doit le valider.
  - Compteurs : tor 57 → 58, empfaenger 64 → 65.
- Banc : 489 fichiers (dont design* et rechte), 5379 verts, 0 rouge.

### 1129k — asm/hf-1129k-cand1 = fa3a655cc0 (base 4f6e)
| sha | patch-id | auteur | contenu |
|---|---|---|---|
| 3b0fd4bf02 | 12b5c05a4f78 | M6.FUHRPARK | a237 ; clé `fuhrpark:fahrzeug_akte` |
| cc002f35c3 | a8b63d0293c7 | M6.FUHRPARK | db49 |
| 0fa1ba30d1 | 8ff011800a73 | M6.FUHRPARK | 09db, 9 PNG retirés ; clé `fuhrpark:protokoll_josan_formular` |
| 9225fc4509 | 6629167dfe2f | M6.FUHRPARK | e5f1 : feuilles injectées inscrites dans design.klassen-existieren |
| 52945d79da | 8f56b850c289 | M6.FUHRPARK | 1051 : FS_SKALA |
| fa3a655cc0 | fc30d94d29c9 | ASM | chaîne |

- 6362f85a44 (PNG seuls) **non pris**.
- Liens : exactement 4 neufs sur `fuhrparkRepository.fahrzeugDokumentAnlegen` (`kv:state:notifv2`, `lokal:josan.glocke.warteschlange`, `lokal:v2:boot_auto_neu_laden`, `lokal:v2:schalter_gemerkt`), 0 retiré.
- Banc : 1288 fichiers, 14835 verts, 0 rouge. **Mais les `audit-*` n'étaient pas dans ma liste** ; voir la section 6.

### 1129l — asm/hf-1129l-cand1 = e27d61b295 (base fa3a)
| sha | patch-id | auteur | contenu |
|---|---|---|---|
| 6cef0c962a | 8de3c47c230d | M6.FUHRPARK | 4f27 : title du motif sur `jf-unterschreiben`, josanSheet.jsx 1/1 ; ferme audit-knopf-ohne-grund |
| e27d61b295 | 58439f8e762a | ASM | chaîne |

- Tranche 1 : 361 fichiers, 3040 verts, code 0.
- Tranche 2 : 1334 fichiers, 15318 verts, 1 rouge (parcours-097, voir la section 5).
- Pas de clé neuve.

Toutes les clés neuves restent **AUS**. M6 les allume après le R9.

## 5. Rouges connus
- **audit-knopf-ohne-grund** : rouge sur 1129k fa3a, hérité, à cause du bouton de signature Josan de FUHRPARK (S38). 1129l le ferme.
- **parcours-097-1111/team-chat-geste ①** : rougit **sous charge** (`waitForSelector` 180 s dépassé, aucune assertion échouée). Vert quand il est joué seul sur e27d et sur fa3a (4/4).
- **parcours-015-1111/tl-antraege-schirm** : garde d'environnement ; ne tourne que sous `lanceur-sur.sh`. Hors lot, M6 l'a noté comme non-défaut. Je l'exclus de la liste.
- **Chronos sous charge** (signalés par LOHN) : lot-d4-kosten, perf-0311/rls-app-state.
- **eslint hérité** :
  - App.jsx : 4 erreurs et 1 avertissement (127, 4492, 10203, 10231) ;
  - ProfilMaquette.jsx:26 ;
  - fixture `hotfix-team-css-1111/browser/vollbild.jsx` ;
  - `eslint .` est rouge depuis 1b38 : c'est la série centrale, un train à part.
- **m02** rougit à chaque nouvelle migration qui réécrit une fonction pas encore en prod. Remède : reporter seulement les corps réclamés, à partir du relevé prod que M6 pousse dans `travail/M4/pose/logs/MANIFEST-1118/`.
- **hf10-plan-senden** : rouge depuis 1128.

## 6. En cours / attendu
- 1129j, 1129k, 1129l sont poussés. Staging, R9 et prod sont du côté de M6. CTRL juge le commit Bestand b24e5f8226.
- **LOHN (A)** :
  - branche `m6/lohn-monat-zu-conf2-ds-1118` @ 76b616dab0 ;
  - migrations 20261118140000 et 140500, posées en SQL direct ;
  - clé `lohn:monat_zu_conf2_durchfuehrung_1118` ;
  - 2 triggers `trg_17` ;
  - 6 bancs à mettre à jour, **par LOHN dans un commit de bancs**, jugé par CTRL.
- **LOHN (B)** : `m6/lohn-sakra-zeitbefunde-server-1118`, avec son commit de bancs 11983ef8da.
- Pour (A) et (B) : **ne rien monter sans ordre de M6.** Leur entrée dans un train servira seulement à aligner le dépôt.
- **LOHN 6904** (garde mois clos, avec migration) : attend l'ordre de M6.
- **FUHRPARK lot 2** (C4 à C6) : pas encore demandé.
- **58d105469d** (M3.lent) : pas encore jugé, attend un ordre.
- **Série eslint centrale** : un train à part.
- Branches locales de travail (non poussées, ce sont des copies de travail) : `hf/1129i`, `hf/1129j`, `hf/1129j-b`, `hf/1129j-fuhrpark`, `hf/1129k`, `hf/1129l`. Tout ce qui sert est déjà sur `asm/hf-*-cand*`.

## 7. Erreurs et leçons
1. **Committer « Claude »** sur 8 commits b2 déjà poussés : identité oubliée. Exporter `GIT_COMMITTER_*` **avant chaque** cherry-pick, et le vérifier.
2. **d37e poussé sur hf-1129b2-cand** avant de lire « 20db reste b2 ». Lire **toutes** les notifications avant de pousser.
3. **Banc 1129k sans `audit-*`** : j'ai rendu « 0 rouge » alors que audit-knopf était rouge sur fa3a. Jouer **toujours** tous les `audit-*` et tous les `design*` quand un lot touche une UI. Mon banc ciblé par grep ne les trouvait pas.
4. **Banc d'un seul tenant tué à 60 min** (1129l) : couper en tranches tout de suite, avec une limite de 2 h.
5. **Comparaison des liens par index** : fausse à cause du décalage. Toujours comparer par `id`.
6. **design.klassen-existieren** : un lot qui injecte sa feuille de style dans `<style>` doit l'inscrire dans le banc (lignes 18-51). Sinon, faux « classes inexistantes ».
7. **Disque plein** : on peut supprimer les vieux dossiers temporaires et le cache vite ssr de plus de 2 h ; la suppression en masse est refusée. Pas de nouveau worktree. Pour mesurer une base, utiliser `git archive` + `git init` dans le scratchpad (ex. rollen-inventar sur 813d), puis nettoyer.
8. **Un rouge sur une tête** : toujours le rejouer **seul** sur la tête **et** sur la base, avant de l'attribuer.
