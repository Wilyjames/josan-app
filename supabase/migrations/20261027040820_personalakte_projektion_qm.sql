-- =============================================================================
-- W4 « RLS-Lesen » (27.10.2026, Release 3.2) — LA PERSONALAKTE POUR LE QM :
-- LISIBLE, SANS € ET SANS SANTÉ
-- =============================================================================
-- DÉCISION DE L'INHABER (27.10, Rollen-Prüfung ④b, via la coordination) : le
-- QM lit la Personalakte, mais ni les montants ni la santé. Aujourd'hui la
-- clé se lit ENTIÈRE avec personal.select (branche nommée d'app_state_lesbar,
-- 20260912130000) ou pas du tout.
--
-- BEFUND (code mesuré) : state:personalakte = { dokumente: {docId: {dateiId,
-- fname, notiz, pruefungNotiz}}, medizinischZugriffe: [{id, dokumentId,
-- mitarbeiterId, akteur, ts}] } (verwaltung/repository.js:488-498, 848-853,
-- 1754-1770). « Médical » ne se lit pas dans la clé : docId →
-- state:verwaltung.maDokumente[].typId → dokumentTypen[].kategorie
-- (« medizinisch », ou type introuvable = médical ; repository.js:1758-1761,
-- 20261027040700). Aucun champ € connu dans la clé ; le banc de la Rollen-
-- Prüfung (④b) pose aussi typ « au », medizinisch:true et betrag — couverts.
--
-- LE GESTE :
--  · droit nommé personal.akte_lesen (Saat : Rechte-Einheit — QM et les
--    lecteurs d'aujourd'hui) ; personal.select garde la ligne ENTIÈRE ;
--  · app_state_eigen_spec 'state:personalakte' : lesen_mit
--    personal.akte_lesen|personal.select ; sans personal.select : documents
--    médicaux (jointure ci-dessus), typ « au » ou medizinisch:true RETIRÉS
--    ENTIERS ; tout champ betrag d'un document retiré ; medizinischZugriffe
--    retiré ; pas d'écriture par la part (le QM ne l'écrit pas aujourd'hui) ;
--  · mécanique : règle « entfernen » {pfad, wenn_eines, ids_quelle} —
--    app_state_eintraege_ohne retire des entrées entières (objet ou liste) ;
--    à l'écriture elles reviennent du serveur ; app_state_eigen_ohne reçoit la
--    clé (_schluessel) pour le préfixe demo:.
-- Le client lit la part (kvEigen.js : state:personalakte).
-- ROLLBACK : delete from public.app_state_eigen_spec where grundschluessel = 'state:personalakte';
-- =============================================================================

-- 1) LES DOCUMENTS MÉDICAUX D'UNE AKTE (docId), par la jointure de 040700 ------
create or replace function public.app_state_akte_medizinisch(p_key text)
returns text[]
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_vor text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_pa  jsonb;
  v_vw  jsonb;
begin
  begin
    select a.value::jsonb into v_pa from public.app_state a where a.key = v_vor || 'state:personalakte';
    select a.value::jsonb into v_vw from public.app_state a where a.key = v_vor || 'state:verwaltung';
  exception when others then return '{}';
  end;
  if jsonb_typeof(v_pa -> 'dokumente') <> 'object' then return '{}'; end if;
  return coalesce((
    select array_agg(d.key)
      from jsonb_each(v_pa -> 'dokumente') d
     where not exists (
       select 1 from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'maDokumente') = 'array' then v_vw -> 'maDokumente' else '[]' end) x
         join jsonb_array_elements(case when jsonb_typeof(v_vw -> 'dokumentTypen') = 'array' then v_vw -> 'dokumentTypen' else '[]' end) t
           on jsonb_typeof(t) = 'object' and t ->> 'id' = x ->> 'typId'
        where jsonb_typeof(x) = 'object' and x ->> 'id' = d.key
          and nullif(t ->> 'kategorie', '') is not null and t ->> 'kategorie' <> 'medizinisch')), '{}');
end;
$$;
revoke all on function public.app_state_akte_medizinisch(text) from public, anon;
grant execute on function public.app_state_akte_medizinisch(text) to authenticated, service_role;

