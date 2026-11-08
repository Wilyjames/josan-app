-- =============================================================================
-- AUDIT 04.11.2026 · LOT B · AUD-BACK-G6-002 (Fortsetzung) — DIE RPC
-- plan_woche_schreiben LIESS DIE ROLLEN « EINE SPALTE » DIE GANZE WOCHE
-- UMSCHREIBEN.
-- =============================================================================
-- BEFUND : 20261104030000 hat die Spaltenwache trg_00_spalten_check auf die
--  acht Plan-Tabellen ausgedehnt — für die DIREKTE Schreibung (REST). Die
--  Schreibung der App geht aber über die RPC plan_woche_schreiben (SECURITY
--  DEFINER, Eigentümer) : sie prüft nur authorize('plan.write'). kraftstoff,
--  fuhrpark, materialwirtschaft und ln_manager tragen plan.write (Seed
--  20260718990000:36-45, « der Trigger macht die Auswahl ») und konnten damit
--  über die RPC JEDE Zelle der Woche ändern — abgerechnet_name (wem die
--  Stunden bezahlt werden), Uhrzeiten, Kästen, Status. Bank rot ohne diese
--  Migration : src/__tests__/audit-b/b-plan-woche-spaltenwache-pglite.test.js.
--
-- WAS :
--  ① public.audit_b_plan_woche_familie_fehlt(vor, nach) — vergleicht die vom
--     SERVER gelesene Woche vor und nach der Schreibung (beide aus
--     plan_woche_lesen : keine Rauschen des Clients) und nennt die erste
--     Änderung, deren Familie (plan_spalten_rechte) keiner der aktuellen
--     Rollen gehört. Familien der kompakten Woche (src/lib/woche.js packWeek) :
--       Personenzelle p : 0 funktion · 1,2,4,5 mitarbeiter · 3 mit_auto ·
--                         6 funktion (Zweitfunktion) · 7 ln (LNW-Buchstabe)
--       Tageszelle d    : 0 uhrzeit · 1,2 baustelle · 3 ln · 4 lohn · 5 re ·
--                         6 status · 7 kritisch · 8-12, 14, 15 notiz ·
--                         13 (sid) und 16 (Stand) technisch, frei
--       Kasten          : rn re · a baustelle · t typ · m material ·
--                         alles andere, Anzahl der Kästen/Tage/Zeilen und
--                         der Kopf der Woche : struktur (nur die Planung)
--     Material : wer material_status ODER material_standort hält, ändert die
--     ganze Material-Mosaik (Wortlaut 19.07, src/lib/roles.js
--     MATERIAL_SCHREIBT : « seul le Material-Manager … peut changer le
--     matériel » ; MaterialView bietet ihm « + Material », « × », Menge) —
--     kein Recht, das der Bildschirm heute nutzt, geht verloren. Ebenso der
--     Schalter « ohne Material » im Zusatz (d[14].ohneMaterial).
--  ② public.audit_b_plan_woche_eine_spalte(tag, woche, gelesen) — für
--     plan.write OHNE plan.anlegen : sperrt die Woche, liest sie, schreibt
--     wie bisher (plan_woche_schreiben, Papierkorb inbegriffen), vergleicht ;
--     eine fremde Familie → alles in einem Unterblock zurückgerollt, Antwort
--     { ok:false, code:'spalten_recht', spalte, woche, gelesen } (wie die
--     anderen Refus der Tabellen ; der Client sagt « Keine Berechtigung … »).
--     Eine NEUE Woche anzulegen bleibt der Planung (plan.anlegen, « Création
--     … de Schichten », Seed 20260718990000:47).
--  ③ plan_woche_schreiben : eine Zeile am Anfang des Körpers ruft ② für
--     plan.write ohne plan.anlegen (Marke josan.aud_b_eine_spalte gegen die
--     Rekursion). Die Planer (administrator, geschaeftsfuehrung, teamleiter,
--     einsatzplaner, einsatzleiter) gehen unverändert durch.
--
-- NICHT GEÄNDERT : plan_woche_schreiben_kern, plan_woche_lesen, keine Policy,
--  role_permissions, plan_spalten_rechte, die Wachen aus 20261104030000.
--
-- ROLLBACK :
--   do $$ declare v text; begin
--     v := pg_get_functiondef('public.plan_woche_schreiben(text,jsonb,jsonb)'::regprocedure);
--     v := regexp_replace(v, '\n  if [^\n]*aud_b_eine_spalte[^\n]*\n[^\n]*\n  end if; /\* aud_b \*/', '');
--     execute v; end $$;
--   drop function if exists public.audit_b_plan_woche_eine_spalte(text, jsonb, jsonb);
--   drop function if exists public.audit_b_plan_woche_familie_fehlt(jsonb, jsonb);
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.audit_b_plan_woche_familie_fehlt(p_vor jsonb, p_nach jsonb)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_fam  text[];
  v_n    int;
  v_i    int;
  v_j    int;
  v_k    int;
  v_r    int;
  v_len  int;
  vb     jsonb;
  nb     jsonb;
  vx     jsonb;
  nx     jsonb;
  v_key  text;
  v_noet text;
  v_ort  text;
  -- un scalaire normalisé (« » = absent), comme le noyau l'écrit (btrim, nullif)
  v_a    text;
  v_b    text;
