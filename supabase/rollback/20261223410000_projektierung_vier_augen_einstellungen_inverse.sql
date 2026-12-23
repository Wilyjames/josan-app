-- =============================================================================
-- ROLLBACK de 20261223410000_projektierung_vier_augen_einstellungen.sql
-- Rend à projektierung_vier_augen_trg() le corps de 20261130122000, mot pour mot, puis retire
-- _projektierung_planstand(jsonb). Aucune donnée touchée, le déclencheur ne change pas. Idempotent.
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
  v_grund   text;
  v_welt    text;
  v_alt     jsonb;
  v_neu     jsonb;
  v_ad      jsonb;
  v_nd      jsonb;
  v_az      text;
  v_nz      text;
  v_av      numeric;
  v_nv      numeric;
  v_konten  jsonb;
  v_siegel  text;
  v_text    text;
  v_plant   boolean := false;
  v_gleich  boolean;
begin
  v_grund := public.app_state_grundschluessel(new.key);
  if v_grund not like 'projektierung:dossier:%' then return new; end if;
  v_welt := case when new.key like 'demo:%' then 'demo' else 'real' end;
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

  -- la phase INSERT d'un upsert sur une ligne qui existe : la phase UPDATE la juge, avec l'ancienne ligne
  if tg_op = 'INSERT' and exists (select 1 from public.app_state s where s.key = new.key) then
    return new;
  end if;

  -- (1) la copie d'un état que le serveur a déjà accepté pour ce dossier : elle passe telle quelle.
  --     Clé réelle : seul le sceau réel ; clé demo: : réel (copie réel → démo) ou démo.
  if jsonb_typeof(v_neu -> 'planKonten') = 'array' and jsonb_typeof(v_neu -> 'pruefSiegel') = 'string'
     and ((v_neu ->> 'pruefSiegel') = public._projektierung_siegel('real', v_grund, v_neu -> 'planKonten', v_neu -> 'dossier')
          or (v_welt = 'demo'
              and (v_neu ->> 'pruefSiegel') = public._projektierung_siegel('demo', v_grund, v_neu -> 'planKonten', v_neu -> 'dossier'))) then
    return new;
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
  -- le plan lui-même (ce que le figement tient aussi) : inchangé par cette écriture ?
  v_gleich := v_alt is not null
    and (v_nd -> 'modell') is not distinct from (v_ad -> 'modell')
    and (v_nd -> 'korrekturen') is not distinct from (v_ad -> 'korrekturen');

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
    if not v_gleich then
      raise exception 'projektierung_vier_augen: geprüft wird der eingereichte Plan — eine Änderung ist Planung'
        using errcode = '42501';
    end if;
    v_konten := '[]'::jsonb;   -- le contrôle ferme le cycle
  end if;

  -- ① qui planifie
  v_plant := v_alt is null
    or (v_nz = 'entwurf' and not (v_az = 'zur_pruefung' and v_nv is not distinct from v_av and v_gleich))
    or (v_az = 'entwurf' and v_nz = 'zur_pruefung')
    or (v_az = 'zur_pruefung' and v_nz = 'zur_pruefung' and not v_gleich)
    or (v_az in ('geprueft', 'exportiert') and v_nz not in ('geprueft', 'exportiert'));
  if v_plant and not (v_konten ? v_uid) then v_konten := v_konten || jsonb_build_array(v_uid); end if;

  -- l'état accepté reçoit son sceau ; le texte envoyé garde son ordre (2)
  v_siegel := public._projektierung_siegel(v_welt, v_grund, v_konten, v_nd);
  if not (v_neu ? 'planKonten') and not (v_neu ? 'pruefSiegel') then
    v_text := rtrim(new.value, E' \t\r\n');
    if right(v_text, 1) = '}' then
      new.value := left(v_text, -1) || ',"planKonten":' || v_konten::text || ',"pruefSiegel":' || to_jsonb(v_siegel)::text || '}';
      return new;
    end if;
  elsif (v_neu -> 'planKonten') = v_konten and (v_neu ->> 'pruefSiegel') is not distinct from v_siegel then
    return new;
  end if;
  new.value := ((v_neu - 'planKonten' - 'pruefSiegel') || jsonb_build_object('planKonten', v_konten, 'pruefSiegel', v_siegel))::text;
  return new;
end $$;
revoke all on function public.projektierung_vier_augen_trg() from public, anon, authenticated;

drop function if exists public._projektierung_planstand(jsonb);
