-- =============================================================================
-- 20261031110600 · K1-MA-SCHUTZ (30.10.2026) — LE SCHUTZ DU MITARBEITER TIENT
-- AU TYPE DE COMPTE ; LA COLONNE « MITARBEITER » DES DROITS EST VERROUILLÉE.
-- =============================================================================
-- BEFUND (#43 6525688016, sonde PGlite, identique sur ad11ace5f) :
-- app_state_ma_sitzung() (20261027035900, 20261030130300) reconnaît un MA à
-- « aucun de ses rôles ne porte une ligne de role_permissions ». Un seul Haken
-- dans l'écran des droits — rechte_setzen([{rolle:'mitarbeiter', recht:
-- 'ansicht.plan', an:true}]) — posait une ligne rolle = 'mitarbeiter' : la
-- fonction rendait false pour CHAQUE compte MA, trg_15 (27.10) se taisait, et
-- MA-A réécrivait la cellule state:ist de MA-B (ok:true au lieu de 42501).
--
-- INHABER (QCM 30.10.2026) :
--  S1   « protection selon le type de compte, droits salarié réglables,
--         tests adaptés et revérifiés » ;
--  S1.b « verrouiller la colonne Salarié à l'écran Droits, en plus de S1,
--         sauf pour les droits prévus pour les salariés (ex. Sakra) ».
--
-- CE QUI CHANGE :
--  (B) app_state_ma_sitzung() : un compte profiles.role = 'mitarbeiter' EST
--      une session MA, quelles que soient les lignes de role_permissions. La
--      règle d'avant reste en plus (compte désactivé, compte sans profil :
--      jugés comme avant). Texte de 20261030130300 repris mot pour mot, plus
--      cette ligne ; un seul appel de aktuelle_rollen (banc EXT-13 ①).
--  (A) rechte_setzen : donner (an = true) à la rôle 'mitarbeiter' un droit
--      que rechte_katalog.standard ne prévoit pas pour elle → 42501. Retirer
--      reste possible. Texte de 20261028030000 repris mot pour mot, plus ce
--      contrôle (et $function$ comme délimiteur).
--
-- CE QUI NE CHANGE PAS : aucune ligne de role_permissions ni de
-- rechte_katalog (aucune donnée écrite) ; aucun droit n'est nommé à côté
-- d'une rôle — la liste « prévu pour les salariés » est celle du catalogue
-- (aujourd'hui sonder.verdienst_eigen) ; signature, volatilité, security
-- definer, search_path et droits EXECUTE des deux fonctions.
-- C1.b « retire » (6527959803) : ni (A) ni (B) ne touche la projection
-- « le MA ne voit que ses lignes » (20261029180600/180700/180800) ; trg_15 et
-- sa règle de session datent du 27.10 et restent.
--
-- Banc : src/__tests__/w4/k1-ma-schutz-mitarbeiter-pglite.test.js (rouge sans
-- ce fichier : K1_MA_SCHUTZ_OHNE_FIX=1) et k1-ma-schutz-spalte.test.jsx.
-- Rejouable (create or replace).
-- ROLLBACK : rejouer app_state_ma_sitzung de 20261030130300 et rechte_setzen
-- de 20261028030000 (⑤, ligne 1514), avec leurs revoke/grant/comment.
-- =============================================================================

create or replace function public.app_state_ma_sitzung()
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_rollen text[];
begin
  if v_claims = '' then return false; end if;
  if coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return false; end if;
  -- EXT-13 : une fois, pas une par ligne de role_permissions
  v_rollen := public.aktuelle_rollen();
  -- K1-MA-SCHUTZ (S1) : le type de compte décide ; une ligne rolle = 'mitarbeiter' n'éteint plus la garde
  if exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'mitarbeiter') then return true; end if;
  return not exists (select 1 from public.role_permissions rp
                      where rp.rolle::text = any (v_rollen));
end $function$;
revoke all on function public.app_state_ma_sitzung() from public, anon, authenticated;

create or replace function public.rechte_setzen(p_aenderungen jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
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
    -- K1-MA-SCHUTZ · Inhaber, QCM 30.10.2026, S1.b : la colonne « Mitarbeiter »
    -- est verrouillée, sauf pour les droits prévus pour les salariés. « Prévu »
    -- = le catalogue le dit (rechte_katalog.standard nomme 'mitarbeiter') :
    -- aucun droit n'est écrit ici. Retirer reste possible (rien n'est donné).
    if v_an and v_rolle = 'mitarbeiter'
       and not exists (select 1 from public.rechte_katalog k
                        where k.recht = v_recht and 'mitarbeiter' = any (k.standard)) then
      raise exception 'Die Spalte „Mitarbeiter“ ist gesperrt: Ein Mitarbeiter bekommt nur Rechte, die für Mitarbeiter vorgesehen sind (%).', v_recht
        using errcode = '42501';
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
$function$;
revoke all on function public.rechte_setzen(jsonb) from public, anon;
grant execute on function public.rechte_setzen(jsonb) to authenticated, service_role;
comment on function public.rechte_setzen(jsonb) is
  'W4 : la SEULE porte d''écriture de role_permissions. [{rolle, recht, an}] en une transaction ; journal (event_log rechte.geaendert) par changement ; refuse : sans rechte.write, retirer l''Administrator ou un profil indécochable, vider un droit, s''aussperren, donner à « mitarbeiter » un droit que le catalogue ne prévoit pas pour lui (S1.b, 20261031110600).';

