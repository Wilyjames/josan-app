-- 20261224016400, retour : chaque fonction reprend son corps d'avant, au caractère ; la fonction neuve part. Rejouable, aucune donnée.
do $z1$
declare
  r     record;
  v_fn  constant regprocedure := to_regprocedure('public.abwesenheit_stempel_1222()');
  v_def text;
begin
  if v_fn is null then raise exception '20261224016400 : public.abwesenheit_stempel_1222() fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224016400' in v_def) = 0 then return; end if;
  for r in select * from (values
    ($a$  statement_timestamp()::text || '|' || coalesce(auth.uid()::text, '') || '|'   -- 20261224016400 : derselbe Stempel, ohne Abfrage gerechnet
    || (pg_stat_get_xact_tuples_inserted('public.app_config'::regclass) + pg_stat_get_xact_tuples_updated('public.app_config'::regclass) + pg_stat_get_xact_tuples_deleted('public.app_config'::regclass))::text || ',' || (pg_stat_get_xact_tuples_inserted('public.app_state'::regclass) + pg_stat_get_xact_tuples_updated('public.app_state'::regclass) + pg_stat_get_xact_tuples_deleted('public.app_state'::regclass))::text || ',' || (pg_stat_get_xact_tuples_inserted('public.profiles'::regclass) + pg_stat_get_xact_tuples_updated('public.profiles'::regclass) + pg_stat_get_xact_tuples_deleted('public.profiles'::regclass))::text || ',' || (pg_stat_get_xact_tuples_inserted('public.mitarbeiter'::regclass) + pg_stat_get_xact_tuples_updated('public.mitarbeiter'::regclass) + pg_stat_get_xact_tuples_deleted('public.mitarbeiter'::regclass))::text$a$,
     $b$  select statement_timestamp()::text || '|' || coalesce(auth.uid()::text, '') || '|' || (
    select string_agg(coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t) + pg_catalog.pg_stat_get_xact_tuples_updated(t) + pg_catalog.pg_stat_get_xact_tuples_deleted(t), 0)::text, ',' order by o)
      from unnest(array[to_regclass('public.app_config'), to_regclass('public.app_state'), to_regclass('public.profiles'), to_regclass('public.mitarbeiter')]) with ordinality u(t, o))$b$)) x(alt, neu)
  loop
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then raise exception '20261224016400 : public.abwesenheit_stempel_1222(), Anker nicht genau einmal, nichts geändert'; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$z1$;

do $z1$
declare
  r     record;
  v_fn  constant regprocedure := to_regprocedure('public.zwilling_schirm_auftraege_gruppen()');
  v_def text;
begin
  if v_fn is null then raise exception '20261224016400 : public.zwilling_schirm_auftraege_gruppen() fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224016400' in v_def) = 0 then return; end if;
  for r in select * from (values
    ($a$       where a.status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'faellig', 'fehler')
         and coalesce(a.ablauf, '') <> all (array(select l.x from (select distinct coalesce(b.ablauf, '') x from public.zwilling_auftraege b   -- 20261224016400 : je Ablauf einmal gefragt, nicht je Auftrag
           where b.status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'faellig', 'fehler') offset 0) l where public.zwilling_schirm_lohn(l.x)))),
$a$,
     $b$       where a.status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'faellig', 'fehler') and not public.zwilling_schirm_lohn(a.ablauf)),
$b$)) x(alt, neu)
  loop
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then raise exception '20261224016400 : public.zwilling_schirm_auftraege_gruppen(), Anker nicht genau einmal, nichts geändert'; end if;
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
  if v_fn is null then raise exception '20261224016400 : public.zwilling_schritt_aufgaben(text,integer) fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224016400' in v_def) = 0 then return; end if;
  for r in select * from (values
    ($a$-- 20261224016400 : nach Ablauf abgelegt ; jeder Aufruf sieht nur noch die Aufgaben seines Ablaufs an, nicht alle
      select coalesce(jsonb_object_agg(g.k, g.l), '{}'::jsonb) into v_todos from (
        select split_part(e.t ->> 'id', ':', 3) k, jsonb_agg(jsonb_build_object('id', e.t -> 'id', 'createdAt', e.t -> 'createdAt', 'status', e.t -> 'status', 'erledigtAm', e.t -> 'erledigtAm', 'o', e.o) order by e.o) l
          from jsonb_array_elements(v_todos) with ordinality e(t, o)
         where jsonb_typeof(e.t) = 'object' and coalesce(e.t ->> 'id', '') like 'kette:funktion\_folge:%' group by 1) g;$a$,
     $b$select coalesce(jsonb_agg(jsonb_build_object('id', e.t -> 'id', 'createdAt', e.t -> 'createdAt', 'status', e.t -> 'status', 'erledigtAm', e.t -> 'erledigtAm') order by e.o), '[]'::jsonb)
        into v_todos from jsonb_array_elements(v_todos) with ordinality e(t, o)
       where jsonb_typeof(e.t) = 'object' and coalesce(e.t ->> 'id', '') like 'kette:funktion\_folge:%';$b$),
    ($a$  if jsonb_typeof(v_todos) is distinct from 'object' then return; end if;
$a$,
     $b$  if jsonb_typeof(v_todos) is distinct from 'array' then return; end if;
$b$),
    ($a$      from jsonb_each(v_todos) m(k, l) cross join lateral jsonb_array_elements(m.l) t
     where (p_modell !~ '^[A-Za-z0-9_]+$' or m.k like p_modell   -- « _ » ist in LIKE ein Platzhalter : die Vorauswahl lässt alles durch, was die Regel unten annehmen kann
            or (length(m.k) < length(p_modell) and m.k like left(p_modell, length(m.k)) and substr(p_modell, length(m.k) + 1, 1) = '_'))
$a$,
     $b$      from jsonb_array_elements(v_todos) t
     where jsonb_typeof(t) = 'object'
$b$),
    ($a$       and (t ->> 'createdAt')::timestamptz >= now() - make_interval(days => p_tage)
     order by (t ->> 'o')::int;$a$,
     $b$       and (t ->> 'createdAt')::timestamptz >= now() - make_interval(days => p_tage);$b$)) x(alt, neu)
  loop
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then raise exception '20261224016400 : public.zwilling_schritt_aufgaben(text,integer), Anker nicht genau einmal, nichts geändert'; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$z1$;

