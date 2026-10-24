# RENDU — LOT T10 · LOHN-MIROIR + ORDRE-MIGRATION

Branche `t10-lohn-miroir-migrationsordnung`, depuis `origin/v2-socle`
(`71d168f3`). Campagne SIM5, coordination d2. Visé : **TRAIN 10**.

25 fichiers, trois volets.

| fichier | état |
|---|---|
| `src/modules/lohn/repository.js` | remplacements purs — 24 insertions, 20 suppressions |
| `supabase/migrations/20260912155000_t10_tankbeleg_zuordnungen_vor_ihrem_nachbarn.sql` | **NEUF** |
| `src/__tests__/lauf4/t10-lohn-miroir-und-migrationsordnung.test.js` | **NEUF** — le banc du lot |
| `src/__tests__/bugs947/l15/_pglite-dekor.js` + **21 bancs** | volet C — le contournement `VORHER` retiré |

---

## Le banc du lot — composition nommée, rouge d'abord

`src/__tests__/lauf4/t10-lohn-miroir-und-migrationsordnung.test.js`, trois
clauses, sept cas.

- **① Le miroir n'existe plus.** `konfigSetzen` est joué avec le double-écrit
  **ARMÉ** (`dualSchreiben: () => true`, à l'inverse des bancs voisins qui le
  coupent — avec `false` la clause serait verte même si l'upsert était resté,
  elle ne mesurerait rien) et une façade Supabase qui note la table visée. Deux
  cas : aucune table touchée ; plus une ligne de code du dépôt ne nomme
  `app_config`.
- **② La preuve, exécutable plutôt que racontée.** Le relevé de **toutes** les
  lectures de `app_config` du dépôt (JS, SQL, fonction de bord), la clef que
  chacune filtre extraite, et deux exigences : `lohn_konfig` n'y est pas, et
  aucune lecture n'est non filtrée. Verte avant comme après : ce n'est pas un
  essai de régression, c'est la mesure qui a **autorisé** la coupe, remise en
  jeu à chaque passage.
- **④ Plus un seul banc ne réordonne la chaîne.** Ajoutée au retrait du volet C.
  Ce qu'elle garde n'est pas « `VORHER` est parti » — un nom se change — mais la
  **propriété** : aucune source du dépôt ne porte de table
  `{ "<migration>.sql": "<migration>.sql" }`, quel que soit le nom de la
  variable. Un banc qui réordonne mesure une base que `supabase db reset` ne
  produira jamais. **Rouge sur 22 fichiers**, chacun nommé dans le message
  d'échec ; verte après.
- **③ L'ordre vrai des noms de fichiers.** La chaîne jouée dans l'ordre que
  `supabase db reset` applique — `readdirSync().sort()`, **aucun `VORHER`** —
  jusqu'à `20260912160000` incluse, sur PGlite vierge. Puis le relevé de l'état
  que 160000 devait poser : la colonne dégarnie, les six colonnes, la RLS, les
  deux policies. Une chaîne qu'on rendrait muette en sautant le bloc fautif
  « passerait » aussi, en laissant la table à moitié faite et la RLS éteinte.

### Les codes nus

| passage | commande | code |
|---|---|---|
| **rouge d'abord** | le banc du lot, avant les deux correctifs | `EXIT=1` — 4 rouges, 3 verts |
| **vert** | le banc du lot, après | `EXIT=0` — 7 verts |
| lint | `eslint` sur les deux fichiers JS touchés | `EXIT=0` |
| voisins du volet A | 6 bancs `lohn`/`demo` qui traversent `konfigSetzen` | `EXIT=0` — 44 verts |
| voisins du volet B | 3 bancs PGlite pleine chaîne par le décor partagé | `EXIT=0` — 20 verts |
| **④ rouge d'abord** | la clause de garde, avant le retrait | `EXIT=1` — 22 fichiers nommés |
| **volet C** | les 21 bancs touchés + le banc du lot | `EXIT=0` — **180 verts** (22 fichiers) |
| **volet C, décor** | les 4 consommateurs du décor **non** modifiés | `EXIT=0` — 33 verts |
| lint, volet C | `eslint` sur mes 23 fichiers modifiés | `EXIT=0` |

Le rouge, mot pour mot :

```
① aucune table Supabase touchée — le miroir app_config est retiré:
     expected [ 'app_config' ] to deeply equal []
① plus une seule ligne de CODE ne nomme app_config:
     expected [ [ 103, … ], [ 106, … ] ] to deeply equal []
③ nom du fichier qui tombe et mot de Postgres:
     "20260912160000_ln_und_rechnungen_prozesstabellen.sql :
      relation \"public.tankbeleg_zuordnungen\" does not exist"
```

