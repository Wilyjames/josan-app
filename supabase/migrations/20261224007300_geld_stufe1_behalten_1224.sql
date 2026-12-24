-- =============================================================================
-- 20261224007300 · SRV2 (24.12.2026, compte 4) — LES GESTES D'ARGENT DU CATALOGUE JUGÉS UNE FOIS, PAS À CHAQUE LECTURE DU VERLAUF.
-- ÉCRITE SEULEMENT : COORD la pose. AUCUN VERDICT, AUCUN DROIT NE CHANGE.
--
-- CONSTAT : netz_zwilling_verlauf rend aussi la liste des gestes que le moteur garde bas à cause de l'argent. Elle était rejugée en entier à chaque lecture
--   (490 sujets) : près de la moitié du temps quand le Netz est petit, comme en production.
-- CORRECTIF : la liste est gardée dans la mémoire du juge (netz_schutz_urteile_1223, 20261223636000), avec l'empreinte de tout ce dont elle dépend :
--   Abläufe, classes, réglages, clés, et le texte des fonctions qui jugent. Une seule chose change : elle est rejugée. Elle est gardée sans pseudonyme ;
--   le sel, neuf à chaque lecture, s'applique après, comme hier. Le jugement lui-même est le même texte de programme.
-- GARDE : la migration s'arrête si un repère manque dans le corps en place. Rejouable. Le réglage des numéros de pas (jumeau_nr_filter_setzen) reste.
-- INVERSE : supabase/rollback/20261224007300_geld_stufe1_behalten_1224_inverse.sql
-- BANC : src/__tests__/audit-serveur-1224/geld-stufe1-behalten-pglite.test.js
-- =============================================================================
do $do$
declare
  v_oid oid := to_regprocedure('public.netz_geld_stufe1_verlauf(text)'); v_def text; v_n int; r record;
  c_weit constant text := '([1-9]|[1-3][0-9]|40)'; v_weit boolean;   -- jumeau_nr_filter_setzen(true) écrit ce filtre à la place de [1-8] : la forme en place est gardée
begin
  if v_oid is null then raise notice '20261224007300 : netz_geld_stufe1_verlauf fehlt, nichts zu tun'; return; end if;
  v_def := replace(pg_get_functiondef(v_oid), E'\r', '');
  if position('20261224007300' in v_def) >  0 then return; end if;
  v_weit := position('^' || c_weit || '$' in v_def) > 0;
  for r in select * from (values
    (1, $q$ SET search_path TO ''
AS $function$
begin
  if public.netz_geld_stufe1_an() and public.netz_kunde_stufe3_an() then$q$,
     $q$ SET search_path TO ''
AS $function$
declare
  v_ab text;   -- 20261224007300 : l'état dont dépend le jugement
  v_g jsonb;   -- 20261224007300 : le jugement gardé, sans sel
begin
  if public.netz_geld_stufe1_an() and public.netz_kunde_stufe3_an() then$q$),
    (2, $q$    return jsonb_build_object('geld_stufe1', jsonb_build_object('an', true, 'kunde_frei', true, 'geld', case when left(public.netz_schutz_cache(false), 1) <> 't' then '[]'::jsonb else coalesce((   -- lot T14
      select jsonb_agg(k.art || ':' || case when k.art = 'signal' and k.element ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(k.element, p_salz) else k.element end order by k.art, k.element)   -- lot T14
        from public.netz_schutz_klassen k where coalesce(current_setting('josan.nsk_' || md5(k.art || ':' || k.element), true), '') = 'geld'), '[]'::jsonb) end,   -- lot T14 · W2 1206 : la virgule pour kunde_geld (hier : « end)); »)
      'kunde_geld', coalesce((select jsonb_agg(x.k order by x.k) from (   -- W2 1206 : les gestes « kunde » que le moteur garde ≤ 1 sous la clé (netz_kunde_stufe3_geld : classe, mot d'argent, facturation, étape d'un Ablauf « paie »), pour que le jumeau soit aussi strict que lui
        select case when n.nr is null then 'ablauf:' || a.id else 'schritt:' || a.id || '#' || n.nr::text end k   -- W2 1206
          from public.tagesbericht_ablaeufe a   -- W2 1206
         cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n   -- W2 1206
         where a.archiviert_am is null and public.netz_motor_schutz(a.id, n.nr, null) = 'kunde' and public.netz_kunde_stufe3_geld(a.id, n.nr, null, 'kunde')   -- W2 1206
        union all   -- W2 1206
        select 'signal:' || case when k.element ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(k.element, p_salz) else k.element end   -- W2 1206
          from public.netz_schutz_klassen k   -- W2 1206
         where k.art = 'signal' and public.netz_motor_schutz(null, null, k.element) = 'kunde' and public.netz_kunde_stufe3_geld(null, null, k.element, 'kunde')) x), '[]'::jsonb)));   -- W2 1206
