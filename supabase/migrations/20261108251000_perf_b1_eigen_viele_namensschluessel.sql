-- =============================================================================
-- LAUF 4 · B.perf · PERF-B1 (08.11.2026) — LE BANC b1-kosten-perf-pglite, TOUR 3 (b),
-- PASSAIT AU-DESSUS DE 100 ms (C.aud-droits : médianes 102,8 / 103,0 ms ; B.perf :
-- 72–90 ms, p95 100, max 113). Numéro provisoire ; A donne le numéro définitif.
-- =============================================================================
-- CAUSE (EXPLAIN ANALYZE dans pglite, monde du banc) : app_state_eigen_viele_lesen
--  passe par app_state_eigen_lesen → app_state_ma_projektion → les sicht de B1
--  (20261106120000). Trois coûts que le SQL ne voulait pas :
--  ① app_state_ma_wkarte_sicht, branche équipe (conf2, durchfuehrung) : la
--     sous-requête « n » (« TOUR 3 : une fois par nom distinct ») est aplatie
--     par le planificateur ; app_state_ma_namensschluessel (regexp, SET
--     search_path, donc jamais inlinée) part dans le filtre de jointure et
--     tourne DEUX fois par ENTRÉE (720 × 2 au lieu de 60). ≈ 13 ms sur 15.
--  ② app_state_ma_wochen_kurz, CTE tm : « nk is not null » est poussé SOUS la
--     jointure aux Schichten de Sakra ; la clé de nom se calcule pour chaque
--     cellule des Blocks lus (1 045 au lieu de 104). ≈ 6 ms.
--  ③ app_state_ma_wochen_kurz, préfiltre des Blocks : le texte des personnes
--     d'un Block ((blk -> 'p')::text) est sérialisé jusqu'à trois fois (l'id,
--     puis lower() par mot du nom). ≈ 8 ms.
-- CE N'EST NI un index manquant (les lectures de app_state passent par
--  app_state_key_prefix_idx) NI une volatilité (toutes STABLE / IMMUTABLE).
--
-- LE GESTE : les deux fonctions, telles qu'en 20261106120000, trois retouches :
--  ① n en CTE matérialisée (une fois par nom distinct, vraiment) ;
--  ② tz : la jointure z × sk matérialisée, la clé de nom ensuite ;
--  ③ pt formé une fois par Block, lpt (minuscules) une fois au plus, « offset 0 ».
--  Mêmes prédicats, mêmes lignes, même ordre d'agrégation. Signatures, STABLE,
--  SECURITY DEFINER, search_path, revoke : inchangés. Aucun grant, aucune
--  policy, aucune donnée.
--
-- MESURE (pglite, b1-kosten-perf-pglite, 5 passes × 9, même machine) — tour 3 (b) :
--  avant  médianes 83,6 / 78,9 / 72,4 / 89,8 / 84,0 ms ; p50 84, p95 100, max 113 ;
--  après  médianes 55,4 / 61,7 / 67,4 / 69,3 / 65,3 ms ; p50 65, p95 75, max 83.
--  Tour 2 ⑥ : 63,6–72,5 → 46,0–49,5 ms. Borne du banc inchangée (100 ms).
-- PREUVE D'IDENTITÉ : la sortie de app_state_eigen_viele_lesen (sept clés) et
--  de app_state_ma_wochen_kurz, avant / après, octet pour octet, sur le monde
--  du banc, pour plusieurs rôles (src/__tests__/droits-fuites/perf-b1-identite-pglite.test.js).
-- ROLLBACK : rejouer les définitions de app_state_ma_wochen_kurz et de
--  app_state_ma_wkarte_sicht de 20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql.
-- =============================================================================

