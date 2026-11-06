# Relecture adverse ma-erreichbarkeit — tour 9 (410ca576f) et kit de pose (b79dcdc80)

| cible | verdict |
|---|---|
| **A** `coord/ma-erreichbarkeit` 1b37d2c48 → **410ca576f** | **REJETÉ** : 4 Majeurs (aucun Bloquant), 6 Mineurs |
| **B** kit `coord/mae-pose` **b79dcdc80** (+ note `coord/mae-posenote` 81bd1c57f) | **ACCEPTÉ**, avec 3 Mineurs |

Cadre :
- worktrees jetables dans le scratchpad, `node_modules` en lien symbolique ;
- pglite seulement, données inventées ;
- **aucune** connexion prod ni staging ;
- aucune branche de lot modifiée.

---

## Identité
- `410ca576f` est en avance rapide sur `1b37d2c48` (6 commits : 3a39fc7cd, 2198378ad, 1d9916f39, 5342b8040, 93de7acdf, 410ca576f).
- `git diff-tree -p 1b37d2c48 410ca576f | git patch-id --stable` donne `3a8e227780af8ae1dbc292d2ba431a87cd876cab`, **conforme** à l'annonce (`3a8e227780af8ae1`).
- **App.jsx** : 22520 lignes ; 3 remplacements purs d'une ligne, **en 74, 12830 et 13024**.
  - 74 et 13024 : jetons accordés.
  - **12830** : la ligne fait déjà partie du lignage accepté. `git diff -U0 d61b5c158 1b37d2c48 -- src/legacy/App.jsx` contient `@@ -12830 +12830` (`useErinnerungenWoche`, accepté au T8). Le tour 9 y ajoute `useWaOhne();`. **Pas de Majeur.**
- **Invariants** : `roles.js` 1901, `styles.js` 21440. `src/diagnose` et `docs/AUTOPILOT/V10` : aucun changement.

## 150200 « modifiée sur place » : posée nulle part (dans ce que le dépôt montre)
- `20261106150200` et `20261106150500` sont **absentes** des arbres suivants :
  - `a1f95e4a4` (prod, train 22 : on y trouve 140200 et 150000) ;
  - `origin/main`, `coord/train-A`, `coord/train-notfall`, `coord/prod-hotfix-3e23`, `coord/hotfix-kaskade-prod`, `coord/train21-wip` ;
  - `v2-socle`, `coord/hygiene-base`, `coord/droits-fuites`.
- Le kit droits-fuites (`coord/droits-fuites-pose:docs/DROITS-FUITES/kit-de-pose.md:22`) range 120600/150200/150500 sous « plus tard ».
- `POSE-MAE.md` et `NOTE-POSE-MAE.md` disent « Rien n'est posé ».
- Le code client qui écrivait `ohne:` dans `state:wa` (T8, `waVerwaist`) n'est dans **aucune** tête de prod ou de train. Aucune ligne `wochenplan_versand` « ohne:% » n'a donc pu naître en prod.
- **Limite** : le registre `supabase_migrations.schema_migrations` réel n'est pas lu (interdit). La preuve s'arrête au dépôt.
- **Rejeu ×2** (sonde Z, pglite) : 150200 → 150500 → 150200 → 150500, puis 150500 → 150200.
  - 11 fonctions `bestaetigung*` : `md5(pg_get_functiondef)` identiques.
  - Lignes `state:wa` et `state:wa_ohne` de l'Ergänzung identiques.
  - 0 erreur.

## Ce qui tient
- **Liste avant clés.** Le refus de `state:wa_ohne` empêche d'écrire les clés, en wa.me comme en in-app (mutants U2 et U3 tués).
- **Refus partiel** (liste écrite, puis `state:wa` refusé ou réseau coupé) : **aucun faux reçu**.
  - La liste réécrite ne couvre que des clés `schreibbar`. Leurs cellules livrables viennent de partir réellement, puisque les Mitteilungen ou le wa.me sont émis avant l'écriture.
  - Ancienne heure plus nouvelle liste : seules des cellules réellement servies valent « reçues ».