$q$,
     $q$    -- 20261224007300 : ce jugement ne dépend que du catalogue, de ses classes, des réglages et de ces fonctions ; tant que rien n'en change, celui de la
    --   lecture précédente est repris. Gardé SANS sel : le pseudonyme se pose à chaque lecture, plus bas.
    v_ab := md5(public.netz_schutz_abdruck_1223() || (select string_agg(p.xmin::text || p.ctid::text, ',' order by p.oid) from pg_catalog.pg_proc p
      where p.pronamespace = 'public'::regnamespace and p.proname = any (array['netz_geld_stufe1_verlauf', 'netz_kunde_stufe3_geld', 'netz_kunde_stufe3_tx', 'netz_kunde_stufe3_an',
                                                                               'netz_kunde_stufe3_geldwort', 'netz_kunde_stufe3_rechnungswort']::name[])));
    select m.urteil::jsonb into v_g from public.netz_schutz_urteile_1223 m where m.schluessel = 'geld_stufe1_1224' and m.abdruck = v_ab;
    if v_g is null then
      v_g := jsonb_build_object(
        'geld', case when left(public.netz_schutz_cache(false), 1) <> 't' then '[]'::jsonb else coalesce((   -- lot T14
          select jsonb_agg(jsonb_build_array(k.art, k.element) order by k.art, k.element)
            from public.netz_schutz_klassen k where coalesce(current_setting('josan.nsk_' || md5(k.art || ':' || k.element), true), '') = 'geld'), '[]'::jsonb) end,   -- lot T14
        -- W2 1206 : les gestes « kunde » que le moteur garde ≤ 1 sous la clé (netz_kunde_stufe3_geld), pour que le jumeau soit aussi strict que lui
        'kunde', coalesce((select jsonb_agg(jsonb_build_array(x.art, x.e)) from (
          select case when n.nr is null then 'ablauf' else 'schritt' end art, case when n.nr is null then a.id else a.id || '#' || n.nr::text end e   -- W2 1206
            from public.tagesbericht_ablaeufe a   -- W2 1206
           cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n   -- W2 1206
           where a.archiviert_am is null and public.netz_motor_schutz(a.id, n.nr, null) = 'kunde' and public.netz_kunde_stufe3_geld(a.id, n.nr, null, 'kunde')   -- W2 1206
          union all   -- W2 1206
          select 'signal', k.element   -- W2 1206
            from public.netz_schutz_klassen k   -- W2 1206
           where k.art = 'signal' and public.netz_motor_schutz(null, null, k.element) = 'kunde' and public.netz_kunde_stufe3_geld(null, null, k.element, 'kunde')) x), '[]'::jsonb));   -- W2 1206
      perform public.netz_schutz_merken_1223('geld_stufe1_1224', v_ab, v_g::text);
    end if;
    return jsonb_build_object('geld_stufe1', jsonb_build_object('an', true, 'kunde_frei', true,
      'geld', coalesce((select jsonb_agg((z.v ->> 0) || ':' || case when z.v ->> 0 = 'signal' and z.v ->> 1 ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(z.v ->> 1, p_salz) else z.v ->> 1 end order by z.o)
                          from jsonb_array_elements(v_g -> 'geld') with ordinality z(v, o)), '[]'::jsonb),
      'kunde_geld', coalesce((select jsonb_agg(x.k order by x.k) from (
        select (z.v ->> 0) || ':' || case when z.v ->> 0 = 'signal' and z.v ->> 1 ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(z.v ->> 1, p_salz) else z.v ->> 1 end k
          from jsonb_array_elements(v_g -> 'kunde') z(v)) x), '[]'::jsonb)));
$q$)
  ) x(nr, alt, neu) order by nr loop
    if v_weit then r.alt := replace(r.alt, '^[1-8]$', '^' || c_weit || '$'); r.neu := replace(r.neu, '^[1-8]$', '^' || c_weit || '$'); end if;
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise exception '20261224007300 : Stelle % steht % mal in netz_geld_stufe1_verlauf, erwartet 1 : nichts geändert', r.nr, v_n; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$do$;
