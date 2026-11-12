# Complément « Pour A » — `smart-kette-kompass.md` (fiche sur `m2/smart-f3-1112`)

Contrôle des fiches d'interrupteurs M2, 12.11.2026, M2.t-urgent. Ce fichier COMPLÈTE la fiche `docs/schalter/smart-kette-kompass.md` de la tête `m2/smart-f3-1112` sans la modifier (pas de conflit) ; le banc `src/__tests__/schalter-fiches-1112/` lit les deux ensemble. Le propriétaire de la fiche peut le recopier dedans.

**FAUTE dans la fiche** : `app_state.value` est du TEXTE ; `jsonb_array_length(value)` échoue (« function jsonb_array_length(text) does not exist »), en prod comme ici. Comptage corrigé (lecture seule) :
```sql
select jsonb_array_length(case when value ~ '^\s*\[' then value::jsonb else '[]'::jsonb end) as ketten_gesamt,
       (select count(*) from jsonb_array_elements(case when value ~ '^\s*\[' then value::jsonb else '[]'::jsonb end) k
         where k->'abgebrochen' is null or k->'abgebrochen' = 'null'::jsonb) as nicht_abgebrochen
  from public.app_state where key = 'state:ketten';
select coalesce((select value ->> 'smart.kette_kompass' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
```

Contrôle staging : après EIN, la Lage montre « Ketten » ; ouvrir une chaîne → la prévisualisation, rien ne démarre ; AUS → la Lage d'avant.
