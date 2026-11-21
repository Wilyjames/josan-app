-- ============================================================
--  20261121051500 (numéro donné par M8, 5pxp) · NUIT 21.11.2026, M8.fuhrpark — n°178, décision 8A du
--  propriétaire : T02 « Schaden / Unfall melden » — UNE FAHRT SAISIE À LA MAIN COMPTE COMME « VÉHICULE UTILISÉ ».
--
--  La porte public.fuhrpark_schaden_melden et la règle public.fuhrpark_schaden_genutzt (20261113432330, puis
--  20261121000100 : fahrer.maId d'une Fahrgemeinschaft confirmée) ne lisaient que state:fahrgemeinschaften.
--  Les Fahrten saisies à la main par la Disposition vivent dans state:fahrgemeinschaft ({ fahrten: [...] },
--  fahrerId + mitfahrer[].maId). SOUS LA CLÉ app_config.read_from ->> 'fuhrpark:schaden_handfahrt_zaehlt_1121'
--  = 'an' (toute autre valeur, clé absente : AUS = la règle de 20261121000100, à l'identique), le conducteur et
--  le passager d'une telle Fahrt ont « utilisé » son véhicule.
--
--  CE QUI CHANGE : dans chacune des deux fonctions, UN bloc ajouté après la lecture des Fahrgemeinschaften
--  (corps recopiés de 20261121000100 ; ce fichier SUPPOSE 20261121000100 — il en reprend la condition
--  fahrer.maId). Signatures, droits, autres interrupteurs, déclencheur : inchangés. Aucune donnée touchée.
--  Aucun droit retiré : la règle accepte, clé allumée, deux hommes de plus (qui conduit, qui voyage).
--  RETOUR : retirer la clé (effet immédiat) ; ou rejouer les deux « create or replace » de 20261121000100.
--  ORDRE DE POSE : cette migration AVANT l'allumage de la clé (clé allumée sans elle : l'écran montre le
--  véhicule et la porte le refuse encore).
--  Bancs : src/__tests__/t02-schaden/m8-nuit-handfahrt-pglite.test.js (rouge avant, vert après),
--          src/__tests__/t02-schaden/m8-nuit-fg-fahrer-pglite.test.js et t02-schaden-pglite.test.js (inchangés, verts).
--
--  GARDE (comme le n°54) : la migration s'arrête AVANT de rien écrire si l'une des deux fonctions manque, ou si
--  son corps n'est NI celui que pose 20261121000100 (melden md5 da3180238c5ab47ff1ab99c7e864475c, genutzt md5
--  a5d4df64e3d50fef9c30ea7fb5196461) NI celui de cette migration (melden md5 97c731bf1a9da194feb8edd52d846574,
--  genutzt md5 238c09754877b1fc89aff6ea9664787b) : un corps inconnu serait écrasé sans avoir été lu. En
--  particulier le corps de 20261113432330 (sans fahrer.maId) est refusé : 20261121000100 d'abord.
--  Mesure avant la pose (lecture seule) :
--    select p.proname, md5(p.prosrc) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
--     where n.nspname = 'public' and p.proname in ('fuhrpark_schaden_melden', 'fuhrpark_schaden_genutzt');
--  REJOUABLE : rejouée, la garde reconnaît son propre corps et les « create or replace » réécrivent les mêmes fonctions.
-- ============================================================

do $m8hf$
declare
  v_m text;
  v_g text;
