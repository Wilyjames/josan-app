# Volet 1 : schéma et migrations de la PRODUCTION (commit cfb9bb5b4)

Contrôle du 06.11.2026, en lecture seule. Aucune écriture en base, aucun appel de fonction, aucun secret ni aucune donnée personnelle affichés. Compte utilisé : `p-rolle-master@josan-test.invalid` (rôle Postgres `authenticated`).
Scripts et résultats bruts : `/tmp/claude-0/-home-user-josan-app/1c5f12a4-4451-59cf-a6c7-6137ae9a0ca6/scratchpad/schema/` (`parse.mjs`, `model.mjs`, `sonde_*.mjs`, `*.json`).

## Verdict

**Les 578 migrations de cfb9bb5b4 sont en place en production, à une exception près : 20261105030100, laissée en attente exprès.** Rien de ce que le code appelle ne manque : aucune table, vue, colonne ni fonction RPC. On trouve **un geste cassé** : il ne vient pas d'un objet absent, mais d'un droit de colonne. On trouve aussi **une table en prod qu'aucune migration ne crée** (déclarée) et **un défaut d'ordre** qui casserait une reconstruction à neuf de la base.

| # | Constat | Gravité |
|---|---|---|
| 1 | Notfall de l'employé : la recherche du Sakra présent sur le chantier échoue toujours (42501 sur 13 colonnes de `mitarbeiter`) | **majeur** |
| 2 | 20261105030100 (borne de `event_log.am`) n'est pas posée en prod, en attente déclarée | mineur |
| 3 | Table `audit_g6_nz_sicherung_20261104` en prod sans migration (sauvegarde déclarée) | mineur |
| 4 | Ordre des migrations : 20260912160000 modifie une table que 20260912180000 crée plus tard. Un rejeu à neuf (`supabase db reset`) échoue | mineur |
| 5 | Ce que l'API REST ne montre pas : RLS, triggers, corps des fonctions, types des paramètres, partitions | à couvrir ailleurs |

Écarts bloquants : **aucun**.

---

## 0. Méthode, et pourquoi l'OpenAPI n'a pas servi

- `GET <URL>/rest/v1/` avec le jeton du compte de test répond **401** `{"message":"Secret API key required","hint":"Only secret API keys can be used for this endpoint."}`. Le projet de prod réserve donc l'OpenAPI aux clés secrètes, et je ne l'ai pas eue. Je l'ai remplacée par des **sondes GET** qui n'exécutent rien :
  - **Tables, vues et colonnes** : `GET /rest/v1/<table>?select=<colonnes>&limit=0`. Une colonne absente donne **400 / 42703**. Une table absente donne **404 / PGRST205**. Le cas **403 / 42501** (droit refusé) prouve que l'objet existe, car Postgres lève 42703 à l'analyse, avant le contrôle des droits. Je l'ai vérifié : `mitarbeiter?select=id,colonne_inexistante_sonde` donne 42703 alors que la table est en 42501.
  - **Fonctions RPC** : `GET /rest/v1/rpc/<nom>?…&_q=1`. Le paramètre `_q` (ou `__sonde_audit`) n'appartient à aucune fonction et sa valeur ne porte pas d'opérateur, donc PostgREST le lit comme un argument. Aucune fonction ne correspond, PostgREST répond **PGRST202 sans rien exécuter**, et son *hint* nomme l'objet le plus proche de son cache :
    - avec `rpc/<nom>q?_q=1`, le hint vaut `public.<nom>` si et seulement si le nom existe ;
    - avec `rpc/<nom>?<p1>=x&<p2>=x&_q=1`, le hint vaut `public.<nom>(<paramètres réels, triés>)` et prouve la liste des noms de paramètres.
  - Aucune fonction n'a été appelée, pas même une fonction `stable`. Il n'y a eu aucun POST, PATCH ni DELETE vers /rest/v1.
