# CPU de la base — les trois réductions structurelles, mesurées

21–22.10.2026, après la coupure de la boucle 40001 (migration `20261021225500`,
commit `e12cd3768`, posée aux deux mondes le 21.10 à 21:22 UTC, zéro annulation
ensuite).

Monde de mesure : **staging** (`VITE_SUPABASE_URL_STAGING`). La production n'a pas
pu être relue : le garde « Production Reads » a refusé la lecture de
`pg_stat_statements`, et il ne se contourne pas. Les chiffres de production cités
ici sont ceux du relevé du 21.10 au soir, sur 125 h, et ils sont **datés comme
tels**. Ce qu'il manque, et ce qu'il faut pour clore : la commande exacte est au
bas de cette note.

Le staging dit la même chose que la production, dans le même ordre, ce qui fait
de lui un banc crédible :

| poste | production (125 h) | staging (relevé du 21.10 21:39 UTC) |
|---|---|---|
| `realtime.list_changes` | 51,8 % — 470 414 appels, 74,67 ms | 34,9 % — 294 939 appels, 26,87 ms |
| lire une clé d'`app_state` | 23,5 % — 2 341 353 appels, 6,80 ms | 23,9 % — 449 173 appels, 12,07 ms |
| la liste des `notifications` | 7,6 % — 168 035 appels, 30,56 ms | 20,1 % — 40 395 appels, 113,05 ms |

---

## 1. Realtime — `app_state` sort de la publication

### Ce que c'est

`public.app_state` est dans `supabase_realtime`. Ce n'est pas une table de lignes,
c'est un magasin clé → valeur, et certaines valeurs sont énormes.

Staging, 21.10 : **1 068 lignes, un tas de 936 ko, un TOAST de 33 Mo.**

| famille de clés | lignes | octets | la plus grosse | moyenne |
|---|---|---|---|---|
| `backup:*` | 327 | 62 Mo | 32 Mo | 194 ko |
| `file:doku-*` | 45 | 31 Mo | 2 559 ko | 701 ko |
| le reste | 548 | 7 810 ko | 3 508 ko | 14 ko |
| `state:eventlog_archiv_tag_*` | 8 | 1 346 ko | 932 ko | 168 ko |
| `file:*` (autres) | 146 | 239 ko | 9 670 o | 1 677 o |

Production, 21.10 : 216 lignes, 13 Mo, des valeurs jusqu'à 965 ko.

Le décodeur du WAL reconstruit la **valeur entière** à chaque écriture. Or le seul
abonné de la maison, `src/supabase.js` → `subscribe()`, ne garde de la charge
utile que `payload.new.key` et `payload.eventType` — et `echtzeitSammler`
(`src/lib/echtzeitAbgleich.js`) ne lit même pas le second : il ne collecte que des
**clés**, et l'app relit ensuite les clés qui ont bougé.

### La mesure, avant / après

Le temps réel de Supabase lit du **wal2json** : la fente vivante du staging est
`supabase_realtime_replication_slot_…`, plugin `wal2json`, et la requête n°1 de
`pg_stat_statements` le dit mot pour mot (`wal->>'type'`, `wal->>'schema'`,
`wal->>'table'`). Son filtre est `add-tables`, nourri par la liste de la
publication.