begin
  if to_regprocedure('public.fuhrpark_schaden_melden(jsonb)') is null or to_regprocedure('public.fuhrpark_schaden_genutzt(jsonb, text, text[])') is null then
    raise exception 'm8_schaden_handfahrt : fuhrpark_schaden_melden / fuhrpark_schaden_genutzt fehlt — 20261113432330 und 20261121000100 zuerst'
      using errcode = 'P0001';
  end if;
  select md5(p.prosrc) into v_m from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.fuhrpark_schaden_melden(jsonb)');
  select md5(p.prosrc) into v_g from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.fuhrpark_schaden_genutzt(jsonb, text, text[])');
  if v_m not in ('da3180238c5ab47ff1ab99c7e864475c', '97c731bf1a9da194feb8edd52d846574') then
    raise exception 'm8_schaden_handfahrt : fuhrpark_schaden_melden hat einen unbekannten Stand (md5 %) — nichts wurde geändert ; 20261121000100 zuerst', v_m
      using errcode = 'P0001';
  end if;
  if v_g not in ('a5d4df64e3d50fef9c30ea7fb5196461', '238c09754877b1fc89aff6ea9664787b') then
    raise exception 'm8_schaden_handfahrt : fuhrpark_schaden_genutzt hat einen unbekannten Stand (md5 %) — nichts wurde geändert ; 20261121000100 zuerst', v_g
      using errcode = 'P0001';
  end if;
end $m8hf$;

