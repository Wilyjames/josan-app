-- =============================================================================
-- 20261224016400 · Z1 (25.12.2026, compte 4, audit du serveur V5, donné par COORD) : CE QUI SE RÉPÈTE N'EST CALCULÉ QU'UNE FOIS, MÊMES RÉPONSES.
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224015800. Aucune clé.
--
-- CONSTAT (production, 25.12., 00:20, lecture n° 24, fonction par fonction) :
--   ① zwilling_hp_konten : 161 appels par « Mein Zwilling » pour 15 profils, 25 ms ; 45 appels par lecture du Regler et du catalogue.
--   ② planspiel_lese_sicht_1223, à chaque ouverture de la Ville : 202 appels de la même question de droit, et jusqu'à 2 001 lignes lues pour savoir si une table est vide.
--   ③ zwilling_schritt_aufgaben : 53 fois toutes les tâches relues pour n'en garder que celles d'un Ablauf, 18 ms par lecture du Regler.
--   ④ zwilling_schirm_lohn : une fois par ordre (369) au lieu d'une fois par Ablauf. ⑤ abwesenheit_stempel_1222 : 86 petites requêtes pour écrire le même repère.
-- CORRECTIF : ① la réponse de chaque profil est gardée le temps de l'instruction (la méthode de 20261222125300) ; elle ne vaut plus dès qu'un compte ou un Träger est écrit.
--   ② les premiers mots de toutes les tables en un appel, une ligne lue par table. ③ les tâches rangées par Ablauf. ④ une question par Ablauf. ⑤ le même texte, sans requête.
-- CE QUI NE CHANGE PAS : les réponses, au caractère ; droits, signatures, volatilité, SECURITY DEFINER, search_path. La fonction neuve de ② dit ce que planspiel_zeilen_vergleich_1223 dit déjà,
--   au même compte actif du bureau, et rien d'autre : un mot par table, aucun nombre.
-- ROLLBACK : supabase/rollback/20261224016400_einmal_rechnen_1225_inverse.sql
-- BANC : src/__tests__/serveur-1224/einmal-rechnen-pglite.test.js
-- =============================================================================
create or replace function public.planspiel_zeilen_vergleich_alle_1225(p_tabellen text[])
returns jsonb language plpgsql stable security definer set search_path to '' as $f$
declare
  t     text;
  c     record;
  v_da  integer;
  v_aus jsonb := '{}'::jsonb;
begin
  if not public.planspiel_buero_aktiv_1223() then return null; end if;
  if cardinality(p_tabellen) > 200 then raise exception 'Zu viele Tabellen' using errcode = '22023'; end if;
  foreach t in array coalesce(p_tabellen, '{}'::text[]) loop
    continue when t is null or v_aus ? t;
    if t !~ '^[a-z][a-z0-9_]{0,62}$' then v_aus := v_aus || jsonb_build_object(t, 'unbekannt'); continue; end if;
    select k.oid, k.relkind, pg_catalog.has_table_privilege('authenticated', k.oid, 'SELECT') darf into c from pg_catalog.pg_class k where k.relnamespace = 'public'::regnamespace and k.relname = t;
    if c.oid is null or c.relkind not in ('r', 'p') then v_aus := v_aus || jsonb_build_object(t, 'unbekannt'); continue; end if;
    if not c.darf then v_aus := v_aus || jsonb_build_object(t, 'tuer'); continue; end if;
    -- ohne eine einzige Seite ist die Tabelle leer ; sonst entscheidet eine Zeile
    if c.relkind = 'r' and pg_catalog.pg_relation_size(c.oid) = 0 then v_da := 0;
    else execute pg_catalog.format('select count(*)::int from (select 1 from public.%I limit 1) x', t) into v_da; end if;
    v_aus := v_aus || jsonb_build_object(t, case when v_da = 0 then 'leer' else 'zu' end);
  end loop;
  return v_aus;
end $f$;
revoke all on function public.planspiel_zeilen_vergleich_alle_1225(text[]) from public, anon;
grant execute on function public.planspiel_zeilen_vergleich_alle_1225(text[]) to authenticated;

do $z1$
declare
  r     record;
  v_fn  constant regprocedure := to_regprocedure('public.zwilling_hp_konten(text)');
  v_def text;
