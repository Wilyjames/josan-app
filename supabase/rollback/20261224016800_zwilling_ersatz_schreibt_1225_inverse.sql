-- INVERSE de 20261224016800_zwilling_ersatz_schreibt_1225 (jamais joué d'office). Ce que le serveur a inscrit reste au plan et se reprend par « Rückgängig » ; l'horloge redevient celle de 20261224016200.
create or replace function public.zwilling_ersatz_ticken()
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  u public.zwilling_ersatz_uhr; v_geheim text; v_zeit text; v_grund text;
begin
  if not public.zwilling_ersatz_server_an() then return 'aus'; end if;
  if not exists (select 1 from public.zwilling_ersatz_offen(now())) then return 'nichts_zu_tun'; end if;
  select * into u from public.zwilling_ersatz_uhr where id = 1;
  if to_regclass('vault.decrypted_secrets') is not null then
    execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = $1' into v_geheim using 'zwilling_ersatz_secret';
  end if;
  v_grund := case when u.edge_url is null then 'url_fehlt' when to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then 'pg_net_fehlt' when v_geheim is null then 'geheimnis_fehlt' end;
  if v_grund is null then
    v_zeit := floor(extract(epoch from now()))::bigint::text;
    execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
      using u.edge_url, '{}'::jsonb, jsonb_build_object('Content-Type', 'application/json', 'x-uhr-zeit', v_zeit, 'x-uhr-sig', encode(extensions.hmac(v_zeit, v_geheim, 'sha256'), 'hex')), 50000;
    v_grund := 'aufgerufen';
  end if;
  update public.zwilling_ersatz_uhr set letzter_aufruf = case when v_grund = 'aufgerufen' then now() else letzter_aufruf end, letzter_grund = v_grund where id = 1;
  return v_grund;
end;
$$;
revoke all on function public.zwilling_ersatz_ticken() from public, anon, authenticated, service_role;
drop function if exists public.zwilling_ersatz_loslassen(uuid, uuid);
drop function if exists public.zwilling_ersatz_ablehnen(uuid, uuid, text, text);
drop function if exists public.zwilling_ersatz_schreiben(uuid, uuid, jsonb);
drop function if exists public.zwilling_ersatz_meiner(uuid, uuid);
drop function if exists public.zwilling_ersatz_reifen();
drop function if exists public.zwilling_ersatz_reif(timestamptz);
drop function if exists public.zwilling_ersatz_schreibt_an();
drop table if exists public.zwilling_ersatz_schreibt;
do $$ begin if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'zwilling_ersatz_schreibt'; end if; end $$;
