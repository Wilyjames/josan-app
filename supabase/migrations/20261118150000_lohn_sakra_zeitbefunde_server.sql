-- =============================================================================
-- LOHN 18.11.2026 (HOTFIX, ticket M6, critères CTRL 1–8) — state:zeitbefunde : UN COMPTE MITARBEITER NE REÇOIT PLUS
-- LES DÉTAILS DE DÉCOMPTE DE SES COLLÈGUES. Le Sakra garde, pour SON équipe du jour, les minutes et le statut.
-- =============================================================================
-- CONSTAT (mesure du 18.11, prod en lecture seule + banc) : la spec de state:zeitbefunde n'a pas de part « ma »
-- (md5 9bdd62bd1b5a3538c797622d9cce3088) ; app_state_eigen_spec_fuer rend donc la spec entière à une session MA et
-- app_state_eigen_lesen (SECURITY DEFINER) lui sert TOUTES les entrées de TOUS les collègues moins les cents :
-- catégorie, texte, motif, nom, heure, version, Beleg, Nachtrag, nom et commentaire des pastilles « gesehen ».
-- Chemin tables (kvs:zeitbefunde = tables) : la table zeitbefunde est fermée au MA (RLS : zeitbefund.select ET
-- lohn.betraege_lesen), kvl_zeilen n'est pas exécutable par authenticated ; le client retombe sur cette porte.
--
-- LE GESTE (additif ; LA LIGNE DE SPEC N'EST PAS TOUCHÉE — son md5 reste) :
--   ① public.lohn_sakra_zb_an() : read_from["lohn:sakra_zeitbefunde_server_1118"] = "an".
--   ② public.lohn_sakra_zb_spec(gk, spec) : sous AN et pour state:zeitbefunde seulement, la spec LUE reçoit à
--      l'exécution une part « ma » = { projektor: "zeitbefunde", ohne: <les règles d'aujourd'hui> }. Une session Dispo
--      ne prend jamais la part « ma » (app_state_eigen_spec_fuer) : le bureau est inchangé.
--      Greffe dans app_state_eigen_spec_von (même méthode que 429410 : motif compté, marque, rejouable).
--   ③ public.lohn_sakra_zb_sicht(valeur, nom) : ce que le MA reçoit —
--      · SES entrées, entières (moins les cents) : nom de la personne de l'entrée, ou la part « |p: » de la clé,
--        replié par app_state_ma_namensschluessel = le nom de son akte. JAMAIS par maId (823/825 lignes n'en ont pas) ;
--        égalité stricte : aucun préfixe ne passe ;
--      · les entrées de SON ÉQUIPE : ort {weekTag, bi, d} = un Block-Tag où il est planifié
--        (app_state_ma_zelle_eigen, identité par le NOM seul) — réduites à sid, tag, person.name, ort,
--        quellen.*.kanal et, par correction : id, art, feld, minuten, vorschlagMinuten, abweichungMinuten,
--        zurueckgenommen (vrai / null). Aucun texte, motif, nom d'auteur, heure, version, Beleg, Nachtrag, pastille ;
--      · RIEN d'autre.
--      Greffe dans app_state_ma_zeitbefunde_sicht (le projecteur « zeitbefunde » du lot L 8) : sous AUS, son corps
--      d'avant, mot pour mot.
--   L'ÉCRITURE (Meldung du Sakra, map entière renvoyée) passe par la branche projecteur d'app_state_eigen_schreiben :
--   app_state_ma_einblenden remet tout ce que le MA n'a pas vu (entrées, champs) depuis la valeur du serveur ; la
--   règle MA d'aujourd'hui (karte / ort_team) juge ensuite comme avant.
-- INTERRUPTEUR : absent / autre = AUS = aujourd'hui, à l'octet (les deux greffes rendent leur valeur d'avant).
-- AUCUN DELETE, aucune donnée touchée. REJOUABLE (marques).
-- ROLLBACK (dans l'ordre) :
--   1. update public.app_config set value = value - 'lohn:sakra_zeitbefunde_server_1118' where key = 'read_from';
--   2. retirer les greffes : dans pg_get_functiondef('public.app_state_eigen_spec_von(text)') remplacer
--      « select public.lohn_sakra_zb_spec(p_gk, /* 20261118150000 sakra_zb */ public.kraftstoff_ma_doppel_spec( » par
--      « select public.kraftstoff_ma_doppel_spec( » et « limit 1))); » par « limit 1)); », puis exécuter ;
--      dans pg_get_functiondef('public.app_state_ma_zeitbefunde_sicht(jsonb, text, text)') retirer la ligne
--      « when public.lohn_sakra_zb_an() then public.lohn_sakra_zb_sicht(p_wert, p_ma_name) /* 20261118150000 sakra_zb */ », puis exécuter ;
--   3. drop function public.lohn_sakra_zb_spec(text, jsonb), public.lohn_sakra_zb_sicht(jsonb, text),
--      public.lohn_sakra_zb_an();
-- =============================================================================

-- ① l'interrupteur
create or replace function public.lohn_sakra_zb_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'lohn:sakra_zeitbefunde_server_1118' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.lohn_sakra_zb_an() from public, anon;
grant execute on function public.lohn_sakra_zb_an() to authenticated, service_role;

-- ② la part « ma » de state:zeitbefunde, à l'exécution, sous AN seulement
create or replace function public.lohn_sakra_zb_spec(p_gk text, p_spec jsonb)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
    when p_gk = 'state:zeitbefunde' and jsonb_typeof(p_spec) = 'object' and not (p_spec ? 'ma')
         and public.lohn_sakra_zb_an()
      then p_spec || jsonb_build_object('ma', jsonb_build_object('projektor', 'zeitbefunde',
                                         'ohne', coalesce(p_spec -> 'ohne', '[]'::jsonb)))
    else p_spec end;
$$;
revoke all on function public.lohn_sakra_zb_spec(text, jsonb) from public, anon, authenticated;
grant execute on function public.lohn_sakra_zb_spec(text, jsonb) to service_role;

-- ③ la vue du Mitarbeiter : les siennes entières, son équipe réduite, rien d'autre (identité par le NOM)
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
        from (select e.k, e.v,
                     p_name in (coalesce(public.app_state_ma_namensschluessel(e.v #>> '{person,name}'), ''),
                                coalesce(public.app_state_ma_namensschluessel(nullif(split_part(e.k, '|p:', 2), '')), '')) as eigen,
                     (e.v -> 'ort' ->> 'bi') ~ '^\d{1,4}$' and (e.v -> 'ort' ->> 'd') ~ '^\d{1,2}$'
                       and public.app_state_ma_zelle_eigen(e.v -> 'ort' ->> 'weekTag', (e.v -> 'ort' ->> 'bi')::int,
                                                           (e.v -> 'ort' ->> 'd')::int, null, null, p_name) as team
                from jsonb_each(p_wert) e(k, v)
               where jsonb_typeof(e.v) = 'object') x
       where x.eigen or x.team), '{}'::jsonb)
  end;
$$;
revoke all on function public.lohn_sakra_zb_sicht(jsonb, text) from public, anon, authenticated;
grant execute on function public.lohn_sakra_zb_sicht(jsonb, text) to service_role;

-- Les deux greffes (motif compté : exactement une fois ; marque : rejouable)
do $greffe$
declare
  v_marke constant text := '/* 20261118150000 sakra_zb */';
  v_def text;
  v_n   int;
  r     record;
begin
  for r in select * from (values
      ('public.app_state_eigen_spec_von(text)',
       array['select public.kraftstoff_ma_doppel_spec(p_gk, (', 'limit 1));'],
       array['select public.lohn_sakra_zb_spec(p_gk, /* 20261118150000 sakra_zb */ public.kraftstoff_ma_doppel_spec(p_gk, (', 'limit 1)));']),
      ('public.app_state_ma_zeitbefunde_sicht(jsonb, text, text)',
       array['when p_wert is null then null'],
       array['when public.lohn_sakra_zb_an() then public.lohn_sakra_zb_sicht(p_wert, p_ma_name) /* 20261118150000 sakra_zb */' || chr(10) || '    when p_wert is null then null'])
    ) as t(fn, motiv, neu)
  loop
    if to_regprocedure(r.fn) is null then
      raise exception '20261118150000 : % fehlt — Greffe unmöglich', r.fn;
    end if;
    v_def := pg_get_functiondef(r.fn::regprocedure);
    continue when strpos(v_def, v_marke) > 0;   -- déjà greffée
    for i in 1 .. array_length(r.motiv, 1) loop
      v_n := (length(v_def) - length(replace(v_def, r.motiv[i], ''))) / length(r.motiv[i]);
      if v_n <> 1 then
        raise exception '20261118150000 : motif « % » dans % trouvé % fois (attendu 1) — corps changé, revoir la greffe', r.motiv[i], r.fn, v_n;
      end if;
      v_def := replace(v_def, r.motiv[i], r.neu[i]);
    end loop;
    execute v_def;
  end loop;
end
$greffe$;
