-- =============================================================================
-- LOHN 18.11.2026 — ticket ma_id (M6 20:42Z), train suivant : la vue Sakra des Zeitbefunde FILTRE PAR ma_id.
-- 150000, 150100 et 150200 NE SONT PAS TOUCHÉES (create or replace de fonctions NEUVES + une greffe comptée).
-- =============================================================================
-- CONSTAT : 823/825 entrées de state:zeitbefunde n'ont pas de person.maId (150000) ; l'identité y tient au NOM seul.
--  Deux fiches au même nom voient chacune les entrées de l'autre ; une fiche SANS nom ne voit rien (R-z3).
-- LE GESTE, sous une clé NEUVE read_from["lohn:zb_ma_id_1118"] = "an" (AUS par défaut), lue par l'app ET ici :
--   · l'APP remplit person.maId à l'écriture (zusatzSchreiben, zeitbefund/repository.js) : le maId de la personne
--     EFFECTIVE de la cellule, si son nom est celui de l'entrée — jamais par SQL, aucune donnée réécrite ici ;
--   · ici, lohn_sakra_zb_sicht_id(valeur, ma_id, nom) — le corps de 150200, l'identité changée :
--       - une entrée qui porte un person.maId est « sienne » si et seulement si c'est SON ma_id (le nom ne compte plus) ;
--       - une entrée sans maId suit la règle du nom de 150200 (R-z2, nullif) — SAUF si son nom est ambigu (porté par
--         2 fiches et plus dans app:stammdaten / mitarbeiter) ou vide : on CACHE ;
--       - l'équipe (forme réduite) : une cellule est sienne par son maId effectif ; sans maId, par le nom s'il n'est
--         pas ambigu (lohn_sakra_zb_zellen_id) ;
--       - une session sans nom d'akte mais avec ma_id voit ses entrées porteuses de son ma_id (R-z3 fermé SOUS cette clé).
--   · greffe COMPTÉE dans app_state_ma_zeitbefunde_sicht : la ligne posée par 150000
--       « when public.lohn_sakra_zb_an() then public.lohn_sakra_zb_sicht(p_wert, p_ma_name) … »
--     appelle sicht_id sous la clé neuve, et EXACTEMENT l'appel d'avant sinon.
-- AUS (clé absente) : la greffe rend l'appel de 150200, à l'octet ; l'app n'écrit aucun maId de plus.
-- AUCUN DELETE, aucune donnée touchée. REJOUABLE (marque).
-- ROLLBACK : dans pg_get_functiondef('public.app_state_ma_zeitbefunde_sicht(jsonb, text, text)') remplacer la ligne
--   marquée « 20261118150300 zb_ma_id » par la ligne de 150000, exécuter ; puis drop function des 4 fonctions neuves.
-- Banc : src/__tests__/lohn-1118/sakra-zb-ma-id-pglite.test.js
-- =============================================================================

create or replace function public.lohn_zb_ma_id_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'lohn:zb_ma_id_1118' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.lohn_zb_ma_id_an() from public, anon;
grant execute on function public.lohn_zb_ma_id_an() to authenticated, service_role;

-- Un nom (clé de nom) porté par UNE fiche au plus (app:stammdaten et table mitarbeiter, par id distinct).
create or replace function public.lohn_zb_name_eindeutig(p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_sd jsonb;
  v_n  int;
begin
  if nullif(btrim(p_name), '') is null then return false; end if;
  begin
    select s.value::jsonb into v_sd from public.app_state s where s.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  select count(distinct i) into v_n from (
    select coalesce(nullif(btrim(e ->> 'id'), ''), 'sd:' || o::text) i
      from jsonb_array_elements(case when jsonb_typeof(v_sd -> 'mitarbeiter') = 'array' then v_sd -> 'mitarbeiter' else '[]'::jsonb end) with ordinality x(e, o)
     where jsonb_typeof(e) = 'object' and public.app_state_ma_namensschluessel(e ->> 'name') = p_name
    union
    select m.id::text from public.mitarbeiter m
     where m.deleted_at is null and public.app_state_ma_namensschluessel(m.name) = p_name
       and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_sd -> 'mitarbeiter') = 'array' then v_sd -> 'mitarbeiter' else '[]'::jsonb end) e2
                        where public.ma_von_source(btrim(e2 ->> 'id')) = m.id)) t;
  return v_n <= 1;
exception when others then return false;   -- illisible : ambigu, on cache
end;
$$;
revoke all on function public.lohn_zb_name_eindeutig(text) from public, anon, authenticated;
grant execute on function public.lohn_zb_name_eindeutig(text) to service_role;

