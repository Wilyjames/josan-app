# RAPPORT · T18 voie (C), Worker Cloudflare séparé : les préalables

12.11.2026 · M2.chef-serveur-2, pour M2 et t-serveur. Décision du propriétaire : voie (C), DECISIONS.md 14:08Z.
Lecture seule : je n'ai rien créé ni déployé, et fait aucun appel à Cloudflare ni à Supabase.
Seul le dépôt a été lu : prod @ed7fbec01e, T18 v3 @5f49bd5e95.
Les limites Cloudflare citées viennent de ma connaissance de la plateforme : **à confirmer sur la documentation Cloudflare du jour** avant d'écrire T18 v3. Elles changent.

## 1. Taille de `sicherung_export_buendel()`

**Ce qu'elle exporte.** Toutes les tables ordinaires de `public` (relkind r/p, hors partitions), sauf `sicherungen` et `sicherung_tabellen`.
- Format : `jsonb_agg(to_jsonb(x))` par table, plus l'empreinte, dans UN seul jsonb rendu d'un coup.
- Les journaux, notifications et tables d'archive de `public` sont donc DEDANS.
- `app_state.value` est du TEXTE : chaque valeur sort comme une chaîne JSON échappée (guillemets et barres doublés).

**Ce que le dépôt mesure** (`docs/CLAUSE-480-SCHREIBLAST-DES-JOURNALS-2026-10-08.md`, au 08.10) : prod, base entière **40 Mo** sur disque, dont `app_state` **6,3 Mo**.
- C'est du disque compressé (TOAST), index compris.
- `state:dokumente` seul pèse 1,9 Mo, incompressible (mesure 431220).

**Estimation du JSON exporté : de 30 à 120 Mo aujourd'hui.**
- Les index sont exclus, ce qui réduit la taille.
- La décompression TOAST et l'enveloppe JSON (clés de colonnes, échappement) l'augmentent.
- Une fois gzippé : environ 5 à 20 Mo. Le texte se compresse de 5 à 10 fois, sauf la part incompressible des documents.
- **C'est une fourchette, pas une mesure** : la vraie taille se lit en prod.

**Requêtes pour M2.** En lecture seule, staging d'abord, sans créer de fonction (T18 n'est pas posé en prod).

① Le volume sur disque (quasi instantané) :
```sql
select pg_size_pretty(pg_database_size(current_database())) as base,
       pg_size_pretty(sum(pg_total_relation_size(c.oid))) as tables_exportees
  from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
 where ns.nspname = 'public' and c.relkind in ('r','p') and not c.relispartition
   and c.relname not in ('sicherungen','sicherung_tabellen');
```

② Les 15 plus grosses tables (quasi instantané) :
```sql
select c.relname, pg_total_relation_size(c.oid) as total_octets, pg_relation_size(c.oid) as tas_octets, c.reltuples::bigint as lignes_estimees
  from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
 where ns.nspname = 'public' and c.relkind in ('r','p') and not c.relispartition
   and c.relname not in ('sicherungen','sicherung_tabellen')
 order by 2 desc limit 15;
```

③ La taille EXACTE du JSON, table par table : c'est la même lecture que l'export.
- Elle lit toutes les lignes, donc il faut la lancer hors des heures d'usage, staging d'abord.
- Elle a été vérifiée en local dans PGlite : elle exclut bien les tables de photos et gère les noms entre guillemets.
```sql
select t.relname,
       (xpath('/row/n/text()', query_to_xml(format('select coalesce(sum(octet_length(to_jsonb(x)::text)),0) as n from public.%I x', t.relname), false, true, '')))[1]::text::bigint as json_octets
  from (select c.relname from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
         where ns.nspname = 'public' and c.relkind in ('r','p') and not c.relispartition
           and c.relname not in ('sicherungen','sicherung_tabellen')) t
 order by 2 desc;
```
La somme de la colonne `json_octets` donne la taille de l'export, à l'empreinte et à l'enveloppe près (quelques Ko).

## 2. Le compte Cloudflare : un Worker séparé et R2 peuvent-ils y vivre ?

**Le dépôt dit :**
- `wrangler.jsonc` (prod, Worker `josan-app`) et `wrangler.staging.jsonc` (`josan-app-staging`) sont des **Workers d'assets seuls** : `assets.directory = ./dist`, pas de `main`, pas de `triggers`, pas de binding.
- **Aucun `account_id`** : le compte vient du jeton.
- `docs/POSE-DEPUIS-LE-CLOUD.md` : le jeton `CLOUDFLARE_API_TOKEN` vise **le seul compte qui porte `josan-app`**. Avec plusieurs comptes, il faut `CLOUDFLARE_ACCOUNT_ID`.
- Ce jeton est volontairement réduit : Workers Scripts *Edit*, Workers Routes *Edit*, Account Settings *Read*.
  - **Il n'a PAS la permission R2.** Elle a été retirée exprès des 13 permissions du modèle (« Workers R2 Storage Edit »).
- T18 (`docs/sicherung/R2-EINRICHTUNG.md`) prévoit le compartiment **dans le tableau de bord Cloudflare**, par le propriétaire ou A, en juridiction **UE**, avec verrous et cycle de vie.
  - L'adresse prévue, `https://<ID-du-compte>.eu.r2.cloudflarestorage.com`, est celle du compte qui crée le compartiment.

