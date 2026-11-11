-- =============================================================================
--  20261111303000 · REV-RECHTE-1111 · décision n° 29 du coordinateur (11.11.2026)
--
--  Le refus « Dieses Recht kann der Rolle „%“ nicht entzogen werden » montrait le
--  CODE interne du profil (« chefin ») au lieu de son nom (« Geschäftsführung »),
--  tel quel dans le toast rouge de « Alle Rechte » / « Module je Profil ».
--
--  Seul changement : le texte de ce message (noms = DROLE_LABEL de
--  src/lib/roles.js:42, + « Mitarbeiter »). Le corps est celui de la DERNIÈRE
--  définition (20261028030000_w4_rechte_einheit.sql — aucune migration plus
--  récente ne redéfinit rechte_setzen) : même signature, SECURITY DEFINER,
--  search_path, gardes, journal, EXECUTE (authenticated, service_role), commentaire.
--  Aucun droit, aucune ligne de role_permissions ne change ; idempotente
--  (create or replace) ; pas d'interrupteur : rien d'autre que le texte d'une
--  erreur ne change, le client affiche err.message avant comme après.
--  Retour arrière : rejouer la définition de 20261028030000.
-- =============================================================================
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
        raise exception 'Dieses Recht kann der Rolle „%“ nicht entzogen werden.',
          case v_drole
            when 'master' then 'Administrator' when 'chefin' then 'Geschäftsführung' when 'teamleiter' then 'Teamleiter'
            when 'einsatzleiter' then 'Einsatzleitung' when 'statistiker' then 'Statistiker' when 'kraftstoff' then 'Kraftstoff'
            when 'fuhrpark' then 'Fuhrpark' when 'verwaltung' then 'Verwaltung' when 'lohn' then 'Lohnbuchhaltung'
            when 'material' then 'Materialwirtschaft' when 'lnb' then 'LN-Management' when 'projektmanager' then 'Projektmanager'
            when 'unterkunft' then 'Unterkunft' when 'fahrgemeinschaft' then 'Fahrgemeinschaft' when 'qm' then 'Qualitätsmanagement'
            when 'mitarbeiter' then 'Mitarbeiter'
            else coalesce(v_drole, v_rolle::text) end
          using errcode = '42501';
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
comment on function public.rechte_setzen(jsonb) is
  'W4 : la SEULE porte d''écriture de role_permissions. [{rolle, recht, an}] en une transaction ; journal (event_log rechte.geaendert) par changement ; refuse : sans rechte.write, retirer l''Administrator ou un profil indécochable, vider un droit, s''aussperren.';
