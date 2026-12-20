# Interrupteur `anschlaege:erstellt_spur_1123` — la publication d'un Aushang dit ce qu'elle publie (n°606, d3-09)

- Où : `app_config.read_from["anschlaege:erstellt_spur_1123"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS.
- Lecture : `erstelltSpurAn()` (`src/modules/anschlaege/repository.js`, `=== true`, try/catch). Client seul, aucune migration, rien sur la paie.

## Constat
`anschlaegeRepository.erstellen` écrit sa ligne `anschlag_erstellt`, mais sans `nachher` (ce qui a été publié) et sans dire si une Lesebestätigung est réclamée à la maison. Les sœurs `aendern` et `loeschen` portent leur avant/après.

## AUS (défaut)
La ligne d'avant, octet pour octet : `details: { titel, zielgruppe, gueltigBis }`, pas de `nachher`.

## AN
- `nachher` = le titre publié ;
- `details.lesebestaetigungFaellig` = `istGueltig(anschlag)` (un Aushang déjà échu ne réclame rien, comme `offeneLeser`).

## Allumer / revenir
```sql
update public.app_config set value = value || '{"anschlaege:erstellt_spur_1123": "an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'anschlaege:erstellt_spur_1123' where key = 'read_from';
```

Banc : `src/__tests__/lauf4/nuit-1123/d3-09-anschlag-spur.test.js`.
