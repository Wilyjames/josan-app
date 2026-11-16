-- =============================================================================
-- r3638 · K1-BAU-TEMPO (01.11.2026) — DER ZÄHLER DES MENÜS KOMMT VOM SERVER.
-- =============================================================================
-- BEFUND (Prod-Messung Deploy 01.11. ~01:05Z, CPU×4) : beim Öffnen von
--   Durchführung / Kraftstoff / Lohn-Monat blättert der Client rpc/verlauf_seite
--   6–8× hintereinander (je 55–149 KB, 450–850 ms) : die ganze Fenster-Tabelle
--   ab heute − 14 Tage (p_von). Aufrufer : der Menü-Zähler der App
--   (App.jsx « LE JOURNAL SE LIT À L'OUVERTURE DU MENU », nutzungJeAnsicht in
--   src/lib/menue.js), der aus verlaufListe() ALLE Zeilen holt, nur um je
--   Domäne zu zählen, wie oft das eigene Profil (rolle) gehandelt hat — beim
--   Start und bei jedem Öffnen UND Schließen des Menüs.
--
-- DER GESTE (nur Lesen, KEINE Daten werden geändert) :
--   · verlauf_nutzung(p_rolle, p_von, p_ohne_ids) : je Domäne (wie die Zeile sie
--     dem Client gibt : coalesce(payload ->> 'domaene_roh', domaene)) die Zahl
--     der Zeilen mit rolle = p_rolle ab p_von. DIESELBE Leseregel wie
--     verlauf_seite (20261101563800, gleich seit 20261031560300), Wort für Wort : wer eine Zeile nicht
--     blättern darf, zählt sie auch nicht. Es kommt also nichts heraus, was
--     verlauf_seite nicht schon zeigt — nur gezählt statt geliefert.
--   · p_ohne_ids : Ids (wie verlauf_seite sie liefert : payload ->> 'id' bzw.
--     'ev-' || id), die NICHT gezählt werden — der Client zählt sie selbst aus
--     dem eingefrorenen KV (verlauf = dual, verlauf:kv = aus), genau wie
--     `vereinigen` (verlaufTabelle.js) die beiden Listen über die id entdoppelt.
--     Höchstens 20 000 Ids (sonst 22023).
--   · STABLE SECURITY DEFINER, search_path public, pg_temp ; EXECUTE nur für
--     authenticated und service_role (wie verlauf_seite).
-- Rechte : keine Policy, keine Zeile von role_permissions ändert sich ;
--   kein bestehendes Recht wird gebunden oder geändert.
-- Daten : nichts gelöscht, nichts umgeschrieben.
-- Fehlt die Funktion (Client neuer als die Base, PGRST202/42883) oder fällt sie,
--   liest der Client wie heute die ganze Liste (src/lib/verlaufNutzung.js).
--
-- Rejouable : create or replace.
-- ROLLBACK : drop function public.verlauf_nutzung(text, timestamptz, text[]);
--   (der Client fällt dann von selbst auf die volle Lesung zurück).
-- =============================================================================

create or replace function public.verlauf_nutzung(p_rolle text, p_von timestamp with time zone DEFAULT NULL::timestamp with time zone, p_ohne_ids text[] DEFAULT NULL::text[])
 RETURNS jsonb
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
  v_aus  jsonb;
begin
  if auth.uid() is null then
    raise exception 'verlauf_nutzung : lecture du Verlauf refusée' using errcode = '42501';
  end if;
  if coalesce(cardinality(p_ohne_ids), 0) > 20000 then
    raise exception 'verlauf_nutzung : au plus 20000 ids exclues' using errcode = '22023';
  end if;
  if p_rolle is null or btrim(p_rolle) = '' then
    return '{}'::jsonb;
  end if;
  -- Leseregel von verlauf_seite (20261101563800 = 20261031560300), Wort für Wort.
  v_alle := public.app_state_lesbar('state:eventlog') and public.app_state_lese_recht('verlauf.alle_lesen');
  if not v_alle then
    v_ids  := public.app_state_eigene_ids();
    v_refs := v_ids || array(select 'ma:' || i from unnest(v_ids) i)
                    || public.glocke_profile_des_kontos(auth.uid());
    v_name := public.app_state_eigener_name();
    v_dom  := public.verlauf_lesbare_domaenen();
  end if;
  select coalesce(jsonb_object_agg(d, n), '{}'::jsonb) into v_aus
    from (select coalesce(coalesce(l.payload ->> 'domaene_roh', l.domaene), '') d, count(*) n
            from public.event_log l
           where l.quelle_key = 'verlauf'
             and btrim(coalesce(l.rolle, '')) = btrim(p_rolle)
             and (p_von is null or l.am >= p_von)
             and (p_ohne_ids is null or not (coalesce(l.payload ->> 'id', 'ev-' || l.id) = any (p_ohne_ids)))
             and (v_alle
                  or coalesce(l.payload ->> 'domaene_roh', l.domaene) = any(v_dom)
                  or l.akteur = auth.uid()
                  or l.ref_text = any(v_refs)
                  or exists (select 1 from unnest(array['maId', 'mitarbeiterId', 'mitarbeiter', 'ma', 'name', 'person',
                                                        'wer', 'empfaenger', 'fahrer']) f
                              where (l.payload -> 'details' ->> f) = any(v_ids)
                                 or (v_name is not null and lower(btrim(l.payload -> 'details' ->> f)) = v_name)))
           group by 1) s;
  return v_aus;
end;
$function$;
revoke all on function public.verlauf_nutzung(text, timestamptz, text[]) from public, anon;
grant execute on function public.verlauf_nutzung(text, timestamptz, text[]) to authenticated, service_role;
