-- =============================================================================
-- 20261130198600 · M3 vague 4 G4-fix, 30.11.2026 — réserve 1 de la relecture de 198000 : UN RENVOI EST UN NOUVEL ÉPISODE.
--   Clé EXISTANTE (198000), toujours AUS : read_from["glocke:meneurs_keine_auferstehung_1130"] = "an" (avec 1064).
-- =============================================================================
-- CONSTAT (fiche, « Vor dem Einschalten ») : sous AN, une semaine RENVOYÉE (Wochenplan erneut gesendet) fait taire
--  l'Erinnerung d'étage 1. bestaetigung_erinnern / bestaetigung_einsatzplanung_erinnern retirent l'étage 1 posé avant
--  le dernier envoi (created_at < gesendet), puis le reposent le lendemain sous le MÊME id avec le MÊME contenu :
--  e6_glocke_setzen (198000) le laisse retiré.
-- CORRECTIF — option (b) de la fiche, recommandée par la relecture : « gesendet » est porté dans daten.
--  · les deux meneurs passent 'gesendet' (l'envoi de la semaine, UTC, forme fixe YYYY-MM-DDTHH:MI:SS.USZ) dans p_daten —
--    une ligne chacun, rien d'autre ne bouge ; les huit autres appelants d'e6 ne passent pas cette clé ;
--  · e6_glocke_setzen (CORPS DE DÉPART = 198000, md5 d5ca3aa0…) :
--    – HORS garde (v_1064 faux : une des deux clés absente) : 'gesendet' est ôté de daten avant l'écriture ⇒ la ligne
--      écrite, la comparaison et le compte rendu sont ceux d'avant, octet pour octet ;
--    – SOUS garde : une ligne RETIRÉE repart si son envoi (daten ->> 'gesendet') diffère de celui qui arrive — un nouvel
--      envoi est un nouveau contenu ; un simple retrait (même envoi) reste respecté ;
--    – dans les deux cas, le contenu se compare SANS 'gesendet' : une cloche OUVERTE n'est pas réécrite pour l'envoi
--      seul (pas de rafale à l'allumage sur les cloches ouvertes posées sans 'gesendet' ; l'étage 2, que le renvoi
--      laisse en place, n'est pas re-sonné ; et l'extinction de la clé après une période AN ne re-sonne rien).
--      Prod 30.11 (lecture seule, agrégats) : 0 notification dont daten porte 'gesendet', 0 daten non objet ⇒ cette
--      comparaison rend exactement celle d'avant sur toutes les lignes existantes.
--  · Passage AUS → AN : une ligne retirée AVANT l'allumage (daten sans 'gesendet') et rappelée sous AN repart une
--    fois (comme aujourd'hui sous AUS) — aucune ligne n'est perdue, au pire un rappel de plus.
-- DROITS : re-émis à l'identique (SECURITY DEFINER ; search_path public, pg_temp ; revoke all from public, anon,
--  authenticated — l'EXECUTE de service_role, l'ACL et les commentaires des meneurs sont conservés par « create or
--  replace »). Aucun DELETE, aucun DROP, aucune donnée. Rejouable.
-- CONTRÔLE AVANT POSE (prod, lecture seule) : select proname, md5(prosrc) from pg_proc where proname in
--  ('e6_glocke_setzen', 'bestaetigung_erinnern', 'bestaetigung_einsatzplanung_erinnern');
--  attendu AVANT : e6 d5ca3aa055e8360f4b952b9f837130f0 (198000), bestaetigung_erinnern a527b17598ce4dd346d725804e19e145
--   (20261106150200), bestaetigung_einsatzplanung_erinnern c0358aca02374b203f663d29cad0562c (20261107180100) ;
--  APRÈS : e6 118627f21e850f7740535aed5ee09a20, bestaetigung_erinnern f3154aa4294197545abea2233c8edbd0,
--   bestaetigung_einsatzplanung_erinnern 51af1348c62ada2ef23dab0b0c9e1985. Toute autre valeur avant : NE PAS poser.
-- INVERSE (JAMAIS JOUÉ D'OFFICE) : supabase/rollback/20261130198600_g4fix_glocke_neues_senden_inverse.sql (→ état 198000).
-- FICHE : docs/schalter/glocke-meneurs-keine-auferstehung-1130.md.
-- BANC : src/__tests__/v4-g4-fix/glocke-neues-senden-pglite.test.js (G4FIX_OHNE=1 : rouge sans ce fichier).
-- =============================================================================

create or replace function public.e6_glocke_setzen(p_an text, p_quelle text, p_typ text, p_prio text,
  p_titel text, p_text text, p_ziel jsonb, p_daten jsonb)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_emp uuid; v_besitzer uuid; v_id uuid;
  v_geschr int := 0; v_unver int := 0; v_fremd int := 0; v_n int := 0;
  v_quelle text := nullif(left(btrim(coalesce(p_quelle, '')), 160), '');
  v_daten jsonb := case when p_daten = '{}'::jsonb then null else p_daten end;
  -- G4 (20261130198000) : n°1064 aux meneurs — une ligne RETIRÉE au contenu identique reste retirée, sous
  -- read_from["glocke:keine_auferstehung_1064"] = "an" ET read_from["glocke:meneurs_keine_auferstehung_1130"] = "an".
  v_1064 boolean := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false)
                and coalesce((select c.value ->> 'glocke:meneurs_keine_auferstehung_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
begin
  -- G4-fix (20261130198600) : « gesendet » (l'envoi de la semaine, porté par bestaetigung_erinnern et
  -- bestaetigung_einsatzplanung_erinnern) n'entre en table que sous la garde ; hors garde il est ôté, et la ligne
  -- écrite est celle d'avant, octet pour octet.
  if not v_1064 and jsonb_typeof(v_daten) = 'object' and v_daten ? 'gesendet' then
    v_daten := nullif(v_daten - 'gesendet', '{}'::jsonb);
  end if;
  perform set_config('josan.intern', 'on', true);
  for v_emp in select public.glocke_empfaenger(p_an) loop
    v_n := v_n + 1;
    v_besitzer := null;
    select x.absender_id into v_besitzer from public.notifications x
     where x.empfaenger_id = v_emp and x.quelle_id = v_quelle;
    if v_besitzer is not null and exists (select 1 from public.profiles p where p.id = v_besitzer and p.role = 'mitarbeiter') then
      v_fremd := v_fremd + 1; continue;                                      -- E1 ② : bleibt stehen
    end if;
    v_id := null;
    insert into public.notifications as n
      (empfaenger_id, an, typ, prioritaet, titel, text, ziel, deadline, daten, quelle_id, absender_id)
    values (v_emp, p_an, left(p_typ, 60), p_prio::public.notification_prioritaet,
            left(coalesce(nullif(btrim(p_titel), ''), 'Benachrichtigung'), 200),
            nullif(left(coalesce(p_text, ''), 2000), ''), p_ziel,
            null, v_daten, v_quelle, null)
    on conflict (empfaenger_id, quelle_id) where quelle_id is not null
    do update set
      an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
      titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
      deadline = excluded.deadline, daten = excluded.daten,
      created_at = now(), gelesen_am = null, bestaetigt_am = null,
      abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
      push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
      push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
    -- G4-fix (198600) : le contenu se compare SANS « gesendet » (une cloche ouverte n'est pas réécrite pour l'envoi
    -- seul : ni à l'allumage, ni pour l'étage 2 que le renvoi laisse en place) ; une cloche RETIRÉE dont l'envoi a
    -- changé repart (un nouvel envoi = un nouvel épisode), une cloche retirée du même envoi reste retirée.
    where (n.typ, n.prioritaet, n.titel, n.text, n.ziel,
           case when jsonb_typeof(n.daten) = 'object' then n.daten - 'gesendet' else n.daten end, n.deadline)
          is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text, excluded.ziel,
           case when jsonb_typeof(excluded.daten) = 'object' then excluded.daten - 'gesendet' else excluded.daten end, excluded.deadline)
       or (n.zurueckgezogen_am is not null and not v_1064)   -- G4 (198000) : n°1064, keine Auferstehung im Gleichen
       or (n.zurueckgezogen_am is not null and v_1064 and (excluded.daten ->> 'gesendet') is not null
           and (n.daten ->> 'gesendet') is distinct from (excluded.daten ->> 'gesendet'))   -- G4-fix (198600) : nouvel envoi
    returning n.id into v_id;
    if v_id is not null then v_geschr := v_geschr + 1; else v_unver := v_unver + 1; end if;
  end loop;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('empfaenger', v_n, 'geschrieben', v_geschr, 'unveraendert', v_unver, 'fremder_absender', v_fremd);
end $$;
revoke all on function public.e6_glocke_setzen(text, text, text, text, text, text, jsonb, jsonb) from public, anon, authenticated;

create or replace function public.bestaetigung_erinnern(p_jetzt timestamptz default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_jetzt timestamptz := coalesce(p_jetzt, now());
  v_heute date := (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin')::date;
  v_stunde int := extract(hour from (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin'))::int;
  v_wa jsonb; v_conf2 jsonb; v_conf jsonb; v_text text; v_antr jsonb; v_frei jsonb;
  v_antr_unlesbar boolean := false; v_frei_unlesbar boolean := false; v_ungueltig int := 0;
  v_ohne jsonb; v_ohne_unlesbar boolean := false;
  x record; r jsonb; v_basis text; v_stufe int; v_alt int; v_tage int; v_n int; v_grund text;
  v_personen int := 0; v_erinnert int := 0; v_unver int := 0; v_zurueck int := 0; v_ohne_ma int := 0;
begin
  if coalesce((select c.value ->> 'bestaetigung:erinnerung_server' from public.app_config c where c.key = 'read_from'), 'an') = 'aus' then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if v_stunde < 7 or v_stunde >= 21 then
    return jsonb_build_object('lauf', 'nacht', 'stunde', v_stunde);
  end if;
  begin
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g') into strict v_text from public.app_state a where a.key = 'state:wa';
    v_wa := v_text::jsonb;
    if jsonb_typeof(v_wa) <> 'object' then raise exception 'state:wa ist kein Objekt'; end if;
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g') into strict v_text from public.app_state a where a.key = 'state:conf2';
    v_conf2 := v_text::jsonb;
    if jsonb_typeof(v_conf2) <> 'object' then raise exception 'state:conf2 ist kein Objekt'; end if;
  exception when others then
    v_grund := left(sqlerrm, 300);
    perform public.log_event('bestaetigung_erinnerung.quelle_unlesbar', 'app_state', null,
      jsonb_build_object('grund', v_grund, 'stunde', v_stunde));
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', v_grund, 'journalisiert', true,
      'unlesbar_7_tage', (select count(*)::int from public.event_log e
                           where e.typ = 'bestaetigung_erinnerung.quelle_unlesbar' and e.am >= now() - interval '7 days'));
  end;
  -- Tour 9 (kv_spiegel.wa = « an ») : die Liste der beim Senden verwaisten Zellen lebt in
  --  state:wa_ohne ({ <wk>: « b0:t2:p1,… » }), NICHT mehr in state:wa (der Spiegel kvs_wa machte
  --  aus « ohne:<wk> » eine Zeile wochenplan_versand). Sie wird hier als « ohne:<wk> » in v_wa
  --  gelegt : bestaetigung_offen (eine Signatur) liest sie wie bisher. Fehlt sie → leer ;
  --  unlesbar oder kein Objekt → leer UND gesagt (ohne_liste_unlesbar), nie eine Ausnahme.
  begin
    select (select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:wa_ohne') into v_ohne;
    if v_ohne is not null and jsonb_typeof(v_ohne) <> 'object' then v_ohne := null; v_ohne_unlesbar := true; end if;
  exception when others then v_ohne := null; v_ohne_unlesbar := true;
  end;
  v_wa := (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(v_wa) x(k, v) where left(k, 5) <> 'ohne:')
          || coalesce((select jsonb_object_agg('ohne:' || k, v) from jsonb_each(v_ohne) x(k, v) where jsonb_typeof(v) = 'string'), '{}'::jsonb);
  begin
    select coalesce((select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:conf'), '{}'::jsonb) into v_conf;
    if jsonb_typeof(v_conf) <> 'object' then v_conf := '{}'::jsonb; end if;
  exception when others then v_conf := '{}'::jsonb;
  end;
  -- Abwesenheiten (Lehre des Clients bei gefallener Lesung, s. Kopf)
  begin
    select coalesce((select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:antraege'), '[]'::jsonb) into v_antr;
    if jsonb_typeof(v_antr) <> 'array' then v_antr := '[]'::jsonb; v_antr_unlesbar := true; end if;
  exception when others then v_antr := '[]'::jsonb; v_antr_unlesbar := true;
  end;
  begin
    select (select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:verwaltung') into v_frei;
    -- wie urlaubFreigabenLesen : fehlt, kein Objekt oder ohne urlaubFreigaben → gelesen, leer ;
    -- nur eine Lesung, die FÄLLT (Cast), heißt « unlesbar »
    v_frei := case when jsonb_typeof(v_frei) = 'object' and jsonb_typeof(v_frei -> 'urlaubFreigaben') = 'object'
                   then v_frei -> 'urlaubFreigaben' else '{}'::jsonb end;
  exception when others then v_frei := null; v_frei_unlesbar := true;
  end;
  select count(*)::int into v_ungueltig from public.bestaetigung_abwesenheiten(v_antr, v_frei) a where not a.gueltig;
  if v_ungueltig > 0 then
    perform public.log_event('bestaetigung_erinnerung.antrag_ungueltig', 'app_state', null,
      jsonb_build_object('anzahl', v_ungueltig, 'ids',
        (select coalesce(jsonb_agg(a.antrag_id), '[]'::jsonb) from (select a.antrag_id from public.bestaetigung_abwesenheiten(v_antr, v_frei) a
          where not a.gueltig limit 20) a)));
  end if;
  perform set_config('josan.intern', 'on', true);
  for x in
    select o.tag, o.ma_id, min(o.gesendet) as gesendet
      from public.bestaetigung_offen_anwesend(v_jetzt, v_wa, v_conf2, v_conf, v_antr, v_frei) o
     group by o.tag, o.ma_id, case when o.ma_id is null then o.wk end
  loop
    v_personen := v_personen + 1;
    if x.ma_id is null then v_ohne_ma := v_ohne_ma + 1; continue; end if;
    v_basis := 'bestaetigung-erinnerung:' || x.tag || ':' || x.ma_id || ':';
    update public.notifications n set zurueckgezogen_am = now()
     where n.zurueckgezogen_am is null and n.quelle_id like v_basis || '%' and n.created_at < x.gesendet
       and n.quelle_id <> v_basis || '2';
    get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
    v_tage := v_heute - (x.gesendet at time zone 'Europe/Berlin')::date;
    v_stufe := case when v_tage >= 3 then 2 when v_tage >= 1 then 1 else 0 end;
    select max((substring(n.quelle_id from ':(\d+)$'))::int) into v_alt from public.notifications n
     where n.zurueckgezogen_am is null and n.quelle_id like v_basis || '%';
    v_stufe := greatest(v_stufe, coalesce(v_alt, 0));
    if v_stufe = 0 then continue; end if;
    r := public.e6_glocke_setzen('ma:' || x.ma_id, v_basis || v_stufe, 'bestaetigung_erinnerung', 'wichtig',
           case when v_stufe = 2 then 'Letzte Erinnerung: Schicht bestätigen' else 'Erinnerung: Schicht bestätigen' end,
           'Deine Schichten warten noch auf deine Bestätigung — bitte im Plan bestätigen oder ablehnen.',
           jsonb_build_object('tab', 'plan', 'weekTag', x.tag),
           -- G4-fix (20261130198600) : l'envoi de la semaine (UTC, forme fixe) ; e6_glocke_setzen ne le garde que sous
           -- glocke:meneurs_keine_auferstehung_1130 — un renvoi y rend l'Erinnerung d'étage 1
           jsonb_build_object('erinnerung', v_stufe, 'gesendet', to_char(x.gesendet at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')));
    v_erinnert := v_erinnert + (r ->> 'geschrieben')::int;
    v_unver := v_unver + (r ->> 'unveraendert')::int;
    perform set_config('josan.intern', 'on', true);
    if v_stufe = 2 then
      update public.notifications n set zurueckgezogen_am = now()
       where n.zurueckgezogen_am is null and n.quelle_id = v_basis || '1';
      get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
    end if;
  end loop;

  update public.notifications n set zurueckgezogen_am = now()
   where n.zurueckgezogen_am is null and n.typ = 'bestaetigung_erinnerung'
     and n.quelle_id like 'bestaetigung-erinnerung:%'
     and not exists (select 1 from public.bestaetigung_offen_anwesend(v_jetzt, v_wa, v_conf2, v_conf, v_antr, v_frei) o
                      where o.ma_id is not null
                        and n.quelle_id like 'bestaetigung-erinnerung:' || o.tag || ':' || o.ma_id || ':%');
  get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'personen', v_personen, 'erinnert', v_erinnert,
    'unveraendert', v_unver, 'zurueckgezogen', v_zurueck, 'ohne_ma', v_ohne_ma,
    'abwesenheit_ungueltig', v_ungueltig, 'antraege_unlesbar', v_antr_unlesbar, 'freigaben_unlesbar', v_frei_unlesbar,
    'ohne_liste_unlesbar', v_ohne_unlesbar);
end $$;
revoke all on function public.bestaetigung_erinnern(timestamptz) from public, anon, authenticated;

create or replace function public.bestaetigung_einsatzplanung_erinnern(p_jetzt timestamptz default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_jetzt timestamptz := coalesce(p_jetzt, now());
  v_heute date := (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin')::date;
  v_stunde int := extract(hour from (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin'))::int;
  v_an constant text := 'dispo:einsatzleiter';
  v_wa jsonb; v_conf2 jsonb; v_conf jsonb; v_text text; v_antr jsonb; v_frei jsonb; v_ohne jsonb;
  x record; r jsonb; v_basis text; v_wer text; v_stufe int; v_alt int; v_tage int; v_n int; v_grund text;
  v_personen int := 0; v_erinnert int := 0; v_unver int := 0; v_zurueck int := 0;
  v_lebend text[] := '{}';
begin
  if coalesce((select c.value ->> 'bestaetigung:erinnerung_ep_server' from public.app_config c where c.key = 'read_from'), 'an') = 'aus' then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if v_stunde < 7 or v_stunde >= 21 then
    return jsonb_build_object('lauf', 'nacht', 'stunde', v_stunde);
  end if;
  -- Quellen : dieselbe Lehre wie bestaetigung_erinnern (20261106150200).
  begin
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g') into strict v_text from public.app_state a where a.key = 'state:wa';
    v_wa := v_text::jsonb;
    if jsonb_typeof(v_wa) <> 'object' then raise exception 'state:wa ist kein Objekt'; end if;
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g') into strict v_text from public.app_state a where a.key = 'state:conf2';
    v_conf2 := v_text::jsonb;
    if jsonb_typeof(v_conf2) <> 'object' then raise exception 'state:conf2 ist kein Objekt'; end if;
  exception when others then
    v_grund := left(sqlerrm, 300);
    perform public.log_event('bestaetigung_ep_erinnerung.quelle_unlesbar', 'app_state', null,
      jsonb_build_object('grund', v_grund, 'stunde', v_stunde));
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', v_grund, 'journalisiert', true);
  end;
  begin
    select (select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:wa_ohne') into v_ohne;
    if v_ohne is not null and jsonb_typeof(v_ohne) <> 'object' then v_ohne := null; end if;
  exception when others then v_ohne := null;
  end;
  v_wa := (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(v_wa) x(k, v) where left(k, 5) <> 'ohne:')
          || coalesce((select jsonb_object_agg('ohne:' || k, v) from jsonb_each(v_ohne) x(k, v) where jsonb_typeof(v) = 'string'), '{}'::jsonb);
  begin
    select coalesce((select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:conf'), '{}'::jsonb) into v_conf;
    if jsonb_typeof(v_conf) <> 'object' then v_conf := '{}'::jsonb; end if;
  exception when others then v_conf := '{}'::jsonb;
  end;
  begin
    select coalesce((select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:antraege'), '[]'::jsonb) into v_antr;
    if jsonb_typeof(v_antr) <> 'array' then v_antr := '[]'::jsonb; end if;
  exception when others then v_antr := '[]'::jsonb;
  end;
  begin
    select (select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:verwaltung') into v_frei;
    v_frei := case when jsonb_typeof(v_frei) = 'object' and jsonb_typeof(v_frei -> 'urlaubFreigaben') = 'object'
                   then v_frei -> 'urlaubFreigaben' else '{}'::jsonb end;
  exception when others then v_frei := null;
  end;

  perform set_config('josan.intern', 'on', true);
  for x in
    select o.tag, o.ma_id, min(o.wk) as wk, min(btrim(o.name)) as name, min(o.gesendet) as gesendet
      from public.bestaetigung_offen_anwesend(v_jetzt, v_wa, v_conf2, v_conf, v_antr, v_frei) o
     group by o.tag, o.ma_id, case when o.ma_id is null then o.wk end
  loop
    v_personen := v_personen + 1;
    v_wer := coalesce(x.ma_id, 'n:' || public.namens_schluessel(x.name));
    v_basis := 'bestaetigung-ep:' || x.tag || ':' || v_wer || ':';
    v_lebend := v_lebend || v_basis;
    -- neu gesendet : was vor dem letzten Senden klingelte, gilt nicht mehr
    update public.notifications n set zurueckgezogen_am = now()
     where n.zurueckgezogen_am is null and n.typ = 'bestaetigung_offen'
       and left(n.quelle_id, length(v_basis)) = v_basis and n.created_at < x.gesendet
       and n.quelle_id <> v_basis || '2';                                    -- wie D4 : die letzte bleibt
    get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
    v_tage := v_heute - (x.gesendet at time zone 'Europe/Berlin')::date;
    v_stufe := case when v_tage >= 3 then 2 when v_tage >= 1 then 1 else 0 end;
    select max((substring(n.quelle_id from ':(\d+)$'))::int) into v_alt from public.notifications n
     where n.zurueckgezogen_am is null and n.typ = 'bestaetigung_offen' and left(n.quelle_id, length(v_basis)) = v_basis;
    v_stufe := greatest(v_stufe, coalesce(v_alt, 0));
    if v_stufe = 0 then continue; end if;
    r := public.e6_glocke_setzen(v_an, v_basis || v_stufe, 'bestaetigung_offen', 'wichtig',
           case when v_stufe = 2 then 'Weiterhin unbestätigt: ' else 'Unbestätigt: ' end || coalesce(x.name, '?'),
           coalesce(x.name, '?') || ' hat die Schichten der Woche ' || x.tag || ' noch nicht bestätigt.',
           jsonb_build_object('view', 'unbest', 'weekTag', x.tag),
           -- G4-fix (20261130198600) : l'envoi de la semaine (UTC, forme fixe) ; e6_glocke_setzen ne le garde que sous
           -- glocke:meneurs_keine_auferstehung_1130 — un renvoi y rend l'Erinnerung d'étage 1
           jsonb_build_object('erinnerung', v_stufe, 'weekTag', x.tag, 'maId', x.ma_id, 'gesendet', to_char(x.gesendet at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')));
    v_erinnert := v_erinnert + (r ->> 'geschrieben')::int;
    v_unver := v_unver + (r ->> 'unveraendert')::int;
    perform set_config('josan.intern', 'on', true);
    if v_stufe = 2 then
      update public.notifications n set zurueckgezogen_am = now()
       where n.zurueckgezogen_am is null and n.typ = 'bestaetigung_offen' and n.quelle_id = v_basis || '1';
      get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
    end if;
  end loop;

  -- nichts mehr offen für diese Person / Woche → zurückziehen
  update public.notifications n set zurueckgezogen_am = now()
   where n.zurueckgezogen_am is null and n.typ = 'bestaetigung_offen'
     and left(n.quelle_id, 16) = 'bestaetigung-ep:'
     and not exists (select 1 from unnest(v_lebend) b where left(n.quelle_id, length(b)) = b);
  get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'personen', v_personen, 'erinnert', v_erinnert,
    'unveraendert', v_unver, 'zurueckgezogen', v_zurueck);
end $$;
revoke all on function public.bestaetigung_einsatzplanung_erinnern(timestamptz) from public, anon, authenticated;
