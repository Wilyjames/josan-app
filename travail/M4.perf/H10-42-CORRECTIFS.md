# H10 · train 42 — LISTE DES CORRECTIFS (préparation, aucun code)

Fenêtre PERF (M4), 14.11.2026 16:5xZ. Décision M4/CTRL 16:44–16:45Z : la part KIT
est faite au 40 ; la part CORRECTIFS est au 42, portée par PERF, le SQL par A.mig
(numéro **20261113433760**, réservé pour H10, NUMEROS l.212 — absent de toute branche).
Règle M4 tenue partout ici : **0 DELETE, on marque, on ne purge pas.**
Rien n'est codé avant les chiffres du kit. Banc rouge d'abord.

## 0. Ce que le kit doit jouer, et dans quel ordre

Les 5 fichiers de `scripts/perf/hygiene-lecture/` (tous `begin transaction read only`
+ `statement_timeout 15s` + `lock_timeout 2s` + `rollback`), staging d'abord, rôle postgres :

    01-tailles-retention.sql → 02-stockage-double.sql → 03-index.sql → 05-pgss-cron-plan.sql → 04-annulations-temp-schema.sql

**Pourquoi 05 avant 04** : `05 · 5.0` dit où vit `pg_stat_statements` (attendu :
schéma `extensions`). `04 · 4.3` et `05 · 5.1/5.2` écrivent `extensions.pg_stat_statements`
en dur. Si 5.0 répond autre chose, remplacer le préfixe dans 04 et 05 avant de les jouer
(avec `ON_ERROR_STOP=1` le fichier s'arrêterait sinon — sans rien écrire, la transaction
est en lecture seule).

## 1. Points dont le mécanisme EXISTE DÉJÀ en prod (aucune migration neuve)