-- Les cellules d'un Block-Tag qui sont au MA : maId effectif = le sien ; sans maId, le nom (s'il est donné).
create or replace function public.lohn_sakra_zb_zellen_id(p_tag text, p_ma_id text, p_name text)
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_w jsonb;
begin
  if p_tag is null or (p_ma_id is null and p_name is null) then return '{}'::text[]; end if;
  begin
    select s.value::jsonb into v_w from public.app_state s where s.key = 'plan:week:' || p_tag;
  exception when others then return '{}'::text[];
  end;
  if jsonb_typeof(v_w -> 'blocks') is distinct from 'array' then return '{}'::text[]; end if;
  return coalesce((
    select array_agg(distinct c.zelle)
      from (select (b.nr - 1)::text || ':' || (d.nr - 1)::text as zelle,
                   case when btrim(coalesce(d.zelle ->> 2, '')) <> '' then d.zelle ->> 2 else d.zelle ->> 1 end as roh,
                   nullif(btrim(case when btrim(coalesce(d.zelle ->> 2, '')) <> '' then coalesce(d.zelle ->> 5, '') else coalesce(d.zelle ->> 4, '') end), '') as mid
              from jsonb_array_elements(v_w -> 'blocks') with ordinality b(blk, nr)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(b.blk -> 'p') = 'array' then b.blk -> 'p' else '[]'::jsonb end) t(pers)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(t.pers) = 'array' then t.pers else '[]'::jsonb end) with ordinality d(zelle, nr)
             where jsonb_typeof(d.zelle) = 'array') c
     where case when c.mid is not null then c.mid = p_ma_id
                else p_name is not null and strpos(lower(c.roh), split_part(p_name, ' ', 1)) > 0
                     and public.app_state_ma_namensschluessel(c.roh) = p_name end), '{}'::text[]);
end;
$$;
revoke all on function public.lohn_sakra_zb_zellen_id(text, text, text) from public, anon, authenticated;
grant execute on function public.lohn_sakra_zb_zellen_id(text, text, text) to service_role;

create or replace function public.lohn_sakra_zb_sicht_id(p_wert jsonb, p_ma_id text, p_name text)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
    when p_wert is null then null
    when jsonb_typeof(p_wert) <> 'object' then '{}'::jsonb
    when nullif(btrim(p_name), '') is null and nullif(btrim(p_ma_id), '') is null then '{}'::jsonb   -- ni nom ni ma_id : rien
    else coalesce((
      with ich as materialized (   -- mon nom sert-il à l'identité ? NON s'il est vide ou porté par 2 fiches et plus (ambiguïté → on cache)
             select nullif(btrim(p_name), '') is not null and public.lohn_zb_name_eindeutig(p_name) as name_gilt,
                    nullif(btrim(p_ma_id), '') as mid),
           z as materialized (   -- UNE lecture de plan:week par semaine touchée
             select w.tag, public.lohn_sakra_zb_zellen_id(w.tag, (select mid from ich), case when (select name_gilt from ich) then p_name end) as zellen
               from (select distinct e2.v -> 'ort' ->> 'weekTag' as tag
                       from jsonb_each(p_wert) e2(k, v)
                      where jsonb_typeof(e2.v) = 'object' and (e2.v -> 'ort' ->> 'weekTag') is not null) w),
           x as materialized (   -- eigen / team UNE fois par entrée
             select e.k, e.v,
                    coalesce(case
                      when nullif(btrim(coalesce(e.v #>> '{person,maId}', '')), '') is not null   -- l'entrée porte un ma_id : lui seul décide
                        then btrim(e.v #>> '{person,maId}') = (select mid from ich)
                      when not (select name_gilt from ich) then false                                  -- sans ma_id et nom inutilisable : on cache
                      else
                      (strpos(lower(coalesce(e.v #>> '{person,name}', '')), split_part(p_name, ' ', 1)) > 0      -- préfiltre NÉCESSAIRE
                         and p_name = coalesce(public.app_state_ma_namensschluessel(e.v #>> '{person,name}'), ''))
                      or (coalesce(btrim(e.v #>> '{person,name}'), '') = ''      -- 150200 R-z2 : la clé ne décide que si l'entrée ne porte AUCUN nom
                         and strpos(lower(split_part(e.k, '|p:', 2)), split_part(p_name, ' ', 1)) > 0
                         and p_name = coalesce(public.app_state_ma_namensschluessel(nullif(split_part(e.k, '|p:', 2), '')), ''))
                    end, false) as eigen,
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
revoke all on function public.lohn_sakra_zb_sicht_id(jsonb, text, text) from public, anon, authenticated;
grant execute on function public.lohn_sakra_zb_sicht_id(jsonb, text, text) to service_role;

-- La greffe (motif compté : exactement une fois ; marque : rejouable)
do $greffe$
declare
  v_marke constant text := '/* 20261118150300 zb_ma_id */';
  v_fn    constant text := 'public.app_state_ma_zeitbefunde_sicht(jsonb, text, text)';
  v_alt   constant text := 'when public.lohn_sakra_zb_an() then public.lohn_sakra_zb_sicht(p_wert, p_ma_name) /* 20261118150000 sakra_zb */';
  v_neu   constant text := 'when public.lohn_sakra_zb_an() then case when public.lohn_zb_ma_id_an() then public.lohn_sakra_zb_sicht_id(p_wert, p_ma_id, p_ma_name) else public.lohn_sakra_zb_sicht(p_wert, p_ma_name) end /* 20261118150000 sakra_zb */ /* 20261118150300 zb_ma_id */';
  v_def   text;
  v_n     int;
begin
  if to_regprocedure(v_fn) is null then raise exception '20261118150300 : % fehlt — Greffe unmöglich', v_fn; end if;
  v_def := pg_get_functiondef(v_fn::regprocedure);
  if strpos(v_def, v_marke) > 0 then return; end if;   -- déjà greffée
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then
    raise exception '20261118150300 : motif de 150000 dans % trouvé % fois (attendu 1) — 150000 posée ? corps changé ?', v_fn, v_n;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$greffe$;
