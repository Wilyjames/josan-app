# Complément « Pour A » — `josan-deutsch_zuerst.md` (fiche sur `m2/smart-ja2-1112`)

Contrôle des fiches d'interrupteurs M2, 12.11.2026, M2.t-urgent. Ce fichier COMPLÈTE la fiche `docs/schalter/josan-deutsch_zuerst.md` de la tête `m2/smart-ja2-1112` sans la modifier (pas de conflit) ; le banc `src/__tests__/schalter-fiches-1112/` lit les deux ensemble. Le propriétaire de la fiche peut le recopier dedans.

Clé `app_config.read_from["josan.deutsch_zuerst"]`, valeur lue par le code : **`"ein"`**.

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'josan.deutsch_zuerst' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
```
EIN :
```sql
update public.app_config set value = value || '{"josan.deutsch_zuerst": "ein"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'josan.deutsch_zuerst' where key = 'read_from';
```
Contrôle staging : après EIN, poser à Josan une question en allemand → la réponse du manuel allemand d'abord ; une autre langue → inchangé ; AUS → la suite d'avant.

Droit retiré : aucun droit retiré (ordre des réponses seulement).