create or replace function public.fuhrpark_schaden_melden(p_ereignis jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_row    record;
  v_voll   jsonb;
  v_fg     jsonb;
  v_hf     text;
  v_ids    text[];
  v_fz     text := nullif(btrim(coalesce(p_ereignis ->> 'fahrzeugId', '')), '');
  v_art    text := coalesce(p_ereignis ->> 'schadenArt', '');
  v_text   text := nullif(btrim(coalesce(p_ereignis ->> 'beschreibung', '')), '');
  v_spaet  text := nullif(btrim(coalesce(p_ereignis ->> 'spaetGrund', '')), '');
  v_ruf    text := nullif(btrim(coalesce(p_ereignis ->> 'clientRequestId', '')), '');
  v_zp     timestamptz;
  v_an     text;
  v_genutzt boolean := false;
  v_alt    jsonb;
  v_neu    jsonb;
  v_ma     text;
begin
  if auth.uid() is null then raise exception 'fuhrpark_schaden_melden : pas de session' using errcode = '42501'; end if;
  if jsonb_typeof(p_ereignis) is distinct from 'object' or length(p_ereignis::text) >= 8192 then
    raise exception 'Meldung fehlt' using errcode = '22023'; end if;
  if not public.app_state_ma_sitzung() then
    raise exception 'Nur ein Mitarbeiterkonto meldet hier einen Schaden' using errcode = '42501'; end if;
  select c.value ->> 'fuhrpark:schaden_jedes_fahrzeug' into v_an from public.app_config c where c.key = 'read_from';
  if v_an is distinct from 'an' then raise exception 'Schaden melden (jedes Fahrzeug) ist ausgeschaltet' using errcode = '42501'; end if;
  v_ids := public.app_state_eigene_ids();
  select k.ma_id into v_ma from public.app_state_ma_akte() k;
  v_ma := coalesce(nullif(btrim(coalesce(v_ma, '')), ''), v_ids[1]);
  if v_ma is null or not (v_ma = any (v_ids)) then raise exception 'Mitarbeiterakte fehlt' using errcode = '42501'; end if;

  if v_art not in ('panne', 'schaden', 'unfall') then raise exception 'Panne, Schaden oder Unfall wählen' using errcode = '22023'; end if;
  if v_text is null then raise exception 'Was ist passiert? (Pflicht)' using errcode = '22023'; end if;
  if length(v_text) > 2000 or length(coalesce(v_spaet, '')) > 500 or length(coalesce(p_ereignis ->> 'ort', '')) > 300 then
    raise exception 'Text zu lang' using errcode = '22023'; end if;
  begin v_zp := coalesce(nullif(p_ereignis ->> 'zeitpunkt', '')::timestamptz, now()); exception when others then
    raise exception 'Zeitpunkt ungültig' using errcode = '22023'; end;
  if v_zp > now() + interval '5 minutes' then raise exception 'Der Zeitpunkt liegt in der Zukunft' using errcode = '22023'; end if;
  if v_zp < now() - interval '7 days' and v_spaet is null then
    raise exception 'Mehr als 7 Tage her — bitte begründen, warum erst jetzt gemeldet wird' using errcode = '22023'; end if;

  select a.value, a.version into v_row from public.app_state a where a.key = 'state:fuhrpark' for update;
  if not found then raise exception 'state:fuhrpark fehlt am Server' using errcode = 'P0002'; end if;
  begin v_voll := v_row.value::jsonb; exception when others then raise exception 'state:fuhrpark illisible' using errcode = '22023'; end;
  if v_fz is null or not exists (select 1 from jsonb_array_elements(coalesce(v_voll -> 'fahrzeuge', '[]'::jsonb)) f where f ->> 'id' = v_fz) then
    raise exception 'Fahrzeug wählen' using errcode = '22023'; end if;
  if v_ruf is not null then
    select e into v_alt from jsonb_array_elements(coalesce(v_voll -> 'ereignisse', '[]'::jsonb)) e
     where e ->> 'clientRequestId' = v_ruf and e ->> 'meldungMaId' = v_ma limit 1;
    if v_alt is not null then return jsonb_build_object('ok', true, 'wiederholt', true, 'ereignis', v_alt); end if;
  end if;

  -- « utilisé » : attribué, Zuordnung, PV non révoqué, Fahrgemeinschaft
  v_genutzt := exists (select 1 from jsonb_array_elements(coalesce(v_voll -> 'fahrzeuge', '[]'::jsonb)) f
                        where f ->> 'id' = v_fz and f ->> 'mitarbeiterId' = any (v_ids))
    or exists (select 1 from jsonb_array_elements(coalesce(v_voll -> 'zuordnungen', '[]'::jsonb)) z
                where z ->> 'fahrzeugId' = v_fz and z ->> 'mitarbeiterId' = any (v_ids))
    or exists (select 1 from jsonb_array_elements(coalesce(v_voll -> 'protokolle', '[]'::jsonb)) p
                where p ->> 'fahrzeugId' = v_fz and p ->> 'maId' = any (v_ids) and not coalesce((p ->> 'widerrufen')::boolean, false));
  if not v_genutzt then
    select (case when jsonb_typeof(a.value::jsonb -> 'fahrgemeinschaften') = 'array' then a.value::jsonb -> 'fahrgemeinschaften' else '[]'::jsonb end)
      into v_fg from public.app_state a where a.key = 'state:fahrgemeinschaften';
    v_genutzt := exists (select 1 from jsonb_array_elements(coalesce(v_fg, '[]'::jsonb)) g
                          where g ->> 'fahrzeugId' = v_fz
                            and (g ->> 'fahrerId' = any (v_ids)
                                 or g -> 'fahrer' ->> 'maId' = any (v_ids)
                                 or exists (select 1 from jsonb_array_elements(coalesce(g -> 'mitfahrer', '[]'::jsonb)) m where m ->> 'maId' = any (v_ids))));
  end if;
  -- n°178 : sous clé, les Fahrten saisies à la main (state:fahrgemeinschaft.fahrten)
  if not v_genutzt then
    select c.value ->> 'fuhrpark:schaden_handfahrt_zaehlt_1121' into v_hf from public.app_config c where c.key = 'read_from';
    if v_hf = 'an' then
      begin
        select (case when jsonb_typeof(a.value::jsonb -> 'fahrten') = 'array' then a.value::jsonb -> 'fahrten' else '[]'::jsonb end)
          into v_fg from public.app_state a where a.key = 'state:fahrgemeinschaft';
      exception when others then v_fg := null;
      end;
      v_genutzt := exists (select 1 from jsonb_array_elements(coalesce(v_fg, '[]'::jsonb)) g
                            where g ->> 'fahrzeugId' = v_fz
                              and (g ->> 'fahrerId' = any (v_ids)
                                   or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(g -> 'mitfahrer') = 'array' then g -> 'mitfahrer' else '[]'::jsonb end) m
                                               where m ->> 'maId' = any (v_ids))));
    end if;
  end if;
  if not v_genutzt then
    raise exception 'Dieses Fahrzeug hast du nicht genutzt — melde den Schaden beim Fuhrpark.' using errcode = '42501'; end if;

  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into v_neu from jsonb_each(p_ereignis) e
   where e.key in ('ort', 'fotoId', 'meldungVon', 'clientRequestId', 'spaetGrund');
  v_neu := v_neu || jsonb_build_object('id', 'fs-' || replace(gen_random_uuid()::text, '-', ''), 'fahrzeugId', v_fz, 'typ', 'panne',
    'schadenArt', v_art, 'beschreibung', v_text, 'kosten', null, 'panneStatus', 'gemeldet', 'meldungMaId', v_ma,
    'zeitpunkt', to_char(v_zp at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'datum', to_char(v_zp at time zone 'Europe/Berlin', 'YYYY-MM-DD'),
    'createdAt', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'));
  v_voll := v_voll || jsonb_build_object('ereignisse', coalesce(v_voll -> 'ereignisse', '[]'::jsonb) || jsonb_build_array(v_neu));
  update public.app_state set value = v_voll::text, version = coalesce(v_row.version, 0) + 1, updated_at = now() where key = 'state:fuhrpark';
  return jsonb_build_object('ok', true, 'ereignis', v_neu, 'version', coalesce(v_row.version, 0) + 1);
end;
$$;

revoke all on function public.fuhrpark_schaden_melden(jsonb) from public, anon;
grant execute on function public.fuhrpark_schaden_melden(jsonb) to authenticated;

create or replace function public.fuhrpark_schaden_genutzt(p_fp jsonb, p_fz text, p_ids text[])
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_fg jsonb;
  v_hf text;
begin
  if p_fz is null or coalesce(array_length(p_ids, 1), 0) = 0 then return false; end if;
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_fp -> 'fahrzeuge') = 'array' then p_fp -> 'fahrzeuge' else '[]'::jsonb end) f
              where f ->> 'id' = p_fz and f ->> 'mitarbeiterId' = any (p_ids))
     or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_fp -> 'zuordnungen') = 'array' then p_fp -> 'zuordnungen' else '[]'::jsonb end) z
                 where z ->> 'fahrzeugId' = p_fz and z ->> 'mitarbeiterId' = any (p_ids))
     or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_fp -> 'protokolle') = 'array' then p_fp -> 'protokolle' else '[]'::jsonb end) p
                 where p ->> 'fahrzeugId' = p_fz and p ->> 'maId' = any (p_ids) and (p -> 'widerrufen') is distinct from 'true'::jsonb) then
    return true;
  end if;
  begin
    select a.value::jsonb -> 'fahrgemeinschaften' into v_fg from public.app_state a where a.key = 'state:fahrgemeinschaften';
  exception when others then v_fg := null;
  end;
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_fg) = 'array' then v_fg else '[]'::jsonb end) g
                  where g ->> 'fahrzeugId' = p_fz
                    and (g ->> 'fahrerId' = any (p_ids)
                         or g -> 'fahrer' ->> 'maId' = any (p_ids)
                         or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(g -> 'mitfahrer') = 'array' then g -> 'mitfahrer' else '[]'::jsonb end) m
                                     where m ->> 'maId' = any (p_ids)))) then
    return true;
  end if;
  -- n°178 : sous clé, les Fahrten saisies à la main (state:fahrgemeinschaft.fahrten)
  select c.value ->> 'fuhrpark:schaden_handfahrt_zaehlt_1121' into v_hf from public.app_config c where c.key = 'read_from';
  if v_hf is distinct from 'an' then return false; end if;
  begin
    select a.value::jsonb -> 'fahrten' into v_fg from public.app_state a where a.key = 'state:fahrgemeinschaft';
  exception when others then v_fg := null;
  end;
  return exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_fg) = 'array' then v_fg else '[]'::jsonb end) g
                  where g ->> 'fahrzeugId' = p_fz
                    and (g ->> 'fahrerId' = any (p_ids)
                         or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(g -> 'mitfahrer') = 'array' then g -> 'mitfahrer' else '[]'::jsonb end) m
                                     where m ->> 'maId' = any (p_ids))));
end $$;
revoke all on function public.fuhrpark_schaden_genutzt(jsonb, text, text[]) from public, anon, authenticated;