**Conclusions :**
- **Un Worker séparé** (par exemple `josan-sicherung`, avec son propre `wrangler.sicherung.jsonc`) se déploie sur le même compte avec le même jeton : Workers Scripts *Edit* suffit pour créer le script et ses déclencheurs cron.
  - Il ne touche ni `josan-app`, ni ses routes, ni `josan-cockpit.de` : pas besoin de route du tout.
- **La liaison R2 native** exige que le compartiment soit sur **le même compte** que le Worker.
  - → Créer le compartiment **dans le compte de `josan-app`**.
  - Pour un compartiment en juridiction UE, la liaison doit déclarer `"jurisdiction": "eu"` dans `r2_buckets`.
- **À vérifier par A**, une seule fois : si `wrangler deploy` d'un Worker AVEC une liaison R2 exige une permission R2 sur le jeton.
  - Si oui, deux voies : ajouter **R2 lecture seule** au jeton (et pas *Edit*), ou faire le premier déploiement depuis le tableau de bord.
  - Le jeton actuel ne doit **pas** recevoir R2 *Edit* : il est lisible par les sessions.
- **Secrets du Worker** (`wrangler secret put`, ou le tableau de bord) :
  - l'accès Postgres du rôle minimal `sicherung_robot` ;
  - la **clé PUBLIQUE** de chiffrement : ce n'est pas un secret, elle peut vivre dans la config.
  - Aucun jeton R2 (la liaison le remplace), aucune clé privée.

## 3. Plan Workers et durée d'une copie

**Plan** (limites à confirmer sur la documentation du jour) :
- Plan **gratuit** : les crons sont permis, mais le CPU est de l'ordre de **10 ms par invocation**. C'est **insuffisant** pour gzip, chiffrement et somme de plusieurs Mo.
- Plan **Workers Paid** : CPU par défaut de l'ordre de 30 s, réglable jusqu'à quelques minutes (`limits.cpu_ms`). Un cron peut durer **jusqu'à environ 15 min** de mur.
- **→ Le plan Paid est nécessaire.** Il faut confirmer le plan du compte (Account Settings, lecture seule).
- **Mémoire** : de l'ordre de **128 Mo par isolat**, quel que soit le plan. C'est la contrainte qui décide de la forme.

**Durée estimée d'une copie, pour un export de 30 à 120 Mo :**

| étape | où | estimation |
|---|---|---|
| construction de l'export dans Postgres | base | de 5 à 30 s (lit tout, comme ③) |
| transfert base → Worker | réseau | de 1 à 5 s |
| gzip (`CompressionStream`, natif) | Worker | de 1 à 3 s de CPU |
| chiffrement (WebCrypto, natif) | Worker | moins de 1 s |
| `put` R2, puis relecture et SHA-256 (preuve) | Worker ↔ R2 | de 2 à 10 s |
| `sicherung_r2_bestaetigen` et sortie des archives | base | moins de 2 s |
| **total** | | **environ 10 à 50 s de mur, quelques secondes de CPU** |

**La mémoire impose la forme, et c'est le point clé pour T18 v3 :**
- L'export actuel est **UN seul jsonb**. Dans le Worker, il faudrait le texte JSON entier, plus le tampon gzip, plus le tampon chiffré : environ 2 à 3 fois la taille, soit **plus que 128 Mo** dès 50 à 60 Mo d'export.
- → **Exporter par table** : boucle sur `sicherung_export_tabellen()`, une table à la fois (ou par tranches pour une grosse table). Chaque morceau est écrit dans le flux gzip, puis chiffré **par segments**, avec un AES-GCM par segment de quelques Mo, son IV et un numéro de segment authentifié.
  - WebCrypto AES-GCM ne chiffre pas en flux ; le découpage en segments en tient lieu.
- R2 : envoi en **multipart** (liaison `createMultipartUpload`), donc rien n'est tenu entier en mémoire.
- La relecture et la preuve SHA-256 se font aussi par flux.
- `wiederherstellen.mjs` (Node, chez le propriétaire, avec la clé PRIVÉE) lit le même format segmenté.

## 4. À trancher avant T18 v3 (pour t-serveur)
1. Mesurer ①, ② et ③ en staging puis en prod (M2, lecture). ③ dit si l'export peut rester d'un bloc (moins de 30 Mo environ) ou doit être découpé (je recommande le découpage dans tous les cas : marge de croissance).
2. Plan du compte : Paid ? (A, lecture du tableau de bord.)
3. Compartiment R2 UE **dans le compte de `josan-app`** ; vérifier si la liaison R2 au déploiement exige une permission R2 sur le jeton.
4. Accès base : connexion du Worker à Postgres par **Hyperdrive** ou par socket TCP (`cloudflare:sockets`) avec le rôle `sicherung_robot`.
   - Ce rôle n'a que l'`execute` sur les fonctions T18 et un `statement_timeout` propre.
   - Le passage par PostgREST avec la clé service_role donnerait au Worker toute la base : **à éviter**.
5. Chiffrement hybride à clé publique (RAPPORT précédent, §3).
