-- =============================================================================
-- LOHN 18.11.2026 — train suivant (M6 20:32Z) : CORRECTIFS de la vue Sakra des Zeitbefunde, sur 150000 + 150100 posées.
-- 150000 (md5 bda757016af7) et 150100 (md5 acce3ee963a0) NE SONT PAS TOUCHÉES : approuvées, elles attendent la pose prod.
-- =============================================================================
-- WAS : create or replace de la SEULE fonction touchée, public.lohn_sakra_zb_sicht(jsonb, text) — le corps de 150100,
--  à deux lignes près :
--   · nullif(p_name, '') (sûreté) : p_name = '' (ou blanc) faisait passer le préfiltre (strpos(x, '') = 1) et l'égalité
--     p_name = coalesce(namensschluessel(nom absent), '') : toutes les entrées SANS nom ni « |p: » étaient rendues
--     « siennes », ENTIÈRES. Désormais : nom vide = {} , comme un nom null. (app_state_ma_akte rend null, jamais '' :
--     aucun compte d'aujourd'hui n'y passe — sûreté.)
--   · R-z2 « clé seule » : une entrée portant le nom d'un AUTRE dans person.name mais « |p:<mon nom> » dans sa clé était
--     rendue ENTIÈRE au MA. Désormais la part « |p: » de la clé ne décide que si l'entrée ne porte AUCUN nom
--     (person.name absent ou blanc) ; sinon seul person.name décide. L'entrée reste visible RÉDUITE si elle est de son
--     équipe du jour (inchangé).
--  Sous AUS (lohn:sakra_zeitbefunde_server_1118 absente) cette fonction n'est pas appelée : rien ne change.
-- AUCUN DELETE, aucune donnée touchée, aucune greffe. REJOUABLE (create or replace).
-- ROLLBACK : rejouer la définition de lohn_sakra_zb_sicht de 20261118150100.
-- Banc : src/__tests__/lohn-1118/sakra-zb-korrektur-pglite.test.js
-- =============================================================================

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
    when nullif(btrim(p_name), '') is null then '{}'::jsonb   -- 150200 : nullif(p_name, '') — un nom vide ne rend « siennes » aucune entrée sans nom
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
                    or (coalesce(btrim(e.v #>> '{person,name}'), '') = ''      -- 150200 R-z2 : la clé ne décide que si l'entrée ne porte AUCUN nom
                       and strpos(lower(split_part(e.k, '|p:', 2)), split_part(p_name, ' ', 1)) > 0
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