| point H10 | déjà posé | ce qui reste |
|---|---|---|
| stockage en double (file:/foto:) | `20261106150320` : `archiv.speicher_befunde`, motifs `doublon`, `kv_auch_im_bucket`, `file_ohne_index`, `file_leer`, `objekt_ohne_kv` ; `read_from.dateien = 'dual'` relevé | **un geste**, pas du code : `select public.speicher_befund_markieren(true)` (service_role/postgres → coordinateur). Puis la bascule `read_from.dateien` 'dual' → 'bucket' est une **décision du propriétaire**, et la purge des `file:` du KV une décision à part (dit en toutes lettres dans l'en-tête de 150320) |
| archives du journal dans le KV (121 clés `state:eventlog_archiv_tag_*`, ≈ 40 Mo) | `20261106150310` : `archiv.eventlog_kv_tage` + `eventlog_kv_tage_archivieren(p_anwenden)` | geste du coordinateur (`true`), puis la sortie d'app_state reste une décision à part (le Verlauf les lit encore : `src/lib/verlauf.js:318`, `:1092`) |
| rétention des sauvegardes et des buckets | `20261106150300` : `archiv.aufbewahrung_register` (`entscheidung` 'offen'/'behalten'/'loeschen_freigegeben') + `aufbewahrung_inventar()` + cron le 3 du mois | rien à écrire : le registre tourne déjà |
| index `role_permissions (permission, rolle)` | `20261103120000` ① `create index if not exists role_permissions_permission_rolle_idx` (+ ④ `aktuelle_rollen_enum()`, pour que `authorize()` compare **sans cast**) | **voir C-1** : l'index existe au dépôt ; la question que le kit tranche est s'il est **posé en prod** et s'il est **utilisé** |

## 2. Correctifs à écrire au 42

### C-1 · index role_permissions — mesure d'abord (kit 03 · 3.1)
Trois sorties possibles, trois suites différentes :
- `idx_permission_rolle` **null** (l'index n'existe pas) → la migration `20261103120000` n'est pas en prod. Alors **rien à écrire** : la suite est de la poser (coordinateur), pas un correctif H10.
- index présent, `idx_scan` ≈ 0 et `seq_scan` élevé → l'index est là mais personne ne s'en sert : il reste un `rolle::text = any (…)` quelque part, qui empêche la condition d'index. Correctif **SQL, 433760** : `create or replace` du corps fautif avec la comparaison enum (signature, droits, volatilité inchangés), comme ④ de 20261103120000. Fichier : à A.mig.
- `idx_scan` ≫ `seq_scan` → **point clos**, fiche seulement.
- Banc (rouge d'abord) : `src/__tests__/hygiene-base/h10-index-role-permissions-pglite.test.js` — l'index existe, et le corps visé ne contient plus de cast en texte sur `rolle` ; rouge sans 433760. Voisin déjà là : `src/__tests__/perf-0311/rls-app-state-pglite.test.js`.

### C-2 · rétention des familles de clés app_state, dont `state:msgs` (kit 01 · 1.2, 1.3)
Ce qui n'a **aucune** règle aujourd'hui : les familles de clés `app_state` hors
`eventlog_archiv_tag_*`. `state:msgs` est le cas net : **une seule ligne** porte tout
le fil, réécrite **en entier** à chaque envoi (`src/legacy/App.jsx:1965`, `sSet("state:msgs", wert)`),
avec en plus un miroir vers `chat_kv_nachrichten` (`src/data/kvSpiegelKv4.js:8`).
- Part SQL, **433760**, à A.mig : un inventaire des familles de clés (famille, clés,
  octets, plus ancienne/plus récente) déposé en lignes dans le registre **existant**
  `archiv.aufbewahrung_register` avec `entscheidung = 'offen'` — nouvelle fonction
  `security definer` réservée à service_role/postgres, **sans toucher** `aufbewahrung_inventar()`
  ni son cron (on ne remet pas en jeu ce qui tourne). **0 DELETE, 0 écriture dans app_state.**
- Part client : **aucune**, tant que le propriétaire n'a pas décidé. Si une coupe du fil
  est décidée plus tard, elle touche `src/legacy/App.jsx` — **fichier à jeton** : lignes
  déposées sur le bus (E54), jamais écrites dans ma branche, et derrière un interrupteur **AUS**.
- Banc (rouge d'abord) : `src/__tests__/hygiene-base/h10-kv-familien-register-pglite.test.js` —
  la fonction écrit des lignes `offen`, est rejouable à l'identique, n'écrit jamais dans
  `app_state`, et le fichier de migration ne contient ni `delete from`, ni `truncate`, ni `drop`.

### C-3 · index jamais utilisés (kit 03 · 3.2)
**Aucun DROP.** Même registre, même migration 433760 : une ligne par index `idx_scan = 0`
(table, index, taille), `entscheidung = 'offen'`. La suppression éventuelle sera une
décision du propriétaire, fichier par fichier. Banc : le même qu'en C-2.

### C-4 · le plan relit la semaine avant d'écrire (kit 05 · 5.2)
Le seul point où un correctif **client** est probable, et il est dans mon couloir.
Fichier nommé **après** les chiffres (candidats : `src/lib/teilVorab.js`, `src/lib/imLeerlauf.js`
si la relecture part du démarrage), derrière un interrupteur **AUS**, aucune migration.
Banc : comptage de lectures du même genre que `scripts/perf/h9-mesure` + un banc de module
qui fixe le nombre de lectures attendu. Sans les chiffres, je n'écris rien : je ne sais pas
encore si les appels viennent du client ou d'un cron.

### C-5 · fichiers temporaires (kit 04 · 4.1 et 4.3)
4.3 nomme la requête qui écrit du temporaire (`temp_blks_written`). Deux suites :
si c'est une de **nos** fonctions, correctif SQL dans 433760 (tri/hachage) ; si c'est un
réglage (`work_mem`), ce n'est pas du code et ça ne m'appartient pas. Décidé sur le chiffre.

## 3. Points qui n'ont besoin que d'une fiche (M4, 16:44Z)

- **17 600 transactions annulées/jour.** Le kit donne `pct_rollback`, les jours depuis
  `stats_reset` (4.1) et qui est connecté (4.2). À vérifier sur les chiffres, piste la plus
  probable et **mesurable chez nous** : l'écriture de `state:msgs` rejoue sa fonction
  jusqu'à 3 fois après collision (`src/legacy/App.jsx:1965`) — chaque essai perdu est une
  transaction annulée. S'y ajoutent les sondes de santé et les requêtes PostgREST abandonnées.
  Fiche, pas de code : une annulation après collision est le comportement voulu.
- **95 rechargements de schéma.** 4.3 compte les `notify pgrst`. Chaque migration posée en
  déclenche un : 95 est de l'ordre du nombre de migrations passées sur la fenêtre mesurée.
  Fiche. Si le compte dépasse largement le nombre de migrations, chercher un cron ou un
  déclencheur qui notifie à tort — et là ce serait un défaut à signaler, pas un correctif H10.
- **relevés cron et `cron.job_run_details` qui grossit (kit 05 · 5.3, 5.4).** Une rétention
  sur cette table serait un DELETE : **exclu** sans décision du propriétaire. Donc : une ligne
  de registre + fiche. Et si 5.3 montre une tâche en échec répété, c'est un défaut à signaler
  à M4, pas de l'hygiène.
- **pg_stat_statements (kit 05 · 5.0, 5.1).** 5.0 dit où vit l'extension ; 5.1 donne le
  classement par temps total. Pas de correctif en soi : c'est la **source** des points
  C-4 et C-5. Fiche avec le top 20 (texte normalisé, paramètres en `$n`, aucune valeur métier).

## 4. Demande à A.mig (une seule migration)

**20261113433760 — H10 hygiène base.** Un seul fichier, rejouable (`if not exists`,
`create or replace`), qui :
1. ajoute une fonction d'inventaire des familles de clés `app_state` (C-2) ;
2. ajoute l'inventaire des index inutilisés (C-3) ;
3. dépose les deux en lignes `entscheidung = 'offen'` dans `archiv.aufbewahrung_register`
   (table existante de 150300), sans toucher `aufbewahrung_inventar()` ni son cron ;
4. et, **seulement si le kit le montre** (C-1, C-5), le `create or replace` du corps à
   corriger, signature et droits inchangés.
Jamais : `delete`, `truncate`, `drop index`, aucune policy neuve, aucun GRANT à un
nouveau destinataire, aucune écriture dans `app_state` ni dans `storage.objects`.
Le corps exact est écrit après les chiffres, pas avant.

## 5. Ce que je ne fais pas

`scripts/v10/hygiene-base/pose/pose-hygiene.mjs` (écriture en staging/prod) : coordinateur
seulement, son en-tête l.5 le dit. Je ne pose rien, je n'allume rien, je ne lis jamais la prod.