- **Deux onglets** (sonde C1 : onglet A sans la fiche ma-9, onglet B frais, écritures entrelacées) :
  - ordre AB : liste `""`, et Jon a bien reçu par B ;
  - ordre BA : liste `b0:t2:p1@`, donc un renvoi bénin à Jon.
  - Les mises à jour sont fonctionnelles, sur valeur fraîche, avec un rejeu en cas de collision.
- **Liste périmée → renvoi bénin**, côté JS : bancs H3, H3b, maId posée, ambigu ; mutants U5, U6 et U7 tués.
- **Droits de `state:wa_ohne`** (sonde L) :
  - même `recht` que `state:wa` ;
  - la Dispo lit ;
  - le MA ne lit pas (S1 `lesen_scharf` = EIN) ;
  - aucune ligne de miroir ; `c_ma_ferme` = 0, `c_aucun_miroir` = 0 ;
  - le MA ne peut pas l'écrire (banc ④).
- **Temps réel** : `scripts/echtzeit-karte.mjs` régénère une carte **identique** (entrée `state:wa_ohne` → `["einsatzsteuerung"]`). Le mutant U8 (entrée retirée) passe les bancs, mais `--check` le tue (exit 1).
- **wochenplan_versand** : aucune ligne « ohne:% » (banc ③ ; `kvs_wa_paritaet` à 0).
- **Ordre de lecture SQL** : `bestaetigung_erinnern` retire les anciennes clés `ohne:` de `state:wa` et les remplace par `state:wa_ohne`. Si la valeur est illisible ou n'est pas un objet, elle est ignorée et signalée (`ohne_liste_unlesbar`). Q3 et Q6 sont tués.
- **T1 « maId suffit » est acceptable.**
  - Les bancs du lot le tuent (**10 ✗ / 248**), dont le fuzz du tour 8 (« aucun monde ne renvoie au 3e clic »).
  - Le fuzz du tour 7 (oracle désormais indépendant) ne cherche que des faux positifs (cellule à destinataire hors du texte). T1 compte plus de cellules comme livrables : il rend l'écriture **plus prudente**, jamais fausse. Ce fuzz ne peut donc pas le voir, par construction.
- **Seul rouge déclaré** : `sim5-t6u … ⑨ LES FICHIERS CITÉS NE BOUGENT PAS`. Il est **rouge sur d61b5c158, sur 1b37d2c48 et sur 410ca576f** (1 ✗ / 9 partout). Préexistant, confirmé.

---

## Majeurs

### MJ1 — le renommage d'un MA ne suit plus la liste (régression du T8)

Code :
- `src/lib/bugs947/umbenennen.js:136` : `umbenennenPlan` ne recopie que `wa`, `conf` et `durchfuehrung`. Appelant : `App.jsx:3050`.
- `supabase/migrations/20261029110100_r33_mitarbeiter_umbenennen.sql:179` : la liste SQL des cartes ne contient que `state:wa`.

Au T8, la liste vivait dans `state:wa` (`ohne:<tag>_<nom>`). `karteUmhaengen` la recopiait sous le nouveau nom (PREUVE-T8 : « La liste suit bien le renommage »). Depuis qu'elle vit dans `state:wa_ohne`, **aucun** des deux chemins de renommage ne la touche.

Scénario (sonde R1) :
- Clic 1 : John Doe (ma-7) reçoit. La cellule orpheline « Jon Doe » du mercredi est listée (`b0:t2:p1@`).
- La fiche ma-9 « Jon Doe » est créée : `zuSenden = ["Jon Doe"]`.
- ma-9 est renommé « Jonathan Doe » avant le clic suivant. La cellule devient « Jonathan Doe ». `state:wa` reçoit `…_jonathan doe` = l'heure du clic 1. `state:wa_ohne` reste sous `…_jon doe`.
- Résultat :
  - `zuSenden = ["John Doe"]`, soit un renvoi inutile à John, car la liste de `jon doe` est devenue périmée ;
  - `clic2 = ["John Doe->ma-7"]` ;
  - `waPersonGesendet(Jonathan) = true`.
  - **ma-9 ne reçoit jamais son mercredi.**
- Témoin sur 1b37d2c48 (`zz-probe-t9-r8`) : `zuSenden = ["Jonathan Doe"]`.

Correction attendue : recopier `state:wa_ohne` au renommage, côté JS et côté SQL. r33 est en prod, il faut donc une **nouvelle** migration. Il faut aussi un banc.