-- 2) RETIRER DES ENTRÉES ENTIÈRES ----------------------------------------------
-- p_regel : {pfad: [...], wenn_eines: [{…}, …]} ; p_ids : clés (ou id) retirées.
-- Lecture (p_alt null) : les entrées visées disparaissent. Écriture : celles
-- de l'écran sont ignorées, celles du serveur reviennent telles quelles.
create or replace function public.app_state_eintraege_ohne(p_neu jsonb, p_alt jsonb, p_regel jsonb, p_ids text[])
returns jsonb
language plpgsql
immutable
as $$
declare
  v_pfad text[] := array(select jsonb_array_elements_text(coalesce(p_regel -> 'pfad', '[]')));
  v_n    jsonb := p_neu #> v_pfad;
  v_a    jsonb := case when p_alt is null then null else p_alt #> v_pfad end;
  v_aus  jsonb;
begin
  if p_neu is null or v_n is null then return p_neu; end if;
  if jsonb_typeof(v_n) = 'object' then
    v_aus := coalesce((select jsonb_object_agg(k, e) from jsonb_each(v_n) x(k, e)
                        where not public.app_state_eintrag_getroffen(k, e, p_regel, p_ids)), '{}');
    if jsonb_typeof(v_a) = 'object' then
      v_aus := v_aus || coalesce((select jsonb_object_agg(k, e) from jsonb_each(v_a) x(k, e)
                                   where public.app_state_eintrag_getroffen(k, e, p_regel, p_ids)), '{}');
    end if;
  elsif jsonb_typeof(v_n) = 'array' then
    v_aus := coalesce((select jsonb_agg(e order by n) from jsonb_array_elements(v_n) with ordinality x(e, n)
                        where not public.app_state_eintrag_getroffen(e ->> 'id', e, p_regel, p_ids)), '[]');
    if jsonb_typeof(v_a) = 'array' then
      v_aus := v_aus || coalesce((select jsonb_agg(e order by n) from jsonb_array_elements(v_a) with ordinality x(e, n)
                                   where public.app_state_eintrag_getroffen(e ->> 'id', e, p_regel, p_ids)), '[]');
    end if;
  else
    return p_neu;
  end if;
  if coalesce(array_length(v_pfad, 1), 0) = 0 then return v_aus; end if;
  return jsonb_set(p_neu, v_pfad, v_aus);
end;
$$;

create or replace function public.app_state_eintrag_getroffen(p_k text, p_e jsonb, p_regel jsonb, p_ids text[])
returns boolean
language sql
immutable
as $$
  select coalesce(p_k = any(coalesce(p_ids, '{}'))
      or exists (select 1 from jsonb_array_elements(coalesce(p_regel -> 'wenn_eines', '[]')) w
                  where jsonb_typeof(p_e) = 'object' and p_e @> w), false);
$$;
revoke all on function public.app_state_eintraege_ohne(jsonb, jsonb, jsonb, text[]) from public, anon;
grant execute on function public.app_state_eintraege_ohne(jsonb, jsonb, jsonb, text[]) to authenticated, service_role;
revoke all on function public.app_state_eintrag_getroffen(text, jsonb, jsonb, text[]) from public, anon;
grant execute on function public.app_state_eintrag_getroffen(text, jsonb, jsonb, text[]) to authenticated, service_role;

-- 3) LA RÈGLE ET LES DEUX PORTES (corps de 20261027040770, plus « entfernen » et la clé)
create or replace function public.app_state_eigen_ohne(p_spec jsonb, p_wert jsonb, p_alt jsonb, p_lesen boolean)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  r  jsonb;
  pf jsonb;
  v  jsonb := p_wert;
  v_ids text[] := public.app_state_eigene_ids()
    || coalesce((select array['email:' || lower(btrim(p.email))] from public.profiles p
                  where p.id = auth.uid() and coalesce(btrim(p.email), '') <> ''), '{}');
  -- 27.10.2026 : le nom, replié comme les Anträge l'écrivent (« Anna  Muster »).
  v_name text := nullif(lower(btrim(regexp_replace(coalesce(public.app_state_eigener_name(), ''), '\s+', ' ', 'g'))), '');
