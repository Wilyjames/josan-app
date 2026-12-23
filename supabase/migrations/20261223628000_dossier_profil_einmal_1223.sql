-- =============================================================================
-- 20261223628000 · SRV2-SCHNELL (23.12.2026, compte 4, ordre du Chef C.2) — LES PROFILS D'UN DOSSIER : CHAQUE DOSSIER UNE FOIS.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUNE RÈGLE NE CHANGE, surtout pas « qui voit une étape Lohn » : ces textes sont repris MOT POUR MOT.
--
-- CONSTAT (PostgreSQL 17.6, 265 dossiers inventés) : netz_dossier_profil_lesen calcule chaque dossier DEUX fois (une pour le filtre, une pour la
--   réponse) ; netz_dossier_folge_mit refait l'empreinte de toutes les étapes du modèle pour chaque étape du dossier ; cinq petites fonctions
--   « language sql » refont leur plan à chaque appel.
-- CORRECTIF : ① « offset 0 » : le dossier est calculé une fois ; ② les empreintes du modèle sont calculées une fois par dossier ;
--   ③ les cinq fonctions passent en plpgsql avec leur texte d'hier (méthode de 20261223621000).
-- CE QUI NE CHANGE PAS : signature, type, volatilité, SECURITY DEFINER, search_path vide, droits, aucune donnée.
-- GARDE : un corps inattendu (md5) est laissé tel quel, avec un avertissement.
-- ROLLBACK : supabase/rollback/20261223628000_dossier_profil_einmal_1223_inverse.sql
-- BANC : src/__tests__/srv2-schnell-1223/dossier-einmal-pglite.test.js
-- =============================================================================
do $srv2$
declare
  v text := (select replace(p.prosrc, E'\r', '') from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_dossier_profil_lesen(text)'));
begin
  if position('SRV2 20261223628000' in coalesce(v, '')) > 0 then return; end if;   -- déjà posée
  if md5(coalesce(v, '')) <> 'eb368357e50fef77574a9cb316144239' then
    raise warning 'SRV2 20261223628000 : netz_dossier_profil_lesen n''est pas le corps attendu (md5 %), laissée telle quelle', md5(v);
    return;
  end if;
  execute $srv2neu$CREATE OR REPLACE FUNCTION public.netz_dossier_profil_lesen(p_kette_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare   -- SRV2 20261223628000
  v_konto text;
  v_liste jsonb;
  v_todos jsonb;
begin
  if not public.netz_dossier_profil_an() then
    raise exception 'Dossier-Profil ist ausgeschaltet' using errcode = '55000';
  end if;
  v_konto := public.tagesbericht_ablauf_konto();
  if p_kette_id is not null and (left(p_kette_id, 15) <> 'funktion_folge:' or length(p_kette_id) > 200) then
    raise exception 'Ablauf ungültig' using errcode = '22023';
  end if;
  begin
    v_liste := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then
    v_liste := '[]'::jsonb;
  end;
  if jsonb_typeof(v_liste) is distinct from 'array' then v_liste := '[]'::jsonb; end if;
  v_todos := public.netz_dossier_todos();
  return jsonb_build_object('ketten', coalesce((
    select jsonb_agg(jsonb_build_object('kette_id', z.id, 'schritte', z.schritte) order by z.o)
      from (select d.o, d.v ->> 'id' id,
                   (select jsonb_agg(jsonb_build_object('nr', n.s -> 'nr') || case when n.s ? 'teile' then jsonb_build_object('teile', n.s -> 'teile')
                                                                                  else jsonb_build_object('profil', n.s -> 'profil') end order by a.o)
                      from jsonb_array_elements(d.v #> '{kontext,folge,schritte}') with ordinality a(s, o)
                      join jsonb_array_elements(public.netz_dossier_folge_mit(d.v, d.v #> '{kontext,folge,schritte}', v_todos)) with ordinality n(s, o)
                        on n.o = a.o
                     where n.s is distinct from a.s) schritte
              from jsonb_array_elements(v_liste) with ordinality d(v, o)
             where d.v ->> 'kette' = 'funktion_folge'
               and coalesce(jsonb_typeof(d.v -> 'abgebrochen'), 'null') = 'null'
               and jsonb_typeof(d.v #> '{kontext,folge,schritte}') = 'array'
               and (p_kette_id is null or d.v ->> 'id' = p_kette_id)
             offset 0) z   -- SRV2 1223 : chaque dossier calculé une fois (hier deux : pour le filtre, puis pour la réponse)
     where z.schritte is not null), '[]'::jsonb));
end;
$function$$srv2neu$;
end
$srv2$;
do $srv2$
declare
  v text := (select replace(p.prosrc, E'\r', '') from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_dossier_folge_mit(jsonb,jsonb,jsonb)'));
begin
  if position('SRV2 20261223628000' in coalesce(v, '')) > 0 then return; end if;   -- déjà posée
  if md5(coalesce(v, '')) <> '7cbfd5b20311ed2f59deb20677229868' then
    raise warning 'SRV2 20261223628000 : netz_dossier_folge_mit n''est pas le corps attendu (md5 %), laissée telle quelle', md5(v);
    return;
  end if;
  execute $srv2neu$CREATE OR REPLACE FUNCTION public.netz_dossier_folge_mit(p_d jsonb, p_folge jsonb, p_todos jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare   -- SRV2 20261223628000
  v_abdruecke text[];   -- SRV2 1223 : l'empreinte de chaque étape du modèle, calculée une fois (hier : une fois par paire d'étapes)
  v_pos int[];
  v_modell text;
  v_kid text;
  v_vorlage jsonb;
  v_raus jsonb := '[]'::jsonb;
  v_s jsonb;
  v_m jsonb;
  v_n int;
  v_lohn boolean;
  v_t jsonb;
  v_teile jsonb;
  v_profile text[];
  v_ok boolean;
begin
  if not public.netz_dossier_profil_an() or not public.netz_profil_empfang_an()
     or jsonb_typeof(p_folge) is distinct from 'array' or jsonb_typeof(p_d) is distinct from 'object' then
    return p_folge;
  end if;
  v_modell := p_d #>> '{kontext,folge,modell,id}';
  v_kid := p_d ->> 'id';
  if v_modell is null or v_kid is null then
    return p_folge;
  end if;
  select a.schritte into v_vorlage from public.tagesbericht_ablaeufe a where a.id = v_modell and a.archiviert_am is null;
  if jsonb_typeof(v_vorlage) is distinct from 'array' then
    return p_folge;
  end if;
  select array_agg(case when jsonb_typeof(m.value) = 'object' then public.netz_teile_abdruck(m.value) end order by m.o) into v_abdruecke
    from jsonb_array_elements(v_vorlage) with ordinality m(value, o);   -- SRV2 1223
  for v_s in select e.value from jsonb_array_elements(p_folge) with ordinality e(value, o) order by e.o loop
    if jsonb_typeof(v_s) = 'object' and jsonb_typeof(v_s -> 'nr') = 'number'
       and coalesce(jsonb_typeof(v_s -> 'profil'), 'null') = 'null' and coalesce(jsonb_typeof(v_s -> 'teile'), 'null') = 'null' then
      -- l'IDENTITÉ : une seule étape du modèle de même empreinte (jamais la position)
      v_pos := array_positions(v_abdruecke, public.netz_teile_abdruck(v_s));   -- SRV2 1223 : mêmes étapes, même ordre
      v_n := coalesce(cardinality(v_pos), 0);
      v_m := case when v_n > 0 then v_vorlage -> (v_pos[1] - 1) end;
      if v_n = 1 then
        v_lohn := public.netz_teile_lohn_schritt(v_modell, case when jsonb_typeof(v_m -> 'nr') = 'number' then (v_m ->> 'nr')::numeric::int end, v_m);
        if jsonb_typeof(v_m -> 'teile') = 'array' then
          if public.netz_teile_an() and p_todos is not null
             and jsonb_array_length(v_m -> 'teile') between 2 and 4
             and not exists (select 1 from jsonb_array_elements(p_todos) t(value)
                              where t.value ->> 'id' = 'kette:' || v_kid || ':folge_' || (v_s ->> 'nr')) then
            v_ok := true;
            v_profile := '{}'::text[];
            v_teile := '[]'::jsonb;
            for v_t in select e.value from jsonb_array_elements(v_m -> 'teile') with ordinality e(value, o) order by e.o loop
              if jsonb_typeof(v_t) is distinct from 'object' or jsonb_typeof(v_t -> 'profil') is distinct from 'string'
                 or not ((v_t ->> 'profil') = any (public.netz_profil_liste())) or (v_t ->> 'profil') = any (v_profile)
                 or (v_lohn and not public.netz_teile_lohn_darf(v_modell, v_m, v_t ->> 'profil', true)) then
                v_ok := false;
                exit;
              end if;
              v_profile := v_profile || (v_t ->> 'profil');
              v_teile := v_teile || jsonb_build_array(jsonb_build_object('profil', v_t ->> 'profil',
                'titel', btrim(coalesce(v_t ->> 'titel', '')),
                'frist_werktage', case when jsonb_typeof(v_t -> 'frist_werktage') = 'number' then (v_t ->> 'frist_werktage')::numeric::int else 0 end));
            end loop;
            if v_ok then
              v_s := v_s || jsonb_build_object('teile', v_teile);
            end if;
          end if;
        elsif jsonb_typeof(v_m -> 'profil') = 'string' and (v_m ->> 'profil') = any (public.netz_profil_liste())
              and ((v_m ->> 'profil') = 'lohn' or not v_lohn or public.netz_teile_lohn_darf(v_modell, v_m, v_m ->> 'profil', false)) then
          v_s := v_s || jsonb_build_object('profil', v_m ->> 'profil');
        end if;
      end if;
    end if;
    v_raus := v_raus || jsonb_build_array(v_s);
  end loop;
  return v_raus;
end;
$function$$srv2neu$;
end
$srv2$;
do $srv2$
declare
  f record;
  v_def text;
  v_kopf text;
  v_n int := 0;
begin
  for f in
    select w.name, w.md5, p.oid, p.prosrc, l.lanname, p.proretset
      from (values
    ('public.netz_dossier_profil_an()', '130215d01b72a8888f8f34a5d64f6b14'),
    ('public.netz_profil_empfang_an()', 'f744670737eff05ee522be3d671d76ec'),
    ('public.netz_teile_abdruck(jsonb)', '602b627dd98ecbe3c0f7c1d884340bd8'),
    ('public.netz_teile_lohn_darf(text,jsonb,text,boolean)', '822b271df787a4ba3af45a29ea73136d'),
    ('public.netz_verteilung_lohn_funktion(text)', 'fb237cf20d1573a6c0fb94fcb2995cf1')) w(name, md5)
      left join pg_catalog.pg_proc p on p.oid = to_regprocedure(w.name)
      left join pg_catalog.pg_language l on l.oid = p.prolang
     order by w.name
  loop
    if position('SRV2 20261223628000' in coalesce(f.prosrc, '')) > 0 then continue; end if;   -- déjà posée
    if f.oid is null or f.lanname <> 'sql' or md5(replace(f.prosrc, E'\r', '')) <> f.md5 then
      raise warning 'SRV2 20261223628000 : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.name, md5(f.prosrc);
      continue;
    end if;
    v_def := pg_catalog.pg_get_functiondef(f.oid);
    v_kopf := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute replace(v_kopf, E'\n LANGUAGE sql\n', E'\n LANGUAGE plpgsql\n') || E'\nAS ' || quote_literal(
      E'#variable_conflict use_column\nbegin ' || case when f.proretset then 'return query' else 'return (' end || ' /* SRV2 20261223628000 : le texte d''hier, mot pour mot */'
      || regexp_replace(f.prosrc, ';\s*$', '') || E'\n/* SRV2 ende */' || case when f.proretset then '' else ' )' end || E';\nend;');
    v_n := v_n + 1;
  end loop;
  raise notice 'SRV2 20261223628000 : % fonctions gardent leur plan', v_n;
end
$srv2$;
