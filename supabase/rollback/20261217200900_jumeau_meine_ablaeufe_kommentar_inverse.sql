-- INVERSE de 20261217200900 (C8) : le commentaire de 400200 tel qu'appliqué en prod le 17.12 (le code exécuté ne change pas).
do $k$
declare
  c_alt constant text := '(un seul ; jedes et lohn à personne)';
  c_neu constant text := '(un seul ; jedes et le profil de la paie à personne)';
  d text;
begin
  if to_regprocedure('public.zwilling_meine_ablaeufe()') is null then return; end if;
  d := pg_get_functiondef('public.zwilling_meine_ablaeufe()'::regprocedure);
  if position(c_neu in d) = 0 then return; end if;
  execute replace(d, c_neu, c_alt);
end $k$;
