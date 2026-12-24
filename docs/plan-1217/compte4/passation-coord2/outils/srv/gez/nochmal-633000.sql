-- INVERSE de 20261223633000_verlauf_gezielt_ein_gang_1223.sql — JAMAIS JOUÉ D'OFFICE. verlauf_gezielt reprend son corps
-- d'avant, à l'octet ; les deux fonctions neuves partent. Aucune donnée. Rejouable.
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.verlauf_gezielt(text[],text[],timestamptz,timestamptz,integer)');
  v_def text; v_von int; v_bis int;
  c_anker constant text := E'  loop\n    v_limit := least(500, v_max - v_gelesen);';
begin
  if v_oid is not null then
    v_def := pg_get_functiondef(v_oid);
    v_von := position('  -- 633000 SRV2 :' in v_def); v_bis := position(c_anker in v_def);
    if v_von > 0 and v_bis > v_von then execute left(v_def, v_von - 1) || substr(v_def, v_bis); end if;
  end if;
end
$do$;
drop function if exists public.verlauf_gezielt_1223(text[], text[], timestamptz, timestamptz, integer);
drop function if exists public.verlauf_seite_treffer_1223(text, timestamptz, timestamptz, text, timestamptz, bigint, integer, text[], text[]);

-- =============================================================================
-- 20261223633000 · SRV2-SCHNELL (23.12.2026) — verlauf_gezielt LIT LE JOURNAL UNE FOIS, PLUS PAGE PAR PAGE
-- =============================================================================
-- CONSTAT : verlauf_gezielt cherche quelques actions dans les 5 000 dernières lignes visibles du journal. Elle appelait
--   verlauf_seite jusqu'à dix fois (500 lignes) et préparait chaque ligne en entier, masques compris, pour en garder
--   quelques-unes. Le coût suit la taille du journal : 8 ms à vide, plus de 700 ms avec 200 000 lignes.
-- CE QUE CE FICHIER POSE :
--   · verlauf_seite_treffer_1223 : le corps de verlauf_seite TEL QU'IL EST EN BASE, tiré ici même ; mêmes droits, mêmes
--     filtres, même ordre ; les masques ne sont calculés que pour une ligne cherchée. Fermée à tout le monde.
--   · verlauf_gezielt_1223 : compte les lignes lues et rend celles qui sont cherchées, en une requête.
--   · verlauf_gezielt : passe par elle TANT QUE verlauf_seite a le corps dont la copie est tirée (md5 relu à chaque
--     appel). Si une autre migration change verlauf_seite, l'ancien chemin reprend tout seul : jamais une vieille règle.
--   Réponse égale au caractère près. Aucune table, aucune donnée, aucun droit changé. Sans clé.
-- INVERSE : supabase/rollback/20261223633000_verlauf_gezielt_ein_gang_1223_inverse.sql (corps d'avant, à l'octet).
-- BANC : src/__tests__/srv2-schnell2-1223/verlauf-gezielt.test.js
-- =============================================================================
do $do$
declare
  c_seite constant text := 'public.verlauf_seite(text,timestamptz,timestamptz,text,timestamptz,bigint,integer)';
  c_gez   constant text := 'public.verlauf_gezielt(text[],text[],timestamptz,timestamptz,integer)';
  v_src text; v_md5 text; v_def text; v_g text; v_n int; r record;
  c_anker constant text := E'  loop\n    v_limit := least(500, v_max - v_gelesen);';