begin
  select coalesce(array_agg(distinct r.spalte), '{}') into v_fam
    from public.plan_spalten_rechte r
   where r.darf_schreiben and r.rolle::text = any (public.aktuelle_rollen());
  if v_fam && array['material_status', 'material_standort'] then
    v_fam := v_fam || array['material'];
  end if;

  if p_vor is null then
    return case when p_nach is null then null else 'struktur (neue Woche)' end;
  end if;
  if p_nach is null then return 'struktur (Woche entfernt)'; end if;
  if (p_vor - 'blocks') is distinct from (p_nach - 'blocks') then
    return 'struktur (Kopf der Woche)';
  end if;
  v_n := jsonb_array_length(public.als_array(p_vor -> 'blocks'));
  if v_n <> jsonb_array_length(public.als_array(p_nach -> 'blocks')) then
    return 'struktur (Anzahl der Kästen)';
  end if;

  for v_i in 0 .. v_n - 1 loop
    vb := p_vor -> 'blocks' -> v_i;
    nb := p_nach -> 'blocks' -> v_i;
    continue when vb is not distinct from nb;
    v_ort := 'Kasten ' || (v_i + 1);

    -- les champs du Kasten
    for v_key in select k from (select jsonb_object_keys(coalesce(vb, '{}')) k
                                union select jsonb_object_keys(coalesce(nb, '{}'))) s
                  where k not in ('d', 'p') loop
      continue when (vb -> v_key) is not distinct from (nb -> v_key);
      continue when jsonb_typeof(coalesce(vb -> v_key, nb -> v_key)) in ('string', 'number', 'boolean', 'null')
                and coalesce(btrim(vb ->> v_key), '') = coalesce(btrim(nb ->> v_key), '');
      v_noet := case v_key when 'rn' then 're' when 'a' then 'baustelle' when 't' then 'typ'
                           when 'm' then 'material' else 'struktur' end;
      if not (v_noet = any (v_fam)) then return v_noet || ' (' || v_ort || ', ' || v_key || ')'; end if;
    end loop;

    -- les jours
    v_len := jsonb_array_length(public.als_array(vb -> 'd'));
    if v_len <> jsonb_array_length(public.als_array(nb -> 'd')) then
      return 'struktur (' || v_ort || ', Anzahl der Tage)';
    end if;
    for v_j in 0 .. v_len - 1 loop
      vx := public.als_array(vb -> 'd' -> v_j);
      nx := public.als_array(nb -> 'd' -> v_j);
      continue when vx is not distinct from nx;
      for v_k in 0 .. greatest(jsonb_array_length(vx), jsonb_array_length(nx)) - 1 loop
        continue when v_k in (13, 16);
        continue when (vx -> v_k) is not distinct from (nx -> v_k);
        if jsonb_typeof(coalesce(vx -> v_k, nx -> v_k)) in ('string', 'number', 'boolean', 'null') then
          v_a := coalesce(btrim(vx ->> v_k), ''); v_b := coalesce(btrim(nx ->> v_k), '');
          continue when v_a = v_b;
        end if;
        v_noet := case
          when v_k = 0 then 'uhrzeit'
          when v_k in (1, 2) then 'baustelle'
          when v_k = 3 then 'ln'
          when v_k = 4 then 'lohn'
          when v_k = 5 then 're'
          when v_k = 6 then 'status'
          when v_k = 7 then 'kritisch'
          when v_k = 14 and (coalesce(vx -> 14, '{}') - 'ohneMaterial') is not distinct from (coalesce(nx -> 14, '{}') - 'ohneMaterial')
               and jsonb_typeof(coalesce(vx -> 14, '{}')) = 'object' and jsonb_typeof(coalesce(nx -> 14, '{}')) = 'object'
            then 'material'
          when v_k between 8 and 15 then 'notiz'
          else 'struktur' end;
        if not (v_noet = any (v_fam)) then
          return v_noet || ' (' || v_ort || ', Tag ' || (v_j + 1) || ', Feld ' || v_k || ')';
        end if;
      end loop;
    end loop;

    -- les lignes de personnel
    v_len := jsonb_array_length(public.als_array(vb -> 'p'));
    if v_len <> jsonb_array_length(public.als_array(nb -> 'p')) then
      return 'struktur (' || v_ort || ', Anzahl der Zeilen)';
    end if;
    for v_r in 0 .. v_len - 1 loop
      continue when (vb -> 'p' -> v_r) is not distinct from (nb -> 'p' -> v_r);
      for v_j in 0 .. greatest(jsonb_array_length(public.als_array(vb -> 'p' -> v_r)),
                               jsonb_array_length(public.als_array(nb -> 'p' -> v_r))) - 1 loop
        vx := case when jsonb_typeof(vb -> 'p' -> v_r -> v_j) = 'array' then vb -> 'p' -> v_r -> v_j else '[]'::jsonb end;
        nx := case when jsonb_typeof(nb -> 'p' -> v_r -> v_j) = 'array' then nb -> 'p' -> v_r -> v_j else '[]'::jsonb end;
        continue when vx is not distinct from nx;
        for v_k in 0 .. greatest(jsonb_array_length(vx), jsonb_array_length(nx)) - 1 loop
          v_a := coalesce(btrim(vx ->> v_k), ''); v_b := coalesce(btrim(nx ->> v_k), '');
          if v_k = 3 then   -- mit_auto : la même lecture que le noyau
            v_a := (upper(v_a) in ('X', 'JA', 'TRUE', '1'))::text; v_b := (upper(v_b) in ('X', 'JA', 'TRUE', '1'))::text;
          end if;
          continue when v_a = v_b;
          v_noet := case
            when v_k in (0, 6) then 'funktion'
            when v_k in (1, 2, 4, 5) then 'mitarbeiter'
            when v_k = 3 then 'mit_auto'
            when v_k = 7 then 'ln'
            else 'struktur' end;
          if not (v_noet = any (v_fam)) then
            return v_noet || ' (' || v_ort || ', Zeile ' || (v_r + 1) || ', Tag ' || (v_j + 1) || ')';
          end if;
        end loop;
      end loop;
    end loop;
  end loop;
  return null;
