-- 20261224016500, retour : chaque fonction reprend son corps d'avant, au caractère. Rejouable, aucune donnée.
do $z1$
declare
  r     record;
  v_fn  constant regprocedure := to_regprocedure('public.planspiel_buero_aktiv_1223()');
  v_def text;
begin
  if v_fn is null then raise exception '20261224016500 : public.planspiel_buero_aktiv_1223() fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224016500' in v_def) = 0 then return; end if;
  for r in select * from (values
    ($a$ LANGUAGE plpgsql
$a$,
     $b$ LANGUAGE sql
$b$),
    ($a$AS $function$#variable_conflict use_column
begin return ( /* 20261224016500 : le texte d'hier, mot pour mot ; le plan est gardé */
  select$a$,
     $b$AS $function$
  select$b$),
    ($a$coalesce(p.aktiv, true))
/* Z1 ende */ );
end;$function$$a$,
     $b$coalesce(p.aktiv, true))
$function$$b$)) x(alt, neu)
  loop
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then raise exception '20261224016500 : public.planspiel_buero_aktiv_1223(), Anker nicht genau einmal, nichts geändert'; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$z1$;

do $z1$
declare
  r     record;
  v_fn  constant regprocedure := to_regprocedure('public.zwilling_schritt_aufgaben(text,integer)');
  v_def text;
begin
  if v_fn is null then raise exception '20261224016500 : public.zwilling_schritt_aufgaben(text,integer) fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224016500' in v_def) = 0 then return; end if;
  for r in select * from (values
    ($a$  v_m text := coalesce(current_setting('josan.schritt_todos_1223', true), '');
  v_ks text[];   -- 20261224016500 : die Abläufe mit Aufgaben ; jede Liste liegt in ihrem eigenen Fach (josan.sa_…), ein Aufruf öffnet nur seines (vorher : alle Listen, 53 mal je Lesung)
begin
$a$,
     $b$  v_m text := coalesce(current_setting('josan.schritt_todos_1223', true), '');
begin
$b$),
    ($a$    v_ks := nullif(substr(v_m, strpos(v_m, '#') + 1), '')::text[];
$a$,
     $b$    v_todos := nullif(substr(v_m, strpos(v_m, '#') + 1), '')::jsonb;
$b$),
    ($a$    if jsonb_typeof(v_todos) = 'object' then
      perform set_config('josan.sa_' || md5(f.k), f.l::text, true) from jsonb_each(v_todos) f(k, l);
      v_ks := array(select jsonb_object_keys(v_todos));
    end if;
    perform set_config('josan.schritt_todos_1223', v_marke || '#' || coalesce(v_ks::text, ''), true);
$a$,
     $b$    perform set_config('josan.schritt_todos_1223', v_marke || '#' || coalesce(v_todos::text, ''), true);
$b$),
    ($a$  if v_ks is null then return; end if;
$a$,
     $b$  if jsonb_typeof(v_todos) is distinct from 'object' then return; end if;
$b$),
    ($a$      from (select m.k from unnest(v_ks) m(k)
     where ($a$,
     $b$      from jsonb_each(v_todos) m(k, l) cross join lateral jsonb_array_elements(m.l) t
     where ($b$),
    ($a$and substr(p_modell, length(m.k) + 1, 1) = '_')) offset 0) m
     cross join lateral jsonb_array_elements(current_setting('josan.sa_' || md5(m.k))::jsonb) t
     where true
$a$,
     $b$and substr(p_modell, length(m.k) + 1, 1) = '_'))
$b$)) x(alt, neu)
  loop
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then raise exception '20261224016500 : public.zwilling_schritt_aufgaben(text,integer), Anker nicht genau einmal, nichts geändert'; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$z1$;
