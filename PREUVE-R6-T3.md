# PREUVE-R6-T3 — relecture adverse du lot okt, tour 3 (06.11.2026)

**Objet** : `origin/coord/okt-umschluesseln`, plage `a1f8d7964..a0420205c`.
**Patch-id --stable** : `git diff a1f8d7964 a0420205c | git patch-id --stable` donne `f09965ccdcb3f498c80cff43a3f2da1d939f0f89`. L'annonce était `f09965ccdcb3` : **✔ conforme**.
**Lu d'abord** : PREUVE-R6-T2.md (`e43724d3e`) en entier, et `lots/okt.md` (coord/uebergabe).

Tout a été jugé en local, dans un worktree jetable sans `.env` (seulement `.env.example`), avec `SUPABASE_ACCESS_TOKEN` retiré et `JOSAN_SICHERUNG_DIR` pointé vers un dossier temporaire du scratchpad. Il n'y a eu **aucune connexion à la prod ni au staging**, pas même un essai à blanc, et aucun verrou levé. Les bancs ont tourné un fichier vitest à la fois.

## VERDICT : **ACCEPTÉ** (tête a0420205c), 0 Bloquant, 0 Majeur, 4 Mineurs

Les points du tour 2 sont fermés :
- **MAJ-1** : fermé dans woche-ersetzen ;
- **m-1 à m-8** : fermés ;
- les mutants annoncés A5, A7, A9, B3 et Mb4b ne survivent plus.

Un chemin de la même classe que MAJ-1 reste ouvert dans **woche-leeren**, qui est verrouillé (mineur n-1, classé comme le m-6 du tour 2). Il est à fermer **avant tout déverrouillage de `LEEREN_FREIGEGEBEN`**. Il ne concerne pas R6.

---

## Ce qui est fermé (vérifié)

- **MAJ-1** (`woche-ersetzen.mjs:558-594`) :
  - Après la photo, les écritures (fiches, semaine, tables, recalages) sont dans un seul `try`, qui collecte `abbruch`. Aucun `process.exit` ne reste dans ce bloc, et `tabellenNachziehen` avale ses erreurs.
  - Viennent ensuite, dans l'ordre : les traces de ce qui EST écrit (`spurenEcht` : fiches si `geschrieben.fiches`, semaine si `geschrieben.woche`, `geplant = recal écrit`) ; sinon le secours ; puis la relecture, le rapport (`abbruch`, `geschrieben`, `spuren`, `spurFehler`) et rc 1.
  - Bancs W5 (state:ist), CAS de la semaine, et collision + trace refusée : verts.
  - Mon mutant X9 (recal partiel tracé comme complet) et X10 (rapport sans `abbruch`) : **tués**.
- **m-1** : `zu_gross` mesure `jsonb_build_array('{"demo":false}'::jsonb || x)`, c'est-à-dire la charge exacte. Le banc au bord de 524 285 est vert.
- **m-2** : `coalesce(…,'null'::jsonb)` des deux côtés, dans le `case` et dans le `where`.
- **m-3** : la garde normalise le texte (`[^a-z0-9_:]` retiré, puis `eventlog|state:event`) et classe aussi l'importeur d'une constante exportée. Vérifié : la clé fendue, le gabarit et `"state:"+"even"+"tlog"` sont pris ; `public.event_log` ne l'est pas. `logEreignis` (src/lib/verlauf.js) passe par la porte : ce n'est pas un trou.
- **m-4** : staging-sol est en if-main. Le banc d'import (3 jeux d'arguments) donne rc 0, aucune sortie, aucune connexion. Mon mutant X8 (forme espacée laissée passer) : **tué**.
- **m-5** :
  - le secours ne porte aucun nom (`nachher: null`, `namenAus.fiche` = id). Mon mutant X11 (id de fiche perdu) : **tué** ;
  - les noms ne sont pas imprimés ;
  - à la main : `istProdSicherung("VERLAUF-SECOURS-prod-…json") = true` ; `git check-ignore` couvre `VERLAUF-SECOURS-*.json` à la racine et dans un sous-dossier ;
  - `sicherungsOrdnerFehlt` refuse l'absence du dossier et un dossier dans le dépôt ;
  - R6 `--aus-secours` est en place.
