# Interrupteur · read_from["fuhrpark:fahrzeug_notiz_eng"] — la note libre et l'objet KV d'un véhicule ne se lisent plus en REST direct

M1.a3-sql, A3-a3-sql-01 (audit 3, 13.11.2026). Migration `20261113432910_a3_fahrzeug_notiz_eng.sql`. **Standard AUS** (clé absente). Seul le coordinateur bascule : staging d'abord, puis prod.

## Pourquoi
- La policy `fahrzeuge_select` vaut `using (true)` pour tout compte connecté (20260717200000:299). C'était voulu pour la liste des véhicules (Kraftstoff-Anfrage).
- Depuis le miroir `kvs_fuhrpark_fahrzeuge` (allumé en prod), la table porte aussi `notiz` (note libre) et `daten` (l'objet KV entier du véhicule).
- Le KV, lui, refuse `state:fuhrpark` aux comptes sans droit Fuhrpark.
- Prod (13.11, lecture M1) : `notiz` remplie pour 46 véhicules sur 48.

## Porte AN
- Revoke SELECT de la table `fahrzeuge` à public, anon, authenticated.
- Puis GRANT SELECT de **toutes les colonnes sauf `notiz` et `daten`** à authenticated.
- Les écritures, les policies et les lignes ne changent pas.

Les lecteurs réels de la table restent intacts :
- `src/modules/kraftstoff/repository.js:2580` lit id, kennzeichen, typ, verbrauch_l_100km, status, aktueller_mitarbeiter_id, tuev_bis ;
- les fonctions SECURITY DEFINER `kvl_zeilen`, `kvl_quelle_sql` et `d5_schreib_zeile_gleich` lisent `daten` avec les droits de leur propriétaire ;
- les policies de `fahrzeug_dokumente` et `fahrzeug_versicherungen` lisent `aktueller_mitarbeiter_id`, qui reste accordé.

La bascule se fait comme les autres (on écrit read_from). Le déclencheur `trg_95_a3_fahrzeug_notiz_schalter` (AFTER, clé read_from) n'agit que si CET interrupteur change d'état. À la pose, l'état courant est appliqué une fois : AUS, donc rien ne bouge.

## Qui perd quoi à AN (monde de la matrice RLS, droits de PRODUCTION, 19 comptes)
- **Tous les comptes connectés** perdent la lecture REST DIRECTE de `fahrzeuge.notiz` et `fahrzeuge.daten` (42501 si la colonne est demandée). Aucun écran ne fait cette lecture : grep de src/ et de supabase/functions, seuls `kraftstoff/repository.js:2580` (sans notiz) et l'upsert d'écriture de `fuhrpark/repository.js:1619`.
- **Ceux qui perdent une donnée qu'ils n'avaient pas le droit de voir** (ils ne lisent pas `state:fuhrpark` au KV) : unterkunft, statistiker, projektmanager, material, lnb, ma (Mitarbeiter), inaktiv (compte désactivé), ohne (compte sans profil).
- **Ceux qui gardent la note par le KV** (`state:fuhrpark` lisible) : master, chefin, teamleiter, einsatzleiter, fahrgemeinschaft, lohn, kraftstoff, fuhrpark, verwaltung, qm.
- **Personne ne perd la liste** (id, kennzeichen, typ, verbrauch, status, conducteur, tuev_bis, name, adac…).
- anon : rien avant, rien après.

Banc rouge→vert : `src/__tests__/audit3-1113/a3-sql/a3-sql-01-fahrzeuge-notiz-pglite.rouge.test.js`. Preuve par profil : `src/__tests__/audit3-1113/a3-sql/a3-sql-01-preuve-profils-pglite.test.js`. Ce banc recalcule la liste ci-dessus et échoue si elle s'écarte de cette fiche.

## Avant de basculer (staging, puis prod), en lecture seule
```sql
select relacl::text from pg_class where oid = 'public.fahrzeuge'::regclass;
select count(*) filter (where coalesce(notiz,'') <> '') notiz_remplie, count(*) total from public.fahrzeuge;
```
Contrôle à l'écran (local seulement) : une Kraftstoff-Anfrage d'un Mitarbeiter montre toujours la liste des véhicules et l'avertissement TÜV.

## Basculer / retour
```sql
update public.app_config set value = value || '{"fuhrpark:fahrzeug_notiz_eng":"an"}'::jsonb where key = 'read_from' returning value->>'fuhrpark:fahrzeug_notiz_eng' as v;   -- AN
update public.app_config set value = value - 'fuhrpark:fahrzeug_notiz_eng' where key = 'read_from';                                                                       -- retour : grant select on fahrzeuge to authenticated
```
Sonde après chaque geste : `relacl` de fahrzeuge. Valeur attendue à AN : plus de `authenticated=r` au niveau de la table ; les colonnes se lisent dans `information_schema.column_privileges`. Valeur attendue au retour : `authenticated=arwd/postgres`, comme avant.
