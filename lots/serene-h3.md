# Passation — fenêtre serene-cray (K2), lot H3 — 06.11.2026, ~18:00 Berlin

Tu reprends la fenêtre « serene-cray (K2) » du dépôt josan-app. Réponds au propriétaire en français, brièvement.
Coordinateur : la session de coordination de la flotte. Messages au coordinateur : 12 lignes au plus, sous la forme
« RENDU <tête> », « BLOQUÉ <question> » ou « RECYCLE ». Toute question « à trancher par le propriétaire » va au
coordinateur, qui répond (règle du 06.11, ~15:05). N'attends pas.

Ce document se suffit à lui-même. Le scratchpad de l'ancienne session est PERDU avec son conteneur : tout ce qui
compte est sur `coord/sync-fenetres` (SYNC/REPRISE-serene/, SYNC/ETAT-serene-cray.md) et dans ce fichier.

## 1. Identité — branches, têtes, bases, patch-id

Les commits H3 ne sont PAS sur une branche : ils vivent en patchs (`git am`) sur `coord/sync-fenetres`,
dossier `SYNC/REPRISE-serene/`. Les refs `refs/serene/*` de l'ancienne session étaient locales et sont perdues ;
les patchs les reconstruisent à l'identique (même arbre).

| Objet | Tête | Base | patch-id (stable, 12) | Patch |
|---|---|---|---|---|
| H3 tour 4 · verwaltung | ac6b66b7a | d61b5c158 (la prod du lot) | 9867821d01b4 | h3-t4-1-*.patch |
| H3 tour 4 · chat+backup | 90c6a1289 | ac6b66b7a | 7e92b1c0cc84 | h3-t4-2-*.patch |
| H3 tour 4 · Fahrgemeinschaft | 6f008e945 | 90c6a1289 | 2c935d482a4e | h3-t4-3-*.patch |
| H3 tour 4 · portes de geste (mois clos) | c9a4590e9 | 6f008e945 | 4bc895a597c8 | h3-t4-4-*.patch |
| H3 · épingle sim5-t6u ⑨ (hors grappe) | 0ea37c4cf | c9a4590e9 | dbd983b2a558 | h3-t4-5-*.patch |
| e09 pour B | 36742e287 | 58a20d623 (coord/train21-wip) | 82cffd32ae22 | e09-b-36742e287-58a20d623.patch |
| d5#2 (garde) | 571b712d5 / 92ad937c9 | a1af85c58 / ed9777fb2 | — | d5-t2-* |

Tour 3 (périmé, pour comparaison) : 04d7193ef / 56cb2bf8a / d25e08b3e / d7a347c32 / 54396fd42 (patchs h3-t3-*).
`claude/serene-cray-0ys45e` = 49cd96fea : ne porte PAS H3 (H3 se livre en patchs). Les branches `coord/h3*`
appartiennent au coordinateur (intégration), pas à cette fenêtre.

## 2. Mandat et décisions (dans l'ordre)

Mandat : lot H3 de l'audit prod (`SYNC/AUDIT-PROD-ca85b48a4.md`, section H3) — « écritures automatiques des
modules » : une écriture de fond ou un geste ne doit jamais réécrire une clé depuis un repli après une lecture
tombée. Pour chaque défaut : banc rouge sur la base → vert, puis mutant tué ; chaîne au point fixe, deux portes
0/0, ERZEUGEN 40/40 ; puis 4 relecteurs adverses indépendants (verwaltung, chat+backup, FG, portes) ; un rejet
= un tour de correction + nouvelle relecture ; les 4 acceptent → RENDU final (hash + patch-id).

