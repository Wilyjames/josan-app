-- =============================================================================
-- M2.fautes-serveur · 12.11.2026 — P1 koepfe : ② LA LECTURE par les clés pré-calculées (431380).
-- 13.11.2026 · M3.team37 (train 37) : v2 de 20261112431390 (jamais posée). numéro 20261113432400 attribué par
--  A.mig (…2qmx, 06:39Z) : 431390 serait jouée AVANT 431420, qui réécrit dokumente_ketten_der_ids (EIN perdu).
--  Seul ④ change : il repart du corps de 20261112431420 MOT POUR MOT (AUS et 431340/431345 inchangés) ;
--  sous EIN, sans racine demandée, aucun appel (même règle que 431345). ①, ② et ③ : mot pour mot de 431390.
--  Pose CONDITIONNELLE, après 431380 (koepfe_lesen > 150 ms en moyenne, mesure du coordinateur).
-- =============================================================================
-- Interrupteur read_from["dokumente:ma_beteiligt_schluessel"] = "ein" (AUS par défaut).
--  ① public.dokumente_ma_beteiligt_schluessel_an() : l'interrupteur.
--  ② public.dokumente_ma_wurzeln_schluessel(p_key, p_wurzeln, p_demo) : le corps de
--    dokumente_ma_wurzeln (20261101566100) MOT POUR MOT, à 3 endroits près :
--    · la source : les têtes de dokumente_kopf_zeile (kopf et beteiligt), toutes si p_wurzeln est
--      null, sinon seulement celles des racines données (même expression de racine) ;
--    · le test « p_liste n'est pas un tableau » disparaît (des lignes, pas un jsonb) ;
--    · « or dokumente_ma_beteiligt(d.x, v_id, v_name) » devient
--      « or (v_id is not null and 'i:'||v_id = any (beteiligt)) or (v_name is not null and 'n:'||v_name = any (beteiligt)) »,
--      ce qui est la même règle (les clés de 431380 sont ses comparaisons, une à une).
--  ③ dokumente_ma_koepfe_lesen : le corps de 20261103171000 mot pour mot ; sous EIN, le chemin des
--    têtes appelle ②. (dokumente_ma_koepfe_seit l'appelle : elle suit.)
--  ④ dokumente_ketten_der_ids : le corps de 20261112431420 (431340 + 431345) mot pour mot ; sous EIN, le
--    chemin des têtes appelle ② UNE fois (et, sous 431340 EIN, sur les seules têtes demandées).
-- Les chemins du blob et les juges par fiche ne changent pas.
-- AUS : rien ne change. Aucun droit neuf (② revoke public, anon, authenticated ; ① revoke public, anon).
-- RETOUR : update public.app_config set value = value - 'dokumente:ma_beteiligt_schluessel' where key = 'read_from';
-- Fiche : docs/schalter/dokumente-ma-beteiligt-schluessel.md.
-- Banc : src/__tests__/m2-koepfe-mesure-1112/ma-beteiligt-schluessel-pglite.test.js.
-- =============================================================================

create or replace function public.dokumente_ma_beteiligt_schluessel_an()
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select coalesce((select c.value ->> 'dokumente:ma_beteiligt_schluessel' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$function$;
revoke all on function public.dokumente_ma_beteiligt_schluessel_an() from public, anon;
grant execute on function public.dokumente_ma_beteiligt_schluessel_an() to authenticated, service_role;
comment on function public.dokumente_ma_beteiligt_schluessel_an() is
  'P1 koepfe (12.11.2026) : true nur bei app_config.read_from["dokumente:ma_beteiligt_schluessel"] = "ein". Standard AUS.';

create or replace function public.dokumente_ma_wurzeln_schluessel(p_key text, p_wurzeln text[], p_demo boolean)
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_out  text[];
  v_id   text;
  v_name text;
begin
  select a.ma_id, a.ma_name into v_id, v_name from public.app_state_ma_akte() a;
  with k as materialized (select * from public.dokumente_ma_kaesten(p_demo))
  select coalesce(array_agg(distinct coalesce(nullif(d.x ->> 'wurzel', ''), d.x ->> 'id')), '{}'::text[]) into v_out
    from (select k.kopf as x, k.beteiligt as b from public.dokumente_kopf_zeile k
           where k.key = p_key and (p_wurzeln is null or coalesce(nullif(k.kopf ->> 'wurzel', ''), k.kopf ->> 'id') = any (p_wurzeln))) d
   where jsonb_typeof(d.x) = 'object' and coalesce(d.x ->> 'id', '') <> ''
     and (exists (select 1 from k
                   where k.tag = split_part(coalesce(d.x ->> 'baustelle', ''), '|', 1)
                     and k.bi::text = split_part(coalesce(d.x ->> 'baustelle', ''), '|', 2))
       or (jsonb_typeof(d.x #> '{zeitraum,tage}') is distinct from 'array'
           and coalesce(d.x #>> '{zeitraum,von}', '') ~ '^\d{4}-\d{2}-\d{2}$'
           and coalesce(d.x #>> '{zeitraum,bis}', '') ~ '^\d{4}-\d{2}-\d{2}$'
           and exists (select 1 from k
                        where k.montag is not null
                          and k.montag between (d.x #>> '{zeitraum,von}')::date - 6 and (d.x #>> '{zeitraum,bis}')::date))
       or (v_id is not null and ('i:' || v_id) = any (d.b))
       or (v_name is not null and ('n:' || v_name) = any (d.b)));
  return v_out;
end;
$$;
revoke all on function public.dokumente_ma_wurzeln_schluessel(text, text[], boolean) from public, anon, authenticated;

create or replace function public.dokumente_ma_koepfe_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_liste  jsonb;
  v_ver    bigint;
  v_am     timestamptz;
  v_laenge bigint;
  v_wurzel text[];
begin
  if not public.dokumente_ma_eingeschraenkt() then return null; end if;
  -- LOT B : aus den Kopf-Zeilen (dokumente_ma_wurzeln liest id, wurzel, baustelle, zeitraum, umlauf, unterschriften — der Kopf trägt sie)
  select a.version, a.updated_at, octet_length(a.value) into v_ver, v_am, v_laenge
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  if public.dokumente_kopf_je_fiche('state:dokumente', v_ver, v_am, v_laenge) is not null then
    if public.dokumente_ma_beteiligt_schluessel_an() then
      -- 431390 (EIN) : les clés pré-calculées (431380), têtes lues dans la table
      v_wurzel := public.dokumente_ma_wurzeln_schluessel('state:dokumente', null, false);
    else
      select coalesce(jsonb_agg(k.kopf order by k.pos), '[]'::jsonb) into v_liste
        from public.dokumente_kopf_zeile k where k.key = 'state:dokumente';
      v_wurzel := public.dokumente_ma_wurzeln(v_liste, false);
    end if;
    return jsonb_build_object(
      'liste', coalesce((
        select jsonb_agg(k.wahl order by k.pos)
          from public.dokumente_kopf_zeile k
         where k.key = 'state:dokumente' and k.wurzel = any (v_wurzel)), '[]'::jsonb),
      'version', v_ver,
      'am', v_am);
  end if;
  -- der Weg von 20261101566000, Wort für Wort
  select a.value::jsonb, a.version, a.updated_at into v_liste, v_ver, v_am
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  v_wurzel := public.dokumente_ma_wurzeln(v_liste, false);
  return jsonb_build_object(
    'liste', case when jsonb_typeof(v_liste) <> 'array' then '[]'::jsonb else coalesce((
      select jsonb_agg((select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb)
                          from jsonb_each(d.dok) f
                         where f.key in ('id', 'wurzel', 'version', 'zustand', 'vorlage', 'baustelle', 'anr', 'zeitraum'))
                       order by d.n)
        from jsonb_array_elements(v_liste) with ordinality d(dok, n)
       where jsonb_typeof(d.dok) = 'object'
         and coalesce(nullif(d.dok ->> 'wurzel', ''), d.dok ->> 'id') = any (v_wurzel)), '[]'::jsonb) end,
    'version', v_ver,
    'am', v_am);
end;
$$;
revoke all on function public.dokumente_ma_koepfe_lesen() from public, anon;
grant execute on function public.dokumente_ma_koepfe_lesen() to authenticated, service_role;

create or replace function public.dokumente_ketten_der_ids(p_ids text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_ganz   boolean := public.app_state_lesbar('state:dokumente');
  v_liste  jsonb;
  v_ver    bigint;
  v_am     timestamptz;
  v_laenge bigint;
  v_wurzel text[];
  v_out    jsonb;
  v_vorher boolean := public.dokumente_ketten_filter_vorher_an();   -- 431340, AUS par défaut
  v_ma     text[];                                                   -- 431345 ; 431390 v2
begin
  if not v_ganz and not public.dokumente_ma_eingeschraenkt() then return null; end if;
  -- LOT B : Kopf-Zeilen + kv_zeilen, wenn beide Stände DIESE Version tragen
  select a.version, a.updated_at, octet_length(a.value) into v_ver, v_am, v_laenge
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  if public.dokumente_kopf_je_fiche('state:dokumente', v_ver, v_am, v_laenge) is not null
     and exists (select 1 from public.dokumente_zeilen_stand z
                  where z.key = 'state:dokumente' and z.version = v_ver and z.am is not distinct from v_am and z.laenge = v_laenge) then
    select coalesce(array_agg(distinct k.wurzel), '{}'::text[]) into v_wurzel
      from public.dokumente_kopf_zeile k
     where k.key = 'state:dokumente' and k.id = any (coalesce(p_ids, '{}'::text[]));
    if not v_ganz then
      if public.dokumente_ma_beteiligt_schluessel_an() then   -- 431390 v2 (EIN) : les clés pré-calculées (431380), UN appel ;
        -- sous 431340 EIN, seulement les têtes demandées (même racine) ; sans racine demandée, aucun appel (431345)
        v_ma := case when cardinality(v_wurzel) = 0 then '{}'::text[]
                     else public.dokumente_ma_wurzeln_schluessel('state:dokumente', case when v_vorher then v_wurzel end, false) end;
        select coalesce(array_agg(w), '{}'::text[]) into v_wurzel from unnest(v_wurzel) w where w = any (v_ma);
      elsif v_vorher then   -- 431345 : une seule évaluation pour toutes les racines demandées
        v_ma := case when cardinality(v_wurzel) = 0 then '{}'::text[] else public.dokumente_ma_wurzeln(
                  (select coalesce(jsonb_agg(k.kopf order by k.pos), '[]'::jsonb)
                     from public.dokumente_kopf_zeile k where k.key = 'state:dokumente'
                      and coalesce(nullif(k.kopf ->> 'wurzel', ''), k.kopf ->> 'id') = any (v_wurzel)), false) end;
        select coalesce(array_agg(w), '{}'::text[]) into v_wurzel from unnest(v_wurzel) w where w = any (v_ma);
      else               -- AUS : le corps de 431340, mot pour mot
        select coalesce(array_agg(w), '{}'::text[]) into v_wurzel
          from unnest(v_wurzel) w
         where w = any (public.dokumente_ma_wurzeln(
                 (select coalesce(jsonb_agg(k.kopf order by k.pos), '[]'::jsonb)
                    from public.dokumente_kopf_zeile k where k.key = 'state:dokumente'
                     -- 431340 (EIN) : seulement les têtes des chaînes demandées (même racine que dokumente_ma_wurzeln)
                     and (not v_vorher or coalesce(nullif(k.kopf ->> 'wurzel', ''), k.kopf ->> 'id') = any (v_wurzel))), false));
      end if;
    end if;
    v_out := public.dokumente_ketten_zeilen_intern(v_wurzel);
    if v_out is not null then
      return jsonb_build_object('liste', v_out, 'version', v_ver, 'am', v_am);
    end if;
  end if;
  -- der Weg von 20261101566000, Wort für Wort
  select a.value::jsonb, a.version, a.updated_at into v_liste, v_ver, v_am
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  if jsonb_typeof(v_liste) <> 'array' then
    return jsonb_build_object('liste', '[]'::jsonb, 'version', v_ver, 'am', v_am);
  end if;
  select coalesce(array_agg(distinct coalesce(nullif(d.x ->> 'wurzel', ''), d.x ->> 'id')), '{}'::text[]) into v_wurzel
    from jsonb_array_elements(v_liste) d(x)
   where jsonb_typeof(d.x) = 'object' and d.x ->> 'id' = any (coalesce(p_ids, '{}'::text[]));
  if not v_ganz then
    if v_vorher then   -- 431345 : une seule évaluation pour toutes les racines demandées
      v_ma := case when cardinality(v_wurzel) = 0 then '{}'::text[] else public.dokumente_ma_wurzeln(
                (select coalesce(jsonb_agg(d.x order by d.n), '[]'::jsonb)
                   from jsonb_array_elements(v_liste) with ordinality d(x, n)
                  where jsonb_typeof(d.x) = 'object'
                    and coalesce(nullif(d.x ->> 'wurzel', ''), d.x ->> 'id') = any (v_wurzel)), false) end;
      select coalesce(array_agg(w), '{}'::text[]) into v_wurzel from unnest(v_wurzel) w where w = any (v_ma);
    else               -- AUS : le corps de 431340, mot pour mot
      select coalesce(array_agg(w), '{}'::text[]) into v_wurzel
        from unnest(v_wurzel) w where w = any (public.dokumente_ma_wurzeln(
          case when v_vorher
               -- 431340 (EIN) : seulement les fiches des chaînes demandées (même racine que dokumente_ma_wurzeln)
               then (select coalesce(jsonb_agg(d.x order by d.n), '[]'::jsonb)
                       from jsonb_array_elements(v_liste) with ordinality d(x, n)
                      where jsonb_typeof(d.x) = 'object'
                        and coalesce(nullif(d.x ->> 'wurzel', ''), d.x ->> 'id') = any (v_wurzel))
               else v_liste end, false));
    end if;
  end if;
  return jsonb_build_object(
    'liste', coalesce((
      select jsonb_agg(d.dok order by d.n)
        from jsonb_array_elements(v_liste) with ordinality d(dok, n)
       where jsonb_typeof(d.dok) = 'object'
         and coalesce(nullif(d.dok ->> 'wurzel', ''), d.dok ->> 'id') = any (v_wurzel)), '[]'::jsonb),
    'version', v_ver,
    'am', v_am);
end;
$$;
revoke all on function public.dokumente_ketten_der_ids(text[]) from public, anon;
grant execute on function public.dokumente_ketten_der_ids(text[]) to authenticated, service_role;