- **Extraction des migrations** (`parse.mjs`) : découpage SQL qui respecte les guillemets et les blocs `$tag$`, avec descente dans les blocs `do $$ … $$` et `execute $fn$ … $fn$`. Les 1 353 `create function` relevés par grep sont tous retrouvés (contrôle croisé fichier:ligne).
- **Contrôle croisé** : `supabase/baseline/manifest-produktion.json` est un relevé de la prod live (`gelesen_am` 2026-11-05T14:07:36Z, 577 migrations). Ce n'est qu'une source secondaire, mais elle concorde avec les sondes : 1 022 signatures de fonctions des deux côtés et 0 colonne du modèle absente.

## 1. Ce que les migrations créent (état final, dans l'ordre des fichiers)

| Objet | Événements relevés | État final attendu en `public` |
|---|---|---|
| Tables | 336 `create table` (dont 1 dans un `do`), 469 `add column`, 1 `drop column` (`sakra_kanal_nachrichten.exists_platzhalter`, 20260912160000:453), 1 `rename to` conditionnel (`whatsapp_rueckmeldungen` → `_17_07`, 20260912140000:441) | **328 tables** (dont la partition `event_log_default`) |
| Vues | 6 `create or replace view` | **6 vues** : `team_kontakte`, `mitarbeiter_bewertung`, `ma_dokumente_meta`, `stats_rentabilitaet_baustelle`, `notation_regeln_stand`, `urlaub_stand` |
| Fonctions | 1 353 `create function` (dont 25 en `execute $fn$`), 10 `drop function`, 2 `alter function … rename` (20261030340000:255 et :420) | **1 022 signatures, 1 018 noms** : 121 renvoient `trigger`, 224 sont sans paramètre, 677 ont des paramètres. 3 noms sont surchargés exprès (`app_state_pfad_ohne` ×3, `app_state_eigen_ohne` ×2, `app_state_probe` ×2) |

Signatures supprimées par migration : `kosten_zuordnung_manuell(uuid,uuid,text)`, `notification_upsert(…7 args)`, `profil_rolle_v2_sync()`, `divergenz_setzen(…5)`, `divergenz_aufheben(text,text)`, `backfill_woche_ersetzen(text,jsonb)`, `kv_zeilen_setzen(text,jsonb)`.

## 2. Comparaison avec la prod

### 2.1 Tables et colonnes : rien ne manque
Sonde `sonde_tables.mjs` : un GET `select=<toutes les colonnes attendues>&limit=0` par table.
- 327 tables sur 328 répondent : **249 en 200** et **84 en 403/42501** (lecture refusée au rôle `authenticated`, ce qui est voulu pour les tables serveur : `kv_zeilen*`, `app_state_*matrix*`, `agg_*`, `unterkunft_*`, etc.).
- **0 colonne manquante** sur l'ensemble des colonnes attendues. Aucun 42703.
- `event_log_default` répond 404/PGRST205 (hint : `public.event_log`). C'est une **partition** (20260717000003_event_log.sql:240), et PostgREST cache les partitions. Je ne peux pas la vérifier par REST, et ce n'est pas un écart démontré.
- Vues : les **6/6 existent** (5 en 200, `stats_rentabilitaet_baustelle` en 403). Le code ne lit aucune d'elles.

### 2.2 Fonctions : rien ne manque
Sondes `sonde_fn.mjs`, `sonde_fn2.mjs` et `sonde_fn3.mjs`.
- **Noms** : 897 noms exposables sondés (tous sauf les fonctions `trigger`), **897 confirmés** (le hint est égal au nom).
- **Signatures, noms de paramètres** : sur 677 signatures avec paramètres, **675 sont identiques** (536 au premier passage, 139 au second avec `_q`). Deux ne sont **pas tranchées**, `app_state_pfad_ohne(jsonb,jsonb,text[])` et `app_state_probe(text,text)`. Ce sont des surcharges voulues (20261027040750:121, 20261028020500), et le hint flou désigne alors la surcharge voisine. Ce n'est pas un écart démontré.
- **Les 224 fonctions sans paramètre** : leur nom est confirmé, mais pas l'absence de paramètre (le hint reste `null`).
- **Suppressions bien passées** : pour les 6 anciennes signatures à paramètres, le hint renvoie la **nouvelle** liste. Exemple : `divergenz_aufheben(p_wer,p_grund)` donne `(p_erwartet, p_grund, p_wer)`. L'ancienne surcharge n'est donc plus dans le cache. `profil_rolle_v2_sync` n'existe plus (le hint donne `rolle_v2`).

