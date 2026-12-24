-- Retour de 20261224009300 : faellig de 009200, sans la porte des retenues ni la règle du champ. Le taux saisi reste dans les Stammdaten.
create or replace function public.lohnkosten_server_faellig(p_jetzt timestamptz default now())
returns setof text language sql stable security definer set search_path = '' as $$
  with h as (select (p_jetzt at time zone 'Europe/Berlin')::date as heute, public.lohnkosten_server_stand_quellen() as q),
  s as (select x as monat, x >= to_char(h.heute - interval '1 month', 'YYYY-MM') and x <= to_char(h.heute, 'YYYY-MM') as nah,
               abs(extract(epoch from ((x || '-15')::date - h.heute) * interval '1 day')) as fern, h.heute, h.q
          from h, public.lohnkosten_server_monate_soll((p_jetzt at time zone 'Europe/Berlin')::date) x)
  select s.monat from s left join public.lohnkosten_server_monate m on m.monat = s.monat
   where (m.aufgerufen_am is null or m.aufgerufen_am <= p_jetzt - interval '10 minutes')
     and (m.gerechnet_am is null
       or (m.gerechnet_am at time zone 'Europe/Berlin')::date < s.heute
       or (m.gerechnet_am <= p_jetzt - interval '10 minutes' and m.stand_plan is distinct from public.lohnkosten_server_stand_plan(s.monat))
       or (m.gerechnet_am <= p_jetzt - (case when s.nah then interval '10 minutes' else interval '6 hours' end) and m.stand_quellen is distinct from s.q))
   order by s.nah desc, s.fern, s.monat
$$;
drop function if exists public.lohnkosten_server_fremd(text, timestamptz);
drop function if exists public.fuhrpark_abzuege_bestaetigt();
drop function if exists public.lohnkosten_stand();
drop function if exists public.lohnkosten_server_ohne_satz(text, int);
alter table if exists public.lohnkosten_server_monate drop column if exists ohne_satz;
do $r$ begin
  if to_regclass('public.app_state_feldprojektion') is not null then
    update public.app_state_feldprojektion set form = form #- '{teile,arbeitgeberProzent}' where grundschluessel = 'app:stammdaten';
  end if;
end $r$;
