-- =============================================================================
-- 20261224008400 · K7 (24.12.2026) — T40 ÉTAPE 6 : L'HORLOGE DU GARDIEN SERVEUR « ks-schaetz-waechter »
--  (la cloche « Kraftstoff über der Wochenschätzung »), et « le serveur a-t-il tourné ? » pour l'écran.
-- =============================================================================
-- ÉCRITE SEULEMENT : le coordinateur la pose (staging puis prod), voir docs/schalter/kraftstoff-alarm-server.md.
-- AUCUN SECRET ICI : le secret de signature vit au Vault (« ks_schaetz_waechter_secret »), l'adresse de la fonction
--  de bord dans public.ks_schaetz_waechter_uhr.edge_url ; les deux sont posés par la coordination.
-- SOUS AUS (read_from["kraftstoff:alarm_server"] ≠ "an") le tic rend « aus » sans rien écrire : poser le job n'allume rien.
--  ① public.ks_schaetz_waechter_uhr (une ligne) : adresse, dernier appel, dernier passage RÉUSSI. Aucun accès client.
--  ② public.ks_schaetz_waechter_verbraucht : une signature ne vaut qu'une fois (modèle push_dispatch_verbraucht).
--  ③ ks_schaetz_waechter_ticken() : le tic (pg_net, en-têtes x-uhr-zeit / x-uhr-sig = HMAC-SHA256). Propriétaire seul.
--  ④ ks_schaetz_waechter_tor(zeit, sig) : la porte HMAC de la fonction de bord. service_role seul.
--  ⑤ ks_schaetz_waechter_melden(ok, grund) : le compte rendu du passage. service_role seul.
--  ⑥ ks_schaetz_server_laeuft() : UN booléen, en lecture, pour l'écran (authenticated) : « an » ET un passage réussi
--     depuis moins de 2 heures. Tant qu'il n'est pas vrai, l'écran continue de poser la cloche (VerbrauchWoche.jsx).
--  ⑦ le job pg_cron « ks-schaetz-waechter », toutes les 15 minutes. Idempotent ; sans pg_cron (PGlite), un avis.
-- Aucune table existante, aucun droit existant n'est touché. Aucun DELETE de donnée métier.
-- INVERSE (JAMAIS JOUÉ D'OFFICE) : supabase/rollback/20261224008400_ks_schaetz_waechter_uhr_1224_inverse.sql.
-- BANC : src/__tests__/t40/ks-schaetz-waechter-uhr-1224-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.ks_schaetz_waechter_uhr (
  id             int primary key check (id = 1),
  edge_url       text check (edge_url is null
                   or edge_url ~ '^https://[a-z0-9]{20}\.supabase\.co/functions/v1/ks-schaetz-waechter$'),
  letzter_aufruf timestamptz,
  letzter_lauf   timestamptz,
  letzter_erfolg timestamptz,
  letzter_grund  text check (letzter_grund is null or letzter_grund ~ '^[a-z_]{1,40}$')
);
insert into public.ks_schaetz_waechter_uhr (id) values (1) on conflict (id) do nothing;
alter table public.ks_schaetz_waechter_uhr enable row level security;
revoke all on public.ks_schaetz_waechter_uhr from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
create table if not exists public.ks_schaetz_waechter_verbraucht (
  sig_sha text primary key,
  am      timestamptz not null default now()
);
alter table public.ks_schaetz_waechter_verbraucht enable row level security;
revoke all on public.ks_schaetz_waechter_verbraucht from public, anon, authenticated, service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('ks_schaetz_waechter_uhr', 'system', 'K7 24.12 (20261224008400) : Adresse und letzter Lauf des Kraftstoff-Wächters (eine Zeile).', null, 0),
  ('ks_schaetz_waechter_verbraucht', 'system', 'K7 24.12 (20261224008400) : verbrauchte Signaturen der Wächter-Uhr, 10 Minuten.', null, 0)
on conflict (tabelle) do nothing;

-- ③ ---------------------------------------------------------------------------
create or replace function public.ks_schaetz_waechter_ticken()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  u public.ks_schaetz_waechter_uhr;
  v_geheim text;
  v_zeit text;
begin
  if coalesce((select value ->> 'kraftstoff:alarm_server' from public.app_config where key = 'read_from'), '') <> 'an' then
    return 'aus';
  end if;
  select * into u from public.ks_schaetz_waechter_uhr where id = 1 for update;
  if not found then
    return 'uhr_fehlt';
  end if;
  -- un seul appel en vol
  if u.letzter_aufruf is not null and u.letzter_aufruf > now() - interval '5 minutes'
     and (u.letzter_lauf is null or u.letzter_lauf < u.letzter_aufruf) then
    return 'laeuft';
  end if;
  if u.edge_url is null then
    update public.ks_schaetz_waechter_uhr set letzter_grund = 'url_fehlt' where id = 1;
    return 'url_fehlt';
  end if;
  if to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then
    update public.ks_schaetz_waechter_uhr set letzter_grund = 'pg_net_fehlt' where id = 1;
    return 'pg_net_fehlt';
  end if;
  if to_regclass('vault.decrypted_secrets') is not null then
    execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = $1' into v_geheim
      using 'ks_schaetz_waechter_secret';
  end if;
  if v_geheim is null then
    update public.ks_schaetz_waechter_uhr set letzter_grund = 'geheimnis_fehlt' where id = 1;
    return 'geheimnis_fehlt';
  end if;
  v_zeit := floor(extract(epoch from now()))::bigint::text;
  execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
    using u.edge_url, '{}'::jsonb,
          jsonb_build_object('Content-Type', 'application/json', 'x-uhr-zeit', v_zeit,
                             'x-uhr-sig', encode(extensions.hmac(v_zeit, v_geheim, 'sha256'), 'hex')),
          60000;
  update public.ks_schaetz_waechter_uhr set letzter_aufruf = now(), letzter_grund = 'aufgerufen' where id = 1;
  return 'aufgerufen';
end;
$$;
revoke all on function public.ks_schaetz_waechter_ticken() from public, anon, authenticated, service_role;

-- ④ ---------------------------------------------------------------------------
create or replace function public.ks_schaetz_waechter_tor(p_zeit text, p_sig text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_geheim text;
  v_jetzt bigint := floor(extract(epoch from now()))::bigint;
  v_t bigint;
  v_n int;
begin
  if coalesce(p_zeit, '') !~ '^[0-9]{10}$' or coalesce(p_sig, '') !~ '^[0-9a-f]{64}$' then
    return false;
  end if;
  v_t := p_zeit::bigint;
  if v_t < v_jetzt - 120 or v_t > v_jetzt + 30 then
    return false;
  end if;
  if to_regclass('vault.decrypted_secrets') is null then
    return false;
  end if;
  execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = $1' into v_geheim
    using 'ks_schaetz_waechter_secret';
  if v_geheim is null or encode(extensions.hmac(p_zeit, v_geheim, 'sha256'), 'hex') <> p_sig then
    return false;
  end if;
  delete from public.ks_schaetz_waechter_verbraucht where am < now() - interval '10 minutes';
  insert into public.ks_schaetz_waechter_verbraucht (sig_sha)
  values (encode(extensions.digest(p_sig, 'sha256'), 'hex'))
  on conflict (sig_sha) do nothing;
  get diagnostics v_n = row_count;
  return v_n = 1;
end;
$$;
revoke all on function public.ks_schaetz_waechter_tor(text, text) from public, anon, authenticated;
grant execute on function public.ks_schaetz_waechter_tor(text, text) to service_role;

-- ⑤ ---------------------------------------------------------------------------
create or replace function public.ks_schaetz_waechter_melden(p_ok boolean, p_grund text)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.ks_schaetz_waechter_uhr
     set letzter_lauf = now(),
         letzter_erfolg = case when p_ok then now() else letzter_erfolg end,
         letzter_grund = case when coalesce(p_grund, '') ~ '^[a-z_]{1,40}$' then p_grund else 'unbekannt' end
   where id = 1;
$$;
revoke all on function public.ks_schaetz_waechter_melden(boolean, text) from public, anon, authenticated;
grant execute on function public.ks_schaetz_waechter_melden(boolean, text) to service_role;

-- ⑥ ---------------------------------------------------------------------------
create or replace function public.ks_schaetz_server_laeuft()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value ->> 'kraftstoff:alarm_server' from public.app_config where key = 'read_from'), '') = 'an'
     and exists (select 1 from public.ks_schaetz_waechter_uhr u
                  where u.id = 1 and u.letzter_erfolg > now() - interval '2 hours');
$$;
revoke all on function public.ks_schaetz_server_laeuft() from public, anon;
grant execute on function public.ks_schaetz_server_laeuft() to authenticated, service_role;

-- ⑦ ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    if exists (select 1 from cron.job where jobname = 'ks-schaetz-waechter') then
      perform cron.unschedule('ks-schaetz-waechter');
    end if;
    perform cron.schedule('ks-schaetz-waechter', '7,22,37,52 * * * *',
      $job$ select public.ks_schaetz_waechter_ticken() $job$);
  else
    raise notice 'pg_cron absent — job "ks-schaetz-waechter" à planifier au staging/prod.';
  end if;
end $$;
