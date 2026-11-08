-- =============================================================================
-- LOT H2 (03.11.2026) — DIE LESUNGEN DES JOURNALS FÜR EINEN MITARBEITER
-- FINDEN IHRE ZEILEN ÜBER EINEN INDEX STATT ÜBER 42 000 payloads.
-- =============================================================================
-- BEFUND (Prod uvtruhrykxkvjutbzkup, nur Lesen, 03.11.2026, Lot H + H2) :
--   verlauf_seite(p_von => now() - 14 Tage, p_limit => 500)
--     Mitarbeiter 498 ms · administrator 26 ms ;
--   verlauf_nutzung('einsatzleiter', now() - 14 Tage)
--     Mitarbeiter 115 ms · administrator 71 ms.
--   Der Mitarbeiter (v_alle = false ; in Prod die EINZIGE Rolle ohne
--   verlauf.alle_lesen — alle 15 Dispo-Profile tragen es) liest nach der
--   Leseregel (W4 27.10 / r35, gleich seit 20261031560300) :
--       coalesce(payload ->> 'domaene_roh', domaene) = any(v_dom)   -- Menü-Domänen
--    or akteur = auth.uid()                                         -- eigene Einträge
--    or ref_text = any(v_refs)                                      -- eigene Bezüge
--    or details ->> f = any(v_ids)          f ∈ maId, mitarbeiterId, mitarbeiter,
--    or lower(btrim(details ->> f)) = v_name     ma, name, person, wer, empfaenger, fahrer
--   Kein Index trägt dieses ODER : EXPLAIN (inline, gleiche Werte) =
--   Index Scan event_log_2026_10_am_id_idx, « Rows Removed by Filter: 41 346 »,
--   SubPlan unnest × 42 233, 23 180 Puffer, 444 ms → 2 Zeilen. Über die GANZE
--   Tabelle trifft die Regel für diesen Mitarbeiter 10 Zeilen von 67 626.
--   verlauf_nutzung : dieselbe Regel, dazu btrim(coalesce(rolle, '')) ohne Index.
--
-- WAS :
--  ① public.verlauf_lese_schluessel(payload, domaene, akteur, ref_text) → text[]
--    IMMUTABLE : die Schlüssel, über die die Leseregel eine Zeile treffen KANN :
--      'd:' || coalesce(domaene_roh, domaene) · 'a:' || akteur · 'r:' || ref_text
--      'i:' || details ->> f · 'n:' || lower(btrim(details ->> f))   (die 9 f)
--    je höchstens 200 Zeichen (left) — ein GIN-Schlüssel darf nicht beliebig lang
--    sein ; das Kürzen macht den Index nur GRÖBER, nie enger (s. ③).
--  ② zwei Indizes auf der Mutter (auf jede Partition übertragen, auch auf künftige) :
--      event_log_verlauf_lese_idx  gin (verlauf_lese_schluessel(...)) where verlauf
--      event_log_verlauf_rolle_idx btree (btrim(coalesce(rolle, '')), am desc) where verlauf
--    + analyze public.event_log (Statistik des Index-Ausdrucks für den Planer).
--  ③ verlauf_seite und verlauf_nutzung : für v_alle Wort für Wort wie bisher
--    (gleicher Text, gleicher Plan). Für v_alle = false dieselbe Abfrage als
--    EXECUTE (Plan mit den echten Werten), mit EINER Bedingung mehr :
--      verlauf_lese_schluessel(...) && v_schluessel
--    v_schluessel = 'd:' ∪ v_dom, 'a:' auth.uid(), 'r:' ∪ v_refs, 'i:' ∪ v_ids,
--    'n:' v_name (gleich gekürzt). Jeder Zweig der Leseregel, der wahr ist,
--    macht einen gemeinsamen Schlüssel (x = y ⇒ left(x,200) = left(y,200)) :
--    die neue Bedingung folgt aus der Regel, sie schließt NICHTS aus, was die
--    Regel zeigt. Die Regel selbst steht danach unverändert in der Abfrage :
--    sie entscheidet weiter allein. Ergebnis gleich, Zeile für Zeile.
--  Gemessen (Prod, nur Lesen — ein Index lässt sich dort nicht probeweise
--  anlegen) : die 10 Kandidaten des Mitarbeiters über den Primärschlüssel
--  geholt + Regel + Sortierung = 0,8 ms Ausführung (statt 444 ms).
--
-- KOSTEN DER ANLAGE (Prod) : create index (nicht concurrently — das geht nicht
--   in der Transaktion einer Migration) hält SHARE auf event_log und jeder
--   Partition : Lesen läuft weiter, Schreiben ins Journal WARTET (es scheitert
--   nicht). Gemessen : die Schlüssel aller 67 626 Verlauf-Zeilen (Oktober
--   ~191 Mo + November) berechnen = 1,25 s ; mit Sortieren/Schreiben des GIN
--   (maintenance_work_mem 256 MB, alles im Speicher) ≈ 2–3 s ; der btree ≈ 0,3 s ;
--   analyze ≈ 1 s. Zusammen ≈ 4–5 s heute, ≈ 2–3 s je weiterem vollen Monat.
--   Danach je neue Verlauf-Zeile ~20 kurze Schlüssel (GIN fastupdate).
--
-- NICHT GEÄNDERT : verlauf_anhaengen (Schreibweg) ; die Leseregel und ihre
--   Hilfsfunktionen ; die Masken (verlauf_ohne_betraege / _fixgehalt) ;
--   Signaturen, RETURNS, STABLE SECURITY DEFINER, search_path, Rechte
--   (REVOKE public, anon / GRANT authenticated, service_role) ; keine Policy,
--   keine Zeile von role_permissions ; Aufbewahrung/Purge und PIN-Maske (Lot S2) ;
--   app_state_lesbar/schreibbar ; keine Daten (nichts gelöscht, nichts umgeschrieben).
--   verlauf_richtigstellungen / verlauf_zu_refs : nicht berührt.
-- GARDE : verlauf_seite / verlauf_nutzung müssen die Fassung von Prod = Staging
--   (03.11.2026, md5(prosrc) 0fd5c1b8… / c76f69f1…) oder schon diese sein —
--   sonst Abbruch, nichts geändert.
-- REJOUABLE : if not exists / create or replace ; zweimal gespielt = einmal.
-- ROLLBACK :
--   die create or replace von verlauf_seite aus 20261101563800 und von
--   verlauf_nutzung aus 20261101571000 erneut spielen ; dann
--   drop index if exists public.event_log_verlauf_lese_idx;
--   drop index if exists public.event_log_verlauf_rolle_idx;
--   drop function if exists public.verlauf_lese_schluessel(jsonb, text, uuid, text);
-- Bank : src/__tests__/h2/verlauf-lese-index-perf-pglite.test.js
-- =============================================================================

