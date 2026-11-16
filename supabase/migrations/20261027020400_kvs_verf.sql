-- =============================================================================
-- PLAN KV, LOT 5 — state:verf → ma_verfuegbarkeit (une ligne par homme et par jour)
-- =============================================================================
-- FORME (lue dans le code et la reprise du 12.09 ; mesure Production non
-- refaite dans cette session) : state:verf = { <maId> : { "YYYY-MM-DD" :
-- 'ja' | 'nein' } } — la disponibilité déclarée. Inventaire du 27.10 : 94
-- écritures (avec les congés).
-- La table ma_verfuegbarkeit existe depuis le 12.09 (20260912210000, clé
-- primaire (mitarbeiter_id, tag)) et porte 0 ligne ; aucun déclencheur,
-- aucun écrivain de l'application.
--
-- CE QUI CHANGE.
--  · ma_verfuegbarkeit reçoit source_key (« state:verf|<maId>|<jour> »,
--    unique), `daten` (la valeur) et `kv_version` ; mitarbeiter_id =
--    ma_von_source(maId), comme la reprise (uebernahme_verf_wa_psaq_showroom).
--  · un homme sans fiche, un jour illisible, une valeur hors 'ja'/'nein' ne se
--    placent pas : notés dans kv_spiegel_fehler (la parité les compte en
--    `fehlt`). La fiche arrive par le miroir stammdaten (étape 8).
--  · le miroir n'efface QUE ses lignes.
-- Éteint par défaut (app_config.kv_spiegel.verf). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'verf';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_verf_paritaet();
--   drop function if exists public.kvs_verf(text, text, bigint, text);
--   drop index if exists public.ma_verfuegbarkeit_source_key_idx;
--   alter table public.ma_verfuegbarkeit drop column if exists source_key, drop column if exists daten,
--     drop column if exists kv_version;
-- =============================================================================

alter table public.ma_verfuegbarkeit add column if not exists source_key text;
alter table public.ma_verfuegbarkeit add column if not exists daten jsonb;
alter table public.ma_verfuegbarkeit add column if not exists kv_version bigint;
create unique index if not exists ma_verfuegbarkeit_source_key_idx on public.ma_verfuegbarkeit (source_key);

create or replace function public.kvs_verf(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": [], "form": "objekt2"}]';
  r        record;
  e        jsonb;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  for r in
    with a as materialized (select * from public.kv4_teile(p_alt, c_spec)),
         n as materialized (select * from public.kv4_teile(p_neu, c_spec))
    select n.eintrag_id, n.daten, false as weg
      from n left join a on a.eintrag_id = n.eintrag_id
     where a.daten is distinct from n.daten
    union all
    select a.eintrag_id, null::jsonb, true
      from a where not exists (select 1 from n where n.eintrag_id = a.eintrag_id)
  loop
    if r.weg then
      delete from public.ma_verfuegbarkeit
       where source_key = 'state:verf|' || r.eintrag_id and daten is not null
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.ma_verfuegbarkeit as t
        (mitarbeiter_id, tag, wert, gesetzt_am, source_key, daten, kv_version)
      values
        (public.ma_von_source(split_part(r.eintrag_id, '|', 1)),
         case when split_part(r.eintrag_id, '|', 2) ~ '^\d{4}-\d{2}-\d{2}$' then split_part(r.eintrag_id, '|', 2)::date end,
         (e #>> '{}')::public.verfuegbarkeit_wert, now(), 'state:verf|' || r.eintrag_id, e, p_version)
      on conflict (mitarbeiter_id, tag) do update set
        wert = excluded.wert, gesetzt_am = now(), source_key = excluded.source_key, daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('verf', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.ma_verfuegbarkeit t
     where left(t.source_key, 11) = 'state:verf|' and t.daten is not null
       and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where 'state:verf|' || n.eintrag_id = t.source_key);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_verf(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_verf_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": [], "form": "objekt2"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:verf'),
  kv as (
    select 'state:verf|' || e.eintrag_id as sk, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select source_key as sk, daten from public.ma_verfuegbarkeit
            where left(source_key, 11) = 'state:verf|' and daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, s.spec)), 0) from q, s),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.ma_verfuegbarkeit x
                       where x.daten is null or left(coalesce(x.source_key, ''), 11) <> 'state:verf|'),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.sk = kv.sk)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.sk = t.sk)),
    'abweichend', (select count(*) from kv join t on t.sk = kv.sk where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'verf' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_verf_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('verf', 'state:verf', false, 'kvs_verf', 'kvs_verf_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();
