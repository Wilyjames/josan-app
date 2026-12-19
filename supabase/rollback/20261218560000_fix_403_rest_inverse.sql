-- Inverse de 20261218560000 : retire chaque greffe « 560000 FIX-403 » (le corps d'avant, octet pour octet), droits
-- reposés à l'identique. Rejouable : sans greffe, rien.
do $do$
declare
  v_oid regprocedure; v_def text; v_n int;
  r record;
begin
  for r in select * from (values
    ($q$public.zwilling_schutz_regler_lesen()$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    perform public.zwilling_regler_garde();
    exception when insufficient_privilege then return jsonb_build_object('zeilen', '[]'::jsonb, 'darf', false);
    end;
  end if;
$q$),
    ($q$public.zwilling_ablauf_stufen_lesen()$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    perform public.zwilling_regler_garde();
    exception when insufficient_privilege then return jsonb_build_object('stufen', '{}'::jsonb, 'darf', false);
    end;
  end if;
$q$),
    ($q$public.zwilling_auftraege_lesen(text[])$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    perform public.zwilling_regler_garde();
    exception when insufficient_privilege then return '[]'::jsonb;
    end;
  end if;
$q$),
    ($q$public.zwilling_eine_hand_lesen()$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    perform public.zwilling_eine_hand_garde();
    exception when insufficient_privilege then return jsonb_build_object('kette', '{}'::jsonb, 'modell', '{}'::jsonb, 'dauerauftrag', null, 'band', '{}'::jsonb);
    end;
  end if;
$q$),
    ($q$public.dispo_chat_angeheftet_lesen()$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    if ich is null or not public.dispo_gruppe_mitglied(ich) then
      raise exception 'Keine Berechtigung' using errcode = '42501';
    end if;
    exception when insufficient_privilege then return '[]'::jsonb;
    end;
  end if;
$q$),
    ($q$public.dispo_dm_stumm_lesen()$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    if ich is null or not public.dispo_gruppe_mitglied(ich) then
      raise exception 'Keine Berechtigung' using errcode = '42501';
    end if;
    exception when insufficient_privilege then return '[]'::jsonb;
    end;
  end if;
$q$),
    ($q$public.vertrag_kontingent_freigaben_lesen(text[])$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    if public.app_state_drole() is null then
      raise exception 'Freigaben: nur für die Disposition.' using errcode = '42501';
    end if;
    exception when insufficient_privilege then return '[]'::jsonb;
    end;
  end if;
$q$),
    ($q$public.team_reaktionen_lesen(text)$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    if ich is null or not (public.team_dispo_konto(ich) or public.team_ma_konto(ich)) then
      raise exception 'Keine Berechtigung' using errcode = '42501';
    end if;
    exception when insufficient_privilege then return;
    end;
  end if;
$q$),
    ($q$public.autopilot_stufen_lesen()$q$, $q$  -- 560000 FIX-403 (18.12.2026) : sous read_from["fix:403_rest_1218"] = "an", un compte que la garde ci-dessous refuse reçoit la forme VIDE au lieu de 42501 ; sinon le chemin d'avant
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    if auth.uid() is null or not exists (select 1 from public.profiles p where p.id = auth.uid() and coalesce(p.aktiv, true)) then
      raise exception 'Nur mit Profil' using errcode = '42501';
    end if;
    exception when insufficient_privilege then return '{}'::jsonb;
    end;
  end if;
$q$)
  ) as t(f, greffe) loop
    v_oid := to_regprocedure(r.f);
    if v_oid is null then continue; end if;
    v_def := pg_get_functiondef(v_oid);
    if position('560000 FIX-403' in v_def) = 0 then continue; end if;
    v_n := (length(v_def) - length(replace(v_def, r.greffe, ''))) / length(r.greffe);
    if v_n <> 1 then raise exception '560000 inverse : greffe trouvée % fois dans %', v_n, r.f using errcode = 'P0001'; end if;
    execute replace(v_def, r.greffe, '');
  end loop;
end
$do$;
