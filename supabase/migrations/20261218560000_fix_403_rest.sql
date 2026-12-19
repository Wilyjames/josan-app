-- =============================================================================
-- 20261218560000 · ROUGES 403 (18.12.2026) — NEUF LECTURES QUI PARTENT SEULES NE RENDENT PLUS 403 À UN COMPTE
-- QUI N'Y A PAS DROIT : ELLES RENDENT LEUR FORME VIDE. SOUS read_from["fix:403_rest_1218"] = "an" SEULEMENT.
-- =============================================================================
-- CONSTAT : AUDIT-403 (C2-403-SCAN, reprise/c2-403-scan-1219 @ 62c3588f92, base pose m cea0b203ea) — lectures P1
--   appelées sans geste (src/lib, src/data) et refusées 42501 à une partie des comptes (Mitarbeiter, compte sans
--   profil) ; deux d'entre elles (zwilling_schutz_regler_lesen, zwilling_ablauf_stufen_lesen) vues en prod le 18.12.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune règle ; aucune fonction neuve ; aucun droit élargi) :
--   UNE GREFFE par fonction, juste AVANT sa garde (le texte de la garde est l'ancre, compté : ≠ 1 → exception) :
--   clé « an » → la MÊME garde est jouée dans un sous-bloc ; 42501 (insufficient_privilege) → la forme vide de la
--   fonction ; sinon le corps continue octet pour octet (la garde rejouée, puis la lecture). Clé AUS : le corps
--   d'aujourd'hui (la greffe ne fait rien). Les gardes partagées (zwilling_regler_garde, zwilling_eine_hand_garde,
--   dispo_gruppe_mitglied, …) ne sont PAS touchées : aucune écriture n'est ouverte à qui que ce soit.
--   Ce qui reste refusé, et doit l'être : wiederherstellung_pruefen et stammdaten_fichen_lesen (une réponse vide y
--   mentirait), et l'écriture des réglages Verbrauch du Fuhrpark (app_config, config.write non élargi) — garde client,
--   src/lib/fix403.js (liste déclarée src/lib/fix403-gardes.json, lue par scripts/c2-403/scan.mjs).
--   Marqueur « 560000 FIX-403 » ; create or replace garde les droits de chaque fonction (le banc les compare).
-- INTERRUPTEUR : app_config.read_from["fix:403_rest_1218"] = "an". AUS = les refus d'aujourd'hui.
-- ROLLBACK : immédiat : retirer la clé ; complet : supabase/rollback/20261218560000_fix_403_rest_inverse.sql.
-- BANC : src/__tests__/rouges-403-1218/fix-403-rest-pglite.test.js ; preuve : node scripts/c2-403/scan.mjs.
-- =============================================================================
do $do$
declare
  v_oid regprocedure; v_def text; v_n int;
  r record;
begin
  for r in select * from (values
    ($q$public.zwilling_schutz_regler_lesen()$q$, $q$  ich := public.zwilling_regler_garde();
$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    perform public.zwilling_regler_garde();
    exception when insufficient_privilege then return jsonb_build_object('zeilen', '[]'::jsonb, 'darf', false);
    end;
  end if;
$q$),
    ($q$public.zwilling_ablauf_stufen_lesen()$q$, $q$  ich := public.zwilling_regler_garde();
$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    perform public.zwilling_regler_garde();
    exception when insufficient_privilege then return jsonb_build_object('stufen', '{}'::jsonb, 'darf', false);
    end;
  end if;
$q$),
    ($q$public.zwilling_auftraege_lesen(text[])$q$, $q$  ich := public.zwilling_regler_garde();
$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    perform public.zwilling_regler_garde();
    exception when insufficient_privilege then return '[]'::jsonb;
    end;
  end if;
$q$),
    ($q$public.zwilling_eine_hand_lesen()$q$, $q$  perform public.zwilling_eine_hand_garde();
$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    perform public.zwilling_eine_hand_garde();
    exception when insufficient_privilege then return jsonb_build_object('kette', '{}'::jsonb, 'modell', '{}'::jsonb, 'dauerauftrag', null, 'band', '{}'::jsonb);
    end;
  end if;
$q$),
    ($q$public.dispo_chat_angeheftet_lesen()$q$, $q$  if ich is null or not public.dispo_gruppe_mitglied(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    if ich is null or not public.dispo_gruppe_mitglied(ich) then
      raise exception 'Keine Berechtigung' using errcode = '42501';
    end if;
    exception when insufficient_privilege then return '[]'::jsonb;
    end;
  end if;
$q$),
    ($q$public.dispo_dm_stumm_lesen()$q$, $q$  if ich is null or not public.dispo_gruppe_mitglied(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    if ich is null or not public.dispo_gruppe_mitglied(ich) then
      raise exception 'Keine Berechtigung' using errcode = '42501';
    end if;
    exception when insufficient_privilege then return '[]'::jsonb;
    end;
  end if;
$q$),
    ($q$public.vertrag_kontingent_freigaben_lesen(text[])$q$, $q$  if public.app_state_drole() is null then
    raise exception 'Freigaben: nur für die Disposition.' using errcode = '42501';
  end if;
$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    if public.app_state_drole() is null then
      raise exception 'Freigaben: nur für die Disposition.' using errcode = '42501';
    end if;
    exception when insufficient_privilege then return '[]'::jsonb;
    end;
  end if;
$q$),
    ($q$public.team_reaktionen_lesen(text)$q$, $q$  if ich is null or not (public.team_dispo_konto(ich) or public.team_ma_konto(ich)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    if ich is null or not (public.team_dispo_konto(ich) or public.team_ma_konto(ich)) then
      raise exception 'Keine Berechtigung' using errcode = '42501';
    end if;
    exception when insufficient_privilege then return;
    end;
  end if;
$q$),
    ($q$public.autopilot_stufen_lesen()$q$, $q$  if auth.uid() is null or not exists (select 1 from public.profiles p where p.id = auth.uid() and coalesce(p.aktiv, true)) then
    raise exception 'Nur mit Profil' using errcode = '42501';
  end if;
$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    if auth.uid() is null or not exists (select 1 from public.profiles p where p.id = auth.uid() and coalesce(p.aktiv, true)) then
      raise exception 'Nur mit Profil' using errcode = '42501';
    end if;
    exception when insufficient_privilege then return '{}'::jsonb;
    end;
  end if;
$q$)
  ) as t(f, anker, greffe) loop
    v_oid := to_regprocedure(r.f);
    if v_oid is null then raise notice '560000 : % absente — rien', r.f; continue; end if;
    v_def := pg_get_functiondef(v_oid);
    if position('560000 FIX-403' in v_def) > 0 then continue; end if;
    v_n := (length(v_def) - length(replace(v_def, r.anker, ''))) / length(r.anker);
    if v_n <> 1 then raise exception '560000 : garde trouvée % fois dans % (attendu : 1)', v_n, r.f using errcode = 'P0001'; end if;
    execute replace(v_def, r.anker, r.greffe || r.anker);
  end loop;
end
$do$;