do $h2$
declare
  v_s text := (select md5(prosrc) from pg_proc
                where oid = to_regprocedure('public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)'));
  v_n text := (select md5(prosrc) from pg_proc
                where oid = to_regprocedure('public.verlauf_nutzung(text, timestamptz, text[])'));
  v_s_neu boolean := exists (select 1 from pg_proc
                where oid = to_regprocedure('public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)')
                  and prosrc like '%h2_verlauf_lese_index%');
  v_n_neu boolean := exists (select 1 from pg_proc
                where oid = to_regprocedure('public.verlauf_nutzung(text, timestamptz, text[])')
                  and prosrc like '%h2_verlauf_lese_index%');
begin
  if not (v_s_neu or v_s = '0fd5c1b8c4a786d6aa31e5bd152287ac') then
    raise exception 'H2 : verlauf_seite ist nicht die erwartete Fassung (md5 %)', coalesce(v_s, 'fehlt');
  end if;
  if not (v_n_neu or v_n = 'c76f69f1675867dc5f1605271857bff8') then
    raise exception 'H2 : verlauf_nutzung ist nicht die erwartete Fassung (md5 %)', coalesce(v_n, 'fehlt');
  end if;
end $h2$;

create or replace function public.verlauf_lese_schluessel(p_payload jsonb, p_domaene text, p_akteur uuid, p_ref text)
 RETURNS text[]
 LANGUAGE sql
 IMMUTABLE PARALLEL SAFE
 SET search_path TO 'public', 'pg_temp'
