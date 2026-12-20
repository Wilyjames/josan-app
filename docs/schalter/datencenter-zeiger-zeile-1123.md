# Interrupteur `datencenter:zeiger_zeile_1123` — la ligne d'une proposition porte son Zeiger (n°606, d3-22)

- Où : `app_config.read_from["datencenter:zeiger_zeile_1123"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS.
- Lecture : `zeigerZeileAn()` (`src/modules/datencenter/components/DatencenterSituationen.jsx`, `=== true`, try/catch). Client seul, aucune migration, rien sur la paie.

## Constat
Datencenter, propositions (`.dc-zeile`) : la ligne ne porte que `key={v.zeiger.id}`, qui n'arrive pas dans le DOM. Les boutons `datencenter.vorschlag.bestaetigen` / `.verwerfen` sont jumeaux d'une ligne à l'autre : avec deux propositions, rien ne dit lequel vise laquelle (l'id `wurzel>ziel>rolle` n'est pas reconstructible depuis le texte affiché).

## AUS (défaut)
Le rendu d'avant, octet pour octet (React n'émet pas un attribut `undefined`).

## AN
La ligne porte `data-zeiger={v.zeiger.id}` : l'id entier, celui que reçoivent `vorschlagBestaetigen` / `vorschlagVerwerfen`.

## Allumer / revenir
```sql
update public.app_config set value = value || '{"datencenter:zeiger_zeile_1123": "an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'datencenter:zeiger_zeile_1123' where key = 'read_from';
```

Banc : `src/__tests__/lauf4/nuit-1123/d3-22-dc-zeiger-zeile.test.js`.
