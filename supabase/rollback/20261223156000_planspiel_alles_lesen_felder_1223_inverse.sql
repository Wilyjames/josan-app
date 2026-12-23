-- UMKEHR von 20261223156000. Wiederholbar.
do $do$
declare
  d text := pg_catalog.pg_get_functiondef('public.app_state_eigen_lesen(text)'::regprocedure);
  b text := $a$ if public.planspiel_liest_felder(p_key) /* 156000 */ then v_aus := public.planspiel_felder_dazu(p_key, v_aus, v_wert); end if;$a$;
begin
  if position('/* 156000 */' in d) = 0 then return; end if;
  if (length(d) - length(replace(d, b, ''))) / length(b) <> 1 then raise exception 'Umkehr : app_state_eigen_lesen steht nicht wie erwartet ; nichts geändert'; end if;
  execute replace(d, b, '');
end
$do$;
drop function if exists public.planspiel_buchung_stand_1223();
drop function if exists public.planspiel_felder_dazu(text, jsonb, jsonb);
drop function if exists public.planspiel_nur_felder(jsonb, text[]);
drop function if exists public.planspiel_ist_zahl(jsonb);
drop function if exists public.planspiel_liest_felder(text);
