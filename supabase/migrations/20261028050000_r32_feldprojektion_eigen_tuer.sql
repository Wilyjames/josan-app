-- =============================================================================
-- R3.2 × R3.1 (27.10.2026) — LA PORTE « EN PART » S'OUVRE COMME LA PORTE REST
-- =============================================================================
-- BEFUND (integration/r32 @3080d9751, banc r32-feldprojektion-stammdaten) :
--  depuis 20261027040760 (R3.1), la ligne app:stammdaten est cachée à qui n'a
--  pas son droit de ligne ; le client écrit alors par app_state_eigen_schreiben
--  (src/lib/kvEigen.js). Cette porte ne demande que la matrice
--  (app_state_matrix_urteil) ; la porte REST (app_state_schreibbar,
--  20261028020400) l'ouvre en plus à la part d'un groupe `oeffnet`
--  (app_state_feld_oeffnet : lohn.write → vertrag, …, kraftstoff.bearbeiten →
--  verbrauch, preis, fuelBudget). La Lohnbuchhaltung et le Kraftstoff, qui
--  posaient leur part par REST, se voyaient refuser 42501 en part.
-- LE GESTE : la même ouverture dans app_state_eigen_schreiben (corps de
--  20261027040770, une condition de plus). trg_17 projette ensuite comme avant :
--  seule la part du groupe passe.
-- ROLLBACK : rejouer la définition de 20261027040770 (section 4).
-- =============================================================================
create or replace function public.app_state_eigen_schreiben(p_key text, p_wert text, p_version bigint)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_spec  jsonb;
  v_row   record;
  v_voll  jsonb;
  v_neu   jsonb;
  v_ids   text[] := public.app_state_eigene_ids();
  v_name  text := public.app_state_eigener_name();
  v_aus   jsonb;
  v_teile boolean;
begin
  if auth.uid() is null then
    raise exception 'app_state_eigen_schreiben : pas de session' using errcode = '42501';
  end if;
  select s.spec into v_spec from public.app_state_eigen_spec s
   where s.grundschluessel = public.app_state_grundschluessel(p_key);
  if v_spec is null
     or (v_spec ? 'lesen_mit' and not public.app_state_lese_recht(v_spec ->> 'lesen_mit')) then
    raise exception 'app_state_eigen_schreiben : % n''a pas de part' , p_key using errcode = '42501';
  end if;
  -- 27.10.2026 — « ganz_mit » : qui le porte écrit la clé entière (moins « ohne »),
  -- jugé par la matrice d'écriture comme une clé sans « teile ».
  v_teile := v_spec ? 'teile' and not (v_spec ? 'ganz_mit' and public.app_state_lese_recht(v_spec ->> 'ganz_mit'));
  if not v_teile
     and ((not (v_spec ? 'ganz_mit') and coalesce(v_spec ->> 'schreiben', 'nein') <> 'ganz')
          or not (coalesce(public.app_state_matrix_urteil(p_key), true) or public.app_state_feld_oeffnet(p_key))) then
    raise exception 'app_state_eigen_schreiben : % ne s''ecrit pas ainsi', p_key using errcode = '42501';
  end if;
  begin v_neu := p_wert::jsonb; exception when others then
    raise exception 'app_state_eigen_schreiben : valeur illisible' using errcode = '22023';
  end;
  select a.value, a.version into v_row from public.app_state a where a.key = p_key for update;
  if not found then
    v_neu := public.app_state_eigen_ohne(v_spec, v_neu, null, false);
    v_aus := case when v_teile then public.app_state_eigen_mischen(v_spec, '{}', v_neu, v_ids, v_name) else v_neu end;
    insert into public.app_state (key, value, version, updated_at) values (p_key, v_aus::text, 1, now());
    return jsonb_build_object('version', 1);
  end if;
  if p_version is not null and v_row.version is distinct from p_version then
    raise exception 'Kollision: %', p_key using errcode = 'PT409';
  end if;
  begin v_voll := v_row.value::jsonb; exception when others then
    raise exception 'app_state_eigen_schreiben : % illisible au serveur', p_key using errcode = '22023';
  end;
  v_neu := public.app_state_eigen_ohne(v_spec, v_neu, v_voll, false);
  v_aus := case when v_teile then public.app_state_eigen_mischen(v_spec, v_voll, v_neu, v_ids, v_name) else v_neu end;
  if v_aus is not distinct from v_voll then
    return jsonb_build_object('version', v_row.version, 'unveraendert', true);
  end if;
  update public.app_state set value = v_aus::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = p_key;
  return jsonb_build_object('version', coalesce(v_row.version, 0) + 1);
end;
$$;
