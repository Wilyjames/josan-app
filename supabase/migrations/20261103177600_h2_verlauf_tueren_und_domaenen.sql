-- =============================================================================
-- LOT H2 Folge (03.11.2026) — DIE ZWEI ANDEREN TÜREN DES VERLAUFS NEHMEN DEN
-- LESE-INDEX, UND DIE MENÜ-DOMÄNEN WERDEN IN EINEM ZUG BEWERTET.
-- =============================================================================
-- BEFUND (Prod uvtruhrykxkvjutbzkup, nur Lesen, 03.11.2026 ; « kalt » = neue
--   Verbindung, « warm » = dritter Aufruf derselben Verbindung, Planung + Ausführung) :
--     verlauf_richtigstellungen()        Mitarbeiter 167 / 70 ms   Admin 97 / 54 ms
--     verlauf_zu_refs(60 Bezüge)         Mitarbeiter  22 /  3 ms   Admin 194 / 158 ms
--     verlauf_lesbare_domaenen()         21 / 9,6 ms (jede Rolle)
--   ① Die zwei Türen tragen die Leseregel von verlauf_seite Wort für Wort ;
--     für den Mitarbeiter (v_alle = false) liest die Regel dieselben ~42 000
--     payloads wie verlauf_seite vor 20261103177500.
--   ② verlauf_lesbare_domaenen() ruft hat_recht(v.recht) = authorize(v.recht)
--     für jede der 68 Zeilen von verlauf_domaene_recht ; jedes authorize ruft
--     aktuelle_rollen_enum() → aktuelle_rollen() (md5 + profiles + app_config).
--     Diese Funktion ruft jede Tür des Verlaufs für den Mitarbeiter : sie
--     allein war 8–9 ms der ~12 ms Vorlauf (warm), 17 ms kalt.
--
-- WAS :
--  ① verlauf_richtigstellungen, verlauf_zu_refs : wie verlauf_seite in
--    20261103177500 — für v_alle Wort für Wort wie bisher ; für v_alle = false
--    dieselbe Abfrage als EXECUTE mit dem Vorfilter
--      verlauf_lese_schluessel(...) && v_schluessel   (event_log_verlauf_lese_idx).
--    Der Vorfilter folgt aus der Regel ; die Regel steht unverändert dahinter
--    und entscheidet allein → Ergebnis gleich, Zeile für Zeile.
--  ② verlauf_lesbare_domaenen() : aktuelle_rollen_enum() EINMAL, dann eine
--    Verknüpfung verlauf_domaene_recht ⋈ role_permissions. Das ist authorize()
--    (Prod = Staging, md5 5a9fd7aa…) wörtlich in eine Abfrage gezogen :
--      authorize(p) = exists(role_permissions rp where rp.permission = p
--                            and rp.rolle = any(aktuelle_rollen_enum()))
--    und hat_recht(p) = authorize(p) (md5 c7527736…). NUR wenn beide genau
--    diese Fassung tragen ; sonst bleibt verlauf_lesbare_domaenen wie sie ist
--    (NOTICE). Geprüft in Prod (29 Profile = jede Kombination role/drole/droles/
--    aktiv + ein Konto ohne Profil) und Staging (28) : alt = neu für alle.
--    Gemessen (Prod, Ausdruck inline) : 21 → 12 ms kalt, 9,6 → 1,7 ms warm.
--    WER authorize() ÄNDERT, ÄNDERT AUCH DIESE FUNKTION (Kommentar im Körper).
--  Mitarbeiter verlauf_seite (Prod, kalt, ein Aufruf : Vorlauf + die Abfrage
--    über ihre 10 Kandidaten mit festem p_von) : 35 → 26 ms.
--
-- NICHT GEÄNDERT : verlauf_seite, verlauf_nutzung (20261103177500), authorize,
--   hat_recht, aktuelle_rollen*, app_state_lesbar/schreibbar, verlauf_anhaengen ;
--   Signaturen, RETURNS, STABLE SECURITY DEFINER, search_path, Rechte ;
--   keine Policy, keine Zeile von role_permissions ; keine Daten. Der Admin-Weg
--   von verlauf_zu_refs (194 ms) bleibt : er liegt nicht an der Leseregel.
-- GARDE : verlauf_richtigstellungen (md5 7d21c004… oder die Fassung LOT H 20261103177200), verlauf_zu_refs
--   (7e2b57b7…), verlauf_lesbare_domaenen (3b81bf7b…) = Prod = Staging oder
--   schon diese Fassung ; verlauf_lese_schluessel und event_log_verlauf_lese_idx
--   da (20261103177500) — sonst Abbruch, nichts geändert.
-- REJOUABLE : create or replace ; zweimal gespielt = einmal.
-- ROLLBACK : die create or replace von verlauf_richtigstellungen aus
--   20261101572000, von verlauf_zu_refs aus 20261101573000 und von
--   verlauf_lesbare_domaenen aus 20261029180400 erneut spielen.
-- Bank : src/__tests__/h2/verlauf-tueren-domaenen-perf-pglite.test.js
-- =============================================================================

