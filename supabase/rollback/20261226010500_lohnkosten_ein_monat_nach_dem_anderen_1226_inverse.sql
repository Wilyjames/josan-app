-- Zurück zu 20261224009200 / 009300 : vier Monate je Tick, keine Pause nach einem Fehler. Keine Summe wird berührt.
drop trigger if exists lohnkosten_server_gelungen on public.lohnkosten_server_monate;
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
       or (m.gerechnet_am <= p_jetzt - interval '10 minutes' and (m.stand_plan is distinct from public.lohnkosten_server_stand_plan(s.monat) or public.lohnkosten_server_fremd(s.monat, m.gerechnet_am)))
       or (m.gerechnet_am <= p_jetzt - (case when s.nah then interval '10 minutes' else interval '6 hours' end) and m.stand_quellen is distinct from s.q))
   order by s.nah desc, s.fern, s.monat
$$;
create or replace function public.lohnkosten_server_ticken()
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  u public.lohnkosten_server_uhr; v_url text; v_schluessel text; v_monat text; n int := 0; v_grund text;
begin
  select * into u from public.lohnkosten_server_uhr where id = 1 for update skip locked;
  if not found then return 'laeuft'; end if;
  v_url := u.edge_url;
  if v_url is null and to_regclass('public.tagesbericht_netz_uhr') is not null then
    execute 'select regexp_replace(edge_url, ''/netz-vorschlaege$'', ''/lohnkosten-rechnen'') from public.tagesbericht_netz_uhr where id = 1' into v_url;
  end if;
  if v_url is null then v_grund := 'url_fehlt';
  elsif to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then v_grund := 'pg_net_fehlt';
  else
    if to_regclass('vault.decrypted_secrets') is not null then
      execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = any ($1) order by array_position($1, s.name) limit 1' into v_schluessel
        using array['lohnkosten_rechnen_schluessel', 'netz_vorschlaege_schluessel']::text[];
    end if;
    if v_schluessel is null then v_grund := 'schluessel_fehlt'; end if;
  end if;
  if v_grund is null then
    for v_monat in select f from public.lohnkosten_server_faellig() f limit 4 loop   -- vier je Tick : ein ganzes Jahr in einer Viertelstunde
      insert into public.lohnkosten_server_monate (monat, aufgerufen_am) values (v_monat, now()) on conflict (monat) do update set aufgerufen_am = now();
      execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
        using v_url, jsonb_build_object('monat', v_monat), jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_schluessel), 120000;
      n := n + 1;
    end loop;
    v_grund := case when n = 0 then 'nichts' else 'aufgerufen' end;
  end if;
  update public.lohnkosten_server_uhr set letzter_tick = now(), letzter_grund = v_grund where id = 1;
  return v_grund;
end $$;
drop function if exists public.lohnkosten_server_weiter(), public.lohnkosten_server_gelungen(), public.lohnkosten_server_stand_versuch(text, boolean), public.lohnkosten_server_nah(text, timestamptz), public.lohnkosten_server_pause(int);
alter table public.lohnkosten_server_monate drop column if exists versuche, drop column if exists stand_versuch, drop column if exists naechster_versuch;
