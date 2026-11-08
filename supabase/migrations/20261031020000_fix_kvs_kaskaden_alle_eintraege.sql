-- =============================================================================
-- FIX Spiegel kaskaden (29.10.2026, K3-STORAGE, #36 6491325710) — der
-- Historien-Spiegel sah von jeder Absicht nur das ERSTE Vorkommen ihrer id.
-- =============================================================================
-- BEFUND (Staging, nur lesend, 29.10.2026) : kv_spiegel_fehler kaskaden = 21,
-- alle 23505 kaskaden_offen_unik, alle dieselbe Absicht, je eine Schreibung
-- des Journals (v6390 bis v6412, 02:17 bis 03:23Z).
--
-- URSACHE. state:kaskade_journal traegt dieselbe id MEHRFACH : derselbe Geste
-- auf dieselben Ziele (kaskadeId ist deterministisch) oeffnet nach dem
-- Schliessen eine NEUE Absicht ; die geschlossenen bleiben im Archiv (bis 20).
-- kvs_kaskaden las die Liste ueber kv_eintraege(…, 'liste'), das je id nur
-- das erste Vorkommen behaelt. Die Liste haelt die offene Absicht vorne
-- (beschneiden) : beim Oeffnen ist sie das erste Vorkommen und wird als offen
-- gespiegelt ; beim Schliessen rutscht sie hinter die aeltere geschlossene,
-- ihr Schliessen wird nie gespiegelt. Die Zeile bleibt in der Tabelle offen.
-- Die naechste Oeffnung derselben id faellt dann bei JEDER Schreibung auf
-- kaskaden_offen_unik (eine offene Absicht je id).
--
-- FOLGEN. Nur die Historie (Tabelle kaskaden, Audit) : sie zeigt eine Absicht
-- offen, die laengst geschlossen ist, und laesst die neue aus. Die Schreibung
-- des KV faellt nie (jeder Fehler wird gefangen und notiert). Die Lesung der
-- App (read_from kvs:kaskaden = tables) liest kaskade_kv_eintraege bzw. die
-- Form der Clef ; eine doppelte id macht dort keine Zeile, die Form behaelt
-- die exakte Lesung (kv_lese_paritaet kaskaden auf Staging : gleich 1,
-- abweichend 0). Kein App-Code liest die Tabelle kaskaden.
--
-- WAS SICH AENDERT. kvs_kaskaden spiegelt JEDES Vorkommen, Schluessel
-- source_key = kv:<id>|<begonnenAm> (wie bisher die Zeile) ; geschlossene vor
-- offenen, damit ein Schliessen vor der naechsten Oeffnung derselben id
-- ankommt. Eine Zeile, die der KV nicht mehr offen fuehrt, waehrend er
-- dieselbe id unter einem ANDEREN source_key offen fuehrt, wird geschlossen
-- (offen = false ; beendet_am bleibt, wie die Tabelle ihn kennt) : der KV
-- haelt eine offene Absicht je id, die Tabelle folgt ihm. Nichts wird
-- geloescht, nichts importiert ; die haengende Zeile heilt bei der naechsten
-- Schreibung des Journals. kvs_kaskaden_paritaet zaehlt ebenfalls jedes
-- Vorkommen (kv = Zahl der Eintraege, nicht der ids). Rechte unveraendert
-- (security definer, revoke wie vorher ; role_permissions unberuehrt).
--
-- ROLLBACK : die beiden Funktionen in der Fassung von
-- 20261026230600_kvs_kaskaden.sql erneut einspielen (create or replace,
-- gleiche Signaturen) ; die Tabelle bleibt, wie sie ist.
-- =============================================================================

create or replace function public.kvs_kaskaden(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  j        jsonb;
  r        record;
  e        jsonb;
  v_beg    timestamptz;
  v_ende   timestamptz;
  v_schr   int := 0;
  v_zu     int := 0;
  v_fehler int := 0;
begin
  if p_neu is null then
    return jsonb_build_object('geschrieben', 0, 'geschlossen', 0, 'entfernt', 0, 'fehler', 0);
  end if;
  j := p_neu::jsonb;
  if jsonb_typeof(j) <> 'array' then
    raise exception 'kvs_kaskaden : liste attendue, % lue', jsonb_typeof(j) using errcode = '22023';
  end if;
  for r in
    select x.e, x.sk, x.offen from (
      select distinct on (sk) t.e, t.o,
             'kv:' || (t.e ->> 'id') || '|' || coalesce(t.e ->> 'begonnenAm', '') sk,
             case when jsonb_typeof(t.e -> 'offen') = 'boolean' then (t.e ->> 'offen')::boolean
                  else public.kv_ts(t.e ->> 'beendetAm') is null end offen
        from jsonb_array_elements(j) with ordinality t(e, o)
       where jsonb_typeof(t.e) = 'object' and coalesce(t.e ->> 'id', '') <> ''
       order by sk, t.o) x
     order by x.offen, x.o
  loop
    e := r.e;
    begin
      v_beg  := public.kv_ts(e ->> 'begonnenAm');
      v_ende := public.kv_ts(e ->> 'beendetAm');
      if r.offen then
        -- Der KV fuehrt diese Absicht offen : jede ANDERE offene Zeile derselben id
        -- (vom Spiegel gesetzt) ist nach dem KV geschlossen.
        update public.kaskaden k set offen = false, updated_at = now()
         where k.kaskade_id = e ->> 'id' and k.offen and k.source_key <> r.sk and k.daten is not null;
        get diagnostics v_zu = row_count;
      end if;
      insert into public.kaskaden as t
        (kaskade_id, art, wer, drole, grund, ziele, offen, versuche, begonnen_am, letzter_versuch_am,
         beendet_am, details, source_key, daten, kv_version, updated_at)
      values
        (e ->> 'id', e ->> 'art', e ->> 'wer', e ->> 'drole', e ->> 'grund',
         coalesce(case when jsonb_typeof(e -> 'ziele') = 'array'
                       then array(select jsonb_array_elements_text(e -> 'ziele')) end, '{}'),
         r.offen,
         coalesce(case when jsonb_typeof(e -> 'versuche') = 'number' then (e ->> 'versuche')::numeric::int end, 1),
         coalesce(v_beg, now()), coalesce(public.kv_ts(e ->> 'letzterVersuchAm'), v_beg, now()), v_ende,
         nullif(e -> 'details', 'null'), r.sk, e, p_version, now())
      on conflict (source_key) do update set
        art = excluded.art, wer = excluded.wer, drole = excluded.drole, grund = excluded.grund,
        ziele = excluded.ziele, offen = excluded.offen, versuche = excluded.versuche,
        letzter_versuch_am = excluded.letzter_versuch_am, beendet_am = excluded.beendet_am,
        details = excluded.details, daten = excluded.daten, kv_version = excluded.kv_version,
        updated_at = now()
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      if found then v_schr := v_schr + 1; end if;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('kaskaden', p_key, p_version, left(md5(e ->> 'id'), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  return jsonb_build_object('geschrieben', v_schr, 'geschlossen', v_zu, 'entfernt', 0, 'fehler', v_fehler);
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
    select distinct on (sk) sk, daten from (
      select 'kv:' || (t.e ->> 'id') || '|' || coalesce(t.e ->> 'begonnenAm', '') sk, t.e daten, t.o
        from public.app_state a, jsonb_array_elements(a.value::jsonb) with ordinality t(e, o)
       where a.key = 'state:kaskade_journal' and public.kv_lesbar(a.value, 'liste')
         and jsonb_typeof(t.e) = 'object' and coalesce(t.e ->> 'id', '') <> '') x
     order by sk, o
  ), t as (select source_key, daten, offen, kaskade_id from public.kaskaden where daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:kaskade_journal' and not public.kv_lesbar(a.value, 'liste')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.source_key = kv.sk)),
    'ueberzaehlig_historie', (select count(*) from t where not exists (select 1 from kv where kv.sk = t.source_key)),
    'abweichend', (select count(*) from kv join t on t.source_key = kv.sk where t.daten is distinct from kv.daten),
    'offen_ohne_kv', (select count(*) from t where t.offen and not exists (select 1 from kv where kv.sk = t.source_key)),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'kaskaden' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_kaskaden_paritaet() from public, anon, authenticated;