do $h2$
declare
  v_fehl text[] := '{}';
  r record;
begin
  for r in select * from (values
      ('public.verlauf_richtigstellungen(text, integer, text[])', '7d21c004d89127010c2f988810e73d3a'),
      ('public.verlauf_zu_refs(text[], integer)',                 '7e2b57b7dff82fc4f62d2bf494aacc51'),
      ('public.verlauf_lesbare_domaenen()',                       '3b81bf7b6660bae3e24f10c8e783fa1f')) v(sig, m)
  loop
    if not exists (select 1 from pg_proc where oid = to_regprocedure(r.sig)
                     and (md5(prosrc) = r.m or prosrc like '%h2_verlauf_tueren%'
                          or (r.sig like 'public.verlauf_richtigstellungen%' and prosrc like '%LOT H : sans cible%'))) then
      v_fehl := v_fehl || r.sig;
    end if;
  end loop;
  if to_regprocedure('public.verlauf_lese_schluessel(jsonb, text, uuid, text)') is null
     or to_regclass('public.event_log_verlauf_lese_idx') is null then
    v_fehl := v_fehl || '20261103177500'::text;
  end if;
  if cardinality(v_fehl) > 0 then
    raise exception 'H2 Folge : nicht die erwartete Fassung : %', v_fehl;
  end if;
end $h2$;

-- ② -------------------------------------------------------------------------
do $h2$
begin
  if not (exists (select 1 from pg_proc where oid = to_regprocedure('public.authorize(text)')
                    and md5(prosrc) = '5a9fd7aa9400bff06463e25a6b610805')
          and exists (select 1 from pg_proc where oid = to_regprocedure('public.hat_recht(text)')
                    and md5(prosrc) = 'c7527736758e2ff3ee29349cd0c5d2ec')) then
    raise notice 'H2 Folge : authorize/hat_recht nicht die Fassung von Prod — verlauf_lesbare_domaenen bleibt';
    return;
  end if;
  execute $fn$
create or replace function public.verlauf_lesbare_domaenen()
 RETURNS text[]
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_r public.rolle[] := public.aktuelle_rollen_enum();
begin
  -- h2_verlauf_tueren 03.11.2026 : hat_recht(v.recht) = authorize(v.recht) für
  -- jede Zeile, hier in EINEM Zug : authorize(p) = exists(role_permissions
  -- rp where rp.permission = p and rp.rolle = any(aktuelle_rollen_enum())).
  -- WER authorize() ÄNDERT, ÄNDERT AUCH DIESE FUNKTION.
  return (select coalesce(array_agg(distinct v.domaene), '{}'::text[])
            from public.verlauf_domaene_recht v
           where exists (select 1 from public.role_permissions rp
                          where rp.permission = v.recht and rp.rolle = any (v_r)));
end;
$function$
$fn$;
end $h2$;
revoke all on function public.verlauf_lesbare_domaenen() from public, anon;
grant execute on function public.verlauf_lesbare_domaenen() to authenticated, service_role;

