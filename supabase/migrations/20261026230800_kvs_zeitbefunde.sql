-- =============================================================================
-- PLAN KV, ÉTAPE 11b — state:zeitbefunde → zeitbefunde (un Befund par ligne)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 26.10.2026) : state:zeitbefunde = 76 Ko,
-- 171 Befunds indexés par « s:<sid>|p:<personne> », 443 versions depuis le
-- 22.10. La table zeitbefunde existe depuis le 29.09 (20260929011000, classe
-- betrieb, quelle_key state:zeitbefunde, clé unique befund_schluessel de la
-- même forme) et porte 0 ligne.
--
-- CE QUI CHANGE.
--  · zeitbefunde reçoit `daten` (l'entrée entière : `quellen`, `ts`… restent
--    lisibles) et `kv_version`.
--  · Colonnes alimentées : befund_schluessel (la clé du KV), ma_schluessel
--    (sa partie « p: », la règle de 20260929011000), sid, tag,
--    ma_id / ma_name (person.maId / person.name), woche_tag / tag_idx /
--    block_idx / pos_idx (ort.weekTag / d / bi / pi), klaerung_ref,
--    korrekturen. Les colonnes de présence, d'Ist-Zeit et de Durchführung NE
--    SONT PAS déduites ici : leur source dans `quellen` n'est pas mesurée
--    champ par champ, et une déduction fausse serait pire qu'une colonne vide.
--  · Une entrée qui viole une contrainte de la table (forme de la clé, tag_idx
--    hors 0..6, ni sid ni tag) est notée dans kv_spiegel_fehler.
--  · Ce que le KV ne porte plus quitte la table — seulement les lignes posées
--    par le miroir (`daten` non nul).
--
-- ROLLBACK :
--   drop trigger if exists trg_95_kvs_zeitbefunde on public.app_state;
--   drop trigger if exists trg_95_kvs_zeitbefunde_weg on public.app_state;
--   delete from public.kv_spiegel_quellen where domaene = 'zeitbefunde';
--   drop function if exists public.kvs_zeitbefunde_paritaet();
--   drop function if exists public.kvs_zeitbefunde(text, text, bigint, text);
--   drop function if exists public.kv_datum(text);
--   delete from public.zeitbefunde where daten is not null;
--   alter table public.zeitbefunde drop column if exists daten, drop column if exists kv_version;
-- =============================================================================

alter table public.zeitbefunde add column if not exists daten jsonb;
alter table public.zeitbefunde add column if not exists kv_version bigint;

create or replace function public.kv_datum(p text)
returns date
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  if p is null or p !~ '^\d{4}-\d{2}-\d{2}' then return null; end if;
  return left(p, 10)::date;
exception when others then
  return null;
end;
$$;

create or replace function public.kvs_zeitbefunde(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r        record;
  e        jsonb;
  v_int    constant text := '^-?\d+$';
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  for r in select * from public.kv_aenderungen(p_alt, p_neu, 'objekt') loop
    if r.weg then
      delete from public.zeitbefunde
       where befund_schluessel = r.eintrag_id and daten is not null
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      if jsonb_typeof(e) <> 'object' then
        raise exception 'Befund qui n''est pas un objet' using errcode = '22023';
      end if;
      insert into public.zeitbefunde as t
        (befund_schluessel, ma_schluessel, sid, tag, ma_id, ma_name, woche_tag, tag_idx, block_idx, pos_idx,
         klaerung_ref, korrekturen, daten, kv_version, updated_at)
      values
        (r.eintrag_id, substring(r.eintrag_id from '\|p:(.+)$'), e ->> 'sid', public.kv_datum(e ->> 'tag'),
         e #>> '{person,maId}', e #>> '{person,name}', e #>> '{ort,weekTag}',
         case when (e #>> '{ort,d}') ~ v_int then (e #>> '{ort,d}')::int end,
         case when (e #>> '{ort,bi}') ~ v_int then (e #>> '{ort,bi}')::int end,
         case when (e #>> '{ort,pi}') ~ v_int then (e #>> '{ort,pi}')::int end,
         e ->> 'klaerungRef', nullif(e -> 'korrekturen', 'null'), e, p_version, now())
      on conflict (befund_schluessel) do update set
        ma_schluessel = excluded.ma_schluessel, sid = excluded.sid, tag = excluded.tag, ma_id = excluded.ma_id, ma_name = excluded.ma_name,
        woche_tag = excluded.woche_tag, tag_idx = excluded.tag_idx, block_idx = excluded.block_idx,
        pos_idx = excluded.pos_idx, klaerung_ref = excluded.klaerung_ref, korrekturen = excluded.korrekturen,
        daten = excluded.daten, kv_version = excluded.kv_version, updated_at = now()
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('zeitbefunde', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_alt is null then
    delete from public.zeitbefunde t
     where t.daten is not null and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv_eintraege(p_neu, 'objekt') n where n.eintrag_id = t.befund_schluessel);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_zeitbefunde(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_zeitbefunde_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select e.eintrag_id, e.daten
      from public.app_state a, public.kv_eintraege(a.value, 'objekt') e
     where a.key = 'state:zeitbefunde' and public.kv_lesbar(a.value, 'objekt')
  ), t as (select befund_schluessel, daten from public.zeitbefunde where daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:zeitbefunde' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.befund_schluessel = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.befund_schluessel)),
    'abweichend', (select count(*) from kv join t on t.befund_schluessel = kv.eintrag_id where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'zeitbefunde' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_zeitbefunde_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('zeitbefunde', 'state:zeitbefunde', false, 'kvs_zeitbefunde', 'kvs_zeitbefunde_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

drop trigger if exists trg_95_kvs_zeitbefunde on public.app_state;
create trigger trg_95_kvs_zeitbefunde
  after insert or update on public.app_state
  for each row when (new.key = 'state:zeitbefunde')
  execute function public.kv_spiegel_trg('zeitbefunde');
drop trigger if exists trg_95_kvs_zeitbefunde_weg on public.app_state;
create trigger trg_95_kvs_zeitbefunde_weg
  after delete on public.app_state
  for each row when (old.key = 'state:zeitbefunde')
  execute function public.kv_spiegel_trg('zeitbefunde');

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'zeitbefunde') then
    alter publication supabase_realtime add table public.zeitbefunde;
  end if;
end $$;