AS $function$
  -- h2_verlauf_lese_index : die Schlüssel, über die die Leseregel von
  -- verlauf_seite eine Zeile treffen kann (Index-Ausdruck ; nur ein Vorfilter).
  select array_remove(array[
    'd:' || left(coalesce(p_payload ->> 'domaene_roh', p_domaene), 200),
    'a:' || p_akteur::text,
    'r:' || left(p_ref, 200),
    'i:' || left(p_payload -> 'details' ->> 'maId', 200),
    'i:' || left(p_payload -> 'details' ->> 'mitarbeiterId', 200),
    'i:' || left(p_payload -> 'details' ->> 'mitarbeiter', 200),
    'i:' || left(p_payload -> 'details' ->> 'ma', 200),
    'i:' || left(p_payload -> 'details' ->> 'name', 200),
    'i:' || left(p_payload -> 'details' ->> 'person', 200),
    'i:' || left(p_payload -> 'details' ->> 'wer', 200),
    'i:' || left(p_payload -> 'details' ->> 'empfaenger', 200),
    'i:' || left(p_payload -> 'details' ->> 'fahrer', 200),
    'n:' || left(lower(btrim(p_payload -> 'details' ->> 'maId')), 200),
    'n:' || left(lower(btrim(p_payload -> 'details' ->> 'mitarbeiterId')), 200),
    'n:' || left(lower(btrim(p_payload -> 'details' ->> 'mitarbeiter')), 200),
    'n:' || left(lower(btrim(p_payload -> 'details' ->> 'ma')), 200),
    'n:' || left(lower(btrim(p_payload -> 'details' ->> 'name')), 200),
    'n:' || left(lower(btrim(p_payload -> 'details' ->> 'person')), 200),
    'n:' || left(lower(btrim(p_payload -> 'details' ->> 'wer')), 200),
    'n:' || left(lower(btrim(p_payload -> 'details' ->> 'empfaenger')), 200),
    'n:' || left(lower(btrim(p_payload -> 'details' ->> 'fahrer')), 200)
  ], null)
$function$;
revoke all on function public.verlauf_lese_schluessel(jsonb, text, uuid, text) from public, anon, authenticated;
grant execute on function public.verlauf_lese_schluessel(jsonb, text, uuid, text) to service_role;

create index if not exists event_log_verlauf_lese_idx on public.event_log
  using gin (public.verlauf_lese_schluessel(payload, domaene, akteur, ref_text))
  where quelle_key = 'verlauf';
create index if not exists event_log_verlauf_rolle_idx on public.event_log
  (btrim(coalesce(rolle, '')), am desc)
  where quelle_key = 'verlauf';
analyze public.event_log;

create or replace function public.verlauf_seite(p_domaene text DEFAULT NULL::text, p_von timestamp with time zone DEFAULT NULL::timestamp with time zone, p_bis timestamp with time zone DEFAULT NULL::timestamp with time zone, p_ref text DEFAULT NULL::text, p_vor_am timestamp with time zone DEFAULT NULL::timestamp with time zone, p_vor_id bigint DEFAULT NULL::bigint, p_limit integer DEFAULT 200)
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
  v_schluessel text[];
