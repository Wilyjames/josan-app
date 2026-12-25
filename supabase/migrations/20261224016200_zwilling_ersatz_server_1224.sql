-- =============================================================================
-- 20261224016200_zwilling_ersatz_server_1224 · ZWILLING-SMART-3 (24.12.2026 ; oui de COORD à 23:04 ; plan : prets/SMART3-OHNE-BUERO-PLAN-1224.md, lot 1)
-- L'ERSATZ SANS BUREAU OUVERT, À BLANC : la fonction de bord « zwilling-ersatz » juge chaque ordre « Ersatz über die Ersatzkette einplanen » du niveau 4
-- à la fin de son délai, avec les règles de l'app, et note « j'aurais écrit » ou « non, parce que … ».
-- ELLE N'ÉCRIT JAMAIS DANS LE PLAN, ne touche aucun ordre (zwilling_auftraege n'est que lue), n'envoie aucun message.
-- CLÉ : zwilling:ersatz_server_1224 (éteinte). AUS : le tic rend « aus » sans rien lire d'autre, sans rien écrire.
-- AUCUN SECRET ICI : « zwilling_ersatz_secret » vit au Vault, l'adresse dans zwilling_ersatz_uhr.edge_url ; les deux sont posés par la coordination.
--  ① zwilling_ersatz_probe : une ligne par ordre jugé (aucun nom, aucune case : l'ordre, le verdict, une raison d'une liste fermée, des durées).
--  ② zwilling_ersatz_nehmen / _speichern : les ordres dont le délai finit dans deux minutes au plus, ou est déjà fini ; cinq à la fois ; deux essais au plus.
--  ③ zwilling_ersatz_ticken : chaque minute ; aucun ordre à juger : aucun appel. ④ zwilling_ersatz_tor : la porte HMAC.
--  ⑤ zwilling_ersatz_vergleich : ce que le serveur aurait fait, à côté de ce que l'app a fait. Des nombres et des numéros d'ordre.
-- INVERSE : supabase/rollback/20261224016200_zwilling_ersatz_server_1224_inverse.sql · BANC : src/__tests__/zwilling-nacht-1224/ersatz-server-pglite.test.js
-- =============================================================================
create table if not exists public.zwilling_ersatz_probe (
  auftrag_id   uuid primary key references public.zwilling_auftraege (id) on delete cascade,
  urteil       text check (urteil in ('eingesetzt', 'nicht')),
  grund        text check (grund is null or grund ~ '^[a-z_]{1,40}$'),
  marke        uuid,
  genommen_bis timestamptz,
  versuche     int not null default 0,
  lese_ms      int,
  rechen_ms    int,
  beurteilt_am timestamptz
);
create table if not exists public.zwilling_ersatz_uhr (
  id             int primary key check (id = 1),
  edge_url       text check (edge_url is null or edge_url ~ '^https://[a-z0-9]{20}\.supabase\.co/functions/v1/zwilling-ersatz$'),
  letzter_aufruf timestamptz,
  letzter_grund  text
);
insert into public.zwilling_ersatz_uhr (id) values (1) on conflict (id) do nothing;
create table if not exists public.zwilling_ersatz_verbraucht (sig_sha text primary key, am timestamptz not null default now());
alter table public.zwilling_ersatz_probe enable row level security;
alter table public.zwilling_ersatz_uhr enable row level security;
alter table public.zwilling_ersatz_verbraucht enable row level security;
revoke all on public.zwilling_ersatz_probe, public.zwilling_ersatz_uhr, public.zwilling_ersatz_verbraucht from public, anon, authenticated, service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
    ('zwilling_ersatz_probe', 'system', '24.12 (20261224016200) : was der Server bei einem Ersatz geschrieben hätte (ohne Namen).', null, 0),
    ('zwilling_ersatz_uhr', 'system', '24.12 (20261224016200) : Adresse und letzter Aufruf der Ersatz-Uhr (eine Zeile).', null, 0),
    ('zwilling_ersatz_verbraucht', 'system', '24.12 (20261224016200) : verbrauchte Signaturen der Ersatz-Uhr, 10 Minuten.', null, 0)
  on conflict (tabelle) do nothing;
end $kl$;

create or replace function public.zwilling_ersatz_server_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'zwilling:ersatz_server_1224' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.zwilling_ersatz_server_an() from public, anon, authenticated, service_role;