Pas de suite entière (économie de Nutzung). Les trois bancs PGlite choisis pour
le volet B comprennent `sim5-o4-migrationen-zweimal-pglite`, qui rejoue des
migrations **deux fois** : l'idempotence de mon fichier neuf y est mesurée, pas
promise.

---

## VOLET A — le miroir `tUpsertConfig`, retiré

Décision de la coordination appliquée. **Aucun lecteur trouvé : je coupe.**

### La preuve, avant de couper

Balayage sur **tout `src/`** et **tout `supabase/`**. Le miroir écrivait **une
ligne de `app_config`** sous la clef `lohn_konfig`.

**① Le symbole.** `grep -rn tUpsertConfig src/ supabase/` → deux occurrences de
code, la définition (`repository.js:100`) et son appel unique
(`repository.js:651`). Aucune autre. La troisième occurrence est dans
`src/diagnose/gate-sweep.json`, un artefact fabriqué qui cite la ligne 651 comme
*Beleg* du contrôle DOUBLE CLICK — un relevé, pas un lecteur.

**② Les lectures de `app_config` en JS/TS.** Il y en a **quatre** dans tout le
dépôt hors bancs, et les quatre filtrent `key = 'read_from'` :

| | |
|---|---|
| `src/data/backendFlag.js:58` | `.select("value").eq("key", "read_from")` |
| `src/data/backendFlag.js:137` | `.select("value").eq("key", "read_from")` |
| `src/data/repositories/planung.js:127` | `.select("value").eq("key", "read_from")` |
| `supabase/functions/konfig/index.ts:41` | `.select("value").eq("key", "read_from")` |

Aucun `select("*")`, aucune lecture non filtrée. Les deux autres `.from("app_config")`
du dépôt (`fuhrpark/repository.js:1569`, `functions/konfig/index.ts:138`) sont
des **écritures**.

**③ Les lectures de `app_config` en SQL.** `from [public.]app_config where key = …`
→ 15 occurrences dans `supabase/`, toutes sur une clef **littérale** :
`read_from`, `pausenregeln`, `deadline_bestaetigung_h`,
`erinnerung_stufen_intervall_h`, `ln_eskalation_rolle`,
`ln_eskalation_ablehnungen`, `zuverlaessigkeit_start`,
`bewertung_delta_stellungnahme`, `kraftstoff_preis_eur_l`,
`tankbeleg_erinnerung_tage`. Une seule clef est construite —
`'kraftstoff_verbrauch_' || v_typ::text || '_l100'` — et elle ne peut pas valoir
`lohn_konfig`.

**④ Le faux ami, écarté.** `public.lohn_konfig` **existe** comme vraie table
(`20260912170000_lohn_buero_prozesstabellen.sql:236`), avec sa RLS, sa
contrainte et sa reprise `state:lohnkonfig → lohn_konfig` (un réglage par
**ligne**). Elle n'a aucun rapport avec la ligne unique de `app_config` que le
miroir écrivait : même nom, objet différent. La vraie destination d'une bascule
reste posée et intacte — je n'y ai pas touché.

**⑤ `lohnBackend()` rend `'kv'` en dur** (`repository.js:90-97`) : le chemin
`'tables'` n'était atteignable à la lecture par personne, dans aucune
configuration.

**⑥ Aucun banc ne mesurait le miroir.** Les bancs `lohn` qui traversent
`konfigSetzen` fixent `dualSchreiben: () => false` — le miroir était coupé chez
eux. Le seul banc de miroir du domaine,
`f3-der-hebel-liest-und-spiegelt.test.js`, porte sur `lohnsaetze.js` et les
tables `lohn_stundensaetze`/`lohn_funktionszusaetze` : autre couloir.

### Ce qui est parti

- la fonction `tUpsertConfig` et son en-tête de section (ex-`:93-106`) ;
- son appel unique derrière `dualSchreiben()` (ex-`:651`) ;
- `dualSchreiben` de l'import de `storage.js` (`:19`) — il perdait son seul
  appelant, le garder aurait rougi le lint.

### Ce qui est resté, et pourquoi

