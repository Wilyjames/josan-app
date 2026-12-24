-- 20261224013400, retour : la porte recalcule la part. Mêmes mots, plus lent.
do $z1$
declare
  v_fn  constant regprocedure := to_regprocedure('public.planspiel_lese_sicht_1223(text[],text[])');
  v_def text := pg_get_functiondef(v_fn);
  v_alt constant text := $a$    p_schluessel := array(select distinct k from unnest(p_schluessel) k where k is not null and k <> all (v_offen));
    -- 20261224013400 : « teil » ohne die Teile zu rechnen, wo die Tür sicher etwas zurückgibt ; der Rest geht wie bisher durch die Tür
    select coalesce(array_agg(k), '{}') into v_offen from unnest(p_schluessel) k where public.app_state_eigen_da_1224(k);
    select v_da || coalesce(jsonb_object_agg(k, 'teil'), '{}'::jsonb) into v_da from unnest(v_offen) k;
    p_schluessel := array(select k from unnest(p_schluessel) k where k <> all (v_offen));
$a$;
  v_neu constant text := $b$    p_schluessel := array(select distinct k from unnest(p_schluessel) k where k is not null and k <> all (v_offen));
$b$;
begin
  if v_def is null then raise warning '20261224013400 inverse : planspiel_lese_sicht_1223 fehlt'; return; end if;
  if position(v_alt in v_def) = 0 then return; end if;
  if length(v_def) - length(replace(v_def, v_alt, '')) <> length(v_alt) then raise warning '20261224013400 inverse : Anker nicht genau einmal'; return; end if;
  execute replace(v_def, v_alt, v_neu);
end
$z1$;
drop function if exists public.app_state_eigen_da_1224(text);
