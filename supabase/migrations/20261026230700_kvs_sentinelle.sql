-- =============================================================================
-- PLAN KV, ÉTAPE 11a — state:sentinelle → sentinelle_konstate (un constat par ligne)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 26.10.2026) : state:sentinelle = 38 Ko,
-- { konstate: [ 200 constats { am, art, schluessel, was } ] }, 861 versions
-- depuis le 22.10 ; le KV oublie au-delà de 200. La table sentinelle_konstate
-- existe depuis le 12.09 (20260912230000 : « la borne des 200 constats
-- disparaît », RLS verlauf.select) et porte 0 ligne.
--
-- LE MIROIR EST APPEND-ONLY : un constat est un fait daté. Ce que le KV oublie
-- (rotation à 200) RESTE en table ; rien n'est jamais supprimé. Identité d'un
-- constat : source_key = 'kv:' || art || '|' || schluessel || '|' || am (la
-- règle de dédoublonnage de la table). Un `art` hors de l'énumération
-- sentinelle_art est noté dans kv_spiegel_fehler.
--
-- ROLLBACK :
--   drop trigger if exists trg_95_kvs_sentinelle on public.app_state;
--   delete from public.kv_spiegel_quellen where domaene = 'sentinelle';
--   drop function if exists public.kvs_sentinelle_paritaet();
--   drop function if exists public.kvs_sentinelle(text, text, bigint, text);
--   delete from public.sentinelle_konstate where source_key like 'kv:%';   -- les seules lignes du miroir
-- =============================================================================

create or replace function public.kvs_sentinelle(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  e        jsonb;
  v_neu    jsonb;
  v_alt    jsonb;
  v_sk     text;
  v_schr   int := 0;
  v_fehler int := 0;
begin
  if p_neu is null then return jsonb_build_object('geschrieben', 0, 'fehler', 0); end if;
  v_neu := p_neu::jsonb -> 'konstate';
  if jsonb_typeof(v_neu) is distinct from 'array' then
    raise exception 'state:sentinelle sans liste konstate' using errcode = '22023';
  end if;
  v_alt := case when p_alt is not null and public.kv_lesbar(p_alt, 'objekt') then p_alt::jsonb -> 'konstate' end;
  for e in
    select x from jsonb_array_elements(v_neu) x
    except
    select y from jsonb_array_elements(case when jsonb_typeof(v_alt) = 'array' then v_alt else '[]' end) y
  loop
    if jsonb_typeof(e) <> 'object' then continue; end if;
    v_sk := 'kv:' || coalesce(e ->> 'art', '') || '|' || coalesce(e ->> 'schluessel', '') || '|' || coalesce(e ->> 'am', '');
    begin
      insert into public.sentinelle_konstate (art, schluessel, am, was, details, source_key)
      values ((e ->> 'art')::public.sentinelle_art, coalesce(e ->> 'schluessel', ''),
              coalesce(public.kv_ts(e ->> 'am'), now()), e ->> 'was',
              nullif(e - 'art' - 'schluessel' - 'am' - 'was', '{}'::jsonb), v_sk)
      on conflict (source_key) do nothing;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('sentinelle', p_key, p_version, left(md5(v_sk), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  return jsonb_build_object('geschrieben', v_schr, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_sentinelle(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_sentinelle_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select 'kv:' || coalesce(e ->> 'art', '') || '|' || coalesce(e ->> 'schluessel', '') || '|' || coalesce(e ->> 'am', '') sk
      from public.app_state a, jsonb_array_elements(a.value::jsonb -> 'konstate') e
     where a.key = 'state:sentinelle' and public.kv_lesbar(a.value, 'objekt')
       and jsonb_typeof(a.value::jsonb -> 'konstate') = 'array'
  ), t as (select source_key from public.sentinelle_konstate where source_key like 'kv:%')
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:sentinelle' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.source_key = kv.sk)),
    'ueberzaehlig_historie', (select count(*) from t where not exists (select 1 from kv where kv.sk = t.source_key)),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'sentinelle' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_sentinelle_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('sentinelle', 'state:sentinelle', false, 'kvs_sentinelle', 'kvs_sentinelle_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

drop trigger if exists trg_95_kvs_sentinelle on public.app_state;
create trigger trg_95_kvs_sentinelle
  after insert or update on public.app_state
  for each row when (new.key = 'state:sentinelle')
  execute function public.kv_spiegel_trg('sentinelle');

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'sentinelle_konstate') then
    alter publication supabase_realtime add table public.sentinelle_konstate;
  end if;
end $$;