- **L'en-tête du fichier** dit maintenant « backend, au singulier », et dit
  **pourquoi** : la mesure, le fait qu'une écriture que personne ne lit n'est
  pas une préparation mais une porte ouverte sur une table, et la condition
  pour la recâbler (« par quelqu'un qui aura **aussi** écrit le lecteur »).
  Le piège du nom `lohn_konfig` y est nommé, pour que le prochain ne confonde
  pas la table avec la ligne.
- **La leçon du Verlauf** (`:645-647`) citait « 401 au miroir app_config »
  comme exemple du fait qui peut ne pas avoir lieu. La **règle** ne change pas
  — le magasin peut toujours refuser — seul l'exemple est remplacé.
- **`src/modules/lohn/components/LohnBereich.jsx:1941` et `:1956`** citent aussi
  le miroir, au **passé**, dans deux leçons de bugs déjà corrigés (« le Verlauf
  **affirmait** aus → an »). Ces phrases restent historiquement vraies et le
  fichier n'est pas le mien : **non touché**, délibérément.
- `gate-sweep.json` cite la ligne 651 : artefact fabriqué, il naît à la pose
  chez la coordination. **Rien de fabriqué n'est commité ici.**

---

## VOLET B — l'ordre de migration

### Le défaut, et il est plus large que la ligne 644

`20260912160000_ln_und_rechnungen_prozesstabellen.sql` travaille
`public.tankbeleg_zuordnungen` **de sa ligne 644 à sa ligne 1048** : elle
dégarnit `beleg_id` (644), ajoute six colonnes (646-652), trois index
(654-658), deux commentaires, deux déclencheurs (680, 709), allume la RLS
(757), pose deux policies (959-965) et nomme la table dans **quatre** listes de
droits (994, 1010, 1030, 1048). Elle ne la **crée** jamais : sa créatrice est
`20260912180000_kv_kraftstoff…:335`, qui porte un nom **plus grand** et passe
donc **après**.

Sur base vierge, `supabase db reset` meurt à la 644 —
`relation "public.tankbeleg_zuordnungen" does not exist` — et **tout le reste
de la chaîne ne s'applique pas**. La ligne 644 est le premier symptôme, pas le
périmètre.

**Pourquoi personne ne le voyait.** Les bancs ne jouaient pas l'ordre vrai :
`src/__tests__/bugs947/l15/_pglite-dekor.js:49` porte une table `VORHER` qui,
**sans un mot d'explication**, joue 180000 avant 160000 ; la même ligne est
recopiée dans d'autres bancs (`sim5-o4-migrationen-zweimal-pglite.test.js:94`
entre autres). Le contournement rendait la chaîne verte au banc et laissait le
défaut entier sur une vraie base.

### La convention du dépôt existe — je la suis, et je le dis

**Oui, le dépôt a la convention « on ne retouche pas une migration posée ».**
Elle n'est pas écrite comme une règle, elle est **pratiquée**, et deux fichiers
l'expliquent eux-mêmes :

- `20261008100000_w477_fuenf_reprisen_folgen_dem_depot.sql` repose cinq corps de
  fonctions **sans toucher** aux trois fichiers du 12.09 qui les portaient ;
- `20261016150000_bugs947_konto_loeschen_setzt_autor_frei.sql` refait de la même
  façon des contraintes posées par des migrations antérieures.

**Donc : `20260912160000` n'est pas modifiée. Pas une ligne.** Le correctif est
un fichier séparé.

### Pourquoi son nom est PLUS PETIT que celui qu'il corrige

C'est le seul point où j'ai dû trancher, et il mérite d'être lu.

Un fichier daté **après** 160000 ne pourrait **rien** : `db reset` **abandonne
au premier échec**, et 160000 échoue avant lui. Aucun correctif placé plus loin
dans l'ordre ne peut rattraper un fichier qui tue la chaîne. Le correctif doit
donc passer **avant** 160000 — d'où `20260912155000`, entre `20260912150000` et
`20260912160000`, créneau libre.

L'alternative était de retoucher 160000 : il aurait fallu garder une quinzaine
d'instructions dispersées sur 400 lignes, **dont quatre listes de droits
multi-tables qu'il aurait fallu scinder**. Sur une migration posée, c'est le
contraire d'un remplacement pur. Écartée.

### Ce que le fichier fait, et rien de plus

Deux instructions :

1. `create type public.tankbeleg_zuordnung_modus` sous le gabarit
   `exception when duplicate_object then null` — **copié mot pour mot** de
   `180000:73`. C'est le seul type qui manque à 160000 : elle pose
   `…_status` elle-même, à sa ligne 168, avec le même gabarit.
