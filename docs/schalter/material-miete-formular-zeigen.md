# Interrupteur `material:miete_formular_zeigen` — le formulaire de location ouvert se montre à l'écran (P064-01)

12.11.2026, M2.fautes-app. Client seul, aucune migration, aucune donnée, aucun droit. Code :
`src/modules/material/mieteFormularZeigen.js`, câblé dans `src/modules/material/components/MaterialMiete.jsx`
(référence sur la section `material-miete-formular`, effet à l'ouverture / au changement de location éditée).
Bancs : `src/__tests__/preuves-1111/p064-01-miete-formular-zeigen.test.js` (sans navigateur, EIN/AUS + câblage).
Le banc navigateur `p064-gf-material-browser.rouge.test.js` (P064-01, m2/v13-1111) reste rouge tant que c'est AUS ;
pour le jouer EIN : semer `read_from` = {"material:miete_formular_zeigen":"an"} dans le monde PGlite, sous le lanceur-piège.

## Ce que fait l'interrupteur
- AUS (défaut) : comme aujourd'hui — « ✎ Bearbeiten » ouvre le formulaire en haut de la page, parfois hors de la fenêtre.
- EIN (`"an"`) : si le haut du formulaire n'est pas dans la fenêtre, la page y défile (bloc « start »). Déjà visible : rien ne bouge.

## Compter avant (LECTURE SEULE)
```sql
-- locations ouvertes (cartes avec « Bearbeiten »)
select count(*) from public.app_state a, jsonb_array_elements(coalesce(a.value::jsonb->'miete','[]'::jsonb)) x
 where a.key = 'state:material' and coalesce(x->>'archiv','') = '';
```
## Allumer
```sql
update public.app_config set value = value || '{"material:miete_formular_zeigen": "an"}'::jsonb where key = 'read_from';
```
## Retour
```sql
update public.app_config set value = value - 'material:miete_formular_zeigen' where key = 'read_from';
```
