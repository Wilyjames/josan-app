-- =============================================================================
-- LOHN 18.11.2026 — HOTFIX M6 (R9-D) : state:zeitbefunde, VITESSE de la projection Sakra (lohn_sakra_zb_sicht).
-- =============================================================================
-- CAUSE (mesurée par M6 au staging, 825 entrées, KW47, 9 blocs) : sous la clé lohn:sakra_zeitbefunde_server_1118,
--  la porte sous claims MA passait de 100 ms (AUS) à 655 ms (AN), soit ×6,5. lohn_sakra_zb_sicht (20261118150000)
--  appelait app_state_ma_zelle_eigen pour CHAQUE entrée ; chacun de ces appels relit et re-parse plan:week
--  (829 appels = 555 ms).
-- WAS : lohn_sakra_zb_zellen(weekTag, nom) lit la semaine UNE fois et rend les cases « bi:d » où le nom est
--  planifié. C'est la même règle que app_state_ma_zelle_eigen(tag, bi, d, null, null, nom) : la colonne 2 si
--  elle est remplie, sinon la colonne 1, normalisée par app_state_ma_namensschluessel ; une semaine illisible
--  ne donne aucune case. lohn_sakra_zb_sicht (create or replace) calcule cet ensemble UNE fois par weekTag
--  touché, puis fait un simple test d'appartenance pour chaque entrée. Avant chaque clé de nom (regexp), un
--  PRÉFILTRE NÉCESSAIRE : app_state_ma_namensschluessel(x) = nom n'est possible que si le premier mot du nom
--  (sans espace) figure dans lower(x) — la clé ne fait que réduire les blancs, couper les bords et passer en
--  minuscules ; une ligne écartée par le préfiltre l'aurait été par la clé. La sortie est identique À L'OCTET à
--  celle de 150000 (banc). Rien d'autre ne change : spec, greffes et droits restent ceux de 150000.
-- INTERRUPTEUR : le même, read_from["lohn:sakra_zeitbefunde_server_1118"] = "an" ; AUS : la fonction n'est pas
--  appelée (greffe de 150000), donc identique à aujourd'hui.
-- AUCUN DELETE, aucune donnée touchée. REJOUABLE. 20261118150000 n'est pas modifiée.
-- ROLLBACK : rejouer lohn_sakra_zb_sicht de 20261118150000 (create or replace), puis
--  drop function if exists public.lohn_sakra_zb_zellen(text, text);
-- Bancs : src/__tests__/lohn-1117/sakra-zeitbefunde-tempo-pglite.test.js (identité à l'octet, vitesse à 825
--  entrées) ; src/__tests__/lohn-1117/sakra-zeitbefunde-server-pglite.test.js (critères 1–8, R-z1).
-- =============================================================================

create or replace function public.lohn_sakra_zb_zellen(p_tag text, p_name text)
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_w jsonb;
begin
  if p_tag is null or p_name is null then return '{}'::text[]; end if;
  begin
    select s.value::jsonb into v_w from public.app_state s where s.key = 'plan:week:' || p_tag;
  exception when others then return '{}'::text[];
  end;
  if jsonb_typeof(v_w -> 'blocks') is distinct from 'array' then return '{}'::text[]; end if;
  return coalesce((
    select array_agg(distinct c.zelle)
      from (select (b.nr - 1)::text || ':' || (d.nr - 1)::text as zelle,
                   case when btrim(coalesce(d.zelle ->> 2, '')) <> '' then d.zelle ->> 2 else d.zelle ->> 1 end as roh
              from jsonb_array_elements(v_w -> 'blocks') with ordinality b(blk, nr)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(b.blk -> 'p') = 'array' then b.blk -> 'p' else '[]'::jsonb end) t(pers)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(t.pers) = 'array' then t.pers else '[]'::jsonb end) with ordinality d(zelle, nr)
             where jsonb_typeof(d.zelle) = 'array') c
     where strpos(lower(c.roh), split_part(p_name, ' ', 1)) > 0      -- préfiltre NÉCESSAIRE (voir l'en-tête)
       and public.app_state_ma_namensschluessel(c.roh) = p_name), '{}'::text[]);