end $$;
revoke all on function public.audit_b_plan_woche_familie_fehlt(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.audit_b_plan_woche_familie_fehlt(jsonb, jsonb) to service_role;
comment on function public.audit_b_plan_woche_familie_fehlt(jsonb, jsonb) is
  'AUD-BACK-G6-002 Lot B (04.11.2026) : erste Änderung zwischen zwei Server-Lesungen der Woche, deren Familie (plan_spalten_rechte) keiner aktuellen Rolle gehört ; NULL = alles erlaubt.';

-- ② ---------------------------------------------------------------------------
create or replace function public.audit_b_plan_woche_eine_spalte(p_tag text, p_woche jsonb, p_gelesen jsonb default null)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_tag   text := btrim(coalesce(p_tag, ''));
  v_vor   jsonb;
  v_r     jsonb;
  v_fehlt text;
  v_lese  jsonb;
begin
  -- la semaine est verrouillée AVANT la lecture : un planificateur qui écrit
  -- entre-temps ne se compte pas comme le geste de ce compte.
  perform 1 from public.plan_wochen where tag = v_tag for update;
  v_vor := public.plan_woche_lesen(v_tag) -> 'woche';
  if jsonb_typeof(v_vor) is distinct from 'object' then v_vor := null; end if;
  begin
    perform set_config('josan.aud_b_eine_spalte', 'on', true);
    v_r := public.plan_woche_schreiben(p_tag, p_woche, p_gelesen);
    perform set_config('josan.aud_b_eine_spalte', '', true);
    if coalesce((v_r ->> 'ok')::boolean, false) then
      v_fehlt := public.audit_b_plan_woche_familie_fehlt(v_vor,
                   case when jsonb_typeof(v_r -> 'woche') = 'object' then v_r -> 'woche' end);
      if v_fehlt is not null then
        raise exception '%', v_fehlt using errcode = 'JB001';
      end if;
    end if;
  exception when sqlstate 'JB001' then
    perform set_config('josan.aud_b_eine_spalte', '', true);
    v_lese := public.plan_woche_lesen(v_tag);
    return jsonb_build_object('ok', false, 'code', 'spalten_recht', 'spalte', sqlerrm,
      'kaesten', '[]'::jsonb, 'woche', v_lese -> 'woche', 'gelesen', v_lese -> 'gelesen');
  end;
  return v_r;
end $$;
revoke all on function public.audit_b_plan_woche_eine_spalte(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.audit_b_plan_woche_eine_spalte(text, jsonb, jsonb) to service_role;
comment on function public.audit_b_plan_woche_eine_spalte(text, jsonb, jsonb) is
  'AUD-BACK-G6-002 Lot B (04.11.2026) : plan_woche_schreiben für plan.write ohne plan.anlegen — nur die eigenen Familien (plan_spalten_rechte), sonst alles zurück und code spalten_recht.';

-- ③ ---------------------------------------------------------------------------
do $$
declare
  v_def text;
  v_neu text;
  v_alt constant text := E'begin\n  if not public.authorize(''plan.write'') or v_tag = '''' or p_gelesen is null';
begin
  if to_regprocedure('public.plan_woche_schreiben(text,jsonb,jsonb)') is null then
    raise exception 'AUD-BACK-G6-002 Lot B : plan_woche_schreiben(text,jsonb,jsonb) fehlt';
  end if;
  v_def := pg_get_functiondef('public.plan_woche_schreiben(text,jsonb,jsonb)'::regprocedure);
  if position('aud_b_eine_spalte' in v_def) > 0 then return; end if;   -- rejouée
  if position(v_alt in v_def) = 0 and position('papierkorb' in v_def) = 0 then
    -- eine Welt ohne die Hülle (Bank ohne 20261030340000) : nichts zu umhüllen
    raise notice 'AUD-BACK-G6-002 Lot B : plan_woche_schreiben ohne Papierkorb-Hülle — übersprungen';
    return;
  end if;
  if position(v_alt in v_def) = 0 then
    raise exception 'AUD-BACK-G6-002 Lot B : der Anfang von plan_woche_schreiben hat nicht die erwartete Form — nichts geändert';
  end if;
  v_neu := replace(v_def, v_alt,
    E'begin\n  if coalesce(current_setting(''josan.aud_b_eine_spalte'', true), '''') <> ''on'' and public.authorize(''plan.write'') and not public.authorize(''plan.anlegen'') then\n'
    || E'    return public.audit_b_plan_woche_eine_spalte(p_tag, p_woche, p_gelesen);\n'
    || E'  end if; /* aud_b */\n  if not public.authorize(''plan.write'') or v_tag = '''' or p_gelesen is null');
  execute v_neu;
end $$;
