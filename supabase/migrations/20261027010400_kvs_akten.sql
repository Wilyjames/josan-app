-- =============================================================================
-- PLAN KV, LOT 4 — state:akten → akten (une ligne par dossier AKTE)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:akten = 1,8 Ko,
-- v9, { eintraege: [8 dossiers] } ; chaque dossier { nummer, schluessel[],
-- baustelle, kunde, angelegtAm, geaendertAm, ausgegangen } — l'identité est
-- `nummer` (AKTE-<année>-<nnnn>, src/lib/akte.js), il n'y a pas d'`id`.
-- La table akten existe depuis le 29.09 (20260929002000, classe betrieb,
-- quelle_key state:akten, nummer en clé primaire) et porte 0 ligne ; aucun
-- écrivain de l'application, aucun déclencheur : c'est SA table.
--
-- CE QUI CHANGE.
--  · akten reçoit `daten` (le dossier tel que le KV le porte : rien ne se
--    perd des champs sans colonne) et `kv_version` (une copie plus vieille
--    n'écrase jamais une plus récente).
--  · kvs_akten : le miroir, dossier par dossier (outil kv4_teile, identité
--    `nummer`) ; un numéro hors de la forme AKTE-<année>-<nnnn> est refusé par
--    la contrainte de la table, noté dans kv_spiegel_fehler, et n'arrête pas
--    les autres.
--  · ausgegangen_am : le KV ne le date pas ; la colonne reste vide.
--  · le miroir n'efface QUE les lignes qu'il a posées (daten non NULL) : un
--    dossier écrit par une autre voie (policy akten_schreiben) reste, la
--    parité le compte à part (andere_quelle).
--  · un éventuel `zaehler` resté dans la clé (forme d'avant le 29.09) n'est
--    pas une entité : le compteur vit dans dokumentation_nummernkreise.
-- Éteint par défaut (app_config.kv_spiegel.akten). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'akten';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_akten_paritaet();
--   drop function if exists public.kvs_akten(text, text, bigint, text);
--   alter table public.akten drop column if exists daten, drop column if exists kv_version;
--   (publication : alter publication supabase_realtime drop table public.akten;)
-- =============================================================================

alter table public.akten add column if not exists daten jsonb;
alter table public.akten add column if not exists kv_version bigint;

create or replace function public.kvs_akten(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": ["eintraege"], "form": "liste", "id": "nummer"}]';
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
      delete from public.akten
       where nummer = r.eintrag_id and daten is not null and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.akten as t
        (nummer, schluessel, baustelle, kunde, angelegt_am, geaendert_am, ausgegangen, daten, kv_version, updated_at)
      values
        (r.eintrag_id,
         coalesce(case when jsonb_typeof(e -> 'schluessel') = 'array'
                       then array(select jsonb_array_elements_text(e -> 'schluessel')) end, '{}'),
         e ->> 'baustelle', e ->> 'kunde', public.kv_ts(e ->> 'angelegtAm'), public.kv_ts(e ->> 'geaendertAm'),
         coalesce(case when jsonb_typeof(e -> 'ausgegangen') = 'boolean' then (e ->> 'ausgegangen')::boolean end, false),
         e, p_version, now())
      on conflict (nummer) do update set
        schluessel = excluded.schluessel, baustelle = excluded.baustelle, kunde = excluded.kunde,
        angelegt_am = excluded.angelegt_am, geaendert_am = excluded.geaendert_am,
        ausgegangen = excluded.ausgegangen, daten = excluded.daten, kv_version = excluded.kv_version,
        updated_at = now()
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('akten', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    -- aligner toute la clé ; seules les lignes posées par le miroir (daten) partent
    delete from public.akten t
     where t.daten is not null and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where n.eintrag_id = t.nummer);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_akten(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_akten_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": ["eintraege"], "form": "liste", "id": "nummer"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:akten'),
  kv as (
    select e.eintrag_id, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select nummer, daten from public.akten where daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, s.spec)), 0) from q, s),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.akten where daten is null),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.nummer = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.nummer)),
    'abweichend', (select count(*) from kv join t on t.nummer = kv.eintrag_id where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'akten' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_akten_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('akten', 'state:akten', false, 'kvs_akten', 'kvs_akten_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'akten') then
    alter publication supabase_realtime add table public.akten;
  end if;
end $$;
