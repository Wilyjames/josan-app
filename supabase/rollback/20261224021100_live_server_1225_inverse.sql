-- INVERSE von 20261224021100 · geschriebene Zeilen bleiben ; verlauf_schreiben wie vorher. Noch einmal ausführbar.
do $$ declare t text; begin
  foreach t in array array['notifications', 'zwilling_auftraege', 'papierkorb_verfallen', 'sicherungen'] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop trigger if exists trg_95_live_zaehlen on public.%I', t); execute format('drop trigger if exists trg_96_live_server on public.%I', t);
  end loop;
end $$;
drop trigger if exists trg_95_live_zaehlen_neu on public.zwilling_auftraege;
drop trigger if exists trg_96_live_server_neu on public.zwilling_auftraege;
drop trigger if exists trg_96_live_server_begleit on public.event_log;
drop function if exists public.live_server_zaehlen();
drop function if exists public.live_server_schreiben();
drop function if exists public.verlauf_begleitzeile();
create or replace function public.verlauf_schreiben(p_aktion text, p_domaene text default 'app', p_akteur_name text default null, p_rolle text default null, p_ref text default null,
  p_vorher text default null, p_nachher text default null, p_grund text default null, p_datei_ids uuid[] default null, p_details jsonb default null, p_demo boolean default false, p_idempotenz_key text default null)
returns bigint language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare v_id bigint;
begin
  if p_idempotenz_key is not null then
    insert into public.event_idempotenz (idempotenz_key)
    values (p_idempotenz_key)
    on conflict do nothing;
    if not found then return null; end if;
  end if;

  insert into public.event_log
    (typ, domaene, aktion, akteur, akteur_name, rolle, ref_text,
     vorher, nachher, grund, datei_ids, payload, demo, idempotenz_key)
  values
    (coalesce(p_domaene, 'app') || '.' || p_aktion, p_domaene, p_aktion,
     auth.uid(), p_akteur_name, coalesce(p_rolle, public.jwt_rolle()), p_ref,
     p_vorher, p_nachher, p_grund, p_datei_ids, p_details, coalesce(p_demo, false),
     p_idempotenz_key)
  returning id into v_id;
  return v_id;
end $$;
drop function if exists public.live_1225_an();