-- ② ---------------------------------------------------------------------------
-- à juger : au niveau 4, pas retenu par un Stopp, délai fini ou presque ; jugé AVANT que l'app n'écrive, pour comparer le même plan
create or replace function public.zwilling_ersatz_offen(p_jetzt timestamptz)
returns setof uuid language sql stable security definer set search_path = '' as $$
  select a.id from public.zwilling_auftraege a left join public.zwilling_ersatz_probe p on p.auftrag_id = a.id
   where a.status in ('einspruch_frist', 'faellig') and a.geste = 'pl.app.ersatzKette.ersatzSchichtUebernehmen' and a.stufe = 4
     and a.gehalten_am is null and a.einspruch_bis <= p_jetzt + interval '2 minutes'
     and (p.auftrag_id is null or (p.urteil is null and p.versuche < 2 and coalesce(p.genommen_bis, '-infinity') <= p_jetzt))
   order by a.einspruch_bis limit 5;
$$;
revoke all on function public.zwilling_ersatz_offen(timestamptz) from public, anon, authenticated, service_role;

create or replace function public.zwilling_ersatz_nehmen()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_marke uuid := gen_random_uuid(); v_bis timestamptz := clock_timestamp() + interval '55 seconds';
begin
  if not public.zwilling_ersatz_server_an() then return jsonb_build_object('grund', 'aus'); end if;
  perform 1 from public.zwilling_ersatz_uhr where id = 1 for update;   -- deux appels en même temps : l'un après l'autre
  insert into public.zwilling_ersatz_probe as p (auftrag_id, marke, genommen_bis, versuche)
  select o, v_marke, v_bis, 1 from public.zwilling_ersatz_offen(clock_timestamp()) o
  on conflict (auftrag_id) do update set marke = excluded.marke, genommen_bis = excluded.genommen_bis, versuche = p.versuche + 1;
  return jsonb_build_object('marke', v_marke, 'auftraege', coalesce((
    select jsonb_agg(jsonb_build_object('id', a.id, 'entwurf', a.entwurf, 'stopp', public.zwilling_stopp_haelt(a),
             'monat_zu', coalesce((select public.lohnmonat_geschlossen(to_char(w.monday + (a.entwurf ->> 'tag')::int, 'YYYY-MM')) from public.plan_wochen w
                                    where w.tag = a.entwurf ->> 'weekTag' and w.deleted_at is null and (a.entwurf ->> 'tag') ~ '^[0-6]$' limit 1), false)) order by a.einspruch_bis)
      from public.zwilling_ersatz_probe p join public.zwilling_auftraege a on a.id = p.auftrag_id where p.marke = v_marke), '[]'::jsonb));
end;
$$;

