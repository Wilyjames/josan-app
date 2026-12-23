-- =============================================================================
-- 20261223663000 · SRV2-SCHNELL (24.12.2026) — LE JOURNAL, PAGE PAR PAGE : verlauf_seite_brut SANS RELIRE TOUT LE JOURNAL
-- =============================================================================
-- CONSTAT : le Leitwerk lit le journal par pages de 500 (jusqu'à 130 pages). Chaque page coûtait autant que le journal est long :
--   ① verlauf_seite_brut joignait la page à event_log ENTIER pour un seul champ (domaene_brut) ;
--   ② les masques et la clé de lecture sont des fonctions SQL avec search_path fixe : préparées à neuf à chaque requête et lentes
--     à chaque appel (deux à quatre appels par ligne ; la clé de lecture est même relue pour des milliers de lignes écartées).
-- CE QUE CE FICHIER POSE :
--   ① verlauf_seite_brut : la même page, domaene_brut lu par la clé primaire (id, am) ;
--   ② verlauf_wert_maske, verlauf_details_maske, verlauf_antrag_grund, verlauf_lese_schluessel : LA MÊME expression, mot pour mot,
--     en plpgsql (plan gardé). La seule sous-requête d'une masque passe dans verlauf_lohnsatz_details_1223, fermée comme elle.
-- MÊMES RÉPONSES, au caractère près, pour chaque profil. verlauf_seite ne change pas : 20261223633000 garde son chemin rapide.
-- L'index event_log_verlauf_lese_idx reste valable : la clé calculée est la même. Aucun droit, aucune donnée, aucune table. SANS CLÉ.
-- ORDRE : libre avec 20261223520400 (masques des Lohnsätze) : les textes qu'elle greffe restent mot pour mot.
-- INVERSE : supabase/rollback/20261223663000_verlauf_seite_brut_schnell_1223_inverse.sql (corps d'avant à l'octet). REJOUABLE.
-- BANC : src/__tests__/srv2-schnell-1223/verlauf-seite-brut.test.js
-- =============================================================================
do $do$
declare
  c_brut constant text := 'public.verlauf_seite_brut(text,timestamptz,timestamptz,text,timestamptz,bigint,integer)';
  c_sub  constant text := $sub$(select coalesce(jsonb_object_agg(k, case when k in ('wert', 'std', 'feste', 'zusaetze', 'richtig')
                                                           and jsonb_typeof(v) <> 'null'
                                                       then to_jsonb('—'::text) else v end), '{}'::jsonb)
                from jsonb_each(p_payload -> 'details') e(k, v))$sub$;
  c_neu  constant text := $neu$public.verlauf_lohnsatz_details_1223(p_payload -> 'details')$neu$;
  v_alt text; v_neu text; v_def text; r record;
begin
  if to_regprocedure(c_brut) is null then raise notice '663000 : verlauf_seite_brut absente — rien'; return; end if;

  -- la sous-requête de verlauf_details_maske, à part (une expression plpgsql simple n'en porte pas)
  create or replace function public.verlauf_lohnsatz_details_1223(p jsonb) returns jsonb
  language plpgsql immutable set search_path to 'public', 'pg_temp' as $f$
  begin
    return (select coalesce(jsonb_object_agg(k, case when k in ('wert', 'std', 'feste', 'zusaetze', 'richtig')
                                                           and jsonb_typeof(v) <> 'null'
                                                       then to_jsonb('—'::text) else v end), '{}'::jsonb)
                from jsonb_each(p) e(k, v));
  end
  $f$;
  revoke all on function public.verlauf_lohnsatz_details_1223(jsonb) from public, anon, authenticated;
  grant execute on function public.verlauf_lohnsatz_details_1223(jsonb) to service_role;

  -- ② « select <expression> » devient « begin return <expression>; end »
  for r in select * from (values
    ('public.verlauf_wert_maske(text,text,jsonb,boolean,text)'),
    ('public.verlauf_details_maske(text,jsonb,boolean)'),
    ('public.verlauf_antrag_grund(text[],uuid,text,text,text,text,uuid,text)'),
    ('public.verlauf_lese_schluessel(jsonb,text,uuid,text)')) x(f) loop
    if to_regprocedure(r.f) is null then raise warning '663000 : % absente — laissée', r.f; continue; end if;
    select p.prosrc into v_alt from pg_proc p join pg_language s on s.oid = p.prolang where p.oid = to_regprocedure(r.f) and s.lanname = 'sql';
    if v_alt is null then continue; end if;   -- déjà posée
    v_neu := v_alt;
    if r.f like '%details_maske%' then
      if (length(v_neu) - length(replace(v_neu, c_sub, ''))) <> length(c_sub) then raise warning '663000 : % n''a pas le corps attendu — laissée', r.f; continue; end if;
      v_neu := replace(v_neu, c_sub, c_neu);
    end if;
    if v_neu !~ '^\s*(--[^\n]*\n\s*)*select (case|array_remove\()' or v_neu ~* '\mfrom\s+(public\.|jsonb_|unnest)' then
      raise warning '663000 : % n''a pas le corps attendu — laissée', r.f; continue;
    end if;
    v_neu := 'begin return ( /* 663000 */' || regexp_replace(v_neu, '\mselect ', '/* select */ ') || '/* 663000 */ ); end;';
    v_def := pg_get_functiondef(to_regprocedure(r.f));
    v_def := replace(replace(v_def, '$function$' || v_alt || '$function$', '$function$' || v_neu || '$function$'), E'\n LANGUAGE sql\n', E'\n LANGUAGE plpgsql\n');
    execute v_def;
  end loop;

  -- ① la page
  if (select md5(prosrc) from pg_proc where oid = to_regprocedure(c_brut)) <> 'b6a67d03db68f0ecac4c1e4f0d5b62c9' then
    if position('20261223663000' in (select prosrc from pg_proc where oid = to_regprocedure(c_brut))) = 0 then
      raise warning '663000 : verlauf_seite_brut n''a pas le corps attendu — laissée';
    end if;
    return;
  end if;
  v_def := pg_get_functiondef(to_regprocedure(c_brut));
  v_def := split_part(v_def, 'AS $function$', 1) || 'AS $function$' || $neu$
#variable_conflict use_column
begin
  -- 20261223663000 : domaene_brut par la clé primaire (id, am), ligne par ligne, au lieu d'une jointure sur tout le journal.
  return query
  select s.server_id, s.id, s.ts, s.domaene, s.aktion, s.akteur, s.rolle, s.ref,
         s.vorher, s.nachher, s.grund, s.details, s.dateien, s.demo,
         (select l.domaene from public.event_log l where l.id = s.server_id and l.am = s.ts)
    from public.verlauf_seite(p_domaene, p_von, p_bis, p_ref, p_vor_am, p_vor_id, p_limit) s
   order by s.ts desc, s.server_id desc;
end
$neu$ || '$function$';
  execute replace(v_def, E'\n LANGUAGE sql\n', E'\n LANGUAGE plpgsql\n');
end
$do$;
