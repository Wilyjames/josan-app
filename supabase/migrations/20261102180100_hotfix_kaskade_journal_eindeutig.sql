-- =============================================================================
-- HOTFIX 02.11.2026 (Inhaber : « corrige tous les écarts », ZEILE kaskade_journal) —
-- EINE ID, EINE ABSICHT : die geschlossenen Doppelten tragen ihre eigene id.
-- =============================================================================
-- BEFUND (Prod, 02.11., lesend) : kv_zeilen_paritaet('kaskade_journal') = 20
-- Einträge, 14 gleich, 6 abweichend — alle « baustelle_geloescht:alles » : 7
-- geschlossene Absichten (05.–10.10.) unter DERSELBEN id. Eine Zeile je id
-- trägt nur eine davon ; kein Verlust im KV, aber lies_zeile könnte nie
-- eingeschaltet werden, und der Client fällt bei doppelter id auf die ganze
-- Liste zurück. Staging : 9 (dieselbe Ursache).
--
-- WAS (dieselbe Regel wie src/lib/kaskade-journal.js#archivEindeutig) :
--  · eine OFFENE Absicht behält immer ihre id ;
--  · trägt eine offene die id, heißen ALLE geschlossenen dieser id
--    `id@beendetAm` (sonst begonnenAm, sonst « ohne-zeit ») ;
--  · sonst behält die LETZTE geschlossene (Position im Wert) die id, die
--    früheren heißen `id@Zeit` ;
--  · jede umbenannte trägt `archivVon` = die alte id. Kein Eintrag wird
--    entfernt, keiner verändert außer id/archivVon. Die Länge bleibt gleich.
--  Ergäbe die Umbenennung selbst eine doppelte id, wird NICHTS geschrieben
--  (NOTICE) — dann bleibt der Wert wie heute.
-- Die Schreibung hebt die Version : die Geräte lesen neu (CAS). Der Auslöser
-- trg_97_u1_kv_zeilen_blob zieht die Zeilen nach (Schalter EIN).
--
-- Rechte / Schema : unverändert. REJOUABLE : ohne Doppelte tut sie nichts.
-- ROLLBACK (die Daten) : die Einträge mit archivVon tragen die alte id ;
--   update public.app_state set value = (select jsonb_agg(case when x ? 'archivVon'
--     then (x - 'archivVon') || jsonb_build_object('id', x->>'archivVon') else x end order by o)::text
--     from jsonb_array_elements(value::jsonb) with ordinality t(x, o)), version = version + 1
--   where key = 'state:kaskade_journal';
-- =============================================================================

do $$
declare
  v_alt  text;
  v_neu  jsonb;
  v_n    int;
  v_u    int;
  v_um   int;
begin
  select a.value into v_alt from public.app_state a where a.key = 'state:kaskade_journal' and a.value is not null;
  if v_alt is null then return; end if;
  begin
    if jsonb_typeof(v_alt::jsonb) <> 'array' then return; end if;
  exception when others then return;
  end;

  with l as (
    select x, o, x ->> 'id' as id,
           coalesce((x ->> 'offen')::boolean, false) as offen
      from jsonb_array_elements(v_alt::jsonb) with ordinality t(x, o)
  ), m as (
    select l.*,
           count(*) filter (where jsonb_typeof(l.x) = 'object' and l.id is not null) over (partition by l.id) as anzahl,
           bool_or(l.offen) over (partition by l.id) as hat_offen,
           row_number() over (partition by l.id, l.offen order by l.o desc) as von_hinten
      from l
  )
  select jsonb_agg(
           case when jsonb_typeof(x) = 'object' and id is not null and not offen and position('@' in id) = 0
                     and anzahl > 1 and (hat_offen or von_hinten > 1)
                then x || jsonb_build_object('id', id || '@' || coalesce(x ->> 'beendetAm', x ->> 'begonnenAm', 'ohne-zeit'), 'archivVon', id)
                else x end order by o),
         count(*) filter (where jsonb_typeof(x) = 'object' and id is not null and not offen and position('@' in id) = 0
                     and anzahl > 1 and (hat_offen or von_hinten > 1))
    into v_neu, v_um
    from m;

  if coalesce(v_um, 0) = 0 then return; end if;
  select count(*), count(distinct e ->> 'id') into v_n, v_u
    from jsonb_array_elements(v_neu) e where jsonb_typeof(e) = 'object' and e ->> 'id' is not null;
  if v_n <> v_u then
    raise notice 'kaskade_journal_eindeutig : Umbenennung ergäbe doppelte ids (% von %) — nichts geschrieben', v_n - v_u, v_n;
    return;
  end if;
  update public.app_state
     set value = v_neu::text, version = version + 1, updated_at = now()
   where key = 'state:kaskade_journal' and value = v_alt;
  raise notice 'kaskade_journal_eindeutig : % geschlossene Absicht(en) eindeutig benannt', v_um;
end;
$$;