2. `create table if not exists public.tankbeleg_zuordnungen (…)` — **copié mot
   pour mot** de `180000:335-363`, vérifié par `diff` : **identique**. Y compris
   `beleg_id … not null`, que 160000 dégarnira juste après : on ne devance pas
   son geste, on lui rend la table sur laquelle le faire.

Dépendances : toutes du 17.07 (`public.tankbelege`, `public.baustellen`,
`public.profiles`). Les trois index et le commentaire de colonne que 180000 pose
dans la foulée **restent chez elle** : déjà gardés par `if not exists`, ils
passent à leur rang.

### L'EFFET NE CHANGE SUR AUCUNE BASE DÉJÀ MIGRÉE

C'était la contrainte posée, et elle est tenue par construction :

- **Là où le type et la table existent** — production, staging, et tout banc qui
  passait par `VORHER` — les deux instructions ne font **rien** : le type est
  gardé, la table est en `if not exists`. Effet nul, mesurable comme tel.
- **Là où elles manquent** (base vierge), 160000 s'applique ensuite **telle
  qu'écrite** : c'est bien **elle** qui dégarnit `beleg_id`, ajoute ses six
  colonnes, allume la RLS et pose ses policies — la clause ③ du banc le relève
  explicitement, précisément pour qu'un correctif qui se contenterait de faire
  taire l'erreur ne passe pas.
- Puis 180000 passe à son rang : `create type` gardé, `create table if not
  exists` sans effet, index et commentaire comme avant.
- **Rejouable** : les deux instructions sont idempotentes, et c'est tout le
  fichier. Rien à retourner — il ne déverse aucune donnée et ne retire rien.
  `sim5-o4-migrationen-zweimal-pglite` le mesure.

### Hors périmètre, vérifié

`supabase/APPLY-ALL-v2.sql` ne contient **aucune** occurrence de
`tankbeleg_zuordnungen` (`grep -c` → `0`) : le couloir 7 n'y est pas, ce bundle
n'est pas concerné.

---

## VOLET C — `VORHER` retiré (demandé par la coordination après le rendu)

Le contournement n'avait plus d'objet dès que la cause était corrigée. Fait sur
cette branche, comme demandé.

### Le périmètre réel : 22 fichiers, pas 27

Mon chiffre de « 26 copies » au premier rendu était **faux**, et je le corrige :
il venait d'un `grep -rln "const VORHER"`, qui ramassait des **homonymes**.
Cinq fichiers portaient un `VORHER` sans aucun rapport avec les migrations :

| fichier | ce que `VORHER` y désigne |
|---|---|
| `verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js:88` | le mois passé (`monatPlus(JETZT, -1)`) |
| `__tests__/agenten-konf2-S38-die-prokura-des-tauschs.test.js:282` | un nom de personne (`"P-KETTE-MA1 Yilmaz"`) |
| `lib/smart/__tests__/smart-h2-bilanz.test.js:30` | un relevé de décisions avant/après |
| `lib/__tests__/agenten-bauB-lohn-bereiche-in-der-matrix.test.js:38` | `VORHER_ABZUEGE`, des listes de rôles |
| `lib/__tests__/agenten-bau7-die-matrix-gewinnt-zwei-bereiche.test.js:45` | `VORHER_STAMM`, une liste de rôles |

**Non touchés** : ils n'ont rien à voir avec l'ordre des migrations.

Le vrai périmètre, relevé sur la **table de réordonnancement elle-même** et non
sur le nom de la variable : **22 fichiers** — le décor partagé et **21 bancs**.
Les deux comptes concordent (22 déclarations, 22 usages), donc aucun fichier ne
la déclarait sans s'en servir, ni l'inverse.

### Le retrait

- **La table** (`const VORHER = { … }` / `export const …`) : partie des 22.
- **Les deux maillons de chaîne** qui s'en servaient —
  `.filter((f) => !Object.values(VORHER).includes(f))` et
  `.flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]))` — partis : la
  construction de la liste redevient `readdirSync(MIG).filter(…).sort()`.
  Fait par substitution régulière, avec une assertion `déclaration == 1 et
  usage == 1` par fichier avant d'écrire, et `"VORHER" not in s` après : aucun
  fichier n'a été écrit sans que les deux tiennent.
- **Le cas particulier conservé** : `sim5-o4-migrationen-zweimal-pglite.test.js`
  enchaînait un `.filter((f) => !MIENNES.includes(f))` sur la même liste. Ce
  filtre-là n'a rien à voir avec l'ordre et **reste** — vérifié à l'œil sur le
  résultat.