create or replace function public.zwilling_ersatz_speichern(p_marke uuid, p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  n int;
begin
  if not public.zwilling_ersatz_server_an() then return jsonb_build_object('gespeichert', 0, 'grund', 'aus'); end if;
  update public.zwilling_ersatz_probe z set beurteilt_am = clock_timestamp(), marke = null, genommen_bis = null, lese_ms = x.lese_ms, rechen_ms = x.rechen_ms,
         -- l'app a été plus vite : elle a déjà changé le plan, le verdict ne se compare plus
         urteil = case when a.status in ('einspruch_frist', 'faellig') then x.urteil else 'nicht' end, grund = case when a.status in ('einspruch_frist', 'faellig') then x.grund else 'zu_spaet' end
    from (select (t ->> 'id')::uuid id, t ->> 'urteil' urteil, case when t ->> 'urteil' = 'nicht' then case when coalesce(t ->> 'grund', '') ~ '^[a-z_]{1,40}$' then t ->> 'grund' else 'unbekannt' end end grund,
                 greatest(0, least(600000, coalesce((t ->> 'lese_ms')::int, 0))) lese_ms, greatest(0, least(600000, coalesce((t ->> 'rechen_ms')::int, 0))) rechen_ms
            from jsonb_array_elements(case when jsonb_typeof(p) = 'array' then p else '[]'::jsonb end) t where t ->> 'urteil' in ('eingesetzt', 'nicht')) x
    join public.zwilling_auftraege a on a.id = x.id
   where z.auftrag_id = x.id and z.marke = p_marke;
  get diagnostics n = row_count;
  return jsonb_build_object('gespeichert', n);
end;
$$;

-- ③ ---------------------------------------------------------------------------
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

-- ④ ---------------------------------------------------------------------------
create or replace function public.zwilling_ersatz_tor(p_zeit text, p_sig text)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_geheim text; v_jetzt bigint := floor(extract(epoch from now()))::bigint; v_n int;
begin
  if coalesce(p_zeit, '') !~ '^[0-9]{10}$' or coalesce(p_sig, '') !~ '^[0-9a-f]{64}$' then return false; end if;
  if p_zeit::bigint < v_jetzt - 120 or p_zeit::bigint > v_jetzt + 30 or to_regclass('vault.decrypted_secrets') is null then return false; end if;
  execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = $1' into v_geheim using 'zwilling_ersatz_secret';
  if v_geheim is null or encode(extensions.hmac(p_zeit, v_geheim, 'sha256'), 'hex') <> p_sig then return false; end if;
  delete from public.zwilling_ersatz_verbraucht where am < now() - interval '10 minutes';
  insert into public.zwilling_ersatz_verbraucht (sig_sha) values (encode(extensions.digest(p_sig, 'sha256'), 'hex')) on conflict (sig_sha) do nothing;
  get diagnostics v_n = row_count;
  return v_n = 1;
end;
$$;

-- ⑤ ---------------------------------------------------------------------------
-- « gleich » : serveur et app du même avis. « wartet » : aucun bureau n'a encore pris l'ordre. « entfallen » : Einspruch, ou verdict trop tard.
create or replace function public.zwilling_ersatz_vergleich()
returns jsonb language sql stable security definer set search_path = '' as $$
  with z as (
    select a.id, p.urteil, p.grund, a.status, a.einspruch_bis, a.ausgefuehrt_am, p.lese_ms, p.rechen_ms,
           case when p.grund = 'zu_spaet' or a.status in ('einspruch', 'abgelehnt', 'verworfen') then 'entfallen'
                when a.status in ('einspruch_frist', 'faellig') then 'wartet'
                when (p.urteil = 'eingesetzt') = (a.status in ('ausgefuehrt', 'rueckgaengig')) then 'gleich' else 'anders' end stand
      from public.zwilling_ersatz_probe p join public.zwilling_auftraege a on a.id = p.auftrag_id where p.urteil is not null)
  select jsonb_build_object('beurteilt', (select count(*) from z), 'gleich', (select count(*) from z where stand = 'gleich'), 'wartet', (select count(*) from z where stand = 'wartet'), 'entfallen', (select count(*) from z where stand = 'entfallen'),
    'anders', coalesce((select jsonb_agg(jsonb_build_object('auftrag', id, 'server', urteil, 'grund', grund, 'app', status)) from z where stand = 'anders'), '[]'::jsonb),
    'ohne_antwort', (select count(*) from public.zwilling_ersatz_probe p where p.urteil is null and p.versuche >= 2), 'gruende', coalesce((select jsonb_object_agg(g, n) from (select coalesce(grund, 'eingesetzt') g, count(*) n from z group by 1) x), '{}'::jsonb),
    'app_nach_minuten_max', (select round(max(extract(epoch from ausgefuehrt_am - einspruch_bis) / 60)) from z where ausgefuehrt_am is not null),
    'ms', jsonb_build_object('lesen_max', (select max(lese_ms) from z), 'rechnen_max', (select max(rechen_ms) from z)));
$$;

revoke all on function public.zwilling_ersatz_ticken() from public, anon, authenticated, service_role;
revoke all on function public.zwilling_ersatz_nehmen(), public.zwilling_ersatz_speichern(uuid, jsonb), public.zwilling_ersatz_tor(text, text), public.zwilling_ersatz_vergleich() from public, anon, authenticated;
grant execute on function public.zwilling_ersatz_nehmen(), public.zwilling_ersatz_speichern(uuid, jsonb), public.zwilling_ersatz_tor(text, text), public.zwilling_ersatz_vergleich() to service_role;

do $$
begin
  if to_regclass('cron.job') is null then raise notice 'pg_cron absent — job "zwilling-ersatz" à planifier au staging/prod.'; return; end if;
  if exists (select 1 from cron.job where jobname = 'zwilling-ersatz') then perform cron.unschedule('zwilling-ersatz'); end if;
  perform cron.schedule('zwilling-ersatz', '* * * * *', $job$ select public.zwilling_ersatz_ticken() $job$);
end $$;
