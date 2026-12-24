-- =============================================================================
-- 20261224013400 · Z1 (24.12.2026, compte 4, audit du serveur V5) : « QUE VOIT CE COMPTE ? » — LE MOT « TEIL » SANS CALCULER LA PART.
-- ÉCRITE SEULEMENT : COORD la pose, sans ordre imposé. Aucune clé.
--
-- CONSTAT (production, 24.12., lecture n° 19) : planspiel_lese_sicht_1223 rend un mot par clé (offen, teil, zu, leer). Pour une clé dont le compte n'a
--   qu'une part, elle calculait toute la part, puis la jetait : state:fuelreq 186 ms, app:stammdaten 55 à 76, state:antraege 30 ; Einsatzleitung et
--   Fuhrpark attendaient 326 à 332 ms, la GF 40.
-- CORRECTIF : app_state_eigen_da_1224 dit « oui, une part » par les mêmes portes que app_state_eigen_lesen (spec, part du compte, droit lesen_mit, ligne,
--   valeur lisible), sans la découper. Une clé à « projektor » (sa part peut être vide) et tout cas douteux passent par la porte, comme avant.
-- CE QUI NE CHANGE PAS : les mots ; app_state_eigen_lesen et kv_tabellen_lesen ; droits, signatures.
-- ROLLBACK : supabase/rollback/20261224013400_lese_sicht_teil_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/lese-sicht-teil-pglite.test.js
-- =============================================================================
create or replace function public.app_state_eigen_da_1224(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $da$
declare
  v_spec jsonb;
begin
  -- vrai : app_state_eigen_lesen(p_key) rend une valeur. Faux : pas sûr, demander à la porte.
  if auth.uid() is null or public.app_state_lesbar(p_key) then return false; end if;
  v_spec := public.app_state_eigen_spec_von(public.app_state_grundschluessel(p_key));
  if v_spec is null then return false; end if;
  v_spec := public.app_state_eigen_spec_fuer(v_spec);
  if v_spec is null or v_spec = '{}'::jsonb or v_spec ? 'projektor' then return false; end if;
  if v_spec ? 'lesen_mit' and not public.app_state_lese_recht(v_spec ->> 'lesen_mit') then return false; end if;
  return coalesce((select a.value is not null and pg_input_is_valid(a.value, 'jsonb') from public.app_state a where a.key = p_key), false);
exception when others then return false;
end
$da$;
revoke all on function public.app_state_eigen_da_1224(text) from public, anon;
grant execute on function public.app_state_eigen_da_1224(text) to authenticated;

do $z1$
declare
  v_fn  constant regprocedure := to_regprocedure('public.planspiel_lese_sicht_1223(text[],text[])');
  v_def text := pg_get_functiondef(v_fn);
  v_alt constant text := $a$    p_schluessel := array(select distinct k from unnest(p_schluessel) k where k is not null and k <> all (v_offen));
$a$;
  v_neu constant text := $b$    p_schluessel := array(select distinct k from unnest(p_schluessel) k where k is not null and k <> all (v_offen));
    -- 20261224013400 : « teil » ohne die Teile zu rechnen, wo die Tür sicher etwas zurückgibt ; der Rest geht wie bisher durch die Tür
    select coalesce(array_agg(k), '{}') into v_offen from unnest(p_schluessel) k where public.app_state_eigen_da_1224(k);
    select v_da || coalesce(jsonb_object_agg(k, 'teil'), '{}'::jsonb) into v_da from unnest(v_offen) k;
    p_schluessel := array(select k from unnest(p_schluessel) k where k <> all (v_offen));
$b$;
begin
  if v_def is null then raise warning '20261224013400 : planspiel_lese_sicht_1223 fehlt'; return; end if;
  if position(v_neu in v_def) > 0 then return; end if;
  if length(v_def) - length(replace(v_def, v_alt, '')) <> length(v_alt) then raise warning '20261224013400 : Anker nicht genau einmal'; return; end if;
  execute replace(v_def, v_alt, v_neu);
end
$z1$;
