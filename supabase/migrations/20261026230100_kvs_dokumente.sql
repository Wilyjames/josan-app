-- =============================================================================
-- PLAN KV, ÉTAPE 2 — state:dokumente → ausgangsdokumente (une ligne par document)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 26.10.2026) : state:dokumente = 6,4 Mo,
-- 647 documents, réécrit 4 647 fois depuis le 22.10 — chaque geste sur UN
-- document relit et réécrit les 647. La table ausgangsdokumente existe depuis
-- le 29.09 (20260929010000, classe betrieb, quelle_key state:dokumente) et
-- porte 0 ligne.
--
-- CE QUI CHANGE.
--  · ausgangsdokumente reçoit `daten` (l'entrée du KV telle quelle : rien ne se
--    perd des champs que la table n'a pas en colonne — verteilt, umlauf,
--    unterschriften, entscheidungen…) et `kv_version` (la version app_state
--    copiée : une copie plus vieille n'écrase jamais une plus récente).
--  · kvs_dokumente(alt, neu, version, clé) : le miroir, entrée par entrée ;
--    une entrée refusée (état hors des sept, `vorlage` absente) est notée dans
--    kv_spiegel_fehler et n'arrête pas les autres.
--  · kvs_dokumente_paritaet() : KV ↔ table, comptes et empreintes seulement.
--  · le déclencheur trg_95_kvs_dokumente, ÉTEINT tant que
--    app_config.kv_spiegel.dokumente <> 'an'.
--  · la table entre dans la publication temps réel (sa RLS décide qui reçoit).
-- Lecture et écriture de l'application : INCHANGÉES (le KV reste la source).
--
-- ROLLBACK :
--   drop trigger if exists trg_95_kvs_dokumente on public.app_state;
--   drop trigger if exists trg_95_kvs_dokumente_weg on public.app_state;
--   delete from public.kv_spiegel_quellen where domaene = 'dokumente';
--   drop function if exists public.kvs_dokumente_paritaet();
--   drop function if exists public.kvs_dokumente(text, text, bigint, text);
--   alter table public.ausgangsdokumente drop column if exists daten, drop column if exists kv_version;
--   (publication : alter publication supabase_realtime drop table public.ausgangsdokumente;)
-- =============================================================================

alter table public.ausgangsdokumente add column if not exists daten jsonb;
alter table public.ausgangsdokumente add column if not exists kv_version bigint;

create or replace function public.kvs_dokumente(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r        record;
  e        jsonb;
  v_sids   text[];
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  for r in
    select * from public.kv_aenderungen(p_alt, p_neu, 'liste')
  loop
    if r.weg then
      delete from public.ausgangsdokumente
       where id = r.eintrag_id and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      v_sids := case when jsonb_typeof(e -> 'sids') = 'array'
                     then array(select jsonb_array_elements_text(e -> 'sids')) end;
      insert into public.ausgangsdokumente as t
        (id, wurzel, vorgaenger, version, modell_version, vorlage, vorlage_version, akte, baustelle,
         sids, zeitraum, felder, tabellen, zu_ergaenzen, zustand, erstellt_am, erstellt_von,
         geaendert_am, ausgabe, rueckgabe, verlauf, daten, kv_version, updated_at)
      values
        (r.eintrag_id, coalesce(e ->> 'wurzel', r.eintrag_id), e ->> 'vorgaenger',
         coalesce((e ->> 'version')::int, 1), coalesce((e ->> 'modellVersion')::int, 1),
         e ->> 'vorlage', e ->> 'vorlageVersion', e ->> 'akte', e ->> 'baustelle',
         v_sids, nullif(e -> 'zeitraum', 'null'), nullif(e -> 'felder', 'null'),
         nullif(e -> 'tabellen', 'null'), nullif(e -> 'zuErgaenzen', 'null'),
         coalesce(e ->> 'zustand', 'Entwurf'), public.kv_ts(e ->> 'erstelltAm'), e ->> 'erstelltVon',
         public.kv_ts(e ->> 'geaendertAm'), nullif(e -> 'ausgabe', 'null'), nullif(e -> 'rueckgabe', 'null'),
         coalesce(case when jsonb_typeof(e -> 'verlauf') = 'array' then e -> 'verlauf' end, '[]'::jsonb),
         e, p_version, now())
      on conflict (id) do update set
        wurzel = excluded.wurzel, vorgaenger = excluded.vorgaenger, version = excluded.version,
        modell_version = excluded.modell_version, vorlage = excluded.vorlage,
        vorlage_version = excluded.vorlage_version, akte = excluded.akte, baustelle = excluded.baustelle,
        sids = excluded.sids, zeitraum = excluded.zeitraum, felder = excluded.felder,
        tabellen = excluded.tabellen, zu_ergaenzen = excluded.zu_ergaenzen, zustand = excluded.zustand,
        erstellt_am = excluded.erstellt_am, erstellt_von = excluded.erstellt_von,
        geaendert_am = excluded.geaendert_am, ausgabe = excluded.ausgabe, rueckgabe = excluded.rueckgabe,
        verlauf = excluded.verlauf, daten = excluded.daten, kv_version = excluded.kv_version,
        updated_at = now()
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('dokumente', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;

  -- alt NULL = tout aligner : ce que le KV ne porte plus quitte la table.
  if p_alt is null then
    delete from public.ausgangsdokumente t
     where coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv_eintraege(p_neu, 'liste') n where n.eintrag_id = t.id);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_dokumente(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_dokumente_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select e.eintrag_id, e.daten
      from public.app_state a, public.kv_eintraege(a.value, 'liste') e
     where a.key = 'state:dokumente' and public.kv_lesbar(a.value, 'liste')
  ), kv_roh as (
    select count(*) n from public.app_state a, jsonb_array_elements(a.value::jsonb) x
     where a.key = 'state:dokumente' and public.kv_lesbar(a.value, 'liste')
  ), t as (select id, daten from public.ausgangsdokumente)
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:dokumente' and not public.kv_lesbar(a.value, 'liste')),
    'kv', (select count(*) from kv),
    'kv_roh', (select n from kv_roh),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.id = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.id)),
    'abweichend', (select count(*) from kv join t on t.id = kv.eintrag_id where t.daten is distinct from kv.daten),
    'beispiele', (select coalesce(jsonb_agg(left(md5(x.i), 12)), '[]'::jsonb) from (
        select kv.eintrag_id i from kv left join t on t.id = kv.eintrag_id
         where t.daten is distinct from kv.daten limit 10) x),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'dokumente' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_dokumente_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('dokumente', 'state:dokumente', false, 'kvs_dokumente', 'kvs_dokumente_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

drop trigger if exists trg_95_kvs_dokumente on public.app_state;
create trigger trg_95_kvs_dokumente
  after insert or update on public.app_state
  for each row when (new.key = 'state:dokumente')
  execute function public.kv_spiegel_trg('dokumente');
drop trigger if exists trg_95_kvs_dokumente_weg on public.app_state;
create trigger trg_95_kvs_dokumente_weg
  after delete on public.app_state
  for each row when (old.key = 'state:dokumente')
  execute function public.kv_spiegel_trg('dokumente');

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'ausgangsdokumente') then
    alter publication supabase_realtime add table public.ausgangsdokumente;
  end if;
end $$;
