# Runbook · Schalter `smart.band_sieben` (PLAN SMART 12.11 · CH1 — la bande parle les sept dimensions)

Client : `src/modules/smart/bandSieben.js` (`bandSiebenAn`, lu par `readFromKarte`). Banc : `src/modules/smart/__tests__/band-sieben.test.js`.
Coque : PATCH `docs/smart-ch1/PATCH-CH1-App.jsx.diff` (A.chef-uniques), 3 blocs, aucun numéro de ligne décalé.
Aucune migration, aucune écriture, aucun droit ouvert ni retiré.

- AUS (défaut) : la bande « Josan denkt mit » est celle d'hier, LE MÊME objet (banc : 15 profils × 10 écrans).
  Les lectures « ketten » et « projekte » ne partent, comme hier, que sur la Lage.
- EIN : sur chaque écran (sauf la Lage et la file unique, qui portent déjà la liste), en plus des phrases du Kompass,
  du plan et des leçons, une phrase AU PLUS par dimension : Vorschau et Radar (tâches de la file qui atterrissent
  AILLEURS), Kette (une étape d'une chaîne ouverte porte ce profil), Assistent (ordres « offen »), Zwilling
  (variantes « erfasst »), Erfahrung (leçons de la semaine, hors écrans de planification). Trois phrases au plus :
  la tête de la file reste première ; « Warum ? » = la phrase d'explication ; « Später » = le report de la maison
  (une phrase revient si son compte change). Les lectures « ketten » et « projekte » partent alors sur chaque écran
  (mêmes clés de cache que la Lage).
- Profils : les quinze de bureau. Le Mitarbeiter a sa bande à lui (beifahrerMitarbeiter), non touchée.

Comptage EN LECTURE SEULE (pour A) :

```sql
select value->>'smart.band_sieben' as smart_band_sieben from public.app_config where key = 'read_from';
```

```sql
-- EIN (geste du propriétaire, par A)
update public.app_config set value = value || '{"smart.band_sieben": "ein"}'::jsonb where key = 'read_from';
-- ROLLBACK (AUS) en une ligne
update public.app_config set value = value - 'smart.band_sieben' where key = 'read_from';
```
