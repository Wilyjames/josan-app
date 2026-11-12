# Complément « Pour A » — `josan-ma_heute.md` (fiche sur `m2/smart-ja9-1112`)

Contrôle des fiches d'interrupteurs M2, 12.11.2026, M2.t-urgent. Ce fichier COMPLÈTE la fiche `docs/schalter/josan-ma_heute.md` de la tête `m2/smart-ja9-1112` sans la modifier (pas de conflit) ; le banc `src/__tests__/schalter-fiches-1112/` lit les deux ensemble. Le propriétaire de la fiche peut le recopier dedans.

Clé `app_config.read_from["josan.ma_heute"]`, valeur lue par le code : **`"ein"`**.

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'josan.ma_heute' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) filter (where role = 'mitarbeiter' and aktiv is not false) as mitarbeiter_aktiv from public.profiles;
```
EIN :
```sql
update public.app_config set value = value || '{"josan.ma_heute": "ein"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'josan.ma_heute' where key = 'read_from';
```
Contrôle staging : après EIN, un compte Mitarbeiter ouvre « Heute » → Josan parle le premier, quatre exemples, le vers du jour ; AUS → l'onglet d'avant.

Droit retiré : aucun droit retiré ; le Mitarbeiter lit son propre plan (déjà lisible).
