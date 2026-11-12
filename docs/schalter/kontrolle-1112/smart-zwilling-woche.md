# Complément « Pour A » — `smart-zwilling-woche.md` (fiche sur `m2/smart-f3-1112`)

Contrôle des fiches d'interrupteurs M2, 12.11.2026, M2.t-urgent. Ce fichier COMPLÈTE la fiche `docs/schalter/smart-zwilling-woche.md` de la tête `m2/smart-f3-1112` sans la modifier (pas de conflit) ; le banc `src/__tests__/schalter-fiches-1112/` lit les deux ensemble. Le propriétaire de la fiche peut le recopier dedans.

**FAUTE dans la fiche** : `jsonb_array_elements(value)` sur du texte. Comptage corrigé :
```sql
select coalesce((select value ->> 'smart.zwilling_woche' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) as wochen from public.app_state a,
       jsonb_array_elements(case when a.value ~ '^\s*\[' then a.value::jsonb else '[]'::jsonb end) w
 where a.key = 'state:weeks';
```

Contrôle staging : après EIN, « Was wäre, wenn … » depuis la Herkunft ouvre la simulation de la semaine, rien n'est écrit ; AUS → le Wochenplan d'avant.
