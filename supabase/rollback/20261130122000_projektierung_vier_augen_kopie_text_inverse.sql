-- =============================================================================
-- ROLLBACK de 20261130122000_projektierung_vier_augen_kopie_text.sql
-- Rend à projektierung_vier_augen_trg() le corps de 20261130120000, mot pour mot (recopié ci-dessous), et
-- retire la fonction du sceau. La table du secret (projektierung_siegel_geheim, une ligne, aucun droit client) reste,
-- inerte, AVEC sa ligne de public.tabellen_klassen (classe system) : la table existe toujours, la garde
-- wache1-jede-tabelle-sagt-ihre-klasse et werksreset_tabellen exigent sa classe. Aucune donnée n'est retirée. Les champs `pruefSiegel` déjà écrits dans des enveloppes restent aussi,
-- inertes (ni le client ni la fonction de 120000 ne les lisent). Idempotent.
-- Plus simple encore, sans ce fichier : retirer la valeur
--   update public.app_config set value = value - 'projektierung:vier_augen_server_1130' where key = 'read_from';
-- Le corps ci-dessous est celui de 20261130120000, à l'octet.
-- =============================================================================

create or replace function public.projektierung_vier_augen_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims  text := coalesce(current_setting('request.jwt.claims', true), '');
  v_uid     text;
  v_alt     jsonb;
  v_neu     jsonb;
  v_ad      jsonb;
  v_nd      jsonb;
  v_az      text;
  v_nz      text;
  v_av      numeric;
  v_nv      numeric;
  v_konten  jsonb;
  v_plant   boolean := false;
begin
  if public.app_state_grundschluessel(new.key) not like 'projektierung:dossier:%' then return new; end if;
  if coalesce((select c.value ->> 'projektierung:vier_augen_server_1130' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    return new;
  end if;
  if v_claims = '' then return new; end if;
  begin
    if coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
    v_uid := nullif(btrim(coalesce(v_claims::jsonb ->> 'sub', '')), '');
  exception when others then return new;
  end;
  if v_uid is null then return new; end if;

  v_neu := public.app_state_ma_json(new.value);
  if jsonb_typeof(v_neu) is distinct from 'object' or jsonb_typeof(v_neu -> 'dossier') is distinct from 'object' then
    return new;   -- retrait (null) ou forme jugée ailleurs
  end if;
  v_alt := case when tg_op = 'UPDATE' then public.app_state_ma_json(old.value) end;
  if jsonb_typeof(v_alt) is distinct from 'object' or jsonb_typeof(v_alt -> 'dossier') is distinct from 'object' then
    v_alt := null;
  end if;
  v_ad := v_alt -> 'dossier';
  v_nd := v_neu -> 'dossier';
  v_az := coalesce(v_ad ->> 'zustand', '');
  v_nz := coalesce(v_nd ->> 'zustand', '');
  v_av := case when (v_ad ->> 'version') ~ '^\d+(\.\d+)?$' then (v_ad ->> 'version')::numeric end;
  v_nv := case when (v_nd ->> 'version') ~ '^\d+(\.\d+)?$' then (v_nd ->> 'version')::numeric end;
  v_konten := case when jsonb_typeof(v_alt -> 'planKonten') = 'array' then v_alt -> 'planKonten' else '[]'::jsonb end;

  -- ③ un dossier ne naît pas contrôlé ; « exportiert » suit « geprueft »
  if v_nz = 'exportiert' and v_az not in ('geprueft', 'exportiert') then
    raise exception 'projektierung_vier_augen: exportiert nur aus geprueft (% → %)', nullif(v_az, ''), v_nz
      using errcode = '42501';
  end if;

  -- ④ le figement du contrôlé
  if v_az in ('geprueft', 'exportiert') and v_nz in ('geprueft', 'exportiert') then
    if (v_nd -> 'gepruefterPlan') is distinct from (v_ad -> 'gepruefterPlan')
       or (v_nd -> 'pruefer') is distinct from (v_ad -> 'pruefer')
       or (v_nd -> 'version') is distinct from (v_ad -> 'version')
       or (v_nd -> 'modell') is distinct from (v_ad -> 'modell')
       or (v_nd -> 'korrekturen') is distinct from (v_ad -> 'korrekturen') then
      raise exception 'projektierung_vier_augen: der geprüfte Plan ist fest — eine Änderung braucht eine neue Fassung'
        using errcode = '42501';
    end if;
  elsif v_az in ('geprueft', 'exportiert') then
    if v_av is null or v_nv is null or v_nv <= v_av then
      raise exception 'projektierung_vier_augen: ein geprüfter Plan wird nur in einer neuen Fassung wieder geöffnet'
        using errcode = '42501';
    end if;
  end if;

  -- ② le contrôle par une deuxième personne
  if v_nz = 'geprueft' and v_az not in ('geprueft', 'exportiert') then
    if v_az <> 'zur_pruefung' then
      raise exception 'projektierung_vier_augen: geprueft nur aus zur_pruefung (% → geprueft)', nullif(v_az, '')
        using errcode = '42501';
    end if;
    if v_konten ? v_uid then
      raise exception 'projektierung_vier_augen: wer plant, prüft nicht (Vordruck 132.0118V10)'
        using errcode = '42501';
    end if;
    v_konten := '[]'::jsonb;   -- le contrôle ferme le cycle
  end if;

  -- ① qui planifie
  v_plant := v_alt is null
    or (v_nz = 'entwurf' and not (v_az = 'zur_pruefung' and v_nv is not distinct from v_av))
    or (v_az = 'entwurf' and v_nz = 'zur_pruefung');
  if v_plant and not (v_konten ? v_uid) then v_konten := v_konten || jsonb_build_array(v_uid); end if;

  new.value := (v_neu || jsonb_build_object('planKonten', v_konten))::text;
  return new;
end $$;
revoke all on function public.projektierung_vier_augen_trg() from public, anon, authenticated;

drop trigger if exists trg_18p_projektierung_vier_augen on public.app_state;
create trigger trg_18p_projektierung_vier_augen
  before insert or update on public.app_state
  for each row
  when (new.key like 'projektierung:dossier:%' or new.key like 'demo:projektierung:dossier:%')
  execute function public.projektierung_vier_augen_trg();
drop function if exists public._projektierung_siegel(text, text, jsonb, jsonb);
drop function if exists public._projektierung_siegel(text, jsonb, jsonb);
