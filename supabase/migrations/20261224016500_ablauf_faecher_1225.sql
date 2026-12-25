-- =============================================================================
-- 20261224016500 · Z1 (25.12.2026, compte 4, audit du serveur V5, donné par COORD) : UNE CASE PAR ABLAUF, MÊMES RÉPONSES.
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224016400. Aucune clé.
--
-- CONSTAT (production, 25.12., 00:45, lecture n° 24 rejouée) : zwilling_schritt_aufgaben, 53 appels et 20 ms par lecture du Regler ; chaque appel décodait la liste gardée de TOUS les Abläufe
--   (016400 ne faisait gagner que le tri). planspiel_buero_aktiv_1223, « language sql » : replanifiée à chacun de ses 53 appels par ouverture, 7 ms.
-- CORRECTIF : la liste de chaque Ablauf est gardée dans sa propre case, le temps de la transaction ; un appel n'ouvre que la sienne. La seconde : le même texte en plpgsql (la méthode de 20261223624000).
-- CE QUI NE CHANGE PAS : les réponses, au caractère ; droits, signatures, volatilité, SECURITY DEFINER, search_path ; toute écriture de state:koordination fait relire, comme avant.
-- ROLLBACK : supabase/rollback/20261224016500_ablauf_faecher_1225_inverse.sql
-- BANC : src/__tests__/serveur-1224/ablauf-faecher-pglite.test.js
-- =============================================================================

do $z1$
declare
  r     record;
  v_fn  constant regprocedure := to_regprocedure('public.zwilling_schritt_aufgaben(text,integer)');
  v_def text;
begin
  if v_fn is null then raise exception '20261224016500 : public.zwilling_schritt_aufgaben(text,integer) fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224016500' in v_def) > 0 then return; end if;
  for r in select * from (values
    ($a$  v_m text := coalesce(current_setting('josan.schritt_todos_1223', true), '');
begin
$a$,
     $b$  v_m text := coalesce(current_setting('josan.schritt_todos_1223', true), '');
  v_ks text[];   -- 20261224016500 : die Abläufe mit Aufgaben ; jede Liste liegt in ihrem eigenen Fach (josan.sa_…), ein Aufruf öffnet nur seines (vorher : alle Listen, 53 mal je Lesung)
begin
$b$),
    ($a$    v_todos := nullif(substr(v_m, strpos(v_m, '#') + 1), '')::jsonb;
$a$,
     $b$    v_ks := nullif(substr(v_m, strpos(v_m, '#') + 1), '')::text[];
$b$),
    ($a$    perform set_config('josan.schritt_todos_1223', v_marke || '#' || coalesce(v_todos::text, ''), true);
$a$,
     $b$    if jsonb_typeof(v_todos) = 'object' then
      perform set_config('josan.sa_' || md5(f.k), f.l::text, true) from jsonb_each(v_todos) f(k, l);
      v_ks := array(select jsonb_object_keys(v_todos));
    end if;
    perform set_config('josan.schritt_todos_1223', v_marke || '#' || coalesce(v_ks::text, ''), true);
$b$),
    ($a$  if jsonb_typeof(v_todos) is distinct from 'object' then return; end if;
$a$,
     $b$  if v_ks is null then return; end if;
$b$),
    ($a$      from jsonb_each(v_todos) m(k, l) cross join lateral jsonb_array_elements(m.l) t
     where ($a$,
     $b$      from (select m.k from unnest(v_ks) m(k)
     where ($b$),
    ($a$and substr(p_modell, length(m.k) + 1, 1) = '_'))
$a$,
     $b$and substr(p_modell, length(m.k) + 1, 1) = '_')) offset 0) m
     cross join lateral jsonb_array_elements(current_setting('josan.sa_' || md5(m.k))::jsonb) t
     where true
$b$)) x(alt, neu)
  loop
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then raise exception '20261224016500 : public.zwilling_schritt_aufgaben(text,integer), Anker nicht genau einmal, nichts geändert'; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$z1$;

do $z1$
declare
  r     record;
  v_fn  constant regprocedure := to_regprocedure('public.planspiel_buero_aktiv_1223()');
  v_def text;
begin
  if v_fn is null then raise exception '20261224016500 : public.planspiel_buero_aktiv_1223() fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224016500' in v_def) > 0 then return; end if;
  for r in select * from (values
    ($a$ LANGUAGE sql
$a$,
     $b$ LANGUAGE plpgsql
$b$),
    ($a$AS $function$
  select$a$,
     $b$AS $function$#variable_conflict use_column
begin return ( /* 20261224016500 : le texte d'hier, mot pour mot ; le plan est gardé */
  select$b$),
    ($a$coalesce(p.aktiv, true))
$function$$a$,
     $b$coalesce(p.aktiv, true))
/* Z1 ende */ );
end;$function$$b$)) x(alt, neu)
  loop
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then raise exception '20261224016500 : public.planspiel_buero_aktiv_1223(), Anker nicht genau einmal, nichts geändert'; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$z1$;