begin
  if auth.uid() is null then
    raise exception 'verlauf_seite : lecture du Verlauf refusée' using errcode = '42501';
  end if;
  -- W4 27.10.2026 : le journal entier pour qui lit le KV du journal ET n'est
  -- pas seulement Mitarbeiter ; sinon, ce qui me regarde.
  -- r35 27.10.2026 : « ce qui me regarde » = aussi les domaines de mes menus
  -- (verlauf_domaene_recht) et les lignes dont la ref est un de mes profils.
  v_alle := public.app_state_lesbar('state:eventlog') and public.app_state_lese_recht('verlauf.alle_lesen');
  if not v_alle then
    v_ids  := public.app_state_eigene_ids();
    v_refs := v_ids || array(select 'ma:' || i from unnest(v_ids) i)
                    || public.glocke_profile_des_kontos(auth.uid());
    v_name := public.app_state_eigener_name();
    v_dom  := public.verlauf_lesbare_domaenen();
  end if;
  if v_alle then
  return query
    select l.id, coalesce(l.payload ->> 'id', 'ev-' || l.id), l.am,
           coalesce(l.payload ->> 'domaene_roh', l.domaene), l.aktion, l.akteur_name,
           l.rolle, l.ref_text,
           -- QCM C3 b 30.10.2026 : le Fixgehalt d'une personne pour lohn.betraege_lesen seul.
           case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.vorher
                else public.verlauf_ohne_fixgehalt(l.vorher) end,
           case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.nachher
                else public.verlauf_ohne_fixgehalt(l.nachher) end,
           l.grund,
           -- 27.10.2026 : les montants d'une Abrechnung pour lohn.betraege_lesen seul.
           -- Hotfix r363.7.1 31.10.2026 : Skalar/null unverändert (sonst 22023).
           -- r3638 01.11.2026 : die Maske auf allen Ebenen, Objekte und Arrays (verlauf_ohne_betraege).
           case when v_euro or coalesce(jsonb_typeof(l.payload -> 'details'), 'null') not in ('object', 'array') then l.payload -> 'details'
                else public.verlauf_ohne_betraege(l.payload -> 'details') end,
           l.payload -> 'dateien', l.demo
      from public.event_log l
     where l.quelle_key = 'verlauf'
       and (p_domaene is null or l.domaene = p_domaene or l.payload ->> 'domaene_roh' = p_domaene)
       and (p_von is null or l.am >= p_von)
       and (p_bis is null or l.am < p_bis)
       and (p_ref is null or l.ref_text = p_ref)
       and (p_vor_am is null or (l.am, l.id) < (p_vor_am, coalesce(p_vor_id, 9223372036854775807)))
       and (v_alle
            or coalesce(l.payload ->> 'domaene_roh', l.domaene) = any(v_dom)
            or l.akteur = auth.uid()
            or l.ref_text = any(v_refs)
            or exists (select 1 from unnest(array['maId', 'mitarbeiterId', 'mitarbeiter', 'ma', 'name', 'person',
                                                  'wer', 'empfaenger', 'fahrer']) f
                        where (l.payload -> 'details' ->> f) = any(v_ids)
                           or (v_name is not null and lower(btrim(l.payload -> 'details' ->> f)) = v_name)))
     order by l.am desc, l.id desc
     limit least(greatest(coalesce(p_limit, 200), 1), 500);
  else
  -- h2_verlauf_lese_index 03.11.2026 : dieselbe Abfrage, Plan mit den echten
  -- Werten (EXECUTE), und vorab der Index event_log_verlauf_lese_idx :
  -- jeder wahre Zweig der Regel ergibt einen gemeinsamen Schlüssel ; die Regel
  -- bleibt unverändert und entscheidet allein.
  v_schluessel := array_remove(
       array(select 'd:' || left(d, 200) from unnest(v_dom) d)
    || ('a:' || auth.uid()::text)
    || array(select 'r:' || left(r, 200) from unnest(v_refs) r)
    || array(select 'i:' || left(i, 200) from unnest(v_ids) i)
    || ('n:' || left(v_name, 200)), null);
  return query execute $q$
    select l.id, coalesce(l.payload ->> 'id', 'ev-' || l.id), l.am,
           coalesce(l.payload ->> 'domaene_roh', l.domaene), l.aktion, l.akteur_name,
           l.rolle, l.ref_text,
           case when $8 or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.vorher
                else public.verlauf_ohne_fixgehalt(l.vorher) end,
           case when $8 or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.nachher
                else public.verlauf_ohne_fixgehalt(l.nachher) end,
           l.grund,
           case when $8 or coalesce(jsonb_typeof(l.payload -> 'details'), 'null') not in ('object', 'array') then l.payload -> 'details'
                else public.verlauf_ohne_betraege(l.payload -> 'details') end,
           l.payload -> 'dateien', l.demo
      from public.event_log l
     where l.quelle_key = 'verlauf'
       and public.verlauf_lese_schluessel(l.payload, l.domaene, l.akteur, l.ref_text) && $13
       and ($1 is null or l.domaene = $1 or l.payload ->> 'domaene_roh' = $1)
       and ($2 is null or l.am >= $2)
       and ($3 is null or l.am < $3)
       and ($4 is null or l.ref_text = $4)
       and ($5 is null or (l.am, l.id) < ($5, coalesce($6, 9223372036854775807)))
       and (coalesce(l.payload ->> 'domaene_roh', l.domaene) = any($9)
            or l.akteur = auth.uid()
            or l.ref_text = any($10)
            or exists (select 1 from unnest(array['maId', 'mitarbeiterId', 'mitarbeiter', 'ma', 'name', 'person',
                                                  'wer', 'empfaenger', 'fahrer']) f
                        where (l.payload -> 'details' ->> f) = any($11)
                           or ($12 is not null and lower(btrim(l.payload -> 'details' ->> f)) = $12)))
     order by l.am desc, l.id desc
     limit least(greatest(coalesce($7, 200), 1), 500)
  $q$ using p_domaene, p_von, p_bis, p_ref, p_vor_am, p_vor_id, p_limit, v_euro,
            v_dom, v_refs, v_ids, v_name, v_schluessel;
  end if;
