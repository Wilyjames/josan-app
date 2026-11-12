# Interrupteur `material:miete_menge_spalte` — la Buchhaltung Mietmaterial montre la Menge (P064-03)

12.11.2026, M2.fautes-app. Client seul, aucune migration. Code : `src/modules/material/mieteMengeSpalte.js`,
`src/modules/material/components/MaterialMiete.jsx` (table de la section Buchhaltung).
Bancs : `src/__tests__/preuves-1111/p064-03-buchhaltung-menge-schalter.test.js` (EIN/AUS) ;
`p064-03-buchhaltung-ohne-menge.rouge.test.js` reste rouge (cellule Menge) tant que c'est AUS.

## Ce que fait l'interrupteur
- AUS (défaut) : la table d'aujourd'hui.
- EIN (`"an"`) : une colonne « Menge » entre « Bezeichnung » et « Vermieter » (même nombre que le CSV, virgule
  allemande, 1 si vide). Le prix est écrit « je Stück » et le coût compte les pièces : la ligne se recompte enfin.
Aucune donnée, aucun droit ne change. Colonne neuve à l'écran → livrée AUS.

## Compter avant (LECTURE SEULE)
```sql
-- locations à plus d'une pièce (celles dont la ligne ne se recompte pas aujourd'hui)
select count(*) from public.app_state a, jsonb_array_elements(coalesce(a.value::jsonb->'miete','[]'::jsonb)) x
 where a.key = 'state:material' and (x->>'menge') ~ '^[0-9]+(\.[0-9]+)?$' and (x->>'menge')::numeric > 1;
```

## Allumer
```sql
update public.app_config set value = value || '{"material:miete_menge_spalte": "an"}'::jsonb where key = 'read_from';
```

## Retour
```sql
update public.app_config set value = value - 'material:miete_menge_spalte' where key = 'read_from';
```
