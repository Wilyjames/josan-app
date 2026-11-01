-- =============================================================================
-- r3638 · K1-BAU-TEMPO Folge (01.11.2026) — DIE RICHTIGSTELLUNGEN GEZIELT.
-- =============================================================================
-- BEFUND (Koordinator 02:05Z, Prod seit 31.10. 23:50Z read_from["verlauf:kv"] = "aus") :
--   neue Richtigstellungen erscheinen im Wochenplan nicht als Marke. Unter
--   verlauf:kv = aus schreibt `logEreignis` nur noch die Tabelle (insert seul) ;
--   der Client las die Tabellenzeile mit `ref` als TEXT (ref_text) — die Marke
--   (`richtigstellungenZu`) braucht `ref.korrigiert` und die Koordinaten des
--   Ziels als Objekt (Behebung im Client : verlaufTabelle.js `eintragAusZeile`).
--   Damit die Marke dafür NICHT wieder die ganze Fenster-Tabelle blättern muss
--   (7–8 Seiten verlauf_seite je Plan-Öffnung), liefert diese Tür genau die
--   Zeilen, die eine Marke tragen können :
--     · jede Zeile mit aktion = p_aktion (Standard 'eintrag_richtiggestellt') ;
--     · jede Zeile, deren id (payload ->> 'id' bzw. 'ev-' || id) eine solche
--       Richtigstellung in ihrem ref als "korrigiert" nennt — jedes Alter : auch
--       ein Ziel, das schon älter als die Fenster-Tage ist ;
--     · jede Zeile, deren id in p_ziele steht (höchstens 500) : die Ziele, die
--       Richtigstellungen aus dem eingefrorenen KV nennen.
--   Spalten, Masken (Fixgehalt, Beträge) und Leseregel Wort für Wort wie
--   verlauf_seite (20261101563800) : wer eine Zeile nicht blättern darf, bekommt
--   sie auch hier nicht.
-- STABLE SECURITY DEFINER, search_path public, pg_temp ; EXECUTE nur
--   authenticated und service_role (wie verlauf_seite).
-- Rechte : keine Policy, keine Zeile von role_permissions ändert sich.
-- Daten : nichts gelöscht, nichts umgeschrieben.
-- Fehlt die Tür oder fällt sie, liest der Client wie bisher die ganze Liste
--   (src/lib/verlaufMarke.js).
-- Rejouable : create or replace.
-- ROLLBACK : drop function public.verlauf_richtigstellungen(text, integer, text[]);
-- =============================================================================

create or replace function public.verlauf_richtigstellungen(p_aktion text DEFAULT 'eintrag_richtiggestellt'::text, p_limit integer DEFAULT 5000, p_ziele text[] DEFAULT NULL::text[])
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
  v_ziele text[];
begin
  if auth.uid() is null then
    raise exception 'verlauf_richtigstellungen : lecture du Verlauf refusée' using errcode = '42501';
  end if;
  if p_aktion is null or btrim(p_aktion) = '' then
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
  -- Die Ziele : "korrigiert" aus dem ref_text (jsonb-Text eines Objekts) der Richtigstellungen.
  select coalesce(array_agg(distinct z), '{}'::text[]) into v_ziele
    from (select substring(r.ref_text from '"korrigiert"\s*:\s*"([^"\\]*)"') z
            from public.event_log r
           where r.quelle_key = 'verlauf' and r.aktion = p_aktion and r.ref_text is not null) s
   where z is not null and z <> '';
  v_ziele := v_ziele || coalesce((p_ziele)[1:500], '{}'::text[]);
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
       and (l.aktion = p_aktion or coalesce(l.payload ->> 'id', 'ev-' || l.id) = any(v_ziele))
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
revoke all on function public.verlauf_richtigstellungen(text, integer, text[]) from public, anon;
grant execute on function public.verlauf_richtigstellungen(text, integer, text[]) to authenticated, service_role;
