## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)

Clé `read_from["planung:woche_archivieren"]`, valeur exacte `"an"` (lecteur réel : la greffe `/* 20261112431170 */`
dans `plan_woche_schreiben_monat_vorher` ou `plan_woche_schreiben`, migration 20261112431170). Même clé que l'archivage
T21 (402100) : l'allumer allume les deux. Prête seulement si 402100 ET 431170 sont posées.

Contrôle staging, avant puis après EIN (lecture seule) :
```sql
select (select value ->> 'planung:woche_archivieren' from public.app_config where key = 'read_from') as schalter,
       (select count(*) from pg_proc p where p.proname in ('plan_woche_schreiben', 'plan_woche_schreiben_monat_vorher')
          and position('/* 20261112431170' in pg_get_functiondef(p.oid)) > 0)                       as greffe_posee,
       (select count(*) from public.plan_wochen where deleted_at is not null)                      as semaines_archivees,
       (select count(*) from public.plan_wochen where deleted_at is not null and updated_at > deleted_at) as ecrites_apres_archivage;
```
Lecture : `greffe_posee` ≥ 1 avant d'allumer ; après EIN, `ecrites_apres_archivage` ne doit plus monter.
Droit retiré : écrire dans une semaine archivée (il faut d'abord la restaurer par la corbeille). Aucun autre droit ne change.