begin
  if v_fn is null then raise exception '20261224016400 : public.zwilling_hp_konten(text) fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224016400' in v_def) > 0 then return; end if;
  for r in select * from (values
    ($a$AS $function$#variable_conflict use_column
begin return ($a$,
     $b$AS $function$#variable_conflict use_column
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
  v_aus := ($b$),
    ($a$/* SRV2 ende */ );
end;$a$,
     $b$/* SRV2 ende */ );
  if p_profil = any (public.zwilling_buero_profile()) then
    perform set_config('josan.hp_konten_1225', v_st || '#' || (v_map || jsonb_build_object(p_profil, v_aus::text))::text, true);
  end if;
  return v_aus;
end;$b$)) x(alt, neu)
  loop
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then raise exception '20261224016400 : public.zwilling_hp_konten(text), Anker nicht genau einmal, nichts geändert'; end if;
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
  if position('20261224016400' in v_def) > 0 then return; end if;
  for r in select * from (values
    ($a$limit 2001) x', p_tabelle) into v_da;$a$,
     $b$limit %s) x', p_tabelle, case when coalesce(p_sichtbar, 0) = 0 then 1 else 2001 end) into v_da;   -- 20261224016400 : « leer oder zu ? » braucht eine Zeile, nicht 2 001$b$)) x(alt, neu)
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
  v_fn  constant regprocedure := to_regprocedure('public.planspiel_lese_sicht_1223(text[],text[])');
  v_def text;
begin
  if v_fn is null then raise exception '20261224016400 : public.planspiel_lese_sicht_1223(text[],text[]) fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224016400' in v_def) > 0 then return; end if;
  for r in select * from (values
    ($a$  v_da  jsonb := '{}'::jsonb;
begin
$a$,
     $b$  v_da  jsonb := '{}'::jsonb;
  v_alle jsonb;   -- 20261224016400 : das erste Wort für alle Tabellen in einem Gang (vorher ein Aufruf je Tabelle, jeder mit derselben Rechtefrage)
begin
$b$),
    ($a$  foreach v_t in array coalesce(p_tabellen, '{}'::text[]) loop
$a$,
     $b$  v_alle := public.planspiel_zeilen_vergleich_alle_1225(p_tabellen);
  foreach v_t in array coalesce(p_tabellen, '{}'::text[]) loop
$b$),
    ($a$    v_wort := public.planspiel_zeilen_vergleich_1223(v_t, 0);$a$,
     $b$    v_wort := v_alle ->> v_t;$b$)) x(alt, neu)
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
  v_fn  constant regprocedure := to_regprocedure('public.zwilling_schritt_aufgaben(text,integer)');
  v_def text;
begin
  if v_fn is null then raise exception '20261224016400 : public.zwilling_schritt_aufgaben(text,integer) fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224016400' in v_def) > 0 then return; end if;
  for r in select * from (values
    ($a$select coalesce(jsonb_agg(jsonb_build_object('id', e.t -> 'id', 'createdAt', e.t -> 'createdAt', 'status', e.t -> 'status', 'erledigtAm', e.t -> 'erledigtAm') order by e.o), '[]'::jsonb)
        into v_todos from jsonb_array_elements(v_todos) with ordinality e(t, o)
       where jsonb_typeof(e.t) = 'object' and coalesce(e.t ->> 'id', '') like 'kette:funktion\_folge:%';$a$,
     $b$-- 20261224016400 : nach Ablauf abgelegt ; jeder Aufruf sieht nur noch die Aufgaben seines Ablaufs an, nicht alle
      select coalesce(jsonb_object_agg(g.k, g.l), '{}'::jsonb) into v_todos from (
        select split_part(e.t ->> 'id', ':', 3) k, jsonb_agg(jsonb_build_object('id', e.t -> 'id', 'createdAt', e.t -> 'createdAt', 'status', e.t -> 'status', 'erledigtAm', e.t -> 'erledigtAm', 'o', e.o) order by e.o) l
          from jsonb_array_elements(v_todos) with ordinality e(t, o)
         where jsonb_typeof(e.t) = 'object' and coalesce(e.t ->> 'id', '') like 'kette:funktion\_folge:%' group by 1) g;$b$),
    ($a$  if jsonb_typeof(v_todos) is distinct from 'array' then return; end if;
$a$,
     $b$  if jsonb_typeof(v_todos) is distinct from 'object' then return; end if;
$b$),
    ($a$      from jsonb_array_elements(v_todos) t
     where jsonb_typeof(t) = 'object'
$a$,
     $b$      from jsonb_each(v_todos) m(k, l) cross join lateral jsonb_array_elements(m.l) t
     where (p_modell !~ '^[A-Za-z0-9_]+$' or m.k like p_modell   -- « _ » ist in LIKE ein Platzhalter : die Vorauswahl lässt alles durch, was die Regel unten annehmen kann
            or (length(m.k) < length(p_modell) and m.k like left(p_modell, length(m.k)) and substr(p_modell, length(m.k) + 1, 1) = '_'))
$b$),
    ($a$       and (t ->> 'createdAt')::timestamptz >= now() - make_interval(days => p_tage);$a$,
     $b$       and (t ->> 'createdAt')::timestamptz >= now() - make_interval(days => p_tage)
     order by (t ->> 'o')::int;$b$)) x(alt, neu)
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
  v_fn  constant regprocedure := to_regprocedure('public.zwilling_schirm_auftraege_gruppen()');
  v_def text;