### 2.3 Ce qui est en prod sans migration
- **Constat 3, mineur.** `public.audit_g6_nz_sicherung_20261104` existe en prod : `GET …?select=*&limit=0` donne **403/42501** (et non 404). Aucune migration de cfb9bb5b4 ne la crée. Elle est déclarée dans `supabase/baseline/manifest-abweichungen.json:13-20` comme une « sauvegarde ponctuelle du rattrapage AUD-BACK-G6-003, créée en production hors migration », à supprimer sur décision du propriétaire. Aucun droit client. **Action** : décider de sa suppression, ou d'une migration qui la documente.
- **Découverte par le hint flou** : 190 noms `public.*` cités dans le dépôt mais absents des migrations ont été sondés comme table et comme fonction, sans qu'aucun existe en prod. Les 255 noms distincts que les hints ont proposés pendant cette recherche figurent tous dans les migrations.
- **Branches non livrées** : 43 fichiers de migration existent sur d'autres branches mais pas dans cfb9bb5b4. Leurs objets propres (2 tables `abwesenheit_antraege` et `kv_blob_aus`, 2 colonnes `whatsapp_rueckmeldungen.daten` et `.kv_version`, 31 fonctions dont `meine_dokumente`, `kv_zeile_schreiben`, `kv_blob_aus_*` et `lohnkosten_je_baustelle`) sont **tous absents de la prod** (404, 42703, ou un hint qui nomme un autre objet). La prod n'a donc pas reçu de migration d'une autre branche.

### 2.4 Migration non appliquée
- **Constat 2, mineur.** `20261105030100_audit_e4_verlauf_am_begrenzt.sql` est le seul fichier absent de la liste des migrations du relevé de prod (577 sur 578). Il est déclaré « ausstehend » (`manifest-abweichungen.json`, clé `ausstehend.20261105030100`), et le commit 4d3489186 le confirme : « « ausstehend » retirés sauf E4 030100 (borne am, après la course de 28 jours) ». Il ne modifie que les **corps** de `verlauf_anhaengen(jsonb)`, `eventlog_kv_eintrag(event_log)` et `verlauf_uebernahme_aus_kv(boolean)` (20261105030100:40-80), pour borner `event_log.am` à now()+5 min au lieu de +10 min. **Je ne peux pas le confirmer par REST** : un corps de fonction est invisible, et ces fonctions sont `volatile`, donc interdites d'appel. D'après le fichier lui-même, la prod porte 0 ligne touchée. **Action** : la poser comme prévu, puis retirer la clé `ausstehend`.

## 3. Ce que le code de cfb9bb5b4 appelle

Analyse statique de `src/` hors tests (`code_scan.mjs`, `code_scan2.mjs`, `code_cols.mjs`), puis sondes en prod (`sonde_code.mjs`).
- **79 noms en `.rpc("…")` littéral**, **103 noms passés à des enveloppes** (`rpc(…)`, `ruf(…)`, `standardRpc`, `rpcLeitstand`, `tUpsert`, constantes `*_RPC`, `RUECKGABE_TUER`, …) et **27 tables en `.from("…")`** : **tous existent en prod**.
- **156 paires table.colonne** lues dans les chaînes `.select / .eq / .order / .or / onConflict / update / insert / upsert` et dans les listes dynamiques de `stammdatenTabellen.js` : **aucune n'est absente** (143 en 200, 13 en 42501, voir ci-dessous).
- Fonctions Edge (`supabase/functions/*`) : 105 appels `.rpc/.from`, tous vers des objets des migrations, eux-mêmes confirmés en prod.

