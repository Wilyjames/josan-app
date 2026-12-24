-- =============================================================================
-- 20261223670000 · SRV2-SCHNELL (24.12.2026, compte 4) — L'APP DU MITARBEITER : « QUI ES-TU ? » UNE FOIS PAR DEMANDE, PLUS DES CENTAINES DE FOIS.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN DROIT NE CHANGE, chaque réponse est la même à l'octet. Aucune clé neuve.
--
-- CONSTAT (ouverture relevée avec les clés de la production du 24.12.) : app_state_eigen_viele_lesen (26 semaines) demande 452 fois
--   app_state_ma_sitzung, 49 fois app_state_eigene_ids et 49 fois app_state_ma_akte (qui relit chaque fois toutes les Stammdaten). Toujours la même réponse.
-- CORRECTIF : ces trois fonctions, et app_state_eigener_name, gardent leur réponse dans un réglage local de la transaction, comme aktuelle_rollen le fait déjà (josan.rollen).
--   Une réponse gardée ne sert que si TOUT est pareil :
--     · la transaction n'a encore rien écrit (pg_current_xact_id_if_assigned() est null) ; sinon tout est recalculé, comme hier ;
--     · le même instantané de la base (pg_current_snapshot() : la moindre écriture validée par quelqu'un d'autre en donne un autre) ;
--     · la même personne et le même jeton.
--   Les règles elles-mêmes sont recopiées mot pour mot du texte en base. La garde meurt avec la transaction, donc avec la demande.
-- GARDE : chaque corps doit être exactement celui qui a été lu (md5, le même qu'en production le 24.12.), sinon avertissement et cette fonction reste. Rejouable.
-- INVERSE : supabase/rollback/20261223670000_ma_wer_bin_ich_einmal_1224_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/ma-wer-bin-ich.test.js
-- =============================================================================
do $do$
declare
  r record; v_ist text;
begin
  for r in select * from (values
    ('public.app_state_ma_sitzung()', '17f175227b01b3cc2353a82af6d98ae8', $f$create or replace function public.app_state_ma_sitzung()
 returns boolean
 language plpgsql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $function$
-- 20261223670000 : une fois par instantané, personne et jeton (tant que rien n'est écrit)
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_rollen public.rolle[];
  v_sig  text;
  v_memo text;
  v_aus  boolean;
begin
  if v_claims = '' then return false; end if;
  if coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return false; end if;
  if pg_current_xact_id_if_assigned() is null then
    v_sig := pg_current_snapshot()::text || '|' || v_claims || '|';
    v_memo := current_setting('josan.ma_sitzung', true);
    if v_memo = v_sig || 't' then return true; elsif v_memo = v_sig || 'f' then return false; end if;
  end if;
  -- EXT-13 : une fois, pas une par ligne de role_permissions (PERF : sans cast, par le PK)
  v_rollen := public.aktuelle_rollen_enum();
  if not exists (select 1 from public.role_permissions rp
                  where rp.rolle = any (v_rollen)) then
    v_aus := true;   -- la règle de prod (20261103120000), inchangée
  -- 433010 (k1 S1) : sous read_from[ma:schutz_kontoart] = an, le type de compte décide aussi
  elsif not coalesce((select c.value ->> 'ma:schutz_kontoart' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    v_aus := false;   -- AUS : la prod d'aujourd'hui
  else
    v_aus := v_rollen = array['mitarbeiter']::public.rolle[]
        or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'mitarbeiter');
  end if;
  if v_sig is not null and v_aus is not null then perform set_config('josan.ma_sitzung', v_sig || case when v_aus then 't' else 'f' end, true); end if;
  return v_aus;
end $function$$f$),
    ('public.app_state_eigene_ids()', 'edecaac292800e6ab7ce1ad0cceee97d', $f$create or replace function public.app_state_eigene_ids()
 returns text[]
 language plpgsql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $function$
-- 20261223670000 : une fois par instantané, personne et jeton (tant que rien n'est écrit)
declare
  v_sig  text;
  v_memo text;
  v_aus  text[];
begin
  if pg_current_xact_id_if_assigned() is null then
    v_sig := pg_current_snapshot()::text || '|' || coalesce(current_setting('request.jwt.claims', true), '') || '|' || coalesce(auth.uid()::text, '-') || '|';
    v_memo := current_setting('josan.eigene_ids', true);
    if v_memo is not null and left(v_memo, length(v_sig)) = v_sig then return substr(v_memo, length(v_sig) + 1)::text[]; end if;
  end if;
  select coalesce(array_agg(distinct i) filter (where i is not null and i <> ''), '{}') into v_aus
    from public.profiles p
    left join public.mitarbeiter m
      on m.id = coalesce(p.mitarbeiter_uuid, public.ma_von_source(p.mitarbeiter_id),
                         case when not public.app_state_ma_sitzung() then public.ma_von_name(p.name) end)
    cross join lateral unnest(array[p.mitarbeiter_id, m.source_key,
                                    regexp_replace(coalesce(m.source_key, ''), '^ma:', ''), m.id::text]) as t(i)
   where p.id = auth.uid() and coalesce(p.aktiv, true)
     and not public.app_state_profil_akte_belegt(p.id);
  if v_sig is not null then perform set_config('josan.eigene_ids', v_sig || v_aus::text, true); end if;
  return v_aus;
end $function$$f$),
    ('public.app_state_ma_akte()', '26e03efbf573412285ffaa1436d3164f', $f$create or replace function public.app_state_ma_akte(out ma_id text, out ma_name text)
 returns record
 language plpgsql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $function$
-- 20261223670000 : une fois par instantané, personne et jeton (tant que rien n'est écrit)
declare
  v_mid  text;
  v_mail text;
  v_sd   jsonb;
  v_e    jsonb;
  v_sig  text;
  v_memo text;
begin
  if pg_current_xact_id_if_assigned() is null then
    v_sig := pg_current_snapshot()::text || '|' || coalesce(current_setting('request.jwt.claims', true), '') || '|' || coalesce(auth.uid()::text, '-') || '|';
    v_memo := current_setting('josan.ma_akte', true);
    if v_memo is not null and left(v_memo, length(v_sig)) = v_sig then
      v_e := substr(v_memo, length(v_sig) + 1)::jsonb;
      ma_id := v_e ->> 0; ma_name := v_e ->> 1;
      return;
    end if;
  end if;
  select nullif(btrim(coalesce(p.mitarbeiter_id, '')), ''), lower(btrim(coalesce(p.email, '')))
    into v_mid, v_mail
    from public.profiles p where p.id = auth.uid();
  begin
    select s.value::jsonb into v_sd from public.app_state s where s.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  if jsonb_typeof(v_sd -> 'mitarbeiter') = 'array' then
    if v_mid is not null then
      select e into v_e from jsonb_array_elements(v_sd -> 'mitarbeiter') e
       where jsonb_typeof(e) = 'object' and btrim(coalesce(e ->> 'id', '')) = v_mid limit 1;
    end if;
    if v_e is null and coalesce(v_mail, '') <> '' then
      select e into v_e from jsonb_array_elements(v_sd -> 'mitarbeiter') e
       where jsonb_typeof(e) = 'object' and lower(btrim(coalesce(e ->> 'email', ''))) = v_mail limit 1;
    end if;
  end if;
  ma_id   := coalesce(nullif(btrim(coalesce(v_e ->> 'id', '')), ''), v_mid);
  ma_name := public.app_state_ma_namensschluessel(v_e ->> 'name');
  if ma_name is null and v_mid is not null then
    -- la fiche table (lecture déjà basculée) : même identité, même nom
    select public.app_state_ma_namensschluessel(m.name) into ma_name
      from public.mitarbeiter m
     where m.id = public.ma_von_source(v_mid) and m.deleted_at is null;
  end if;
  if v_sig is not null then perform set_config('josan.ma_akte', v_sig || jsonb_build_array(ma_id, ma_name)::text, true); end if;
end $function$$f$),
    ('public.app_state_eigener_name()', 'be29407bedb16f961eaaf64b6269c72d', $f$create or replace function public.app_state_eigener_name()
 returns text
 language plpgsql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $function$
-- 20261223670000 : une fois par instantané, personne et jeton (tant que rien n'est écrit)
declare
  v_sig  text;
  v_memo text;
  v_aus  text;
begin
  if pg_current_xact_id_if_assigned() is null then
    v_sig := pg_current_snapshot()::text || '|' || coalesce(current_setting('request.jwt.claims', true), '') || '|' || coalesce(auth.uid()::text, '-') || '|';
    v_memo := current_setting('josan.eigener_name', true);
    if v_memo is not null and left(v_memo, length(v_sig)) = v_sig then return substr(v_memo, length(v_sig) + 1)::jsonb ->> 0; end if;
  end if;
  select nullif(lower(btrim(coalesce(m.name, case when not public.app_state_ma_sitzung() then p.name end, ''))), '') into v_aus
    from public.profiles p
    left join public.mitarbeiter m
      on m.id = coalesce(p.mitarbeiter_uuid, public.ma_von_source(p.mitarbeiter_id),
                         case when not public.app_state_ma_sitzung() then public.ma_von_name(p.name) end)
   where p.id = auth.uid() and coalesce(p.aktiv, true)
     and not public.app_state_profil_akte_belegt(p.id)
   limit 1;
  if v_sig is not null then perform set_config('josan.eigener_name', v_sig || jsonb_build_array(v_aus)::text, true); end if;
  return v_aus;
end $function$$f$)) w(f, soll, neu) loop
    if to_regprocedure(r.f) is null then raise notice '670000 : % fehlt, nichts zu tun', r.f; continue; end if;
    select md5(replace(p.prosrc, E'\r', '')) into v_ist from pg_proc p where p.oid = r.f::regprocedure;
    if exists (select 1 from pg_proc p where p.oid = r.f::regprocedure and position('20261223670000' in p.prosrc) > 0) then continue; end if;
    if v_ist <> r.soll then raise warning '670000 : % hat einen anderen Text (%), sie bleibt, wie sie ist', r.f, v_ist; continue; end if;
    execute r.neu;
  end loop;
end
$do$;