create or replace function public.app_state_ma_wochen_kurz(p_praefix text, p_tags text[], p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_schl  text := md5(coalesce(p_praefix, '') || '|' || coalesce(p_id, '') || '|' || coalesce(p_name, ''));
  v_roh   text := coalesce(current_setting('josan.ma_wochen', true), '');
  v_cache jsonb := '{}'::jsonb;
  v_vers  jsonb;
  v_fehlt text[];
  v_neu   jsonb;
  v_id_ok   boolean := p_id is not null and p_id !~ '["\\[:cntrl:]]';
  v_name_ok boolean := p_name is not null and p_name ~ '^[ -~]+$' and p_name !~ '["\\]';
  v_alle    boolean := (p_id is not null and not v_id_ok) or (p_name is not null and not v_name_ok);
  v_worte   text[] := case when v_name_ok then array(select x from unnest(string_to_array(p_name, ' ')) x where x <> '') end;
begin
  if coalesce(cardinality(p_tags), 0) = 0 then return '{}'::jsonb; end if;
  if v_roh <> '' and split_part(v_roh, '§', 1) = v_schl then v_cache := split_part(v_roh, '§', 2)::jsonb; end if;
  select coalesce(jsonb_object_agg(t, s.version), '{}'::jsonb) into v_vers
    from unnest(p_tags) t join public.app_state s on s.key = coalesce(p_praefix, '') || 'plan:week:' || t;
  v_fehlt := array(select t from unnest(p_tags) t where v_vers ? t and (v_cache -> t ->> 'v') is distinct from (v_vers ->> t));
  if coalesce(cardinality(v_fehlt), 0) > 0 then
    -- Seuls les Blocks qui PEUVENT porter une cellule à elle sont découpés (le préfiltre du lot C,
    -- app_state_ma_schichten_sicht 20261103172100 : l'id, ou chaque mot du nom, dans le texte des
    -- personnes du Block ; une id ou un nom hors de l'ASCII simple : tous les Blocks).
    with roh as materialized (
           select x.t, public.app_state_ma_json(x.value) as j, x.im_fenster
             from (select t, s.value, public.app_state_ma_woche_im_fenster(t) as im_fenster
                     from unnest(v_fehlt) t
                     join public.app_state s on s.key = coalesce(p_praefix, '') || 'plan:week:' || t) x
            -- hors de la fenêtre, seule la maId compte : une semaine où son id n'apparaît pas n'est pas lue
            where x.im_fenster or v_alle or not v_id_ok or strpos(x.value, '"' || p_id || '"') > 0),
         -- TOUR 3 (mineur b) : la maId de la cellule vaut pour TOUTES les semaines ; la fenêtre
         -- (app_state_ma_woche_im_fenster) ne borne que le repli par le nom.
         w as materialized (
           select f.t, f.im_fenster,
                  case when v_alle or jsonb_typeof(f.j -> 'blocks') is distinct from 'array' then f.j
                       else jsonb_build_object('blocks', (
                         -- PERF-B1 (08.11.2026) : le texte des personnes d'un Block est formé UNE fois (pt), sa version en
                         -- minuscules une fois au plus (lpt) — « offset 0 » : le planificateur ne recopie pas l'expression
                         -- à chaque usage. Le prédicat est celui d'avant, à l'identique.
                         select coalesce(jsonb_agg(case
                                  when b.ist_array
                                       and ((v_id_ok and b.id_da)
                                            or (f.im_fenster and v_name_ok and cardinality(v_worte) > 0
                                                and not exists (select 1 from unnest(v_worte) x(wort)
                                                                 where strpos(b.lpt, x.wort) = 0)))
                                  then jsonb_build_object('p', b.blk -> 'p') else '{}'::jsonb end order by b.nr), '[]'::jsonb)
                           from (select b1.blk, b1.nr, b1.ist_array, b1.id_da,
                                        case when b1.ist_array and not (v_id_ok and b1.id_da) and f.im_fenster and v_name_ok
                                             then lower(b1.pt) end as lpt
                                   from (select b0.blk, b0.nr, b0.ist_array, b0.pt,
                                                coalesce(v_id_ok and b0.ist_array and strpos(b0.pt, p_id) > 0, false) as id_da
                                           from (select b.blk, b.nr, jsonb_typeof(b.blk -> 'p') = 'array' as ist_array,
                                                        case when jsonb_typeof(b.blk -> 'p') = 'array' then (b.blk -> 'p')::text end as pt
                                                   from jsonb_array_elements(f.j -> 'blocks') with ordinality b(blk, nr)
                                                 offset 0) b0
                                         offset 0) b1
                                 offset 0) b)) end as j
             from roh f),
         c as materialized (select w.t as tag, w.im_fenster, c.* from w cross join lateral public.app_state_ma_woche_zellen(w.j) c),
         z as materialized (
           select c.tag, c.bi, c.d, c.pi, c.name, c.funktion, c.zweit,
                  case when nullif(btrim(coalesce(c.maid, '')), '') is not null
                       then p_id is not null and btrim(c.maid) = p_id
                       else (p_id is not null and c.maid = p_id)
                            or (c.im_fenster and p_name is not null and public.app_state_ma_namensschluessel(c.name) = p_name) end as eigen
             from c),
         sk as materialized (select distinct z.tag, z.bi, z.d from z
                              where z.eigen and (public.app_state_ma_ist_sakra(z.funktion) or public.app_state_ma_ist_sakra(z.zweit))),
         e as (select z.tag, jsonb_object_agg(z.bi || '_' || z.d || '_' || z.pi, true) j from z where z.eigen group by z.tag),
         s as (select sk.tag, jsonb_object_agg(sk.bi || '_' || sk.d, true) j from sk group by sk.tag),
         -- PERF-B1 (08.11.2026) : les collègues de SES Schichten de Sakra d'abord (matérialisé), la clé de nom
         -- ensuite — sans quoi le planificateur pousse « nk is not null » sous la jointure et calcule
         -- app_state_ma_namensschluessel pour CHAQUE cellule des Blocks lus (1 045 au lieu de 104 au banc).
         tz as materialized (
           select z.tag, z.name, z.bi, z.d
             from z join sk on sk.tag = z.tag and sk.bi = z.bi and sk.d = z.d
            where not z.eigen),
         tm as (select x.tag, jsonb_object_agg(x.nk, x.pfs) j from (
                  select tz.tag, public.app_state_ma_namensschluessel(tz.name) nk, jsonb_agg(distinct 'b' || tz.bi || ':t' || tz.d || ':p') pfs
                    from tz group by 1, 2) x
                 where x.nk is not null group by x.tag)
    select jsonb_object_agg(f.t, jsonb_build_object('v', v_vers -> f.t, 'e', coalesce(e.j, '{}'::jsonb), 's', coalesce(s.j, '{}'::jsonb),
                                                    't', coalesce(tm.j, '{}'::jsonb)))
      into v_neu
      from unnest(v_fehlt) f(t) left join e on e.tag = f.t left join s on s.tag = f.t left join tm on tm.tag = f.t;
    v_cache := v_cache || coalesce(v_neu, '{}'::jsonb);
    perform set_config('josan.ma_wochen', v_schl || '§' || v_cache::text, true);
  end if;
  return coalesce((select jsonb_object_agg(t, v_cache -> t) from unnest(p_tags) t where v_cache ? t), '{}'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_wochen_kurz(text, text[], text, text) from public, anon, authenticated;

create or replace function public.app_state_ma_wkarte_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text, p_team boolean)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_tags text[];
  v_team jsonb;    -- « <tag>|<nk du collègue> » → ['b<bi>:t<d>:p', …] : ses Block-Tag de Sakra (TOUR 2 ⑥ : un ensemble)
begin
  if p_wert is null then return null; end if;
  -- TOUR 2 ③ fail-closed : un type inattendu donne une valeur vide (et une trace)
  if jsonb_typeof(p_wert) <> 'object' then
    raise warning 'DROITS-FUITES B1 : carte « <tag>_<nom> » de type % — part MA vide', jsonb_typeof(p_wert);
    return '{}'::jsonb;
  end if;
  if p_name is null then return '{}'::jsonb; end if;
  if not coalesce(p_team, false) then
    -- « endet:_{name} » (app_state_ma_schluessel_eigen) ; TOUR 3 : la clé de nom une fois par NOM distinct
    return coalesce((select jsonb_object_agg(x.k, x.v)
                       from jsonb_each(p_wert) x(k, v)
                       join (select a.s from (select distinct substr(k, strpos(k, '_') + 1) as s from jsonb_object_keys(p_wert) k
                                               where strpos(k, '_') > 0) a
                              where public.app_state_ma_namensschluessel(a.s) = p_name) n
                         on n.s = substr(x.k, strpos(x.k, '_') + 1)
                      where strpos(x.k, '_') > 0 and length(x.k) > length(p_name) + 1), '{}'::jsonb);
  end if;
  v_tags := array(select distinct split_part(k, '_', 1) from jsonb_object_keys(p_wert) k where strpos(k, '_') > 1);   -- TOUR 3 : toutes les semaines (la fenêtre : repli par nom, wochen_kurz)
  select coalesce(jsonb_object_agg(w.tag || '|' || t.nk, t.pfs), '{}'::jsonb) into v_team
    from jsonb_each(public.app_state_ma_wochen_kurz(p_praefix, v_tags, p_id, p_name)) w(tag, j),
         jsonb_each(w.j -> 't') t(nk, pfs);
  -- PERF-B1 (08.11.2026) : « une fois par nom distinct » — matérialisé ; sans cela le planificateur aplatit
  -- la sous-requête et calcule app_state_ma_namensschluessel deux fois par ENTRÉE (720 au banc au lieu de 60).
  return coalesce((
    with n as materialized (
      select a.s, public.app_state_ma_namensschluessel(a.s) as nk
        from (select distinct substr(k, strpos(k, '_') + 1) as s from jsonb_object_keys(p_wert) k where strpos(k, '_') > 1) a)
    select jsonb_object_agg(y.k, y.v) from (
      select x.k,
             case when length(x.k) > length(p_name) + 1 and n.nk = p_name then x.v      -- « endet:_{name} » : la sienne
                  when v_team ? (split_part(x.k, '_', 1) || '|' || n.nk) and jsonb_typeof(x.v -> 'schichten') = 'object'
                  then (select case when count(*) = 0 then null
                                    else jsonb_build_object('schichten', jsonb_object_agg(s.k, s.v)) end
                          from jsonb_each(x.v -> 'schichten') s(k, v)
                         where exists (select 1 from jsonb_array_elements_text(v_team -> (split_part(x.k, '_', 1) || '|' || n.nk)) p(pf)
                                        where left(s.k, length(p.pf)) = p.pf))
             end as v
        from jsonb_each(p_wert) x(k, v)
        join n on n.s = substr(x.k, strpos(x.k, '_') + 1)   -- TOUR 3 : une fois par nom distinct
       where strpos(x.k, '_') > 1) y
     where y.v is not null), '{}'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_wkarte_sicht(text, jsonb, text, text, boolean) from public, anon, authenticated;