-- ① -------------------------------------------------------------------------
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
  v_schluessel text[];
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
  -- Zug 5 (04.11.2026) : LOT H 20261103177200 bleibt erhalten — ohne Ziele trägt event_log_aktion_idx.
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
  if v_alle then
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
  else
  -- h2_verlauf_tueren 03.11.2026 : wie verlauf_seite (20261103177500) — dieselbe
  -- Abfrage (EXECUTE), vorab der Lese-Index ; die Regel bleibt und entscheidet allein.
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
           case when $3 or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.vorher
                else public.verlauf_ohne_fixgehalt(l.vorher) end,
           case when $3 or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.nachher
                else public.verlauf_ohne_fixgehalt(l.nachher) end,
           l.grund,
           case when $3 or coalesce(jsonb_typeof(l.payload -> 'details'), 'null') not in ('object', 'array') then l.payload -> 'details'
                else public.verlauf_ohne_betraege(l.payload -> 'details') end,
           l.payload -> 'dateien', l.demo
      from public.event_log l
     where l.quelle_key = 'verlauf'
       and public.verlauf_lese_schluessel(l.payload, l.domaene, l.akteur, l.ref_text) && $9
       and (l.aktion = $1 or coalesce(l.payload ->> 'id', 'ev-' || l.id) = any($4))
       and (coalesce(l.payload ->> 'domaene_roh', l.domaene) = any($5)
            or l.akteur = auth.uid()
            or l.ref_text = any($6)
            or exists (select 1 from unnest(array['maId', 'mitarbeiterId', 'mitarbeiter', 'ma', 'name', 'person',
                                                  'wer', 'empfaenger', 'fahrer']) f
                        where (l.payload -> 'details' ->> f) = any($7)
                           or ($8 is not null and lower(btrim(l.payload -> 'details' ->> f)) = $8)))
     order by l.am desc, l.id desc
     limit least(greatest(coalesce($2, 5000), 1), 5000)
  $q$ using p_aktion, p_limit, v_euro, v_ziele, v_dom, v_refs, v_ids, v_name, v_schluessel;
  end if;
end;
$function$;
revoke all on function public.verlauf_richtigstellungen(text, integer, text[]) from public, anon;
grant execute on function public.verlauf_richtigstellungen(text, integer, text[]) to authenticated, service_role;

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
  v_schluessel text[];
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
  if v_alle then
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
  else
  -- h2_verlauf_tueren 03.11.2026 : wie verlauf_seite (20261103177500).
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
           case when $3 or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.vorher
                else public.verlauf_ohne_fixgehalt(l.vorher) end,
           case when $3 or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.nachher
                else public.verlauf_ohne_fixgehalt(l.nachher) end,
           l.grund,
           case when $3 or coalesce(jsonb_typeof(l.payload -> 'details'), 'null') not in ('object', 'array') then l.payload -> 'details'
                else public.verlauf_ohne_betraege(l.payload -> 'details') end,
           l.payload -> 'dateien', l.demo
      from public.event_log l
     where l.quelle_key = 'verlauf'
       and public.verlauf_lese_schluessel(l.payload, l.domaene, l.akteur, l.ref_text) && $8
       and l.ref_text is not null
       and (btrim(l.ref_text) = any($1)
            or (l.ref_text like '{%' and substring(l.ref_text from '"entscheidung"\s*:\s*"([^"\\]*)"') = any($1)))
       and (coalesce(l.payload ->> 'domaene_roh', l.domaene) = any($4)
            or l.akteur = auth.uid()
            or l.ref_text = any($5)
            or exists (select 1 from unnest(array['maId', 'mitarbeiterId', 'mitarbeiter', 'ma', 'name', 'person',
                                                  'wer', 'empfaenger', 'fahrer']) f
                        where (l.payload -> 'details' ->> f) = any($6)
                           or ($7 is not null and lower(btrim(l.payload -> 'details' ->> f)) = $7)))
     order by l.am desc, l.id desc
     limit least(greatest(coalesce($2, 5000), 1), 5000)
  $q$ using p_refs, p_limit, v_euro, v_dom, v_refs, v_ids, v_name, v_schluessel;
  end if;
end;
$function$;
revoke all on function public.verlauf_zu_refs(text[], integer) from public, anon;
grant execute on function public.verlauf_zu_refs(text[], integer) to authenticated, service_role;

do $h2$
begin
  if not exists (select 1 from pg_proc where oid = 'public.verlauf_richtigstellungen(text, integer, text[])'::regprocedure
                    and prosrc like '%h2_verlauf_tueren%')
     or not exists (select 1 from pg_proc where oid = 'public.verlauf_zu_refs(text[], integer)'::regprocedure
                    and prosrc like '%h2_verlauf_tueren%') then
    raise exception 'H2 Folge : Fassung nach der Migration unvollständig';
  end if;
end $h2$;