end;
$function$;
revoke all on function public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer) from public, anon;
grant execute on function public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer) to authenticated, service_role;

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
  v_schluessel text[];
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
  if v_alle then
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
  else
  -- h2_verlauf_lese_index 03.11.2026 : wie verlauf_seite — dieselbe Abfrage
  -- (EXECUTE), vorab der Index ; die Regel bleibt und entscheidet allein.
  v_schluessel := array_remove(
       array(select 'd:' || left(d, 200) from unnest(v_dom) d)
    || ('a:' || auth.uid()::text)
    || array(select 'r:' || left(r, 200) from unnest(v_refs) r)
    || array(select 'i:' || left(i, 200) from unnest(v_ids) i)
    || ('n:' || left(v_name, 200)), null);
  execute $q$
  select coalesce(jsonb_object_agg(d, n), '{}'::jsonb)
    from (select coalesce(coalesce(l.payload ->> 'domaene_roh', l.domaene), '') d, count(*) n
            from public.event_log l
           where l.quelle_key = 'verlauf'
             and public.verlauf_lese_schluessel(l.payload, l.domaene, l.akteur, l.ref_text) && $8
             and btrim(coalesce(l.rolle, '')) = btrim($1)
             and ($2 is null or l.am >= $2)
             and ($3 is null or not (coalesce(l.payload ->> 'id', 'ev-' || l.id) = any ($3)))
             and (coalesce(l.payload ->> 'domaene_roh', l.domaene) = any($4)
                  or l.akteur = auth.uid()
                  or l.ref_text = any($5)
                  or exists (select 1 from unnest(array['maId', 'mitarbeiterId', 'mitarbeiter', 'ma', 'name', 'person',
                                                        'wer', 'empfaenger', 'fahrer']) f
                              where (l.payload -> 'details' ->> f) = any($6)
                                 or ($7 is not null and lower(btrim(l.payload -> 'details' ->> f)) = $7)))
           group by 1) s
  $q$ into v_aus using p_rolle, p_von, p_ohne_ids, v_dom, v_refs, v_ids, v_name, v_schluessel;
  end if;
  return v_aus;
end;
$function$;
revoke all on function public.verlauf_nutzung(text, timestamptz, text[]) from public, anon;
grant execute on function public.verlauf_nutzung(text, timestamptz, text[]) to authenticated, service_role;

do $h2$
begin
  if not exists (select 1 from pg_proc where oid = 'public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)'::regprocedure
                    and prosrc like '%h2_verlauf_lese_index%')
     or not exists (select 1 from pg_proc where oid = 'public.verlauf_nutzung(text, timestamptz, text[])'::regprocedure
                    and prosrc like '%h2_verlauf_lese_index%')
     or to_regclass('public.event_log_verlauf_lese_idx') is null
     or to_regclass('public.event_log_verlauf_rolle_idx') is null then
    raise exception 'H2 : Fassung nach der Migration unvollständig';
  end if;
end $h2$;
