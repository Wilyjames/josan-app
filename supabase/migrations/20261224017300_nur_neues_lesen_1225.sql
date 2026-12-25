-- 20261224017300 (25.12.2026) Z1 : UNE RÉPONSE IDENTIQUE NE VOYAGE PLUS.
--  AVANT : une page ouverte relit ses grands écrans toutes les une à cinq minutes ; « Mein Zwilling » (18 Ko compressés), la file des cas (7 Ko), la carte
--  des réglages (21 Ko), les droits (10 Ko) repartaient entiers à chaque tour, sans que rien n'ait changé (banc : 2,2 Mo par heure et par poste).
--  LE GESTE : nur_neues_lesen_1225(nom, arguments, empreinte connue) appelle LA MÊME lecture, avec les droits de l'appelant, puis compare l'empreinte de la réponse
--  (l'heure de lecture « gelesen_am » mise de côté). Égale : { h, am } seulement. Sinon : { h, d } avec la réponse, au caractère.
--  La liste des lectures est fermée ; un refus de la lecture reste le même refus (même code). Aucune donnée, aucune clé, aucun autre droit.
--  CÔTÉ APP : src/lib/nurNeues1225.js, clé read_from["lesen:nur_neues_1225"]. RETOUR : supabase/rollback/20261224017300_nur_neues_lesen_1225_inverse.sql
create or replace function public.nur_neues_lesen_1225(p_f text, p_a jsonb default '{}'::jsonb, p_h text default null)
returns json language plpgsql set search_path to '' as $function$
declare
  d text;
  k text;
  h text;
  am text;
begin
  -- 20261224017300
  p_a := coalesce(p_a, '{}'::jsonb);
  if p_f = 'zwilling_schirm_mein_lesen' and p_a = '{}'::jsonb then d := public.zwilling_schirm_mein_lesen()::text;
  elsif p_f = 'zwilling_fakten_lesen' and p_a = '{}'::jsonb then d := public.zwilling_fakten_lesen()::text;
  elsif p_f = 'planspiel_buendel_lesen_1223' and p_a - 'p_rufe' = '{}'::jsonb then d := public.planspiel_buendel_lesen_1223(p_rufe => p_a -> 'p_rufe')::text;
  elsif p_f = 'planspiel_buendel_teile_1224_lesen' and p_a - 'p_rufe' = '{}'::jsonb then d := public.planspiel_buendel_teile_1224_lesen(p_rufe => p_a -> 'p_rufe')::text;
  elsif p_f = 'plan_wochen_lesen' and p_a - 'p_tags' = '{}'::jsonb and jsonb_typeof(p_a -> 'p_tags') = 'array' then
    d := public.plan_wochen_lesen(p_tags => array(select x.t from jsonb_array_elements_text(p_a -> 'p_tags') with ordinality x(t, n) order by x.n))::text;
  elsif p_f = 'tagesbericht_vertretungsplan' and p_a ?& array['p_von', 'p_bis'] and p_a - 'p_von' - 'p_bis' = '{}'::jsonb then
    d := to_json(public.tagesbericht_vertretungsplan(p_von => (p_a ->> 'p_von')::date, p_bis => (p_a ->> 'p_bis')::date))::text;
  elsif p_f = 'zwilling_katalog_lesen' and p_a = '{}'::jsonb then d := public.zwilling_katalog_lesen()::text;
  elsif p_f = 'zwilling_autonomie_lesen' and p_a = '{}'::jsonb then d := public.zwilling_autonomie_lesen()::text;
  elsif p_f = 'planspiel_fassung_fakten' and p_a = '{}'::jsonb then d := public.planspiel_fassung_fakten()::text;
  elsif p_f = 'planspiel_fassung_fakten_meine_1223' and p_a = '{}'::jsonb then d := public.planspiel_fassung_fakten_meine_1223()::text;
  elsif p_f = 'netz_profil_verteilung_lesen' and p_a = '{}'::jsonb then d := public.netz_profil_verteilung_lesen()::text;
  elsif p_f = 'planbar_medizinisch' and p_a ? 'p_fragen' and p_a - 'p_fragen' = '{}'::jsonb then d := public.planbar_medizinisch(p_fragen => p_a -> 'p_fragen')::text;
  elsif p_f = 'zwilling_auftraege_schluessel_lesen' and p_a - 'p_schluessel' = '{}'::jsonb and jsonb_typeof(p_a -> 'p_schluessel') = 'array' then
    d := public.zwilling_auftraege_schluessel_lesen(p_schluessel => array(select x.t from jsonb_array_elements_text(p_a -> 'p_schluessel') with ordinality x(t, n) order by x.n))::text;
  elsif p_f = 'app_config' and p_a - 'keys' = '{}'::jsonb and jsonb_typeof(p_a -> 'keys') = 'array' then
    select coalesce(json_agg(json_build_object('key', c.key, 'value', c.value) order by c.key), '[]'::json)::text into d
      from public.app_config c where c.key = any (array(select jsonb_array_elements_text(p_a -> 'keys')));
  elsif p_f = 'role_permissions' and p_a ?& array['von', 'zahl'] and p_a - 'von' - 'zahl' = '{}'::jsonb then
    select coalesce(json_agg(json_build_object('rolle', r.rolle, 'permission', r.permission) order by r.rolle, r.permission), '[]'::json)::text into d
      from (select q.rolle, q.permission from public.role_permissions q order by q.rolle, q.permission offset (p_a ->> 'von')::int limit least((p_a ->> 'zahl')::int, 1000)) r;
  else
    raise exception 'nur_neues_lesen_1225: % nicht in der Liste', coalesce(p_f, '?') using errcode = '22023';
  end if;
  if d is null then d := 'null'; end if;
  k := pg_catalog.regexp_replace(d, '("gelesen_am"\s*:\s*)"[^"]*"', '\1""', 'g');
  h := pg_catalog.md5(k);
  if h = p_h then
    am := pg_catalog.substring(d, '"gelesen_am"\s*:\s*"([^"]*)"');
    return json_build_object('h', h, 'am', am);
  end if;
  return ('{"h":"' || h || '","d":' || d || '}')::json;
end
$function$;
revoke all on function public.nur_neues_lesen_1225(text, jsonb, text) from public, anon;
grant execute on function public.nur_neues_lesen_1225(text, jsonb, text) to authenticated, service_role;
