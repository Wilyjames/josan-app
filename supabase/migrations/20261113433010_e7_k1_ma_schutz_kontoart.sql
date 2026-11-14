-- =============================================================================
-- 20261113433010 · train 39 · E7 (audit trains 1–37) — K1-MA-SCHUTZ, en UNE
-- migration (A.mig …bbsm) : 20261031110600_k1_ma_schutz_kontotyp,
-- 20261031136600_k1_ma_schutz_nach_sakra et la seule part
-- app_state_ma_sitzung de 20261031120000_k3_sakra_ln_aendern (jamais posées).
-- SOUS AUS : read_from["ma:schutz_kontoart"] = "an".
-- =============================================================================
-- DÉCISION DU PROPRIÉTAIRE (QCM 30.10.2026) :
--  S1   « protection selon le type de compte, droits salarié réglables, tests
--         adaptés et revérifiés » ;
--  S1.b « verrouiller la colonne Salarié à l'écran Droits, en plus de S1, sauf
--         pour les droits prévus pour les salariés (ex. Sakra) ».
-- DÉFAUT (prod) : app_state_ma_sitzung() reconnaît un MA à « aucune de ses
--   rôles ne porte une ligne de role_permissions ». Une seule ligne
--   rolle = 'mitarbeiter' (un Haken à l'écran des droits) éteint la garde
--   Mitarbeiter (trg_15) pour CHAQUE compte MA.
-- CE QUI CHANGE, SOUS AN SEULEMENT :
--  (B) app_state_ma_sitzung() : une session est MA aussi si profiles.role =
--      'mitarbeiter' (110600) ou si aktuelle_rollen = {mitarbeiter} (120300 /
--      136600). La règle de prod (aucune ligne) reste, ÉVALUÉE EN PREMIER : sous
--      AUS, le corps rend exactement ce que rend 20261103120000 (PERF), et la
--      clé n'est lue que lorsque la règle de prod dit « pas MA ».
--  (A) rechte_setzen(jsonb) : donner (an = true) à la rôle 'mitarbeiter' un
--      droit que rechte_katalog.standard ne prévoit pas pour elle → 42501.
--      Retirer reste possible. Corps de prod 20261028030000 repris mot pour
--      mot, plus ce contrôle et la lecture de la clé.
-- POINTS DE DÉPART (derniere-definition-fonctions-prod.txt, et rien de plus
--   récent dans a/train38-1113) : app_state_ma_sitzung = 20261103120000,
--   rechte_setzen = 20261028030000. Droits inchangés (revoke/grant identiques).
-- Fiche : docs/schalter/ma-schutz-kontoart.md.
-- Banc : src/__tests__/e7-1113/k1-ma-schutz-kontoart-pglite.test.js.
-- ROLLBACK : la clé AUS suffit (corps de prod sous AUS) ; sinon rejouer les
--   deux fonctions de 20261103120000 (⑤ app_state_ma_sitzung) et 20261028030000.
-- =============================================================================

-- Garde d'ordre : le corps repart de 20261103120000 (aktuelle_rollen_enum). Sans elle
-- (monde d'avant PERF, bancs perf-0311), on ne touche à rien : 120000 posera sa forme.
do $g$
begin
  if to_regprocedure('public.aktuelle_rollen_enum()') is null then
    raise notice '433010 : aktuelle_rollen_enum absente (avant 20261103120000), app_state_ma_sitzung inchangée';
    return;
  end if;
  execute $f$
create or replace function public.app_state_ma_sitzung()
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_rollen public.rolle[];
begin
  if v_claims = '' then return false; end if;
  if coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return false; end if;
  -- EXT-13 : une fois, pas une par ligne de role_permissions (PERF : sans cast, par le PK)
  v_rollen := public.aktuelle_rollen_enum();
  if not exists (select 1 from public.role_permissions rp
                  where rp.rolle = any (v_rollen)) then
    return true;   -- la règle de prod (20261103120000), inchangée
  end if;
  -- 433010 (k1 S1) : sous read_from[ma:schutz_kontoart] = an, le type de compte décide aussi
  if not coalesce((select c.value ->> 'ma:schutz_kontoart' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return false;   -- AUS : la prod d'aujourd'hui
  end if;
  return v_rollen = array['mitarbeiter']::public.rolle[]
      or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'mitarbeiter');
end $$;
$f$;
  execute $f$revoke all on function public.app_state_ma_sitzung() from public, anon, authenticated;$f$;
end $g$;

create or replace function public.rechte_setzen(p_aenderungen jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  e          jsonb;
  v_rolle    public.rolle;
  v_drole    text;
  v_recht    text;
  v_an       boolean;
  v_n        int;
  v_summe    int := 0;
  v_rechte   text[] := '{}';
  v_leer     text;
  v_stamm    boolean := public.hat_recht('ansicht.stamm');
  v_k1       boolean := coalesce((select c.value ->> 'ma:schutz_kontoart' = 'an' from public.app_config c where c.key = 'read_from'), false);
begin
  if not public.hat_recht('rechte.write') then
    raise exception 'Rechte ändern darf nur, wer das Recht „Rechte ändern“ hat.' using errcode = '42501';
  end if;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' then
    raise exception 'Änderungen als Liste erwartet.' using errcode = '22023';
  end if;
  for e in select * from jsonb_array_elements(p_aenderungen) loop
    begin
      v_rolle := (e ->> 'rolle')::public.rolle;
    exception when others then
      raise exception 'Unbekannte Rolle: %', coalesce(e ->> 'rolle', '—') using errcode = '22023';
    end;
    v_drole := public.drole_aus_rolle(v_rolle);
    v_recht := nullif(btrim(coalesce(e ->> 'recht', '')), '');
    v_an := coalesce((e ->> 'an')::boolean, false);
    if v_recht is null or not exists (select 1 from public.rechte_katalog k where k.recht = v_recht) then
      raise exception 'Unbekanntes Recht: %', coalesce(v_recht, '—') using errcode = '22023';
    end if;
    -- Inhaber, 27.10.2026 : « La modification des droits dans l'app doit être
    -- EXCLUSIVEMENT réservée à l'admin. » Le droit de changer les droits ne se
    -- règle donc pas lui-même : personne ne se le donne, personne ne le reçoit.
    -- 433010 (k1 S1.b, sous read_from[ma:schutz_kontoart] = an) : la colonne « Mitarbeiter » est verrouillée —
    -- donner à la rôle mitarbeiter un droit que rechte_katalog.standard ne prévoit pas pour elle → 42501.
    if v_an and v_rolle = 'mitarbeiter' and v_k1
       and not exists (select 1 from public.rechte_katalog k
                        where k.recht = v_recht and 'mitarbeiter' = any (k.standard)) then
      raise exception 'Die Spalte „Mitarbeiter“ ist gesperrt: Ein Mitarbeiter bekommt nur Rechte, die für Mitarbeiter vorgesehen sind (%).', v_recht
        using errcode = '42501';
    end if;
    if v_recht = 'rechte.write' then
      raise exception '„Rechte ändern“ hat nur der Administrator — fest, nicht einstellbar.' using errcode = '42501';
    end if;
    if v_an then
      insert into public.role_permissions (rolle, permission) values (v_rolle, v_recht)
      on conflict do nothing;
      get diagnostics v_n = row_count;
      -- un menu donné emporte les droits qu'il lit (pas de menu sur un refus)
      insert into public.role_permissions (rolle, permission)
      select v_rolle, a.permission from public.ansicht_rechte a
       where 'ansicht.' || a.ansicht = v_recht
      on conflict do nothing;
    else
      if v_rolle = 'administrator' then
        raise exception 'Der Administrator behält jedes Recht.' using errcode = '42501';
      end if;
      if exists (select 1 from public.rechte_katalog k
                  where k.recht = v_recht and v_drole = any (k.unentziehbar)) then
        raise exception 'Dieses Recht kann der Rolle „%“ nicht entzogen werden.', v_drole using errcode = '42501';
      end if;
      delete from public.role_permissions where rolle = v_rolle and permission = v_recht;
      get diagnostics v_n = row_count;
      -- un droit lu retiré emporte les menus qui en dépendent
      delete from public.role_permissions rp
       where rp.rolle = v_rolle
         and rp.permission in (select 'ansicht.' || a.ansicht from public.ansicht_rechte a where a.permission = v_recht);
    end if;
    if v_n > 0 then
      v_summe := v_summe + 1;
      perform public.log_event('rechte.geaendert', 'role_permissions', null,
        jsonb_build_object('rolle', v_rolle, 'drole', v_drole, 'recht', v_recht, 'an', v_an,
                           'von', auth.uid(), 'von_rollen', public.aktuelle_rollen()));
    end if;
    v_rechte := v_rechte || v_recht;
  end loop;
  select r into v_leer from unnest(v_rechte) r
   where not exists (select 1 from public.role_permissions rp where rp.permission = r) limit 1;
  if v_leer is not null then
    raise exception 'Die letzte Rolle eines Rechts lässt sich nicht entfernen (%).', v_leer using errcode = '42501';
  end if;
  if not public.hat_recht('rechte.write') or (v_stamm and not public.hat_recht('ansicht.stamm')) then
    raise exception 'Du würdest dich selbst aussperren: „Rechte ändern“ und die Stammdaten müssen dir bleiben.'
      using errcode = '42501';
  end if;
  return jsonb_build_object('geaendert', v_summe);
end;
$$;

revoke all on function public.rechte_setzen(jsonb) from public, anon;
grant execute on function public.rechte_setzen(jsonb) to authenticated, service_role;
