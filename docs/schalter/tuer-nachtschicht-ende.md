# Interrupteur `tuer_nachtschicht_ende` — une Nachtschicht se juge aussi au jour où elle finit (P026-1)

Fiche écrite le 12.11.2026 par M2.fautes-app (le code est en prod depuis le 11.11, sans fiche). Client seul, aucune
migration. Code : `src/modules/einsatzsteuerung/logic.js` (`darfEingeplantWerden`, `NACHTSCHICHT_ENDE_SCHALTER`,
`nachtEndeAn`) ; App.jsx:7870 passe déjà `bis` (le lendemain d'une Schicht qui passe minuit, `ueberMitternacht`).
Bancs : `src/modules/einsatzsteuerung/__tests__/p026-1-nachtschicht-papiere-am-endtag.test.js` (EIN/AUS par
`kontext.nachtEnde`), `src/__tests__/u-prep1-1111/p026-1.test.js` (part App.jsx). Le banc de parcours
`p026-nachtschicht-nachweis-ablauf.rouge.test.js` (m2/v06-1111) passe au vert 4/4 avec l'interrupteur EIN (vérifié
le 12.11 sur la prod 33a @bcf6e6d236) et reste rouge tant que c'est AUS.

## Ce que fait l'interrupteur
- AUS (défaut) : la porte juge les papiers au seul jour où la Schicht COMMENCE. Une Nacht « Fr 22:00 → Sa 06:00 »
  passe avec un Pflicht-Nachweis échu le samedi.
- EIN (`"an"`) : la porte juge aussi le jour de fin ; la Nacht est refusée avec le motif nommé
  (« Testschein Pflicht (abgelaufen · …) »). La Nacht reste RANGÉE au jour où elle commence (Wortlaut 455).
Change QUI EST PLANIFIABLE → livré AUS, décision du propriétaire.

## Compter avant (LECTURE SEULE)
```sql
-- Pflicht-Nachweise qui échoient dans les 14 prochains jours (ceux qu'une Nacht pourrait enjamber)
select count(*) from public.app_state a, jsonb_array_elements(coalesce(a.value::jsonb->'maDokumente','[]'::jsonb)) d
 where a.key = 'state:verwaltung' and d->>'deletedAt' is null
   and (d->>'ablaufAm') ~ '^\d{4}-\d{2}-\d{2}$'
   and (d->>'ablaufAm')::date between current_date and current_date + 14;
```
(`maDokumente` vit dans `state:verwaltung`, VERWALTUNG_KEY de src/modules/verwaltung/repository.js:321.)

## Allumer
```sql
update public.app_config set value = value || '{"tuer_nachtschicht_ende": "an"}'::jsonb where key = 'read_from';
```
## Retour
```sql
update public.app_config set value = value - 'tuer_nachtschicht_ende' where key = 'read_from';
```