begin
  if v_fn is null then raise exception '20261224016400 : public.zwilling_schirm_auftraege_gruppen() fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224016400' in v_def) > 0 then return; end if;
  for r in select * from (values
    ($a$       where a.status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'faellig', 'fehler') and not public.zwilling_schirm_lohn(a.ablauf)),
$a$,
     $b$       where a.status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'faellig', 'fehler')
         and coalesce(a.ablauf, '') <> all (array(select l.x from (select distinct coalesce(b.ablauf, '') x from public.zwilling_auftraege b   -- 20261224016400 : je Ablauf einmal gefragt, nicht je Auftrag
           where b.status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'faellig', 'fehler') offset 0) l where public.zwilling_schirm_lohn(l.x)))),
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
  v_fn  constant regprocedure := to_regprocedure('public.abwesenheit_stempel_1222()');
  v_def text;
begin
  if v_fn is null then raise exception '20261224016400 : public.abwesenheit_stempel_1222() fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position('20261224016400' in v_def) > 0 then return; end if;
  for r in select * from (values
    ($a$  select statement_timestamp()::text || '|' || coalesce(auth.uid()::text, '') || '|' || (
    select string_agg(coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t) + pg_catalog.pg_stat_get_xact_tuples_updated(t) + pg_catalog.pg_stat_get_xact_tuples_deleted(t), 0)::text, ',' order by o)
      from unnest(array[to_regclass('public.app_config'), to_regclass('public.app_state'), to_regclass('public.profiles'), to_regclass('public.mitarbeiter')]) with ordinality u(t, o))$a$,
     $b$  statement_timestamp()::text || '|' || coalesce(auth.uid()::text, '') || '|'   -- 20261224016400 : derselbe Stempel, ohne Abfrage gerechnet
    || (pg_stat_get_xact_tuples_inserted('public.app_config'::regclass) + pg_stat_get_xact_tuples_updated('public.app_config'::regclass) + pg_stat_get_xact_tuples_deleted('public.app_config'::regclass))::text || ',' || (pg_stat_get_xact_tuples_inserted('public.app_state'::regclass) + pg_stat_get_xact_tuples_updated('public.app_state'::regclass) + pg_stat_get_xact_tuples_deleted('public.app_state'::regclass))::text || ',' || (pg_stat_get_xact_tuples_inserted('public.profiles'::regclass) + pg_stat_get_xact_tuples_updated('public.profiles'::regclass) + pg_stat_get_xact_tuples_deleted('public.profiles'::regclass))::text || ',' || (pg_stat_get_xact_tuples_inserted('public.mitarbeiter'::regclass) + pg_stat_get_xact_tuples_updated('public.mitarbeiter'::regclass) + pg_stat_get_xact_tuples_deleted('public.mitarbeiter'::regclass))::text$b$)) x(alt, neu)
  loop
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then raise exception '20261224016400 : public.abwesenheit_stempel_1222(), Anker nicht genau einmal, nichts geändert'; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$z1$;