begin
  if to_regprocedure(c_seite) is null or to_regprocedure(c_gez) is null then raise notice '633000 : fonctions absentes — rien'; return; end if;
  select prosrc, md5(prosrc) into v_src, v_md5 from pg_proc where oid = to_regprocedure(c_seite);
  v_def := pg_get_functiondef(to_regprocedure(c_gez));
  if position('633000' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, c_anker, ''))) / length(c_anker) <> 1 then
    raise warning '633000 : verlauf_gezielt n''a pas le corps attendu — rien n''est changé'; return;
  end if;
  for r in select * from (values
    ($q$public.verlauf_wert_maske(l.aktion, l.vorher, l.payload, v_euro, 'vorher')$q$,   $q$case when %T then public.verlauf_wert_maske(l.aktion, l.vorher, l.payload, v_euro, 'vorher') end$q$, 'p'),
    ($q$public.verlauf_wert_maske(l.aktion, l.nachher, l.payload, v_euro, 'nachher')$q$, $q$case when %T then public.verlauf_wert_maske(l.aktion, l.nachher, l.payload, v_euro, 'nachher') end$q$, 'p'),
    ($q$public.verlauf_details_maske(l.aktion, l.payload, v_euro),
           l.payload -> 'dateien', l.demo$q$, $q$case when %T then public.verlauf_details_maske(l.aktion, l.payload, v_euro) end,
           case when %T then l.payload -> 'dateien' end, l.demo, %T$q$, 'p'),
    ($q$public.verlauf_wert_maske(l.aktion, l.vorher, l.payload, $8, 'vorher')$q$,   $q$case when %T then public.verlauf_wert_maske(l.aktion, l.vorher, l.payload, $8, 'vorher') end$q$, '$'),
    ($q$public.verlauf_wert_maske(l.aktion, l.nachher, l.payload, $8, 'nachher')$q$, $q$case when %T then public.verlauf_wert_maske(l.aktion, l.nachher, l.payload, $8, 'nachher') end$q$, '$'),
    ($q$public.verlauf_details_maske(l.aktion, l.payload, $8),
           l.payload -> 'dateien', l.demo$q$, $q$case when %T then public.verlauf_details_maske(l.aktion, l.payload, $8) end,
           case when %T then l.payload -> 'dateien' end, l.demo, %T$q$, '$'),
    ('limit least(greatest(coalesce(p_limit, 200), 1), 500)', 'limit p_limit', ''),
    ('limit least(greatest(coalesce($7, 200), 1), 500)', 'limit $7', ''),
    ('v_dom, v_refs, v_ids, v_name, v_schluessel;', 'v_dom, v_refs, v_ids, v_name, v_schluessel, p_aktionen, p_ids;', '')
  ) as x(alt, neu, art) loop
    v_n := (length(v_src) - length(replace(v_src, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise warning '633000 : verlauf_seite n''a pas le corps attendu (% fois : %) — rien n''est changé', v_n, left(r.alt, 60); return; end if;
    v_src := replace(v_src, r.alt, replace(r.neu, '%T', case r.art
      when 'p' then $t$coalesce(l.aktion = any (p_aktionen), false) or coalesce(coalesce(l.payload ->> 'id', 'ev-' || l.id) = any (p_ids), false)$t$
      when '$' then $t$coalesce(l.aktion = any ($14), false) or coalesce(coalesce(l.payload ->> 'id', 'ev-' || l.id) = any ($15), false)$t$ else '' end));
  end loop;
  execute 'create or replace function public.verlauf_seite_treffer_1223(p_domaene text, p_von timestamptz, p_bis timestamptz, p_ref text, p_vor_am timestamptz, p_vor_id bigint, p_limit integer, p_aktionen text[], p_ids text[])
 returns table(server_id bigint, id text, ts timestamptz, domaene text, aktion text, akteur text, rolle text, ref text, vorher text, nachher text, grund text, details jsonb, dateien jsonb, demo boolean, treffer boolean)
 language plpgsql stable security definer set search_path to ''public'', ''pg_temp'' as ' || quote_literal(v_src);
  revoke all on function public.verlauf_seite_treffer_1223(text, timestamptz, timestamptz, text, timestamptz, bigint, integer, text[], text[]) from public, anon, authenticated, service_role;
  comment on function public.verlauf_seite_treffer_1223(text, timestamptz, timestamptz, text, timestamptz, bigint, integer, text[], text[]) is
    'SRV2 23.12.2026 : das Lesen von verlauf_seite, die Masken nur für gesuchte Zeilen. Nur für verlauf_gezielt_1223.';

  execute $f$
create or replace function public.verlauf_gezielt_1223(p_aktionen text[], p_ids text[], p_von timestamptz, p_bis timestamptz, p_max integer)
 returns jsonb language sql stable security definer set search_path to '' as $b$
  select jsonb_build_object(
           'zeilen', coalesce(jsonb_agg(jsonb_build_object('server_id', s.server_id, 'id', s.id, 'ts', s.ts, 'domaene', s.domaene, 'aktion', s.aktion,
                       'akteur', s.akteur, 'rolle', s.rolle, 'ref', s.ref, 'vorher', s.vorher, 'nachher', s.nachher, 'grund', s.grund,
                       'details', s.details, 'dateien', s.dateien, 'demo', s.demo) order by s.ts desc, s.server_id desc) filter (where s.treffer), '[]'::jsonb),
           'abgeschnitten', count(*) >= greatest(least(p_max, 50000), 1))
    from public.verlauf_seite_treffer_1223(null, p_von, p_bis, null, null, null, greatest(least(p_max, 50000), 1), p_aktionen, p_ids) s
$b$ $f$;
  revoke all on function public.verlauf_gezielt_1223(text[], text[], timestamptz, timestamptz, integer) from public, anon;
  grant execute on function public.verlauf_gezielt_1223(text[], text[], timestamptz, timestamptz, integer) to authenticated, service_role;
  comment on function public.verlauf_gezielt_1223(text[], text[], timestamptz, timestamptz, integer) is
    'SRV2 23.12.2026 : verlauf_gezielt in einem Gang ; dieselben Rechte wie verlauf_seite. Gerufen von verlauf_gezielt.';

  v_g := format($g$  -- 633000 SRV2 : en une lecture, tant que verlauf_seite a le corps dont la copie est tirée ; sinon la boucle d'avant
  if (select md5(p.prosrc) from pg_catalog.pg_proc p where p.oid = %L::regprocedure) = %L then
    return public.verlauf_gezielt_1223(v_akt, v_ids, p_von, p_bis, v_max);
  end if;
$g$, c_seite, v_md5);
  execute replace(v_def, c_anker, v_g || c_anker);
end
$do$;