- **m-6** : woche-leeren écrit le même secours, et le banc vérifie `["woche_geleert"]`, la photo dans `details` et l'akteur.
- **m-7** : `staat()` est mesuré **avant** le rollback (clés, versions, md5, nombre d'event_log). A5, A7, A9 et B3 ont des bancs (rouges sur la base, voir ci-dessous).
- **m-8** : `"?` est admis devant `(`.

## Questions adverses

| question | réponse |
|---|---|
| Une sortie après la photo sans trace ni secours ? | **woche-ersetzen : non.** **woche-leeren : OUI**, voir n-1 (sonde W6). |
| Un secours avec un nom ou un e-mail, ou dans git ? | Non. Les fiches y sont par leur id ; l'akteur est un uuid ; les traces de woche-leeren ne portent que des comptes. Le dossier dans le dépôt est refusé, et le nom est gitignoré (racine et sous-dossiers). |
| `--aus-secours` qui double une trace ? | Non. Le plan sépare « déjà en base » (`event_idempotenz`), et la porte est idempotente par l'id. Rejeu : `--erwartet=0`, +0. Mon mutant X12 (DA aveugle) : **tué**. |
| `--aus-secours` sans verrou, sans `--erwartet`, sans `--akteur` ? | Non. Le verrou est vérifié en tête de `r6()` (l.86), avant toute lecture. `--erwartet` est exigé avec `--anwenden` (X2 **tué**). `akteurArg` est exigé. Voir n-3 pour un fichier sans `akteur`. |
| R6 idempotent ? | Oui. Les bancs `--anwenden`, puis le rejeu (+0), puis `--pruefen` (0 écart) sont verts. |
| Un verrou à true, ou contournable ? | Non. `REPARATUR` (`_rahmen.mjs:23`), `LEEREN` (`woche-leeren.mjs:56`) et `ANWENDEN` (`woche-ersetzen.mjs:112`) sont tous `const … = false`. `freigabe` ne passe que par l'import (bancs). verrous-im-depot est vert 4/4. |
| Un banc affaibli ? | Non. Les lignes retirées des bancs sont réécrites plus strictes (état mesuré avant le rollback, regex étendue à la forme espacée, plus des assertions nouvelles). Aucune borne n'est montée, aucune assertion n'est supprimée sans remplaçant. |

---

## MINEURS

**n-1 — `scripts/dispo/woche-leeren.mjs:299-300` : un compare-and-swap RÉUSSI dont la relecture échoue sort en `halt(1)` sans trace, sans secours et sans rapport.**

*Sonde W6* (PGlite, en transaction et annulée) : le CAS de `plan:week:07.09-13.09.26` passe. Juste après, « l'app » écrit la même clé (version +1) avant `lesen(key)`.
- Résultat : `rc 1`, « ÉCHEC : plan:week:07.09-13.09.26 ne se relit pas comme écrite (version 3, attendue 2). Les tables ne sont pas touchées ; photo … ».
- La semaine **est vidée** (KV ≠ départ). Il y a **0 trace** `woche_geleert*` dans event_log et **0 fichier** `VERLAUF-SECOURS` dans le dossier. Le message ne dit pas que le KV est vidé.
- Une erreur réseau sur ce `lesen` produit le même effet : l'exception remonte et aucune trace n'est posée.

C'est la classe de MAJ-1 (« une écriture sans aucune trace »), mais l'outil est **verrouillé** (`LEEREN_FREIGEGEBEN = false`). C'est le même classement que m-6 au tour 2.

**Correctif attendu** : une relecture qui ne colle pas après un CAS réussi ne sort pas avant la trace. Il faut poser `woche_geleert_tabellen_nicht` (tables non touchées), sinon le secours, puis rc 1, avec un message qui dit « le KV EST vidé ». Ajouter un banc « CAS réussi, l'app réécrit avant la relecture ».

**n-2 — Trous de banc : 5 mutants survivent, le code est juste.**
- X1 : `--aus-secours` sans `verlaufProbe` (`r6-verlauf-nachtragen.mjs:189-190`). Aucun banc ne fait refuser la porte en `--aus-secours`.
- X3 : `--aus-secours` sans `akteurPruefen` (`:188`). Un compte désactivé ou de test est accepté par le banc.
- X5 : `sicherungsOrdnerFehlt` ne vérifie plus le dossier dans le dépôt (`verlaufSecours.mjs:44`). Rattrapé plus tard par `sicherungZiel`, qui lève une exception, mais **après** les écritures pour woche-ersetzen (le rapport).
- X6 : `SECOURS` est retiré de `PROD_SICHERUNG` (`sicherungAblage.mjs:54`).
- X7 : la ligne `VERLAUF-SECOURS-*.json` est retirée de `.gitignore:144`.

X1 et X3 portent sur le chemin d'écriture que la coordination pourrait jouer si un secours apparaît. Les ajouter au banc R6 ; X6 et X7 vont dans qcm-f8 ; X5 dans okt-pruefen.

**n-3 — `r6-verlauf-nachtragen.mjs:186` et `:174` : le fichier de secours est cru sur parole.**
- Un fichier sans `akteur` accepte n'importe quel `--akteur`, car la garde est `if (s.akteur && …)`.
- `namenAus.felder` vient du fichier, sans liste blanche. Un fichier retouché avec `felder: ["id"]` remplace l'id par le nom après le contrôle `DA(e.id)`, ce qui casse l'idempotence.

Les fichiers produits par les outils portent toujours `akteur` et `["nachher"]`. C'est donc théorique. Correctif : exiger `s.akteur`, et `felder ⊆ NAMENSFELDER[aktion]`.

**n-4 — Cosmétiques.**
- (a) `verlaufSecours.mjs:60` imprime `--erwartet=<toutes les traces>`. Si une partie des traces a été posée avant l'échec, le plan R6 en compte moins et refuse ce `--erwartet`. Le plan à blanc dit le bon nombre.
- (b) `woche-ersetzen.mjs:602` : si la relecture `lesen` échoue APRÈS les écritures et les traces, `lesen` (l.172) sort « REFUS : lecture … impossible. **Rien n'est écrit.** » en rc 2, sans rapport. Les traces sont posées, mais le message est faux.
- (c) Hors périmètre, préexistant : `wiederherstellen` (`woche-ersetzen.mjs:234-280`) écrit le retour sans aucune trace au Verlauf. À trancher par la coordination.

---

## Bancs

| banc | a0420205c | code de a1f8d7964 + tests de a0420205c |
|---|---|---|
| okt-pruefen-pglite | **21/21** | 5 rouges |
| woche-leeren-pglite | **30/30** | 2 rouges |
| reparatur-r6-verlauf-pglite | **17/17** | 6 rouges |
| eventlog-direkt-garde | **16/16** | 2 rouges |
| verrous-im-depot | **4/4** | — |
| r34-werkzeug-kv-gleich-tabellen-pglite | **2/2** | — |
| okt-staging-reihenfolge-pglite | **8/8** | — |
| qcm-f8-prod-sicherungen-ausserhalb | **19/19** | — |
| **total** | **117/117** | **15 rouges** (= annonce : 5, 2, 6, 2) |

- Rouges obtenus par `git checkout a1f8d7964 -- scripts/dispo/woche-{ersetzen,leeren}.mjs scripts/reparatur scripts/v10/balayage/staging-sol.mjs scripts/lib/sicherungAblage.mjs .gitignore`, en gardant `verlaufSecours.mjs` et les tests, puis restauration.
- **ESLint** sur les 11 fichiers .mjs/.js touchés : rc 0.
- **Build** `npm run build` : rc 0.
- **Portes au code nu** :
  - `node scripts/v10/lauf4/liens.mjs --plan --controle` → **rc 0** (7487 gestes, « Rien à relancer ») ;
  - `node scripts/v10/lauf4/refus-motif-leer.mjs` → **rc 0** (0 violation sur 7487).
- **Invariants** : App.jsx 22520, roles.js 1901, styles.js 21440. Aucun de ces fichiers n'est touché par la plage.
- `git merge-tree --write-tree 78c7a3e0d a0420205c` → rc 0, sans conflit.

## Mes mutants : 7 tués / 12

| # | mutant | résultat |
|---|---|---|
| X1 | aus-secours : essai à blanc de la porte sauté | **survit** (n-2) |
| X2 | aus-secours : `--erwartet` non exigé | tué |
| X3 | aus-secours : `akteurPruefen` sauté | **survit** (n-2) |
| X4 | aus-secours : fiche absente écrite avec un nom null | tué |
| X5 | `sicherungsOrdnerFehlt` : dossier dans le dépôt accepté | **survit** (n-2) |
| X6 | `PROD_SICHERUNG` sans SECOURS | **survit** (n-2) |
| X7 | `.gitignore` sans VERLAUF-SECOURS | **survit** (n-2) |
| X8 | staging-sol : forme espacée laissée passer | tué |
| X9 | woche-ersetzen : recal partiel tracé comme complet | tué |
| X10 | woche-ersetzen : rapport sans `abbruch` | tué |
| X11 | secours : `namenAus` sans id de fiche | tué |
| X12 | aus-secours : « déjà en base » aveugle | tué |

Chaque mutant est une substitution unique (motif vérifié présent une seule fois), suivie du ou des bancs concernés, puis de `git checkout --` du fichier. Le worktree est propre à la fin.

## Méthode, reproductible
- Worktree détaché et jetable, `node_modules` par lien symbolique, sans `.env`. Supprimé à la fin.
- Sonde W6 : en-tête de `woche-leeren-pglite.test.js` (l.1-122), plus un `it`. La porte SQL laisse passer le CAS de `plan:week:<B>`, puis fait `update … set version = version + 1` sur la même clé. On mesure le rc, les traces `woche_geleert%` (avant / après), les fichiers `VERLAUF-SECOURS` et le KV. Le fichier de sonde a été retiré et n'a jamais été commité.
- Aucune connexion prod ni staging, aucun stash, aucun force-push, aucune PR, aucun commentaire GitHub. `coord/okt-umschluesseln` n'est pas touchée.
