# Interrupteur `unterkunft:leere_eingabe_1123` — appelées à vide, `belegen` et `zahlungErfassen` refusent par leur nom (n°606, d3-05)

- Où : `app_config.read_from["unterkunft:leere_eingabe_1123"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS.
- Lecture : `ukLeereEingabeAn()` (`src/modules/unterkunft/repository.js`, `=== true`, try/catch). Client seul, aucune migration, rien sur la paie ; aucune écriture de plus (c'est un refus).

## Constat
`unterkunftRepository.belegen(id, undefined)` et `zahlungErfassen(id, undefined)` tombent sur un TypeError de déstructuration (« Cannot destructure property 'maId' / 'monat' of 'undefined' ») au lieu du refus que la porte a écrit pour ce cas.

## AUS (défaut)
Le comportement d'avant, octet pour octet : le même TypeError.

## AN
La charge absente vaut `{}` : la porte rend son refus écrit, « Beginn (von) ist Pflicht. » / « Monat ist Pflicht. ». Rien n'est écrit au magasin.

## Hors de cette clé
`verwaltungRepository.urlaubSpeichern` (même défaut d'origine, d3-05) : Urlaub, OUI de M3 requis — constat seul.

## Allumer / revenir
```sql
update public.app_config set value = value || '{"unterkunft:leere_eingabe_1123": "an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'unterkunft:leere_eingabe_1123' where key = 'read_from';
```

Banc : `src/__tests__/lauf4/nuit-1123/d3-05-uk-leere-eingabe.test.js`.
