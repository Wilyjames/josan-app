# Complément « Pour A » — `smart-vorschau-kette.md` (fiche sur `m2/smart-f3-1112`)

Contrôle des fiches d'interrupteurs M2, 12.11.2026, M2.t-urgent. Ce fichier COMPLÈTE la fiche `docs/schalter/smart-vorschau-kette.md` de la tête `m2/smart-f3-1112` sans la modifier (pas de conflit) ; le banc `src/__tests__/schalter-fiches-1112/` lit les deux ensemble. Le propriétaire de la fiche peut le recopier dedans.

**FAUTE dans la fiche** : même faute (`jsonb_array_elements(value)` sur du texte). Comptage corrigé :
```sql
select count(*) filter (where k->>'kette' like 'erneuerung_%' or k->>'kette' = 'ersatz_schichten') as frist_ketten,
       count(*) as ketten_gesamt
  from public.app_state a, jsonb_array_elements(case when a.value ~ '^\s*\[' then a.value::jsonb else '[]'::jsonb end) k
 where a.key = 'state:ketten';
select coalesce((select value ->> 'smart.vorschau_kette' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
```

**À noter** : sur `m2/smart-f3-1112`, aucune ligne de code ne LIT `smart.vorschau_kette` (seulement un commentaire de Lage.jsx) : la lecture dépend du patch lib de CH7. **Pas prête à allumer** tant que ce patch n'est pas posé.

Contrôle staging : après EIN (et le patch CH7), la Lage montre « Fristen, die eine Kette brauchen » ; un clic ouvre la prévisualisation, rien ne démarre ; AUS → la Lage d'avant.