do $z1$
declare
  r     record;
  v_fn  constant regprocedure := to_regprocedure('public.planspiel_lese_sicht_1223(text[],text[])');
  v_def text;
begin
  if v_fn is null then raise exception '20261224016400 : public.planspiel_lese_sicht_1223(text[],text[]) fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224016400' in v_def) = 0 then return; end if;
  for r in select * from (values
    ($a$  v_da  jsonb := '{}'::jsonb;
  v_alle jsonb;   -- 20261224016400 : das erste Wort für alle Tabellen in einem Gang (vorher ein Aufruf je Tabelle, jeder mit derselben Rechtefrage)
begin
$a$,
     $b$  v_da  jsonb := '{}'::jsonb;
begin
$b$),
    ($a$  v_alle := public.planspiel_zeilen_vergleich_alle_1225(p_tabellen);
  foreach v_t in array coalesce(p_tabellen, '{}'::text[]) loop
$a$,
     $b$  foreach v_t in array coalesce(p_tabellen, '{}'::text[]) loop
$b$),
    ($a$    v_wort := v_alle ->> v_t;$a$,
     $b$    v_wort := public.planspiel_zeilen_vergleich_1223(v_t, 0);$b$)) x(alt, neu)
  loop
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then raise exception '20261224016400 : public.planspiel_lese_sicht_1223(text[],text[]), Anker nicht genau einmal, nichts geändert'; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$z1$;

do $z1$
declare
  r     record;
  v_fn  constant regprocedure := to_regprocedure('public.planspiel_zeilen_vergleich_1223(text,integer)');
  v_def text;
begin
  if v_fn is null then raise exception '20261224016400 : public.planspiel_zeilen_vergleich_1223(text,integer) fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224016400' in v_def) = 0 then return; end if;
  for r in select * from (values
    ($a$limit %s) x', p_tabelle, case when coalesce(p_sichtbar, 0) = 0 then 1 else 2001 end) into v_da;   -- 20261224016400 : « leer oder zu ? » braucht eine Zeile, nicht 2 001$a$,
     $b$limit 2001) x', p_tabelle) into v_da;$b$)) x(alt, neu)
  loop
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then raise exception '20261224016400 : public.planspiel_zeilen_vergleich_1223(text,integer), Anker nicht genau einmal, nichts geändert'; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$z1$;

do $z1$
declare
  r     record;
  v_fn  constant regprocedure := to_regprocedure('public.zwilling_hp_konten(text)');
  v_def text;
begin
  if v_fn is null then raise exception '20261224016400 : public.zwilling_hp_konten(text) fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224016400' in v_def) = 0 then return; end if;
  for r in select * from (values
    ($a$AS $function$#variable_conflict use_column
declare   -- 20261224016400 : die Träger eines Profils, je Anweisung einmal gerechnet (161 Aufrufe je « Mein Zwilling », 15 Profile) ; ändert sich ein Konto oder ein Träger, gilt der Merker nicht mehr
  v_st  text := statement_timestamp()::text || '|' || (pg_stat_get_xact_tuples_inserted('public.profiles'::regclass) + pg_stat_get_xact_tuples_updated('public.profiles'::regclass) + pg_stat_get_xact_tuples_deleted('public.profiles'::regclass)
    + pg_stat_get_xact_tuples_inserted('public.zwilling_profil_traeger'::regclass) + pg_stat_get_xact_tuples_updated('public.zwilling_profil_traeger'::regclass) + pg_stat_get_xact_tuples_deleted('public.zwilling_profil_traeger'::regclass))::text;
  v_m   text := coalesce(current_setting('josan.hp_konten_1225', true), '');
  v_map jsonb := '{}'::jsonb;
  v_aus uuid[];
begin
  if split_part(v_m, '#', 1) = v_st then
    v_map := substr(v_m, strpos(v_m, '#') + 1)::jsonb;
    if v_map ? p_profil then return (v_map ->> p_profil)::uuid[]; end if;
  end if;
  v_aus := ($a$,
     $b$AS $function$#variable_conflict use_column
begin return ($b$),
    ($a$/* SRV2 ende */ );
  if p_profil = any (public.zwilling_buero_profile()) then
    perform set_config('josan.hp_konten_1225', v_st || '#' || (v_map || jsonb_build_object(p_profil, v_aus::text))::text, true);
  end if;
  return v_aus;
end;$a$,
     $b$/* SRV2 ende */ );
end;$b$)) x(alt, neu)
  loop
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then raise exception '20261224016400 : public.zwilling_hp_konten(text), Anker nicht genau einmal, nichts geändert'; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$z1$;

drop function if exists public.planspiel_zeilen_vergleich_alle_1225(text[]);