L'expérience : deux fentes logiques temporaires, **la même écriture** décodée par
les deux, l'une avec `add-tables` sur `app_state` (la table est publiée), l'autre
avec `add-tables` ailleurs (la table ne l'est pas). L'écart est exactement ce que
la sortie de la publication fait gagner. Aucune fente n'est restée (vérifié).

| une écriture d'`app_state` | publiée | hors publication | gain |
|---|---|---|---|
| valeur de 965 ko (la plus grosse de la production) | **210,11 ms**, 965 ko rendus | **5,48 ms**, 328 octets | **38×** le temps, 3 000× les octets |
| valeur de 38 ko (la moyenne de la production) | **16,94 ms**, 38 ko rendus | **3,30 ms**, 328 octets | **5×** |

### Ce qui est posé

- `20261021234500_cpu_2110_app_state_signal.sql` — table `app_state_signal`
  (clé, version, heure), déclencheur `trg_90_app_state_signal` sur `app_state`,
  policy `app_state_signal_lesen using (app_state_lesbar(key))`, entrée dans la
  publication. **`app_state` y reste** : les deux clients cohabitent.
  → **posée au staging**, registre relu.
- `src/supabase.js` ligne 445 : le canal `app_state_rt` écoute
  `app_state_signal`. **Remplacement strict, 514 lignes avant et après**
  (`1 insertion(+), 1 deletion(-)`) — ce fichier porte 1 085 citations de ligne.
  `App.jsx` n'est pas touché : le nom du canal ne bouge pas, et la charge utile
  porte toujours `new.key`.
- `20261022000500_cpu_2110_app_state_verlaesst_die_publikation.sql` — la sortie
  elle-même. **NON posée**, ni au staging ni en production : tant qu'un
  navigateur sert l'ancien build, c'est `app_state` qu'il écoute, et l'en sortir
  avant le déploiement tuerait son temps réel **en silence** (il retomberait sur
  le filet des 20 s et des 2 min d'`App.jsx`, sans un mot à la console). Elle se
  défait d'une ligne : `alter publication supabase_realtime add table public.app_state;`

### La porte ne s'ouvre pas au passage

Le signal porte la **même** garde de lecture que la valeur, `app_state_lesbar(key)` :
qui n'a pas le droit de lire `state:lohnsaetze` n'apprend pas non plus qu'elle a
bougé. Sans cette policy, la sortie aurait troqué du CPU contre une fuite de noms
de clés.

### Le déclencheur ne mure pas l'API

C'est la leçon du 16.10 (`20261016170000`) : un `delete` sans `where` dans un
déclencheur d'`app_state` refusait **toutes** les écritures de l'API, pendant que
le SQL direct passait — parce que `safeupdate` ne se charge que dans les sessions
de `authenticator`, c'est-à-dire par PostgREST. La preuve se fait donc par l'API,
et elle est faite, au staging, après la pose :

```
VERT  upsert par l'API          :: HTTP 201
VERT  update nomme par l'API    :: HTTP 200
VERT  app_state_signal          :: HTTP 200 [{"key":"app:cpu2110_schreibprobe","version":0,...}]
VERT  delete nomme par l'API    :: HTTP 204
```

### Le prix

Une écriture d'`app_state` en vaut désormais deux : la valeur, puis le signal.
Au staging, 12 514 écritures d'`app_state` comptées sur toute la fenêtre, contre
294 939 passages du décodeur : on paie une fois là où l'on économise vingt fois.

---

## 2. `notifications` — une seule policy SELECT

### Ce qu'on croyait, et qui est faux

Le brief disait que les deux policies permissives OU-ées empêchaient l'index
`notifications_empfaenger_idx (empfaenger_id, created_at desc)` de servir le
`order by created_at desc limit`. **L'EXPLAIN dit le contraire** : avant comme
après, le plan est un `Index Scan using notifications_empfaenger_idx` suivi d'un
`Incremental Sort`. L'index sert. Ce n'était pas lui.

### La cause, lue dans le plan

Le OU des deux policies devient un seul filtre, et sa **première** branche est
`(an is not null) and (an = any (eigene_meldungs_kanaele()))`.
`eigene_meldungs_kanaele()` est `STABLE SECURITY DEFINER`, mais PostgreSQL
n'évalue une fonction STABLE une seule fois que lorsqu'elle est enveloppée dans un
sous-select (InitPlan) : **nue dans un filtre, elle est appelée une fois par
ligne**. Et comme elle est la première branche du OU, elle est appelée même pour
les lignes qui appartiennent déjà au lecteur. 227 lignes lues = 227 jointures
`profiles ⨝ mitarbeiter`. Son voisin de la même policy,
`empfaenger_id = (select auth.uid())`, est enveloppé, lui, et ne coûte rien : il
apparaît en `InitPlan 1`.

### La mesure, avant / après

Staging, même compte (1 667 cloches), même requête (celle que PostgREST pose,
mot pour mot), plan chauffé, 200 lignes :

| | Execution Time | Buffers |
|---|---|---|
| AVANT (deux policies) | **40,616 ms** | shared hit = 1 385 |
| APRÈS (une policy enveloppée) | **0,831 ms** | shared hit = 177 |

**49× le temps, 8× les pages.** Et sur la requête que l'app pose réellement
(`empfaenger_id = eq.<moi>`), le OU court-circuite : le `hashed SubPlan` est
marqué *never executed*.

Mesure en charge réelle, sur l'intervalle 21:39 → 21:57 UTC (2 263 appels) :
**12,72 ms de moyenne**, contre 113,05 ms de moyenne cumulée avant.
⚠ À lire avec sa réserve : pendant cet intervalle, la campagne SIM5 chargeait le
staging, et **tous les autres postes ont ralenti d'un facteur 3 à 14** (le
décodeur : 27 → 97 ms ; la lecture d'une clé : 12 → 39 ms). Que celui-ci ait
gagné 9× pendant que ses voisins perdaient 3,5× va dans le même sens que
l'EXPLAIN, il ne le remplace pas.

### La porte ne bouge pas d'un pouce

Deux policies permissives OU-ées et une policy unique portant le même OU disent
exactement la même chose. **Preuve faite** au staging sur les 51 comptes de
`profiles`, chacun comptant ce qu'il voit de `notifications`, avant et après la
pose : **27 151 lignes visibles en tout, zéro écart**.

### Ce qui est posé

`20261021235000_cpu_2110_notifications_eine_policy.sql` — **posée au staging**,
registre relu.

### Ce qui reste

`eigene_meldungs_kanaele()` est citée **nue** par douze autres policies (la
migration `20261008110000` en nomme treize en tout). Elles paient le même prix,
chacune sur sa table. Aucune n'est touchée ici : chacune demande sa mesure.

---

## 3. Les blobs — `backup:*` et `file:doku-*`

### Ce qu'on croyait, et qui est faux

Le brief disait que les blobs « alourdissent chaque lecture ». **La mesure le
réfute** : le TOAST est hors ligne. Le tas d'`app_state` ne pèse que **936 ko**
pour 33 Mo de TOAST, et une lecture d'une petite clé ne paie pas les grosses.

Le coût d'une lecture d'UNE clé, au staging, sous le rôle `authenticated`, la
requête que PostgREST pose, mot pour mot, cinq fois chacune :

| clé | taille de la valeur | temps |
|---|---|---|
| `backup:admin_reset:latest` | 32 Mo | **16 594,26 ms** |
| `backup:vor_monat_oeffnen:latest` | 8 436 ko | 196,50 ms |
| `state:eventlog_archiv` | 3 508 ko | 75,24 ms |
| `app:stammdaten` | 28 ko | **2,04 ms** |
| `backup:lauf3-…:state:finanzen:…` | 1 685 o | 5,28 ms |
| `app:demoglobal` | 89 o | 0,80 ms |
| `app:ui` | 15 o | 1,44 ms |

La garde `app_state_lesbar(key)` coûte environ **1 ms** ; tout le reste est la
taille de la valeur (détoastage + échappement JSON de `json_agg`).

### Le chemin n'est jamais le problème — ce sont les octets demandés

C'est la mesure qui a défait mon propre plan, et elle mérite d'être écrite.

Le poste n°6 du staging est la lecture par préfixe (`getPraefix`, 1 228 appels à
**510,63 ms**). J'ai d'abord cru à un index manquant : `like 'préfixe%'` sur une
clé texte ne prend pas toujours la clé primaire, et j'allais poser un
`text_pattern_ops`. L'EXPLAIN dit autre chose :

| la même requête, au staging | plan | temps |
|---|---|---|
| `select key, value … like 'state:eventlog_archiv_tag_%'` | **Seq Scan** | **80,71 ms** |
| `select key … like 'state:eventlog_archiv_tag_%'` | **Index Only Scan** sur `app_state_pkey` | **1,25 ms** |

Huit lignes dans les deux cas. L'index EXISTE et il SERT dès qu'on ne demande
pas `value` ; le planificateur ne le dédaigne que parce qu'il doit de toute
façon aller chercher la valeur dans le tas. Les 80 ms sont le **détoastage de
1,3 Mo**, pas le balayage. **Un index n'aurait rien changé** — il aurait
seulement coûté à chaque écriture.

Même leçon pour le filet : `aenderungenSeit`
(`where updated_at > … order by updated_at limit 1000`) balaye la table sans
index sur `updated_at`, et coûte **1,18 ms** — parce qu'il ne demande que
`key, version, updated_at`. Pas d'index là non plus.

**La loi, donc** : tout ce qui est cher dans `app_state` est le nombre d'octets
qu'on demande. Le chemin — clé primaire, préfixe, balayage — coûte ~1 ms dans
tous les cas. Il n'y a que trois leviers : ne pas les publier au décodeur du WAL
(fait, § 1), ne pas mettre de binaires dans une valeur que quelque chose relit
en entier, et plafonner les tailles.

**Ce que les blobs coûtent vraiment**, donc, c'est trois choses, et une seule des
trois est réglée par le point 1 :

1. **le décodage du WAL** — chaque écriture d'un blob faisait reconstruire la
   valeur entière. Réglé par la sortie de la publication (point 1).
2. **leur propre lecture** — une lecture de `backup:admin_reset:latest` =
   **16,6 s de CPU**, soit autant que ~8 000 lectures d'une clé normale. Qui la
   lit la paie, et c'est le même pool de connexions que tout le monde.
3. **la place** — 93 Mo sur 102 Mo du magasin au staging (91 % des octets pour
   35 % des lignes) : sauvegardes, autovacuum, restauration.

### Tous leurs lecteurs et écrivains

**`file:*` (dont `file:doku-*`) : UNE seule porte.**
`src/lib/files.js` — `saveFile(id, f)` → `sSet("file:"+id, …)`,
`getFile(id)` → `sGet("file:"+id)`, `deleteFile(dateiId)` →
`sSet("file:"+dateiId, null)`, plus `dateiIndexieren` (l'index `FILEINDEX_KEY`,
la seule porte vers les binaires à la restauration).
**84 appels, dans 30 fichiers**, aucun ne touche la clé directement :

- `src/legacy/App.jsx` (16), `modules/fuhrpark/components/FuhrparkBereich.jsx` (7),
  `modules/material/components/MaterialMaBereich.jsx` (6),
  `modules/dokumentation/repository.js` (6, c'est lui qui écrit `doku-` + uid),
  `modules/verwaltung/components/VerwaltungBereich.jsx` (5),
  `modules/dateien/components/BaustellenPostfach.jsx` (5),
  `modules/material/components/MaterialVerfolgung.jsx` (3),
  `modules/ln/components/LnManagementView.jsx` (3),
  `modules/kraftstoff/components/MeineAnfragen.jsx` (3),
  `modules/anschlaege/components/SchwarzesBrett.jsx` (3),
  `lib/dokument/ablage.js` (3), et dix-neuf autres à un ou deux appels.

**`backup:*` : les clés sont NOMMÉES dans deux modules et six scripts**, et tous
passent par `sGet`/`sSet` :

- `src/lib/backup.js` — `AUTO_RESET_BACKUP_KEY`, `WERKSRESET_BACKUP_KEY`,
  `VOR_WIEDERHERSTELLUNG_KEY` (+ ses tranches `backup:vor_wiederherstellung:t:<k>`),
  `WIEDERHERSTELLUNG_ABBRUCH_KEY`, `RUECKWEG_VERLOREN_KEY`, `VOR_MONAT_OEFFNEN_KEY` ;
- `src/lib/excel.js` — `EXCEL_IMPORT_BACKUP_KEY` (`backup:excel-import:latest`) ;
- lecteurs : `src/lib/resetMeldung.js`, `src/modules/diagnose/components/DiagnoseView.jsx`,
  `src/modules/diagnose/sammler.js` (préfixe balayé), `src/legacy/App.jsx` l.2805 ;
- scripts (photo avant écriture, `backup:<geste>:<horodatage>`) :
  `scripts/dispo/kw41-42-ersetzen.mjs`, `kw41-loeschen.mjs`,
  `kw42-name-korrigieren.mjs`, `woche-ersetzen.mjs`,
  `scripts/production-factory-reset.mjs`, `scripts/v10/balayage/lauf3-namen-formen.mjs`.

**La maison connaît déjà ces trois préfixes comme « des blobs »** :
`src/lib/storage.js` l.101, `SPIEGEL_AUS = (k) => k.startsWith("file:") ||
k.startsWith("foto:") || k.startsWith("backup:")` — ils sont déjà exclus du
miroir localStorage, pour la même raison (le quota).

### D'où vient vraiment une valeur de 32 Mo

`sammleBackup` (`src/lib/backup.js` l.749) ne photographie pas seulement les
clés d'état : elle parcourt `state:fileindex` et **embarque chaque binaire
`file:*`**, puis chaque `foto:*`, dans **une seule valeur JSON**, écrite dans
**une seule ligne** d'`app_state` par `sicherungAblegen`. Les 31 Mo de
`file:doku-*` du staging se retrouvent donc, ré-échappés, dans
`backup:admin_reset:latest`. C'est voulu et c'est même une correction (audit du
23.07 : une sauvegarde « complète » perdait les pièces jointes) — mais c'est
l'origine du 32 Mo, et aucun déplacement de table ne la changera.

### Ce que je recommande — et ce que je NE recommande plus

**Je ne recommande PLUS la table sœur `app_blob` comme réduction de CPU, et je ne
l'ai pas écrite.** C'était ma proposition du premier jet ; les mesures du § « le
chemin n'est jamais le problème » la défont. Déplacer une valeur de 32 Mo dans
une autre table ne rend pas sa lecture moins chère : on paierait les mêmes
octets, ailleurs. Une fois `app_state` sorti de la publication (§ 1), il ne reste
à `app_blob` que des gains de **place** — sauvegardes de la base, autovacuum —
réels mais qui ne sont pas du CPU, pour un routage par préfixe à écrire et 93 Mo
de données à déplacer en production. Le rapport n'y est pas. Si le propriétaire veut ce
gain de place un jour, la forme reste celle-ci : table `app_blob` de même forme
et même garde, hors publication, **routage par préfixe dans `src/lib/storage.js`**
(un seul endroit décide, les 84 + 52 points d'appel ne bougent pas) — et surtout
pas Supabase Storage, qui demanderait des URL signées, une politique de bucket
et la reprise de `fileindex.js`, de la sauvegarde et de la restauration.

**Je n'ai pas non plus posé d'index** sur `key text_pattern_ops` ni sur
`updated_at`, pour la raison mesurée plus haut : ils n'auraient rien accéléré et
auraient coûté à chaque écriture.

**Ce qui reste vrai, et qui est le seul vrai levier restant : un plafond.** Une
valeur de 32 Mo est une dette où qu'elle vive — 16,6 s de CPU à chaque lecture,
et `sicherungAblegen` en lit une à chaque geste de sauvegarde, uniquement pour
la PESER (`backupGewicht`). `prepFile` plafonne déjà les fichiers entrants à
~2,5 Mo ; rien ne plafonne les `backup:*`. Deux gestes possibles, par ordre de
rapport :
1. **une rotation** sur les `backup:<geste>:<horodatage>` des scripts (327 lignes,
   62 Mo au staging) : garder les N derniers par geste ;
2. **peser sans relire** : `sicherungAblegen` ne lit l'ancienne photo que pour la
   comparer ; un poids rangé à côté rendrait la comparaison à ~1 ms.

**Pourquoi ni l'une ni l'autre n'est faite.** La première EFFACE des sauvegardes :
c'est destructeur, et en production c'est à le propriétaire. La seconde change ce que
`sicherungAblegen` REND à ses appelants quand elle garde l'ancienne photo
(`monatOeffnenSicherung` la renvoie à l'écran) : c'est une reprise de contrat
pour un geste qui se produit quelques fois par an — un coût ponctuel, pas une
fuite continue. Les deux attendent les chiffres de production (combien de
`backup:*`, de quelle taille) que le garde m'a refusés : au staging, 327 lignes
et 62 Mo ; en production, le relevé du 21.10 dit 216 lignes et 13 Mo pour TOUT le
magasin, donc le problème y est probablement bien plus petit, et c'est
exactement ce qu'il faut vérifier avant d'y toucher.

---

## Bancs

- `src/__tests__/cpu-21-10-publikation-und-glocken-pglite.test.js` — **8 verts**
  (PGlite, toutes les migrations) : le signal publié et la pose qui ne retire
  rien ; le déclencheur à l'insertion, la mise à jour et la suppression ; le
  signal qui se voit exactement là où la valeur se voit ; le déclencheur qui
  nomme sa ligne (la garde `safeupdate`) ; une seule policy SELECT sur
  `notifications` ; la cloche à soi et la cloche de son canal ; la bascule qui
  sort `app_state` ; la bascule qui REFUSE si le signal n'est pas publié.
- `src/lib/__tests__/cpu-21-10-der-kanal-hoert-das-signal.test.js` — **4 verts** :
  le canal garde son nom (`App.jsx` le cite), il écoute la table de signaux, la
  clé est la même des deux côtés, et le filet relit toujours les vraies lignes.
- Les neuf bancs PGlite et de migrations de la maison, rejoués avec les
  migrations neuves : **137 verts**.
- `src/modules/notifications` + les bancs du canal et les deux neufs :
  **475 verts** (40 fichiers).
- ⚠ **La suite complète n'a PAS été jouée.** La campagne SIM5 mesurait des écrans
  sur cette machine pendant tout le lot (`_rejoue-s020.mjs`, `_shot-s054.mjs`,
  31 Chrome, 1 016 Mo libres sur 7 384). La règle de la maison est explicite :
  un seul jeu d'écran à la fois, jamais de suite vitest complète pendant qu'un
  tour mesure ailleurs — sans quoi les rouges obtenus n'appartiennent à personne.
  À rejouer au calme :
  `npx vitest run --maxWorkers=2` avec `NODE_OPTIONS=--max-old-space-size=3072`.

---

## Ce qu'il manque, et ce qu'il faut pour clore

**1. La relecture de la production.** Refusée par le garde « Production Reads ».
La commande exacte, à jouer telle quelle :

```bash
cd C:\Users\wilfr\josan-pose && node scripts/v10/balayage/sql-mondes.mjs production "select round((100*total_exec_time/sum(total_exec_time) over ())::numeric,1) pct, calls, round(mean_exec_time::numeric,2) ms, left(regexp_replace(query,'\s+',' ','g'),150) q from pg_stat_statements order by total_exec_time desc limit 12"
```

À relire ensuite : les trois postes du tableau du haut, et les tailles de valeurs
par famille de clés (la requête du § 1, sur `production`).

**2. Le déploiement**, qui est à le propriétaire, et dans cet ordre :
`20261021234500` (déjà au staging) en production → déploiement de l'app aux deux
mondes → puis, et seulement puis, `20261022000500` (la sortie de la publication)
aux deux mondes.

**3. La décision sur les blobs** (§ 3), qui attend les chiffres de production.

**4. Le poste n°2 n'est toujours pas NOMMÉ, et c'est le seul trou de ce lot.**
« Lire une clé d'`app_state` » pèse 23,5 % du CPU de production : **2 341 353
appels à 6,80 ms**, soit 5,2 lectures par seconde, jour et nuit. Les mesures de
cette nuit disent de quoi ces 6,80 ms sont faites — la garde coûte ~1 ms, tout
le reste est la taille de la valeur — mais pas **quelles clés** sont lues
2,3 millions de fois. `pg_stat_statements` ne peut pas le dire : la clé y est un
paramètre (`key = $1`). J'ai tenté la passerelle, qui porte l'URL complète :
**le projet n'a pas de table `edge_logs`** (l'API des journaux rend
« Table "edge_logs" does not exist »), et `logs` ne porte que Postgres. La piste
est morte ici.

Deux façons de la rouvrir, dans l'ordre où je les tenterais :
- le tableau de bord Supabase, Logs › **API Gateway**, filtre sur
  `/rest/v1/app_state`, groupé par `key` — c'est la source qui avait déjà manqué
  le 21.10 pour nommer l'appelant de la boucle 40001 ;
- ou, côté client, un compteur de lectures par clé posé derrière `sGet` et relu
  en Diagnose après une journée d'usage réel.

Tant que ce n'est pas nommé, **aucune réduction de ce poste ne doit être
prescrite** : on ne sait pas encore si ce sont beaucoup de petites lectures (et
alors c'est la CADENCE du rafraîchissement qu'il faut regarder, dans `App.jsx`)
ou peu de grosses (et alors c'est la taille d'une valeur précise).
