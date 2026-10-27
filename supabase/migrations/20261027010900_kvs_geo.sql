-- =============================================================================
-- PLAN KV, LOT 4 — geo:*, geoadr:*, route:* → geo_cache (une ligne par clé)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : 45 clés geo:<empreinte>
-- ({ lat, lon }), 2 clés geoadr:<empreinte> (l'adresse résolue : strasse,
-- hausnummer, plz, ort, punkt…), 3 clés route:<empreinte> (un nombre : la
-- distance). Une clé = UNE entité ; le KV n'en porte pas d'autre forme.
-- La table geo_cache existe depuis le 17.07 (20260717000002 : key text
-- primaire, value jsonb) et porte 0 ligne ; aucun écrivain de l'application,
-- un seul déclencheur (trg_90_updated_at).
--
-- CE QUI CHANGE.
--  · geo_cache reçoit `kv_version` ; key = la clé KV entière (« geo:… »,
--    « geoadr:… », « route:… »), value = la valeur entière : la table est la
--    copie exacte, rien à interpréter, rien à perdre.
--  · trois domaines de miroir, un par préfixe (geo, geoadr, route) : le
--    backfill parcourt le préfixe d'un domaine ; une seule fonction de miroir.
--  · POURQUOI PAS distanz_matrix pour route:* : la clé KV est une empreinte
--    (md5) des deux adresses ; (art, von, nach) ne s'en déduit pas.
--  · une clé effacée, ou posée à JSON null, retire sa ligne ; le miroir ne
--    retire QUE les lignes qu'il a posées (kv_version non NULL).
-- Éteint par défaut (app_config.kv_spiegel.geo|geoadr|route). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene in ('geo', 'geoadr', 'route');
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_geo_paritaet();
--   drop function if exists public.kvs_geoadr_paritaet();
--   drop function if exists public.kvs_route_paritaet();
--   drop function if exists public.kvs_geo_cache_paritaet(text, text);
--   drop function if exists public.kvs_geo_cache(text, text, bigint, text);
--   alter table public.geo_cache drop column if exists kv_version;
-- =============================================================================

alter table public.geo_cache add column if not exists kv_version bigint;

create or replace function public.kvs_geo_cache(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v jsonb;
  n int;
begin
  v := case when p_neu is null then null else p_neu::jsonb end;
  if v is null or jsonb_typeof(v) = 'null' then
    delete from public.geo_cache
     where key = p_key and kv_version is not null and kv_version <= coalesce(p_version, 0);
    get diagnostics n = row_count;
    return jsonb_build_object('geschrieben', 0, 'entfernt', n);
  end if;
  insert into public.geo_cache as t (key, value, kv_version)
  values (p_key, v, p_version)
  on conflict (key) do update set value = excluded.value, kv_version = excluded.kv_version
  where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
    and t.value is distinct from excluded.value;
  get diagnostics n = row_count;
  return jsonb_build_object('geschrieben', n, 'entfernt', 0);
end;
$$;
revoke all on function public.kvs_geo_cache(text, text, bigint, text) from public, anon, authenticated;

-- Une valeur KV est-elle du JSON ? (Le miroir l'exige ; la parité compte.)
create or replace function public.kv_lesbar_json(p_text text)
returns boolean
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  if p_text is null then return false; end if;
  perform p_text::jsonb;
  return true;
exception when others then
  return false;
end;
$$;
revoke all on function public.kv_lesbar_json(text) from public, anon, authenticated;

create or replace function public.kvs_geo_cache_paritaet(p_domaene text, p_praefix text)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select a.key, a.value::jsonb as v
      from public.app_state a
     where left(a.key, length(p_praefix)) = p_praefix
       and public.kv_lesbar_json(a.value) and jsonb_typeof(a.value::jsonb) <> 'null'
  ), t as (
    select key, value from public.geo_cache
     where left(key, length(p_praefix)) = p_praefix and kv_version is not null
  )
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a
                  where left(a.key, length(p_praefix)) = p_praefix and not public.kv_lesbar_json(a.value)),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.geo_cache g
                       where left(g.key, length(p_praefix)) = p_praefix and g.kv_version is null),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.key = kv.key)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.key = t.key)),
    'abweichend', (select count(*) from kv join t on t.key = kv.key where t.value is distinct from kv.v),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = p_domaene and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_geo_cache_paritaet(text, text) from public, anon, authenticated;

create or replace function public.kvs_geo_paritaet() returns jsonb language sql stable security definer
set search_path = public, pg_temp as $$ select public.kvs_geo_cache_paritaet('geo', 'geo:') $$;
create or replace function public.kvs_geoadr_paritaet() returns jsonb language sql stable security definer
set search_path = public, pg_temp as $$ select public.kvs_geo_cache_paritaet('geoadr', 'geoadr:') $$;
create or replace function public.kvs_route_paritaet() returns jsonb language sql stable security definer
set search_path = public, pg_temp as $$ select public.kvs_geo_cache_paritaet('route', 'route:') $$;
revoke all on function public.kvs_geo_paritaet() from public, anon, authenticated;
revoke all on function public.kvs_geoadr_paritaet() from public, anon, authenticated;
revoke all on function public.kvs_route_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('geo', 'geo:', true, 'kvs_geo_cache', 'kvs_geo_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('geoadr', 'geoadr:', true, 'kvs_geo_cache', 'kvs_geoadr_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('route', 'route:', true, 'kvs_geo_cache', 'kvs_route_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();