Règles permanentes :
- Ni deploy, ni merge, ni prod, ni staging (n'ouvre AUCUNE app), ni base réelle, ni SQL, ni droit changé.
- Pas de PR, pas de stash, pas de force-push, pas de branche neuve. Pousser seulement sur
  `claude/serene-cray-0ys45e` (avance rapide) et `SYNC/ETAT-serene-cray.md` + `SYNC/REPRISE-serene/` sur
  `coord/sync-fenetres` (et ce fichier sur `coord/uebergabe`).
- Une ligne en tête de `SYNC/ETAT-serene-cray.md` à chaque étape.
- Ne pas toucher : storage.js, supabase.js, planung.js, src/styles/refonte/, src/legacy/App.jsx (22520 lignes).
- Fichiers cités par numéro : modifier sur la MÊME ligne seulement ; aides en fin de fichier ou fichier neuf.
  Longueurs épinglées : verwaltung/repository.js 3946, fahrgemeinschaft/repository.js 1845, App.jsx 22520.
- Aucun identifiant de modèle dans un fichier ; la ligne Co-Authored-By d'un commit dit le vrai modèle.
- Règle des modèles des agents : clause 548 (voir le brief du coordinateur) ; toute dérogation se demande.
- Propriétaire : pas de modification d'accès ; aucune action destructive sur les données ; aucune donnée de paie
  personnelle dans le dépôt ; « uniquement ce que j'ai validé ».
- Quota : bancs ciblés, UN fichier vitest à la fois, verdict au code de sortie nu.

Décisions reçues :
1. (a) Une lecture pas sûre avant un geste → refus nommé, rien n'est écrit, l'écran garde la saisie
   (hors ligne / session morte / RLS compris).
2. (b) Un Monatsabschluss illisible applique AUX GESTES la règle du mois clos ; le message dit
   « nicht lesbar … wie geschlossen behandelt », jamais « geschlossen ».
3. Acceptés, renvoyés au train 22 : IDEMPOTENCE de chat.bloeckeVerschieben ; App.jsx:8598 ; App.jsx:8556 avale
   l'erreur du chat, qui s'annonce elle-même (marque `angekuendigt`, FrageHost).
4. Conditions tour 3 : annonce du chat par FrageHost (aucun écouteur neuf) ; photo creuse → jamais de retour qui
   efface ; refus de fahrerZurueck nommé ; Dubletten = 1 lecture par montage, aucune écriture sans fusion.
5. Points déclarés acceptés : ligne sans date → aucun mois demandé (zeitbefund l.141) ; la moitié
   `leseFehlerFuer` des gardes est une ceinture ; personalakteSaen : copie ancienne = témoin.
6. Le propriétaire (« corrige tout, même les défauts mineurs », « corrige tous les rouges ») : tous les mineurs
   des relectures se corrigent.
7. 06.11 ~15:05 : le coordinateur tranche à la place du propriétaire ; recalage de l'épingle sim5-t6u ⑨
   2420 → 2422 accepté (compte exact, pas une borne).
8. 06.11 ~16:40 : `lnLohnMonatZu` et `useGeschlosseneMonate` (ln/lnMonatSperre.js) restent LAISSÉS — décision du
   propriétaire du 28.10 « le doute ne marque rien » ; à citer seulement comme suite possible dans le RENDU.

## 3. Fait et accepté (avec preuves)

- e09 pour B : RENDU 36742e287, relecture adverse ACCEPTÉE au tour 1.
- H3 relecture du tour 3 : grappes **verwaltung** et **portes de geste** ACCEPTÉES (bloquants du tour 2 fermés,
  prouvés en exécution par les relecteurs). Leurs mineurs ont été corrigés au tour 4 (donc à relire, voir §4).

## 4. Fait mais pas encore relu — H3 tour 4 (tête 0ea37c4cf)

Relecture adverse du tour 4 LANCÉE à ~17:00 Berlin dans l'ancienne session (4 relecteurs) : son résultat est
PERDU avec elle si elle n'a pas abouti → à relancer (voir §10).
Contenu du tour 4 (paragraphe « Tour 4 » de chaque message de commit) :
- chat+backup — 2 bloquants du tour 3 : (1) régression : le contrôle du filet exigeait `frischGelesen` et refusait
  toute maison saine à tranches de journal (lues par `sGetPraefix`, sans version) ; (2) filet creux par les clés
  RETIRÉES de la photo (semaine, fil, fichier, photo). Correctif `h3FotoSicher` (fin de lib/backup.js) :
  tout Lesefehler né pendant la photo + `frischGelesen` hors tranches du journal + session morte → refus nommé.
  Mineur : la boîte du chat nomme les Kästen. Banc neuf h3-backup-filet-toutes-formes (5 ; 4 rouges sur t3).
- FG — bloquant : le mois EN COURS clos était réécrit par mitarbeiterEntfernt → `m <= jetztMonat` (monateZu.js).
  Mineurs : la LISTE FG gardée (`h3ListeSicher`, refus `abgebrochen` sans lever) ; ceinture `catch` épinglée.
  Banc kaskade 20 cas (4 rouges sur t3).
- verwaltung (mineurs) : l.664/1356/1756 refus nommé ; refus de uebertragVerfallBuchen annoncé (VerwaltungBereich
  l.1831) ; fuhrpark fuehrerscheinInsZiel (branche locale) gardé ; commentaire sichereLesung recollé. Banc neuf
  h3-verwaltung-tous-les-gestes (18 ; 5 rouges sur t3 ; mutant M6 du relecteur tué).
- portes (mineurs) : hinweis sans renvoi au Nachtrag ; ⑩ bis mesuré au journal ; z1 à 9 codes ; ln Rechnung :
  le doute se note au Verlauf (`monatUnlesbar`, dans une WeakMap — jamais dans `nach_abschluss`). Banc 28 cas.
Preuves : voisins 901/901 verts (n465 rougi par un 1er jet, corrigé, + 41 bancs Rechnung relancés verts) ;
chaque commit intermédiaire passe ses bancs ; chaîne au point fixe, PORTE1/PORTE2 rc=0, ERZEUGEN 40/40.
RENDU (provisoire) envoyé au coordinateur.

## 5. Reste à faire

1. **H3** : obtenir la relecture des 4 grappes du tour 4. Critère : les 4 acceptent → RENDU final au coordinateur
   (les 5 hash + patch-id du §1, plus la suite possible lnLohnMonatZu/useGeschlosseneMonate) + ligne ETAT.
   Un rejet → tour 5 sur les seuls bloquants/mineurs prouvés, même méthode (rouge → vert → mutant, chaîne,
   voisins), patchs h3-t5-*, puis relecture des grappes touchées.
2. **d5#2** : relecture adverse t2 REJETÉE (3 bloquants, 1 mineur ; SYNC/REPRISE-serene/d5-relecture-t2-verdict.json).
   Pas de tour 3 sans ordre du coordinateur.
3. **e09 pour B** : rien (accepté).
4. **Hotfix de la cascade (ca85b48a4)** : repris par une autre fenêtre depuis l'ordre H3 de 08:37 UTC ;
   rien en cours ici. Voir SYNC/REPRISE-serene-cray.md si le coordinateur le redonne.

## 6. Jetons tenus et migrations

Aucun jeton tenu. Aucune migration posée ni écrite. Aucune base touchée.

## 7. Pièges, limites, rouges attendus

- `sGet` ne jette jamais ; certitude = `frischGelesen(key) && !leseFehlerFuer(key)`. Le 401 passe par
  sitzungTotMelden, PAS par leseFehler (réinitialiser avec `sitzungWiederDa()` dans les bancs).
  `sGetPraefix` ne pose AUCUNE version (piège du tour 3).
- Gate Sweep : la lecture `sGet(VERWALTUNG_KEY…)` doit rester VISIBLE dans le geste (la garde suit sur la même
  ligne : `h3RegisterGeprueft()`), sinon le DOUBLE CLICK de 27 gestes rougit.
- Un import ajouté sur une ligne qui finit par un commentaire va AVANT le commentaire.
- `agenten-chat-cloche-zentral` interdit `titel:` dans chat/repository.js (d'où verschiebenAnkuendigen.js).
- s13 épingle le texte exact de l'appel `backupWiederherstellen(vorMonat, …)` dans DiagnoseView.
- vitest avale console.log : mesures par writeFileSync.
- Un faux magasin de banc qui stocke "null" au lieu d'effacer.
- `git format-patch -o` + noms coupés à 60 caractères : garder l'extension `.patch` entière.
- La chaîne réécrit docs/ et src/diagnose/gate-sweep.json : `git checkout -- docs src/diagnose/gate-sweep.json` après.
- Rouges attendus sur la BASE d61b5c158 seulement (bancs h3-*, n465 non). Aucun rouge attendu sur 0ea37c4cf.

## 8. Commandes exactes

```bash
cd /home/user/josan-app
git fetch origin coord/sync-fenetres
git worktree add --detach ../h3W d61b5c158 && ln -s $PWD/node_modules ../h3W/node_modules
cd ../h3W
for p in $(git -C /home/user/josan-app ls-tree --name-only origin/coord/sync-fenetres SYNC/REPRISE-serene/ | grep '/h3-t4-' | sort); do
  git -C /home/user/josan-app show "origin/coord/sync-fenetres:$p" | git am -q; done
git log --oneline -6          # attendu : 0ea37c4cf c9a4590e9 6f008e945 90c6a1289 ac6b66b7a d61b5c158 (hash d'auteur/date : l'ARBRE doit être identique)
git format-patch --stdout d61b5c158..HEAD | git patch-id --stable   # comparer aux patch-id du §1
# un banc : TZ=Europe/Berlin npx vitest run src/__tests__/h3-module/<fichier> --maxWorkers=1 ; echo $?
# chaîne (de l'arbre) : kontrollen.mjs au point fixe, liens.mjs (--plan, --tabellen, --ancres), profil-tage, joubar,
#   ecran/leseplan, leser-anker (--tabelle ; --lots v3 ; --lots kontrolle), leser-anker-poser ;
#   portes : node scripts/v10/lauf4/liens.mjs --plan --controle ; node scripts/v10/lauf4/refus-motif-leer.mjs ;
#   ERZEUGEN=1 TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js  (attendu 40/40)
```
Bancs du lot : src/__tests__/h3-module/*.test.js (h3-verwaltung-montage…, h3-verwaltung-tous-les-gestes,
h3-chat-bloecke-verschieben, h3-backup-ohne-filet…, h3-backup-zweite-bestaetigung, h3-backup-filet-toutes-formes,
h3-fahrgemeinschaft-kaskade…, h3-fahrgemeinschaft-unbekannter-monat…, h3-mois-illisible…).

## 9. Arbre propre, tout est poussé

Oui : les 5 commits du tour 4 sont sur coord/sync-fenetres en patchs (commit ae2ec40c9), ligne ETAT posée.
Rien d'autre n'est en attente localement qui ne soit reconstructible depuis les patchs.

## 10. Prochain geste

Demander au coordinateur si la relecture du tour 4 a rendu son verdict (l'ancienne session l'envoie dès réception).
Sinon : reconstruire la tête (§8), relancer 4 relecteurs adverses indépendants (un par grappe, chacun dans son
worktree détaché complet, bancs ciblés, consignes du §2 et du §7, preuves en exécutant), avec en entrée la liste
des bloquants/mineurs du tour 3 fermés au §4. Puis RENDU final ou tour 5.