### Constat 1, MAJEUR : geste cassé, le Notfall n'atteint pas le Sakra
- **Preuve** : `GET mitarbeiter?select=<col>&limit=0` répond **403 / 42501** pour 13 colonnes : `weitere`, `getragene_felder`, `gesperrte_funktionen`, `personalnr`, `geburtstag`, `sprache`, `vertrag`, `steuerklasse`, `notfall_name`, `notfall_tel`, `urlaub_tage`, `pin`, `setup_ok`. Les colonnes existent (pas de 42703), mais le rôle `authenticated` n'a pas le droit de les lire.
- **Cause côté migrations** : `20260718400000_p5_dokumente_kosten_notation_todos.sql:661-665` remplace le droit de lecture sur la table par un droit colonne par colonne, limité à 18 colonnes. Les colonnes ajoutées ensuite, en `20260911100000_pruefungsschein_pro_funktion.sql:73` (`gesperrte_funktionen`) et en `20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql:53` (les 12 autres), n'ont jamais reçu de droit. Pour `pin` ou `geburtstag`, c'est sans doute voulu.
- **Cause côté code** : `src/data/repositories/stammdatenTabellen.js:604-605` (`stammdatenSatzLesen`) fait `select("id,source_key,weitere,getragene_felder," + Object.values(MA_SPALTEN))`. Ce select contient ces 13 colonnes et échoue donc **toujours** pour tout compte de l'app. `src/lib/lohnsaetze.js:235` l'a déjà constaté et contourne ce chemin. **`src/modules/notifications/notfallSakra.js:91-93` (`echteTore.sdLesen`) l'emprunte encore.**
- **Effet** : `notfallSakraFinden` (notfallSakra.js:101-122) attrape l'exception et rend `null` dès qu'une équipe du jour est trouvée. `maMeldungSenden` (`src/modules/notifications/maMeldung.js:85-90`) envoie alors l'alerte **sans le Sakra du chantier**. L'Einsatzleitung la reçoit toujours, et seul un `console.warn("[ma] Notfall-Sakra")` le signale.
- **Correctif** : lire les fiches par la fonction serveur que `lohnsaetze.js` utilise déjà, ou restreindre le select de `notfallSakra` aux colonnes accordées. Ne pas élargir le droit sur `pin` ou `geburtstag`.

## 4. Défaut d'ordre au rejeu à neuf

### Constat 4, mineur
`20260912160000_ln_und_rechnungen_prozesstabellen.sql:644` (`alter table public.tankbeleg_zuordnungen alter column beleg_id drop not null`) et `:646` (`add column … tankbeleg_id, beleg_key, …`) modifient sans `if exists` une table que seule `20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:335` crée. La prod n'est **pas touchée** : `tankbeleg_zuordnungen` y répond 200 avec `beleg_key` et `tankbeleg_id`, et sans les colonnes réservées au staging (`akteur_name`, `baustelle_text`, `zr_von` en 42703). En revanche, un `supabase db reset` ou une reconstruction de secours à partir du dossier échoue sur ce fichier. Les bancs PGlite contournent le problème en réordonnant les fichiers (`scripts/lib/migrations-bootstrap.mjs:8-26`). Le correctif `20260912155000_t10_tankbeleg_zuordnungen_vor_ihrem_nachbarn.sql` existe sur `origin/t10-lohn-miroir-migrationsordnung`, mais il n'est pas dans cfb9bb5b4.

## 5. Ce que cette méthode ne voit pas

Le rôle `authenticated`, sans OpenAPI et sans SQL, ne voit pas :
- **RLS et policies** (565 au relevé du dépôt), **droits de table et de colonne** au-delà de ce que les sondes ont touché, **triggers** (464 au relevé), **contraintes, index et énumérations** ;
- les **121 fonctions `trigger`**, que PostgREST n'expose pas. Les sondes `audit_zeileq` et `setze_updated_atq` renvoient d'autres noms ;
- les **corps** de fonctions, donc l'application de 20261105030100 et de toute migration qui se contente d'un `create or replace` sur une signature inchangée, ainsi que la **volatilité**, `security definer` et les **types** des paramètres (le hint ne donne que les noms) ;
- les **partitions** (`event_log_default`, `event_log_2026_*`), les schémas non exposés, et la table `supabase_migrations.schema_migrations` elle-même.
Pour ces points, la seule source est le relevé `supabase/baseline/manifest-produktion.json` du 05.11 à 14:07 UTC. Il concorde avec tout ce que j'ai pu sonder, mais il date d'avant cette mesure et je ne l'ai pas re-mesuré. Une nouvelle lecture avec une clé secrète (`scripts/db-manifest.mjs`) relève du propriétaire.
