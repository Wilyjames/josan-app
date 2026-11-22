-- n°1011 (a) — prod, lecture seule, 14 jours, nombres seuls (aucun nom, aucun id).
-- Übertragen en mode « ueberschreiben » qui a posé des personnes ET retiré quelqu'un d'autre de la case
-- (details.entfernt = liste non vide ; details.geloescht = nombre).
begin transaction read only;
select to_char(date_trunc('week', am), 'IYYY-"KW"IW') semaine,
       count(*)                                                            as uebertragen_ueberschreiben,
       count(*) filter (where (payload->'details'->>'personen')::int > 0)  as avec_personnes,
       count(*) filter (where (payload->'details'->>'personen')::int > 0
                          and jsonb_typeof(payload->'details'->'entfernt') = 'array'
                          and jsonb_array_length(payload->'details'->'entfernt') > 0) as avec_personnes_et_autre_retiree,
       coalesce(sum((payload->'details'->>'geloescht')::int) filter (where (payload->'details'->>'personen')::int > 0), 0) as cases_ecrasees
from public.event_log
where aktion = 'aenderung_uebertragen' and payload->'details'->>'modus' = 'ueberschreiben'
  and am > now() - interval '14 days'
group by 1 order by 1;
rollback;
