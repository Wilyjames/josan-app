-- =============================================================================
-- LOT H · 03.11.2026 — verlauf_richtigstellungen : OHNE ZIELE TRÄGT DER INDEX.
-- =============================================================================
-- BEFUND (nur lesend, 03.11.2026) : pg_stat_statements Prod 225 Aufrufe,
--  Ø 135,9 ms ; EXPLAIN ANALYZE als administrator 100,8 ms für 0 Zeilen.
--  Prod trägt KEINE Richtigstellung (aktion 'eintrag_richtiggestellt' : 0),
--  der Client ruft ohne p_ziele (lib/verlaufMarke.js, Modus tables) : v_ziele
--  ist leer. Die Bedingung `l.aktion = p_aktion or coalesce(payload->>'id',
--  'ev-'||id) = any(v_ziele)` hielt trotzdem den OR : der Plan las die ganze
--  Partition verlauf (Prod 67 577 Zeilen). Dieselbe Abfrage nur auf der Aktion
--  (Index event_log_aktion_idx) : Prod 0,6 ms, Staging 0,5 ms (+ 0,7/0,9 ms für
--  das Sammeln der Ziele).
--
-- WAS : wenn v_ziele leer ist, ist `x = any('{}')` falsch — der OR ist dann genau
--  `l.aktion = p_aktion`. Nur dieser Fall bekommt eine eigene Abfrage, Wort
--  für Wort dieselbe sonst (Spalten, Leseregel von verlauf_seite, Beträge,
--  Ordnung, Grenze). Mit Zielen (Staging : 2 Richtigstellungen, oder p_ziele
--  vom Client) : die Abfrage von vorher, unverändert.
--
-- NICHT GEÄNDERT : Signatur, SECURITY DEFINER, search_path, Leseregel, Rechte
--  (anon nein ; authenticated, service_role ja), event_log (kein Index neu).
--
-- ROLLBACK : 20261101572000_r3638_verlauf_richtigstellungen.sql erneut
--  ausführen (create or replace, gleiche Signatur). Rejouierbar.
-- Bank : src/__tests__/lot-h/lesungen-einmal-pglite.test.js
-- =============================================================================

CREATE OR REPLACE FUNCTION public.verlauf_richtigstellungen(p_aktion text DEFAULT 'eintrag_richtiggestellt'::text, p_limit integer DEFAULT 5000, p_ziele text[] DEFAULT NULL::text[])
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
  -- LOT H : sans cible, `= any('{}')` est faux — la seule condition est l'action, que l'index
  -- event_log_aktion_idx porte (avant : le OR faisait parcourir toute la partition verlauf).
  if cardinality(v_ziele) = 0 then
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
         and l.aktion = p_aktion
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
      return;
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
