-- 20261223641000 (23.12.2026) C2-VITESSE-SERVEUR, point 4 : LA SEMAINE DE PLAN D'UN MITARBEITER, SANS DÉCOUPER LES KASTEN DES AUTRES.
--  AVANT : app_state_ma_plan_sicht découpait chaque Kasten et calculait la clé de nom de CHAQUE case (450 par semaine au banc)
--  pour trouver ses jours à elle.
--  LE GESTE : un Kasten dont le texte ne porte ni sa maId ni les mots de son nom n'a aucune case à elle : il n'est plus découpé
--  (le préfiltre déjà en service dans app_state_ma_schichten_sicht et app_state_ma_wochen_kurz). Tout le reste au mot près.
--  Aucune donnée, aucun droit, aucun interrupteur : la réponse est la même au caractère.
--  RETOUR : supabase/rollback/20261223641000_ma_plan_sicht_vorfilter_1223_inverse.sql.
do $c2$
declare
  v_fremd text;
begin
  if exists (select 1 from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'app_state_ma_plan_sicht' and position('20261223641000' in p.prosrc) > 0) then return; end if;   -- déjà posée
  -- GARDE : tout ou rien. Un corps inattendu (md5) : rien n'est posé, avec un avertissement.
  select string_agg(w.n, ', ') into v_fremd
    from (values ('app_state_ma_plan_sicht', '62087ea89e58384e47b5b59d00b99ecd')) w(n, m)
    left join pg_catalog.pg_proc p on p.pronamespace = 'public'::regnamespace and p.proname = w.n
   where md5(replace(p.prosrc, E'\r', '')) is distinct from w.m;
  if v_fremd is not null then
    raise warning '20261223641000 : corps inattendu (%), rien n''est posé', v_fremd;
    return;
  end if;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.app_state_ma_plan_sicht(p_w jsonb, p_id text, p_name text)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_b      jsonb;
  v_bi     int;
  v_tage   int[];
  v_blocks jsonb := '[]'::jsonb;
  v_einzel jsonb;
  v_kopie  int[];   -- plan-mineurs 07.11 : jours où SEULE sa copie envoyée le porte (retiré après l'envoi)
  -- 20261223641000 : une case à elle porte sa maId, ou un nom dont la clé = p_name : la maId, ou chaque mot du nom (en
  -- minuscules), est alors dans le texte des personnes du Kasten. Sûr seulement sans caractère échappé ; sinon : tous les Kasten.
  v_id_ok   boolean := p_id is not null and p_id !~ '["\\[:cntrl:]]';
  v_name_ok boolean := p_name is not null and p_name ~ '^[ -~äöüß]+$' and p_name !~ '["\\]' and p_name ~ '[^ ]';
  v_alle    boolean := (p_id is not null and not v_id_ok) or (p_name is not null and not v_name_ok);
  v_worte   text[] := case when v_name_ok then array(select w from unnest(string_to_array(p_name, ' ')) w where w <> '') end;
  v_text    text;
begin
  if jsonb_typeof(p_w) is distinct from 'object' or jsonb_typeof(p_w -> 'blocks') is distinct from 'array' then
    return p_w;
  end if;
  for v_b, v_bi in select x.b, (x.nr - 1)::int from jsonb_array_elements(p_w -> 'blocks') with ordinality x(b, nr) loop
    v_tage := '{}';
    v_text := case when v_alle then null else coalesce((v_b -> 'p')::text, '') end;
    if v_alle or (v_id_ok and strpos(v_text, p_id) > 0)
       or (v_name_ok and not exists (select 1 from unnest(v_worte) x(wort) where strpos(lower(v_text), x.wort) = 0)) then
      v_einzel := jsonb_build_object('blocks', jsonb_build_array(v_b));
      select coalesce(array_agg(distinct z.d), '{}') into v_tage
        from public.app_state_ma_woche_zellen(v_einzel) z
       where (p_id is not null and z.maid = p_id)
          or (p_name is not null
              and case when v_name_ok then strpos(lower(z.name), v_worte[1]) > 0 else true end   -- la clé d'un nom n'est calculée que s'il porte le premier mot
              and public.app_state_ma_namensschluessel(z.name) = p_name);
    end if;
    -- plan-mineurs 07.11 : la copie envoyée (index 17 du jour, même sid à l'index 13)
    -- garde le jour visible pour l'homme retiré après l'envoi, jusqu'au renvoi.
    v_kopie := '{}';
    if p_name is not null then
      select coalesce(array_agg((y.n - 1)::int), '{}') into v_kopie
        from jsonb_array_elements(case when jsonb_typeof(v_b -> 'd') = 'array' then v_b -> 'd' else '[]'::jsonb end)
             with ordinality y(x, n)
       where jsonb_typeof(y.x) = 'array' and jsonb_typeof(y.x -> 17) = 'object'
         and jsonb_typeof(y.x -> 17 -> p_name) = 'object'
         and coalesce(y.x -> 17 -> p_name ->> 's', '') <> ''
         and y.x -> 17 -> p_name ->> 's' = coalesce(y.x ->> 13, '')
         and not ((y.n - 1)::int = any (v_tage));
    end if;
    if cardinality(v_tage) = 0 and cardinality(v_kopie) = 0 then
      v_blocks := v_blocks || jsonb_build_array(jsonb_build_object(
        'a', '', 'rn', '', 't', '["","","","","","",""]'::jsonb, 'd', '[]'::jsonb, 'p', '[]'::jsonb, 'm', '[]'::jsonb));
      continue;
    end if;
    v_blocks := v_blocks || jsonb_build_array(v_b || jsonb_build_object(
      't', (select coalesce(jsonb_agg(case when (y.n - 1)::int = any (v_tage || v_kopie) then y.x else '""'::jsonb end order by y.n), '[]'::jsonb)
              from jsonb_array_elements(case when jsonb_typeof(v_b -> 't') = 'array' then v_b -> 't' else '[]'::jsonb end)
                   with ordinality y(x, n)),
      -- m2 (C.aud-plan v6km) : l'index 17 ne garde que SA copie — ni collègue, ni ex-collègue.
      'd', (select coalesce(jsonb_agg(case when (y.n - 1)::int = any (v_tage || v_kopie)
                                           then public.app_state_ma_tag_kopie_eigen(y.x, p_name)
                                           else 'null'::jsonb end order by y.n), '[]'::jsonb)
              from jsonb_array_elements(case when jsonb_typeof(v_b -> 'd') = 'array' then v_b -> 'd' else '[]'::jsonb end)
                   with ordinality y(x, n)),
      -- Kollegen derselben Schicht : funktion, gemeldet, abgerechnet, auto, maId,
      -- abMaId, zweitfunktion (Index 0–6) ; die Lettre-Surcharge (7) nicht.
      'p', (select coalesce(jsonb_agg(
                     (select coalesce(jsonb_agg(case when (w.n - 1)::int = any (v_tage) and jsonb_typeof(w.c) = 'array'
                                                     then (select coalesce(jsonb_agg(q.e order by q.i), '[]'::jsonb)
                                                             from jsonb_array_elements(w.c) with ordinality q(e, i) where q.i <= 7)
                                                     else 'null'::jsonb end order by w.n), '[]'::jsonb)
                        from jsonb_array_elements(case when jsonb_typeof(v.r) = 'array' then v.r else '[]'::jsonb end)
                             with ordinality w(c, n))
                     order by v.n), '[]'::jsonb)
              from jsonb_array_elements(case when jsonb_typeof(v_b -> 'p') = 'array' then v_b -> 'p' else '[]'::jsonb end)
                   with ordinality v(r, n)))
      -- plan-mineurs ① : un Kasten où seule sa copie le porte ne montre pas son matériel.
      || case when cardinality(v_tage) = 0 then jsonb_build_object('m', '[]'::jsonb) else '{}'::jsonb end);
  end loop;
  return p_w || jsonb_build_object('blocks', v_blocks);
end;
$function$$c2neu$;
end
$c2$;
