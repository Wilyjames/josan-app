-- =============================================================================
-- r3638 · K1-BAU-TEMPO Folge (01.11.2026) — DIE LAGE-BILANZ LIEST GEZIELT.
-- =============================================================================
-- BEFUND (Koordinator 02:05Z) : die Lage-Bilanz (master, App.jsx verlaufBilanzQ)
--   las den ganzen Verlauf (verlaufListe() : 7–8 Seiten verlauf_seite im Fenster),
--   um darin die Gesten zu verschwundenen Entscheidungen zu finden
--   (lib/smart/bilanz.js : ref === id oder ref.entscheidung === id).
-- Diese Tür liefert genau diese Zeilen : btrim(ref_text) = einer der Bezüge p_refs oder
--   "entscheidung" im ref_text (jsonb-Text eines Objekts) = einer der Bezüge.
--   Spalten, Masken (Fixgehalt, Beträge) und Leseregel Wort für Wort wie
--   verlauf_seite (20261101563800).
-- Höchstens 2000 Bezüge (sonst 22023), höchstens 5000 Zeilen ; leer → keine Zeile.
-- STABLE SECURITY DEFINER, search_path public, pg_temp ; EXECUTE nur
--   authenticated und service_role. Rechte : keine Policy, keine Zeile von
--   role_permissions ändert sich. Daten : nichts gelöscht, nichts umgeschrieben.
-- Fehlt die Tür oder fällt sie, liest der Client wie bisher die ganze Liste
--   (src/lib/verlaufMarke.js verlaufFuerBilanz).
-- Rejouable : create or replace.
-- ROLLBACK : drop function public.verlauf_zu_refs(text[], integer);
-- =============================================================================

create or replace function public.verlauf_zu_refs(p_refs text[], p_limit integer DEFAULT 5000)
 RETURNS TABLE(server_id bigint, id text, ts timestamp with time zone, domaene text, aktion text, akteur text, rolle text, ref text, vorher text, nachher text, grund text, details jsonb, dateien jsonb, demo boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_alle boolean;
  v_ids  text[];
  v_refs text[];
  v_name text;
  v_dom  text[];
  v_euro boolean := public.app_state_lese_recht('lohn.betraege_lesen');
begin
  if auth.uid() is null then
    raise exception 'verlauf_zu_refs : lecture du Verlauf refusée' using errcode = '42501';
  end if;
  if coalesce(cardinality(p_refs), 0) > 2000 then
    raise exception 'verlauf_zu_refs : höchstens 2000 Bezüge' using errcode = '22023';
  end if;
  if coalesce(cardinality(p_refs), 0) = 0 then
    return;
  end if;
  -- Leseregel von verlauf_seite (20261101563800), Wort für Wort.
  v_alle := public.app_state_lesbar('state:eventlog') and public.app_state_lese_recht('verlauf.alle_lesen');
  if not v_alle then
    v_ids  := public.app_state_eigene_ids();
    v_refs := v_ids || array(select 'ma:' || i from unnest(v_ids) i)
                    || public.glocke_profile_des_kontos(auth.uid());
    v_name := public.app_state_eigener_name();
    v_dom  := public.verlauf_lesbare_domaenen();
  end if;
  return query
    select l.id, coalesce(l.payload ->> 'id', 'ev-' || l.id), l.am,
           coalesce(l.payload ->> 'domaene_roh', l.domaene), l.aktion, l.akteur_name,
           l.rolle, l.ref_text,
           case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.vorher
                else public.verlauf_ohne_fixgehalt(l.vorher) end,
           case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.nachher
                else public.verlauf_ohne_fixgehalt(l.nachher) end,
           l.grund,
           case when v_euro or coalesce(jsonb_typeof(l.payload -> 'details'), 'null') not in ('object', 'array') then l.payload -> 'details'
                else public.verlauf_ohne_betraege(l.payload -> 'details') end,
           l.payload -> 'dateien', l.demo
      from public.event_log l
     where l.quelle_key = 'verlauf'
       and l.ref_text is not null
       and (btrim(l.ref_text) = any(p_refs)
            or (l.ref_text like '{%' and substring(l.ref_text from '"entscheidung"\s*:\s*"([^"\\]*)"') = any(p_refs)))
       and (v_alle
            or coalesce(l.payload ->> 'domaene_roh', l.domaene) = any(v_dom)
            or l.akteur = auth.uid()
            or l.ref_text = any(v_refs)
            or exists (select 1 from unnest(array['maId', 'mitarbeiterId', 'mitarbeiter', 'ma', 'name', 'person',
                                                  'wer', 'empfaenger', 'fahrer']) f
                        where (l.payload -> 'details' ->> f) = any(v_ids)
                           or (v_name is not null and lower(btrim(l.payload -> 'details' ->> f)) = v_name)))
     order by l.am desc, l.id desc
     limit least(greatest(coalesce(p_limit, 5000), 1), 5000);
end;
$function$;
revoke all on function public.verlauf_zu_refs(text[], integer) from public, anon;
grant execute on function public.verlauf_zu_refs(text[], integer) to authenticated, service_role;
