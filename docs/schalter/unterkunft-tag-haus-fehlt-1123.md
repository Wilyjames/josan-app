# Interrupteur `unterkunft:tag_haus_fehlt_1123` — `tagSetzen` refuse une maison introuvable (n°606, d3-04)

- Où : `app_config.read_from["unterkunft:tag_haus_fehlt_1123"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS.
- Lecture : `ukTagHausFehltAn()` (`src/modules/unterkunft/repository.js`, `=== true`, try/catch). Client seul, aucune migration, rien sur la paie ; aucune écriture de plus (c'est un refus).

## Constat
`unterkunftRepository.tagSetzen({ …, unterkunftId })` avec un id qui ne désigne aucune maison rend `[]` en silence : le geste a l'air fait, aucune cloche ne part, rien n'est posé.

## AUS (défaut)
Le comportement d'avant, octet pour octet : `[]`.

## AN
Un `unterkunftId` non vide et introuvable est refusé : « Unterkunft nicht gefunden. » (la phrase de la maison), rien n'est écrit, pas de ligne « tag_gesetzt ». Sans maison (`unterkunftId` vide : le jour se retire), rien ne change. Le refus vient après le verrou de mois existant, inchangé.

## Hors de cette clé
Les autres rouges de l'ancien banc d3-04 sont des citations de numéros de ligne (`notifications/repository.js`) et un instrument (`kontrollen.mjs`, clé du jeu de données au lieu de l'id) : empreintes, pas l'app.

## Allumer / revenir
```sql
update public.app_config set value = value || '{"unterkunft:tag_haus_fehlt_1123": "an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'unterkunft:tag_haus_fehlt_1123' where key = 'read_from';
```

Banc : `src/__tests__/lauf4/nuit-1123/d3-04-uk-tag-haus-fehlt.test.js`.