- **Le décor partagé** : la table part, et **la raison prend sa place**. Le
  commentaire promettait « les deux que `VORHER` reordonne » sans dire pourquoi ;
  il porte maintenant le défaut mesuré, le fichier qui le corrige, et la règle
  (« le seul ordre qu'une vraie base applique — donc le seul que ce décor a le
  droit de jouer »). C'est ce silence qui avait coûté : le contournement était
  recopié 21 fois sans que personne sache ce qu'il cachait.

### Ce qui le tient

La clause **④** du banc du lot, ajoutée **rouge d'abord** : elle a nommé les 22
fichiers avant le retrait. Elle interdit la **forme**, pas le nom — une table
`{ "<migration>.sql": "<migration>.sql" }` dans n'importe quelle source de
`src/` — de sorte qu'un contournement rebaptisé ne passerait pas davantage. Mon
banc s'exclut lui-même, puisqu'il cite forcément la forme qu'il interdit.

### Les quatre consommateurs du décor que je n'ai PAS modifiés

`cpu-21-10-publikation-und-glocken-pglite`, `t2-app-state-lesen-sensible-schluessel`,
`josan-v2-001-app-state-rechte-serverseitig`, `sim5-o6-nachfassen-im-serverseitigen-semis`
importent `migrationsListe()` sans déclarer la table : ils ne sont pas dans le
diff, mais **l'ordre qu'ils jouent change**. Joués : `EXIT=0`, 33 verts.

### Deux erreurs de lint, qui ne sont pas les miennes

`eslint` sur l'arbre signale deux `no-unused-vars` :
`bugs947/l15/sim5-o6-nachfassen-im-serverseitigen-semis.test.js:23` (`process`)
et `sim5-korrektur-perf/_explain.js:28` (`ohneSupabaseExtension`). **Vérifié par
`git stash` : les deux préexistent sur le commit de départ**, dans des fichiers
que je n'ai pas touchés. Je ne les corrige pas — fichiers d'autres lots, hors
périmètre. `eslint` sur mes 23 fichiers modifiés : `EXIT=0`.

---

## QUESTIONS

Deux vraies questions de produit. **Je ne me suis pas arrêté pour elles** — rien
dans le livré n'en dépend.

**Q1 — RÉSOLUE, et plus une question.** La coordination a tranché après le
rendu : retrait sur cette branche. C'est le **volet C** ci-dessus. Il reste une
remarque, pas une question : le train héritera donc d'un diff de 25 fichiers au
lieu de 3, dont 21 bancs d'autres lots. Le changement y est **mécanique et
identique partout** (une déclaration et deux maillons de chaîne retirés, rien
d'autre), ce qui devrait rendre les conflits lisibles ; si un autre lot touche
l'un de ces 21 bancs, c'est sur cette ligne-là que la fonte se décidera.

**Q2 — la bascule KV→tables du Lohn est-elle encore au programme ?**
Le rapport écrans/lohn posait la question à Wilfrid et elle reste ouverte. Ce
que j'ai retiré n'est **pas** la bascule : c'est une écriture morte vers une
ligne de `app_config` que personne ne lisait. La vraie destination —
`public.lohn_konfig`, un réglage par ligne, avec sa RLS et sa reprise — est
posée et intacte. Si la bascule revient, elle se câble **là**, avec son lecteur
écrit en même temps que son écriture. Aucune décision de produit n'est tranchée
ici : du code mort est parti, rien n'a été choisi à la place de qui que ce soit.

---

## Discipline

- 1:1 : `repository.js` en remplacements purs (24/20) ; tout le code neuf en
  fichiers **neufs**. Volet C : retrait mécanique et identique sur 22 fichiers,
  substitution régulière avec assertion avant et après écriture — aucun des 22
  n'a reçu autre chose que le retrait du contournement.
- Aucun artefact fabriqué commité : pas de `gate-sweep.json`, pas de `LIENS-*`,
  pas de `*.kontrolle.json`.
- Banc de lot en fichier neuf, rouge d'abord, composition nommée, codes nus
  ci-dessus. Pas de suite entière.
- Aucune migration appliquée sur aucun monde. `v2-socle` non touchée.
- `src/legacy/App.jsx` non touché (il importe `LOHN_KONFIG_KEY`, qui n'a pas
  bougé).
- Pas de sous-agents.
