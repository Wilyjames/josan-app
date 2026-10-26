-- =============================================================================
-- PLAN KV, ÉTAPE 9 — state:kaskade_journal → kaskaden (une ligne par intention)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 26.10.2026) : state:kaskade_journal,
-- 15 Ko, 18 intentions, 1 918 versions depuis le 22.10. La table kaskaden
-- existe depuis le 12.09 (20260912230000, « une ligne = une intention »,
-- RLS verlauf.select) et porte 0 ligne : aucune reprise ne l'a jamais remplie.
--
-- CE QUI CHANGE.
--  · kaskaden reçoit `daten` (l'entrée entière, `zweige` compris) et
--    `kv_version`. kaskade_zweige n'est PAS rempli ici : la forme des branches
--    dans le KV (un tableau) n'a pas été mesurée champ par champ — elles
--    restent lisibles dans `daten`.
--  · LE JOURNAL NE PERD RIEN : une intention que le KV ne porte plus (le KV la
--    retire une fois close) RESTE en table. Le miroir insère et met à jour,
--    il ne supprime jamais ; la parité compte donc `ueberzaehlig` sans le
--    tenir pour un écart.
--  · L'invariant de la table tient : « une seule intention ouverte par
--    identifiant » (kaskaden_offen_unik) et « ouverte = sans fin »
--    (kaskade_offen_ohne_ende). Une entrée du KV qui les viole est notée dans
--    kv_spiegel_fehler, les autres passent.
--
-- ROLLBACK :
--   drop trigger if exists trg_95_kvs_kaskaden on public.app_state;
--   delete from public.kv_spiegel_quellen where domaene = 'kaskaden';
--   drop function if exists public.kvs_kaskaden_paritaet();
--   drop function if exists public.kvs_kaskaden(text, text, bigint, text);
--   delete from public.kaskaden where daten is not null;   -- les seules lignes posées par le miroir
--   alter table public.kaskaden drop column if exists daten, drop column if exists kv_version;
-- =============================================================================

alter table public.kaskaden add column if not exists daten jsonb;
alter table public.kaskaden add column if not exists kv_version bigint;

create or replace function public.kvs_kaskaden(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r        record;
  e        jsonb;
  v_beg    timestamptz;
  v_ende   timestamptz;
  v_offen  boolean;
  v_schr   int := 0;
  v_fehler int := 0;
begin
  for r in select * from public.kv_aenderungen(p_alt, p_neu, 'liste') where not weg loop
    e := r.daten;
    begin
      v_beg  := public.kv_ts(e ->> 'begonnenAm');
      v_ende := public.kv_ts(e ->> 'beendetAm');
      v_offen := case when jsonb_typeof(e -> 'offen') = 'boolean' then (e ->> 'offen')::boolean
                      else v_ende is null end;
      insert into public.kaskaden as t
        (kaskade_id, art, wer, drole, grund, ziele, offen, versuche, begonnen_am, letzter_versuch_am,
         beendet_am, details, source_key, daten, kv_version, updated_at)
      values
        (r.eintrag_id, e ->> 'art', e ->> 'wer', e ->> 'drole', e ->> 'grund',
         coalesce(case when jsonb_typeof(e -> 'ziele') = 'array'
                       then array(select jsonb_array_elements_text(e -> 'ziele')) end, '{}'),
         v_offen,
         coalesce(case when jsonb_typeof(e -> 'versuche') = 'number' then (e ->> 'versuche')::numeric::int end, 1),
         coalesce(v_beg, now()), coalesce(public.kv_ts(e ->> 'letzterVersuchAm'), v_beg, now()), v_ende,
         nullif(e -> 'details', 'null'), 'kv:' || r.eintrag_id || '|' || coalesce(e ->> 'begonnenAm', ''),
         e, p_version, now())
      on conflict (source_key) do update set
        art = excluded.art, wer = excluded.wer, drole = excluded.drole, grund = excluded.grund,
        ziele = excluded.ziele, offen = excluded.offen, versuche = excluded.versuche,
        letzter_versuch_am = excluded.letzter_versuch_am, beendet_am = excluded.beendet_am,
        details = excluded.details, daten = excluded.daten, kv_version = excluded.kv_version,
        updated_at = now()
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('kaskaden', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', 0, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_kaskaden(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_kaskaden_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select e.eintrag_id, e.daten, 'kv:' || e.eintrag_id || '|' || coalesce(e.daten ->> 'begonnenAm', '') sk
      from public.app_state a, public.kv_eintraege(a.value, 'liste') e
     where a.key = 'state:kaskade_journal' and public.kv_lesbar(a.value, 'liste')
  ), t as (select source_key, daten from public.kaskaden where daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:kaskade_journal' and not public.kv_lesbar(a.value, 'liste')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.source_key = kv.sk)),
    'ueberzaehlig_historie', (select count(*) from t where not exists (select 1 from kv where kv.sk = t.source_key)),
    'abweichend', (select count(*) from kv join t on t.source_key = kv.sk where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'kaskaden' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_kaskaden_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('kaskaden', 'state:kaskade_journal', false, 'kvs_kaskaden', 'kvs_kaskaden_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

drop trigger if exists trg_95_kvs_kaskaden on public.app_state;
create trigger trg_95_kvs_kaskaden
  after insert or update on public.app_state
  for each row when (new.key = 'state:kaskade_journal')
  execute function public.kv_spiegel_trg('kaskaden');

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'kaskaden') then
    alter publication supabase_realtime add table public.kaskaden;
  end if;
end $$;
