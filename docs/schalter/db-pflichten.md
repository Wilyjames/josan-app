# Interrupteur · `read_from["db:pflichten"] = "an"` — exigences Deutsche Bahn (T38), d'abord R9

M2.t-serveur, 12.11.2026. **Standard AUS** (absent ou toute autre valeur : l'app d'aujourd'hui à l'identique). Seul A bascule : staging d'abord, puis prod sur décision.

## R9 — aucune facture sans LN accepté qui la couvre (DB M2 « Nur vertragskonforme Leistungen abrechnen »)
Interrupteur EIN : `rechnungRepository.bestaetigen` et `zeitraumZuordnen` refusent de rattacher une facture à un Baustellenkasten (`<semaine>|<bloc>`) qui n'a aucun LN accepté dans `state:ln`. Accepté = `geprueft`, `whatsapp` ou `excel`, la liste existante `LN_AKZEPTIERT_ST`. Pour un lot, c'est le lot entier ou rien.
Message : « Keine Rechnung ohne akzeptierten Leistungsnachweis (R9) : <Kästen> ». Code `R9_OHNE_LN`. Rien n'est écrit.
Module : `src/modules/ln/rechnungLnPflicht.js`. Banc : `src/__tests__/m2-t38/t38-r9-rechnung-ohne-ln.test.js`.

## Limites connues (v1)
- La couverture se juge par Kasten (au moins un LN accepté), pas jour par jour.
- Les LN dérivés du plan et signés dans l'app (`unterschrieben`, rangés dans la Dokumentenablage et non dans `state:ln`) ne comptent pas encore.
- Garde côté client seulement. Une garde serveur (déclencheur sur `state:rechnungzuordnung`) est un lot suivant, avec migration demandée à A.mig.
- R10 (journal chaîné) et R16 (auditeur limité dans le temps) : pas encore faits.

## Avant de basculer : comptage EN LECTURE SEULE pour A (staging)
Rattachements confirmés dont le Kasten n'a aucun LN accepté. Ce sont ceux qu'EIN aurait refusés. Il doit valoir 0, ou chaque cas doit être expliqué :
```sql
with z as (select k, v from public.app_state a, jsonb_each(a.value) e(k, v) where a.key = 'state:rechnungzuordnung'),
     l as (select k, v from public.app_state a, jsonb_each(a.value) e(k, v) where a.key = 'state:ln')
select count(*) as ohne_ln from z
where (z.v ->> 'bestaetigt')::boolean is true
  and not exists (select 1 from l where l.k like z.k || '|%' and l.v ->> 'st' in ('geprueft', 'whatsapp', 'excel'));
```

## Basculer / retour
```sql
update public.app_config set value = value || '{"db:pflichten":"an"}'::jsonb where key = 'read_from';   -- EIN
update public.app_config set value = value - 'db:pflichten' where key = 'read_from';                   -- retour (cache client : 5 min)
```