begin
  for r in select x from jsonb_array_elements(coalesce(p_spec -> 'ohne', '[]')) x loop
    if public.app_state_lese_recht(r ->> 'recht') then continue; end if;
    -- 27.10.2026 (R3.2) : « entfernen » — des entrées ENTIÈRES (Personalakte : documents médicaux).
    if r ? 'entfernen' then
      v := public.app_state_eintraege_ohne(v, p_alt, r -> 'entfernen',
             case when r -> 'entfernen' ->> 'ids_quelle' = 'akte_medizinisch'
                  then public.app_state_akte_medizinisch(coalesce(p_spec ->> '_schluessel', ''))
                  else '{}'::text[] end);
    end if;
    for pf in select x from jsonb_array_elements(coalesce(r -> 'pfade', '[]')) x loop
      v := public.app_state_pfad_ohne(v, p_alt, array(select jsonb_array_elements_text(pf)), v_ids,
             (r - 'pfade' - 'recht') || jsonb_build_object('lesen', p_lesen)
               || case when v_name is null then '{}'::jsonb else jsonb_build_object('name', v_name) end);
    end loop;
  end loop;
  return v;
end;
$$;
revoke all on function public.app_state_eigen_ohne(jsonb, jsonb, jsonb, boolean) from public, anon;
grant execute on function public.app_state_eigen_ohne(jsonb, jsonb, jsonb, boolean) to authenticated, service_role;

create or replace function public.app_state_eigen_lesen(p_key text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_spec jsonb;
  v_row  record;
  v_wert jsonb;
  v_teil jsonb;
begin
  if auth.uid() is null then return null; end if;
  select s.spec into v_spec from public.app_state_eigen_spec s
   where s.grundschluessel = public.app_state_grundschluessel(p_key);
  if v_spec is null then return null; end if;
  if v_spec ? 'lesen_mit' and not public.app_state_lese_recht(v_spec ->> 'lesen_mit') then return null; end if;
  select a.value, a.version into v_row from public.app_state a where a.key = p_key;
  if not found or v_row.value is null then return null; end if;
  begin v_wert := v_row.value::jsonb; exception when others then return null; end;
  v_teil := case when v_spec ? 'teile'
                      and not (v_spec ? 'ganz_mit' and public.app_state_lese_recht(v_spec ->> 'ganz_mit'))
                 then public.app_state_eigen_projektion(v_spec, v_wert, public.app_state_eigene_ids(), public.app_state_eigener_name())
                 else v_wert end;
  return jsonb_build_object(
    'value', public.app_state_eigen_ohne(v_spec || jsonb_build_object('_schluessel', p_key), v_teil, null, true)::text,
    'version', v_row.version);
end;
$$;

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
          or not coalesce(public.app_state_matrix_urteil(p_key), true)) then
    raise exception 'app_state_eigen_schreiben : % ne s''ecrit pas ainsi', p_key using errcode = '42501';
  end if;
  begin v_neu := p_wert::jsonb; exception when others then
    raise exception 'app_state_eigen_schreiben : valeur illisible' using errcode = '22023';
  end;
  select a.value, a.version into v_row from public.app_state a where a.key = p_key for update;
  if not found then
    v_neu := public.app_state_eigen_ohne(v_spec || jsonb_build_object('_schluessel', p_key), v_neu, null, false);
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
  v_neu := public.app_state_eigen_ohne(v_spec || jsonb_build_object('_schluessel', p_key), v_neu, v_voll, false);
  v_aus := case when v_teile then public.app_state_eigen_mischen(v_spec, v_voll, v_neu, v_ids, v_name) else v_neu end;
  if v_aus is not distinct from v_voll then
    return jsonb_build_object('version', v_row.version, 'unveraendert', true);
  end if;
  update public.app_state set value = v_aus::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = p_key;
  return jsonb_build_object('version', coalesce(v_row.version, 0) + 1);
end;
$$;

-- 4) LA SPÉCIFICATION ----------------------------------------------------------
insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:personalakte', '{"lesen_mit": "personal.akte_lesen|personal.select", "ohne": [
     {"recht": "personal.select",
      "entfernen": {"pfad": ["dokumente"], "ids_quelle": "akte_medizinisch",
                    "wenn_eines": [{"typ": "au"}, {"medizinisch": true}]},
      "pfade": [["dokumente", "*", "betrag"], ["medizinischZugriffe"]]}]}',
   'W4 27.10.2026 (R3.2) : la Personalakte pour personal.akte_lesen (QM) — sans documents medicaux (jointure state:verwaltung, typ au, medizinisch:true), sans betrag, sans medizinischZugriffe. personal.select lit la ligne entiere.')
on conflict (grundschluessel) do update set spec = excluded.spec, notiz = excluded.notiz;
