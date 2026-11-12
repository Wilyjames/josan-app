# Interrupteur `read_from["app_state:stempel"] = "server"` (M2.s-realtime, S-RT-01/02/03)

11.11.2026. Migration `20261111426000_s_rt_app_state_stempel_server.sql`.
Banc : `src/__tests__/m2-s-realtime/app-state-stempel-pglite.test.js` (16 tests).
État : **AUS partout** (aucune entrée). La migration posée seule ne change rien (banc « PARITÉ »).

## Ce que l'interrupteur change
Un déclencheur `trg_99z_app_state_stempel` (BEFORE INSERT/UPDATE, le dernier) sur `app_state` :
- la valeur change et la version n'a pas monté → `version = ancienne + 1` ;
- la version ne recule jamais ;
- `updated_at` = heure du serveur pour toute session avec JWT (navigateur, fonction edge) ;
  sans JWT (migration, tâche) : seulement quand la valeur ou la version change.

Il ne refuse aucune écriture. Aucun droit ne change. Aucun calcul de paie ne change.
Effet voulu : un poste qui écrit sur une version périmée voit `0 ligne` (la collision que le client sait
déjà traiter : relecture, rejeu) au lieu d'écraser l'autre sans bruit ; `app_state_signal` porte la version
qui a monté ; `aenderungenSeit` (`updated_at > seit`) ne dépend plus de l'horloge des téléphones.

## Pourquoi AUS d'abord
Le client fait encore des écritures sans version (`src/supabase.js` : `upsert` des clés « à part »).
Avec l'interrupteur, ces écritures font monter la version : les autres postes relisent. C'est le but,
mais c'est un changement de comportement de la table centrale : A le bascule après preuve en staging.

## Allumer
```sql
update public.app_config set value = value || '{"app_state:stempel": "server"}'::jsonb where key = 'read_from';
select public.app_state_stempel_modus();   -- attendu : server
```
Ordre : migration staging → migration prod → interrupteur staging → observation → interrupteur prod.

## Observer (lecture seule, en comptages)
- `kv_kollision_zaehler` par jour : une hausse brève est attendue (les écritures périmées deviennent visibles).
- event_log `ausstand_nachsenden_abgebrochen` avec `grund = kollision` : ne doit pas monter durablement.
- `select count(*) from app_state a join app_state_signal s using (key) where s.version is distinct from a.version` : 0.

## Retour
```sql
update public.app_config set value = value - 'app_state:stempel' where key = 'read_from';
select public.app_state_stempel_modus();   -- attendu : client
```
Immédiat, sans deploy. Les versions déjà montées restent (elles ne gênent rien).

## Limites connues
- Une clé supprimée puis recréée repart à la version donnée par l'insertion (pas de mémoire de l'ancienne version).
- Un saut de version vers le haut reste accepté (seul le recul est corrigé).
- Banc `hygiene-base/c-eventlog` ⑤ : `app_state` passe de 72 à 73 déclencheurs (à mettre à jour par le lot L avec sa migration).


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Clé `app_config.read_from["app_state:stempel"]`, valeur lue par le code : **`"server"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'app_state:stempel' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) as kv_zeilen,
       count(*) filter (where updated_at > now() + interval '5 minutes') as zeit_in_der_zukunft
  from public.app_state;
```
EIN :
```sql
update public.app_config set value = value || '{"app_state:stempel": "server"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'app_state:stempel' where key = 'read_from';
```
Contrôle staging : avant EIN, écrire une clé avec une version qui ne monte pas → la version reste ; après EIN → elle monte de 1 et `updated_at` = heure du serveur ; une écriture normale de l'app passe.

Droit retiré : aucun droit retiré ; le serveur corrige `version` / `updated_at` (une écriture périmée devient visible : `kv_kollision_zaehler` peut monter brièvement).
