# AUDIT 3 (13.11.2026) — SQL métier kvs_ et uebernahme_ (M1.a3-sql)

Base : ee18deeb2c (train 36, en prod). Seule compte la DERNIÈRE définition de chaque fonction. Elle est lue dans un monde PGlite où toutes les migrations d'ee18 sont jouées (`pg_get_functiondef`, `pg_proc.proacl`), puis rattachée à sa migration d'origine.

## 1. Ce qui a été lu, et comment

| groupe | nombre | lecture |
|---|---|---|
| kvs_ lues en partie au 2e tour | 12 | en entier, par moi : erinner, wa, psaq, dossiers, fuhrpark, fuhrpark_fahrzeuge, dokumentregister, dokumentregister_zeiger, verf_wert, sentinelle_voll, material_voll, notifstatus_lesbar |
| kvs_ enveloppes kv4 (11 lignes) | 84 | spec contre le JSON du client, et contre kv_spiegel_quellen (sous-tâche W) |
| kvs_ parités sur mesure | 38 | en entier, contre leur miroir (sous-tâche P) |
| kvs_ parités génériques (kv4_paritaet) | 87 | relevé automatique du 2e tour (spec identique au miroir) ; non relues |
| uebernahme_ jamais lues | 20 | en entier (2 sous-tâches de 10), chaque faute revérifiée par moi contre le lecteur réel |

Lectures PROD (agrégées, lancées par M1 en lecture seule, bus `passation/A/lectures/a3-sql-Q1-Q3-0609Z.md`) :
- `kv_spiegel_fehler` est vide ;
- aucun `cron.job` n'appelle uebernahme_, kvs_ ou kv_spiegel ;
- miroirs allumés en prod, entre autres : fuhrpark, wa, erinner, psaq, verf, material, rechnreg, warueck, notifstatus, personalakte, lnanfragen ;
- `read_from` : notifications = tables ; ln, antraege, notation, personal, chat = kv.

## 2. Droits : SECURITY DEFINER et grants

Mesuré dans le monde PGlite (decor Supabase : `alter default privileges … grant all on functions to anon, authenticated, service_role`) :
- 294 fonctions (264 kvs_, 30 uebernahme_). 289 sont SECURITY DEFINER, et toutes ont `search_path = public, pg_temp`.
- **Les 294 ont pour ACL `postgres` et `service_role` seulement.** Aucune n'est exécutable par anon ni par authenticated.
- Les points d'entrée vivants : le déclencheur `trg_95_kv_spiegel` / `_weg` sur app_state, avec `kv_spiegel_trg` (DEFINER, sans grant) qui choisit la fonction dans `kv_spiegel_quellen` (121 lignes, aucune fonction manquante).
- Fonctions hors préfixe qui appellent une kvs_ : `dokument_setzen` (authenticated, INVOKER), `dokumente_fiches_folgen` (authenticated, gardée, déjà vue au 2e tour), `mitarbeiter_planbar_setzen` (service_role), les autres sans grant.

**Aucun SECURITY DEFINER appelable sans garde.** La faute de droit trouvée vient d'une table miroir (A3-a3-sql-01), pas d'une fonction.

## 3. FAUTES

(rempli au fil des vérifications)

## 4. Vu, juste

## 5. Pas lu, ou pas vérifié, et pourquoi