### MJ2 — un clic avant la lecture de `state:wa_ohne` écrit un faux reçu définitif

Code :
- `planSenden.js:397` (`let ohneStand = {}`) ;
- `:526` (`waGesendet`, qui prend `waSicht(waState)` sur la liste du module) ;
- `:638` (`planAnAlleSenden`, idem) ;
- `useWaOhne.js:19` (lecture asynchrone par TanStack, sans état « chargé »).

Tant que la requête n'a pas répondu, les lecteurs jugent sans liste. C'est vrai au premier montage de l'écran WhatsApp ou de la ligne Plan senden. C'est aussi vrai quand la lecture tombe et que `sGet` rend le repli `{}`.

Scénario (sonde L1, monde H6 : John ma-7 porte « Jon Doe » le lundi ; l'orpheline du mercredi est devenue livrable par la fiche ma-9) :
- On clique wa.me de John **avant** la lecture.
- `aktuell(orpheline)` est vrai, puisque la liste est inconnue. La clé `jon doe` est donc jugée `schreibbar`, et la liste réécrite à `""` sur la valeur fraîche du magasin.
- Ensuite, `zuSenden = []` **pour toujours**. Liste chargée, le même clic donne `zuSenden = ["Jon Doe"]`.
- In-app (L2) : `zuSenden` sans liste = `[]`, avec liste = `["Jon Doe"]`.

C'est la classe MJ1 : un faux « reçu », silencieux. **Aucun banc du lot ne le voit** : le mutant U9 (`waGesendet` juge avec `waSicht(waState, {})`) **survit à 255/255**, et ma sonde L1 le tue.

Piste : ne rien écrire tant que la liste n'est pas lue (`status === "success"`), ou relire `state:wa_ohne` dans le geste avant de juger (`await waOhneLaden()`).

### MJ3 — porte `liens.mjs --plan --controle` rouge (exit 1), non déclarée

- Résultat :
  - base 1b37d2c48 → 0 ;
  - 3a39fc7cd → 0 ;
  - 2198378ad → 0 ;
  - **1d9916f39, 5342b8040, 93de7acdf et 410ca576f → 1**.
- Champ en écart : `portesCiteesInconnues` (210180 octets contre 210229).
- Le recalcul ajoute **`src/modules/einsatzsteuerung/planSenden.js:435`** aux lieux d'écriture hors porte (`unterwegsMappe.fileAblegen` → `storage.sSet`). `waOhneSchreiben` écrit `state:wa_ohne` par un `storage.sSet` direct, et non par une porte du registre.
- Le RENDU 14 n'en dit rien. À fermer :
  - soit en passant par une porte nommée ;
  - soit en relançant la chaîne avec l'accord du coordinateur.

### MJ4 — banc voisin rouge, dû au delta : `interaktion.backup-portee` (« toute clé state: écrite par un module est dans BACKUP_KEYS »)

- 1b37d2c48 : 16/16. 410ca576f : **1 ✗ / 16**, avec `+ "state:wa_ohne (modules/einsatzsteuerung/planSenden.js)"`.
- `src/lib/backup.js:202/358` ne connaît pas la clé. Une sauvegarde puis une restauration perdent donc la liste. Même effet que MJ2 : les orphelines devenues livrables passent pour reçues.
- Le balayage du lot ne couvrait que les 645 bancs qui lisent App.jsx. Celui-ci lit `planSenden.js`.
- Mes 75 bancs voisins (`planSenden`, `WhatsAppExport`, `echtzeitKarte`, `state:wa`, `umbenennen`) : **1590 / 1592**. Les 2 rouges :
  - celui-ci ;
  - `lotb2-koepfe-delta ④ Zeit`, un temps sous charge, **vert seul**.

---

## Mineurs (A)

### mi-1 — SQL et JS n'ont PAS la même règle de liste périmée (contrairement à `planSenden.js:455` et au RENDU)

- **Le JS** (`listeAufloesen`, `:465`) retrouve l'orpheline déplacée dans le même bloc, le même jour, sous la même clé et la même maId.
- **Le SQL** (`150200`, CTE `veraltet`, l.169) déclare la clé périmée dès que la position ne porte plus la même cellule. Le banc du lot `lot-d4 … mi-1` (T4) le fige ainsi.

Sonde D (H3b en SQL, une ligne insérée en tête) :

| liste | cellules rappelées |
|---|---|
| liste de l'envoi `b0:t2:p1@` | `[John Doe/m7, Max Muster/h1]` |
| liste juste `b0:t2:p2@` | `[John Doe/m7, Jon Doe/m7, Max Muster/h1]` |

- Le lundi « Jon Doe » de m7, réellement reçu, **n'est plus rappelé**.
- Le JS ne voit rien à renvoyer. La clé n'est donc jamais réécrite, et la perte dure jusqu'à ce que l'orpheline gagne une fiche.
- La direction est prudente : aucune fausse cloche, seulement un rappel manquant. À aligner (SQL qui relocalise), ou à déclarer.

### mi-2 — la grille de PlanEdit (App.jsx:7237) ne se recalcule pas au chargement de la liste
- Le `useMemo` dépend de `waState`, pas de la liste. `useWaOhne` vit dans l'enfant `PlanSendenZeile`.
- Au premier rendu, la grille juge sans liste. Les marques « neu » des orphelines devenues livrables manquent tant que `waState` ne change pas.
- La limite est déclarée (« lit la dernière liste connue »), mais l'effet réel est plus large : la liste n'est jamais relue tant que `waState` ne bouge pas.

### mi-3 — `state:wa_ohne` n'est fermée au MA que par le seul interrupteur S1

Sonde L :
- `lesen_scharf = false` : m7 lit `state:wa_ohne`, mais **pas** `state:wa`.
- `state:wa` est aussi cachée par la projection droits-fuites (`20261106120000:230`, `verbergen`). `state:wa_ohne`, elle, ne l'est pas.
- Les clés portent les noms de tous les destinataires de la semaine.
- Le retour arrière de S1 est documenté (`20261103180000:56`). Ajouter `state:wa_ohne` à la liste « verbergen » ou à un `ma_lese_urteil` false.

### mi-4 — mutants survivants aux bancs du lot
- **U4** : ambiguïté `kand.length !== n` → `<`. Survit. C'est bénin (sur-liste, donc renvoi).
- **Q2** : `veraltet` sans comparaison de la maId. Survit. Bénin pour la cellule listée.
- **U1** et **Q4** : les clés `ohne:` héritées de `state:wa` ne sont plus filtrées. Leur seule rougeur vient du banc de coût, un temps sous charge. **Équivalents en pratique** : le T8 n'a jamais été livré, il n'y a donc pas de telles clés.
- **U9** : voir MJ2.

### mi-5 et mi-6 (déclarés) : repris tels quels
- `schichtFreigegeben` par nom (`planSenden.js:83`) : transmis au hotfix. Les pièges du PREUVE-T8 restent valables, et `state:wa_ohne` s'y ajoute : un écrivain de `wKey` doit aussi tenir `state:wa_ohne`.
- Homonymes de fiche : préexistant.

### mi-7 — `useWaOhne` appelle un hook dans un `try/catch`
- `useWaOhne.js:18-20` : l'ordre des hooks reste stable tant que la présence du fournisseur ne change pas.
- Hors fournisseur, la liste n'est jamais lue, sans le dire.
- Acceptable pour les bancs de rendu, mais fragile.

## Mineurs (B, kit)
- **k1** : `POSE-MAE.md:34` demande d'« inscrire au registre `20261106120600`, `20261106150200` » : **`20261106150500` manque**. La phrase de §5 parle de « les deux fichiers » au lieu de trois.
- **k2** : l'arbre de `coord/mae-pose` porte la 150200 du **T8** (blob `f9c1b05`, et non `9b0797d` du T9) et **pas** la 150500. Le kit ne nomme pas le commit source des fichiers (410ca576f), seule la note de pose le fait. Les md5 de §2.2 et `c_ligne` arrêteraient une mauvaise pose. À écrire en tête du kit.
- **k3** : le kit ne dit rien du renommage (MJ1) ni de la sauvegarde (MJ4). Il faudra le mettre à jour quand A les corrigera, si cela crée une migration nouvelle (r33).

**Ce qui tient dans B**, recalculé en pglite sur 410ca576f :
- les 9 md5 de §2.2 (src et fd), dont `bestaetigung_offen` `cb33d85…`/`41b328f…` et `bestaetigung_erinnern` `a527b17…`/`93000d0…`, plus `ma_fristen_glocken` `e979a57…`/`29dfeac…` ;
- les requêtes `c_ligne`, `c_ma_ferme` (0) et `c_aucun_miroir` (0) passent ;
- l'ordre 120000…120500 → 120510 → 120600 → 150200 → 150500 → client est cohérent : C est indépendante de A et B, et doit précéder le client ;
- §4e : un ancien client avec A, B et C posées garde le comportement d'avant (`state:wa_ohne` absente, donc liste vide).

**Poser B et C ne dépend pas des corrections de A.**

---

## Conflit de train : `planSenden.js` × `coord/hygiene-base` (77fad088a ∈ 57e064071)
- Le conflit existe **déjà** sur 1b37d2c48. Le tour 9 ne fait que déplacer la ligne : `setMsgs` est maintenant en **:626** de 410ca576f.
- **Résolution juste** : partir du fichier de mae, puis faire deux choses.
  1. **:626**, remplacer par la ligne d'A-a :
     ```js
     const r = await rueckmeldung(setMsgs((p) => msgsOhneGleicheWiederholung(p, add)), "state:msgs"); if (!r.ok) return false;   // HYGIÈNE A-a …
     ```
     Ne **pas** reprendre la ligne nue `setWaState((p) => …add.forEach…)` du côté hygiène. Le bloc `try` de mae, qui écrit la liste puis les clés avec verdict, la remplace.
  2. **Fin du fichier**, garder la fin de mae ENTIÈRE (`LAUFEND`, `UNVOLLSTAENDIG`, `versandUnvollstaendig`), puis ajouter le bloc `HYGIÈNE BASE · A-a` et `msgsOhneGleicheWiederholung`.
- Jouée sur 410ca576f :
  - `a-plan-senden-keine-gleiche-mitteilung` + `tour9-wa-ohne` + `tour8` : **38/38** ;
  - suite ma-erreichbarkeit : 239/240, dont le seul rouge est le banc de coût sous charge parallèle ;
  - ESLint du fichier : 0.
- Même règle que `RAPPORTS/HYGIENE-BASE-RESOLUTION-PLANSENDEN.md` de hygiene-base.

---

## Bancs, portes, build (410ca576f, code nu, sondes retirées)
```
vitest ma-erreichbarkeit/ (sauf kosten) + w4/r31-schreibmatrix  : 21 fichiers, 247/247
bancs de la tête sur le code de 1b37d2c48                     : 33 ✗ / 130 — tour9 16/16 ✗, tour8 10 ✗/16, lot-d4 5 ✗/42, tour4 1 ✗, tour5 1 ✗
75 bancs voisins (planSenden|WhatsAppExport|echtzeitKarte|state:wa|umbenennen) : 1590/1592 — backup-portee (MJ4, vert sur la base), lotb2 ④ Zeit (temps, vert seul)
sim5-t6u ⑨                                                    : ✗ sur d61b5c158, 1b37d2c48, 410ca576f (préexistant)
node scripts/v10/lauf4/liens.mjs --plan --controle ; echo $?  : 1 (MJ3 ; base 0)
node scripts/v10/lauf4/refus-motif-leer.mjs ; echo $?         : 0 (0 violation sur 7487 gestes)
node scripts/echtzeit-karte.mjs (régénération)               : carte identique
npm run build                                                : 0
eslint (planSenden, useWaOhne, PlanSendenKnopf, echtzeitKarte, App.jsx, bancs touchés) : 1 erreur = curKey App.jsx:12873 (préexistante)
merge-tree a1f95e4a4 (prod, train 22)     : exit 1, CONFLICT audit-schirm-rendu.test.js — IDENTIQUE sur 1b37d2c48
merge-tree 78c7a3e0d                      : 167e607aa…, exit 0
merge-tree origin/coord/hygiene-base      : exit 1, CONFLICT audit-schirm-rendu.test.js + planSenden.js — les deux IDENTIQUES sur 1b37d2c48 (résolution ci-dessus)
merge-tree origin/coord/droits-fuites     : e1e12de26…, exit 0
```

## Mutants (les miens, sur 410ca576f ; bancs du lot = 255 tests, r31 compris)
| id | cible | bancs du lot | sondes T9 |
|---|---|---|---|
| U1 | `waSicht` garde les `ohne:` de `state:wa` | survit (seul rouge : coût, temps) | — (équivalent en pratique) |
| U2 | `waGesendet` écrit les clés malgré le refus de la liste | tué (1) | |
| U3 | `planAnAlleSenden` sans le `throw` sur refus | tué (1) | |
| **U4** | ambiguïté `!==` → `<` | **survit** | bénin (sur-liste) |
| U5 | relocalisation sans maId | tué (1) | |
| U6 | `veraltet` ignoré | tué (2) | |
| U7 | entrée sans `@maId` | tué (1) | |
| U8 | carte sans `state:wa_ohne` | survit aux bancs | **tué** par `echtzeit-karte --check` (1) |
| **U9** | `waGesendet` juge sans la liste chargée | **survit (255/255)** | **tué** (L1) — MJ2 |
| Q1 | SQL : clause `veraltet` ôtée | tué (1) | |
| **Q2** | SQL : `veraltet` sans maId | **survit** | bénin |
| Q3 | SQL : `state:wa_ohne` non fusionnée | tué (1) | |
| Q4 | SQL : `ohne:` de `state:wa` non filtrées | survit (seul rouge : coût) | équivalent en pratique |
| Q5 | SQL : `@` → `''` (préfixe) | tué (1) | |
| Q6 | SQL : `ohne_liste_unlesbar` jamais vrai | tué (1) | |
| Q7 | 150500 pose une autre clé | tué (2) | |
| T1 | « maId suffit » (mutant T8) | tué (10) | — |

## Sorties brutes
```
PROBE9 R1 {"liste":{"…_john doe":"","…_jon doe":"b0:t2:p1@"},"avantRenommage":["Jon Doe"],"waApres":["…_john doe","…_jon doe","…_jonathan doe"],"zuSendenT9":["John Doe"],"clic2":["John Doe->ma-7"],"jonathanGesendet":true}
PROBE9 R1-T8 {"wa1":{…,"ohne:…_jon doe":"b0:t2:p1"},"waApres":[…,"…_jonathan doe","ohne:…_jonathan doe"],"zuSenden":["Jonathan Doe"]}
PROBE9 L1 {"charge":{"ohne":{"…_jon doe":"b0:t2:p1@"},"zuSenden":["Jon Doe"]},"nonCharge":{"ohne":{"…_jon doe":""},"zuSenden":[]}}
   (mutant U9) {"charge":{"ohne":{"…_jon doe":""},"zuSenden":[]},…}
PROBE9 L2 {"zuSendenSansListe":[],"zuSendenAvecListe":["Jon Doe"]}
PROBE9 C1 AB: ohne jon doe = "" , zuSenden [] (Jon servi par B) ; BA: ohne jon doe = "b0:t2:p1@", zuSenden ["Jon Doe"] (renvoi bénin)
PROBE9SQL D {"listeEnvoi_p1":["John Doe/m7","Max Muster/h1"],"listeJuste_p2":["John Doe/m7","Jon Doe/m7","Max Muster/h1"],"vide":[…,"Jon Doe/null",…]}
PROBE9SQL Z {"n":11,"gleichF":true,"gleichZ":true,"fehler":[]}
PROBE9SQL L {"lm":[],"res":{"m7/scharf=true":[],"dispo/scharf=true":["state:wa","state:wa_ohne"],"m7/scharf=false":["state:wa_ohne"],"dispo/scharf=false":["state:wa","state:wa_ohne"]}}
```

## Fichiers sous `sondes/`

Les sondes se placent dans `src/__tests__/ma-erreichbarkeit/`.

| fichier | contenu |
|---|---|
| `zz-probe-t9.test.jsx` | R1, L1, L2, D1, C1 |
| `zz-probe-t9-sql-pglite.test.js` | D, D-lauf, Z (rejeu), L (droits) |
| `zz-probe-t9-r8.test.jsx` | témoin R1 sur 1b37d2c48 |
| `mut9.py` | `python3 sondes/mut9.py <worktree> <id>` |
| `mut9-resultats.txt` | résultats des mutants |
| `probe9-sorties.txt` | sorties brutes |
