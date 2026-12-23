-- UMKEHR von 20261223659100, vor der Umkehr von 149100. Wiederholbar.
do $do$
declare d text := pg_catalog.pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure); a text := $a$begin if public.planspiel_liest_schluessel(p_key) /* 659100 */ then return true; end if; return ( /* SRV2 20261223621000$a$; b text := $a$begin return ( /* SRV2 20261223621000$a$;
begin
  if position('/* 659100 */' in d) = 0 then return; end if;
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'Umkehr : app_state_lesbar steht nicht wie erwartet ; nichts geändert'; end if;
  execute replace(d, a, b);
end
$do$;
do $do$
declare d text := pg_catalog.pg_get_functiondef('public.kraftstoff_geld_einsatzleitung_maske_an()'::regprocedure); b text := $a$ and not (public.planspiel_leseweg() and public.planspiel_alles_lesen()) /* 659100 */$a$;
begin
  if position('/* 659100 */' in d) = 0 then return; end if;
  execute replace(d, b, '');
end
$do$;
drop function if exists public.planspiel_liest_schluessel(text);
drop function if exists public.planspiel_leseweg();
