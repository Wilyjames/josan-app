-- =============================================================================
-- 20261223659100 · PLANSPIEL, ALLES LESEN : die vier Schlüssel (gehört zu 20261223149100, dieselbe Karte, dasselbe Recht)
-- Die Nummer liegt NACH 20261223621000, weil jene app_state_lesbar neu schreibt : davor ginge diese Stelle verloren.
-- state:fuhrpark, state:material, state:unterkunft_probleme, state:fuelwk : kein Lohn, keine Gesundheit, kein Abwesenheitsgrund.
-- app_state_lesbar beantwortet auch manche SCHREIBfrage : darum gehen die vier nur auf einem Leseweg auf (GET, kv_tabellen_lesen, planspiel_lese_sicht_1223),
-- und nur für eine Anfrage des Planspiels. Jede andere Anfrage kostet einen Textvergleich und bekommt die Antwort von gestern.
-- DAZU die Maske « Kraftstoff-Beträge » der Einsatzleitung (20261111422100, P023-D1) : auf dem Leseweg des Planspiels fällt sie (« Kosten und Ergebnisse gehören dazu ») ;
--   in der App und auf jedem Schreibweg bleibt sie, wie sie ist.
-- UMKEHR : supabase/rollback/20261223659100_planspiel_alles_lesen_schluessel_1223_inverse.sql . Wiederholbar.
-- =============================================================================
-- eine Anfrage, die nur lesen kann : GET, oder eine der lesenden Türen
create or replace function public.planspiel_leseweg()
returns boolean language sql stable set search_path = ''
as $f$
  select coalesce(current_setting('request.method', true), '') in ('GET', 'HEAD')
      or coalesce(current_setting('request.path', true), '') in ('/rpc/kv_tabellen_lesen', '/rpc/kv_tabellen_lesen_versioniert', '/rpc/app_state_eigen_lesen', '/rpc/app_state_eigen_viele_lesen', '/rpc/planspiel_lese_sicht_1223')
$f$;
revoke all on function public.planspiel_leseweg() from public, anon, authenticated;

-- vier Schlüssel ohne Lohn, Gesundheit und Abwesenheitsgründe, nur auf einem Leseweg
create or replace function public.planspiel_liest_schluessel(p_key text)
returns boolean language plpgsql stable security definer set search_path = ''
as $f$
begin
  if strpos(coalesce(current_setting('request.headers', true), ''), 'josan-planspiel') = 0 then return false; end if;
  if p_key is null or p_key <> all (array['state:fuhrpark', 'state:material', 'state:unterkunft_probleme', 'state:fuelwk']) then return false; end if;
  if not public.planspiel_leseweg() then return false; end if;
  return public.planspiel_alles_lesen();
end
$f$;
revoke all on function public.planspiel_liest_schluessel(text) from public, anon, authenticated;

do $do$
declare d text := pg_catalog.pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure); a text := $a$begin return ( /* SRV2 20261223621000$a$; b text := $a$begin if public.planspiel_liest_schluessel(p_key) /* 659100 */ then return true; end if; return ( /* SRV2 20261223621000$a$;
begin
  if position('/* 659100 */' in d) > 0 then return; end if;
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'Planspiel alles lesen : app_state_lesbar steht nicht wie erwartet ; nichts geändert'; end if;
  execute replace(d, a, b);
end
$do$;

do $do$
declare d text := pg_catalog.pg_get_functiondef('public.kraftstoff_geld_einsatzleitung_maske_an()'::regprocedure); a text := $a$and public.app_state_drole() is not distinct from 'einsatzleiter'$a$; b text := $a$and public.app_state_drole() is not distinct from 'einsatzleiter' and not (public.planspiel_leseweg() and public.planspiel_alles_lesen()) /* 659100 */$a$;
begin
  if position('/* 659100 */' in d) > 0 then return; end if;
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'Planspiel alles lesen : die Maske der Kraftstoff-Beträge steht nicht wie erwartet ; nichts geändert'; end if;
  execute replace(d, a, b);
end
$do$;
