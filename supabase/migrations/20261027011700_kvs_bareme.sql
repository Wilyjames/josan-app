-- =============================================================================
-- PLAN KV, LOT 4 — state:bareme → bareme (une ligne par barème daté)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:bareme = 1 Ko, v3,
-- { historie: [...] } (einsatzsteuerung/repository.js, BAREM_KEY) — un
-- HISTORIQUE : chaque changement de barème s'empile { abIso, wer, strategie,
-- gewichte, baremId, geaendert, ohneWirkung } et ne vaut que pour les
-- propositions futures (U7.2). Pas d'`id` : l'identité est (abIso, baremId),
-- exactement la contrainte barem_version_je_tag de la table.
-- La table bareme existe depuis le 12.09 (20260912220000) et porte 0 ligne ;
-- aucun écrivain de l'application ; trg_99_audit seul (le journal).
--
-- CE QUI CHANGE.
--  · bareme reçoit source_key (« state:bareme|<abIso>|<baremId> », unique),
--    `daten` (l'entrée — les poids `gewichte` compris) et `kv_version` ;
--    barem_id, ab_tag (abIso lu comme date), strategie, wer, ohne_wirkung lus.
--  · le même barème posé deux fois le même jour est UNE ligne (la règle de la
--    table) : la première entrée de l'historique la porte.
--  · une entrée refusée (stratégie hors de l'enum, date illisible, auteur
--    vide) est notée dans kv_spiegel_fehler et n'arrête pas les autres.
--  · le miroir n'efface QUE les lignes qu'il a posées (daten non NULL).
-- Éteint par défaut (app_config.kv_spiegel.bareme). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'bareme';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_bareme_paritaet();
--   drop function if exists public.kvs_bareme(text, text, bigint, text);
--   drop index if exists public.bareme_source_key_idx;
--   alter table public.bareme drop column if exists source_key,
--     drop column if exists daten, drop column if exists kv_version;
-- =============================================================================

alter table public.bareme add column if not exists source_key text;
alter table public.bareme add column if not exists daten jsonb;
alter table public.bareme add column if not exists kv_version bigint;
create unique index if not exists bareme_source_key_idx on public.bareme (source_key);

create or replace function public.kvs_bareme(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": ["historie"], "form": "liste", "id": ["abIso", "baremId"]}]';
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
      delete from public.bareme
       where source_key = 'state:bareme|' || r.eintrag_id and daten is not null
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.bareme as t
        (barem_id, ab_tag, strategie, wer, ohne_wirkung, source_key, daten, kv_version)
      values
        (e ->> 'baremId', public.kv_ts(e ->> 'abIso')::date,
         (e ->> 'strategie')::public.barem_strategie, e ->> 'wer',
         coalesce(case when jsonb_typeof(e -> 'ohneWirkung') = 'boolean' then (e ->> 'ohneWirkung')::boolean end, false), 'state:bareme|' || r.eintrag_id, e, p_version)
      on conflict (source_key) do update set
        barem_id = excluded.barem_id, ab_tag = excluded.ab_tag, strategie = excluded.strategie, wer = excluded.wer, ohne_wirkung = excluded.ohne_wirkung, daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('bareme', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.bareme t
     where left(t.source_key, 13) = 'state:bareme|' and t.daten is not null
       and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where 'state:bareme|' || n.eintrag_id = t.source_key);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_bareme(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_bareme_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": ["historie"], "form": "liste", "id": ["abIso", "baremId"]}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:bareme'),
  kv as (
    select 'state:bareme|' || e.eintrag_id as sk, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select source_key as sk, daten from public.bareme
            where left(source_key, 13) = 'state:bareme|' and daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, s.spec)), 0) from q, s),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.bareme x
                       where x.daten is null or left(coalesce(x.source_key, ''), 13) <> 'state:bareme|'),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.sk = kv.sk)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.sk = t.sk)),
    'abweichend', (select count(*) from kv join t on t.sk = kv.sk where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'bareme' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_bareme_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('bareme', 'state:bareme', false, 'kvs_bareme', 'kvs_bareme_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();