end;
$$;
revoke all on function public.lohn_sakra_zb_zellen(text, text) from public, anon, authenticated;
grant execute on function public.lohn_sakra_zb_zellen(text, text) to service_role;

create or replace function public.lohn_sakra_zb_sicht(p_wert jsonb, p_name text)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
    when p_wert is null then null
    when jsonb_typeof(p_wert) <> 'object' then '{}'::jsonb
    when p_name is null then '{}'::jsonb
    else coalesce((
      with z as materialized (   -- UNE lecture de plan:week par semaine touchée
             select w.tag, public.lohn_sakra_zb_zellen(w.tag, p_name) as zellen
               from (select distinct e2.v -> 'ort' ->> 'weekTag' as tag
                       from jsonb_each(p_wert) e2(k, v)
                      where jsonb_typeof(e2.v) = 'object' and (e2.v -> 'ort' ->> 'weekTag') is not null) w),
           x as materialized (   -- eigen / team UNE fois par entrée
             select e.k, e.v,
                    (strpos(lower(coalesce(e.v #>> '{person,name}', '')), split_part(p_name, ' ', 1)) > 0      -- préfiltre NÉCESSAIRE
                       and p_name = coalesce(public.app_state_ma_namensschluessel(e.v #>> '{person,name}'), ''))
                    or (strpos(lower(split_part(e.k, '|p:', 2)), split_part(p_name, ' ', 1)) > 0
                       and p_name = coalesce(public.app_state_ma_namensschluessel(nullif(split_part(e.k, '|p:', 2), '')), '')) as eigen,
                    case when (e.v -> 'ort' ->> 'bi') ~ '^\d{1,4}$' and (e.v -> 'ort' ->> 'd') ~ '^\d{1,2}$'
                         then ((e.v -> 'ort' ->> 'bi')::int)::text || ':' || ((e.v -> 'ort' ->> 'd')::int)::text = any (coalesce(z.zellen, '{}'::text[]))
                         else false end as team
               from jsonb_each(p_wert) e(k, v)
               left join z on z.tag = e.v -> 'ort' ->> 'weekTag'
              where jsonb_typeof(e.v) = 'object')
      select jsonb_object_agg(x.k, case when x.eigen then x.v else jsonb_build_object(
               'sid', x.v -> 'sid', 'tag', x.v -> 'tag',
               'person', jsonb_build_object('name', x.v #> '{person,name}'),
               'ort', x.v -> 'ort',
               'quellen', case when jsonb_typeof(x.v -> 'quellen') = 'object'
                               then coalesce((select jsonb_object_agg(q.key, case when jsonb_typeof(q.value) = 'object'
                                                                               then jsonb_build_object('kanal', q.value -> 'kanal') else 'null'::jsonb end)
                                                from jsonb_each(x.v -> 'quellen') q), '{}'::jsonb)
                               else '{}'::jsonb end,
               'korrekturen', case when jsonb_typeof(x.v -> 'korrekturen') = 'array'
                                   then coalesce((select jsonb_agg(case when jsonb_typeof(c.e) = 'object' then jsonb_build_object(
                                                     'id', c.e -> 'id', 'art', c.e -> 'art', 'feld', c.e -> 'feld',
                                                     'minuten', c.e -> 'minuten', 'vorschlagMinuten', c.e -> 'vorschlagMinuten',
                                                     'abweichungMinuten', c.e -> 'abweichungMinuten',
                                                     'zurueckgenommen', case when coalesce(jsonb_typeof(c.e -> 'zurueckgenommen'), 'null') in ('null', 'boolean')
                                                                                  and coalesce((c.e ->> 'zurueckgenommen')::boolean, false) is false
                                                                             then 'null'::jsonb else 'true'::jsonb end)
                                                   else 'null'::jsonb end order by c.n)
                                                    from jsonb_array_elements(x.v -> 'korrekturen') with ordinality c(e, n)), '[]'::jsonb)
                                   else '[]'::jsonb end) end)
        from x
       where x.eigen or x.team), '{}'::jsonb)
  end;
$$;
revoke all on function public.lohn_sakra_zb_sicht(jsonb, text) from public, anon, authenticated;
grant execute on function public.lohn_sakra_zb_sicht(jsonb, text) to service_role;
