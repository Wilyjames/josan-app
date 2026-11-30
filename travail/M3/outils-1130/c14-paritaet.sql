begin transaction read only;
with m as (select value::jsonb v from public.app_state where key = 'state:material'),
     w as (select coalesce(jsonb_agg(s.value::jsonb), '[]'::jsonb) v from public.app_state s
            where s.key in (select 'plan:week:' || (x #>> '{}') from public.app_state i, jsonb_array_elements(i.value::jsonb) x where i.key = 'plan:index')),
     sd as (select value::jsonb -> 'mitarbeiter' v from public.app_state where key = 'app:stammdaten'),
     soll as (select o_quelle from m, w, sd, public._mat_rg_soll(m.v, w.v, sd.v, now(), public._mat_rg_dispo_ruht(now())))
select (select count(*) from soll) n_soll, (select count(distinct o_quelle) from soll) n_soll_ids,
       (select count(*) from soll where o_quelle not in (select quelle_id from public.notifications where typ = 'material_rueckgabe_faellig' and zurueckgezogen_am is null)) nur_server,
       (select count(distinct n.quelle_id) from public.notifications n where n.typ = 'material_rueckgabe_faellig' and n.zurueckgezogen_am is null and n.quelle_id not in (select o_quelle from soll)) nur_browser,
       (select count(*) from public.notifications where typ = 'material_rueckgabe_faellig' and zurueckgezogen_am is null) actives,
       (select uebernommen::text from public.waechter_uhr where id=1) uebernommen;
rollback;
