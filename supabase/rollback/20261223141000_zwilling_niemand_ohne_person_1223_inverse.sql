-- Inverse de 20261223141000 : les corps d'hier. À jouer APRÈS l'inverse de 20261223142000.
do $zu$
declare
  v text := pg_get_functiondef('public.zwilling_fakten_lesen()'::regprocedure);
begin
  if position('zwilling_ersetzt_profile' in v) > 0 then
    execute replace(v, '  vertr := vertr || public.zwilling_ersetzt_profile(ich);   -- 20261223141000 : les profils sans compte actif' || chr(10), '');
  end if;
  if to_regprocedure('public.netz_motor_empfaenger_basis(integer,text,date)') is not null then
    drop function public.netz_motor_empfaenger(integer, text, date);
    alter function public.netz_motor_empfaenger_basis(integer, text, date) rename to netz_motor_empfaenger;
  end if;
end
$zu$;
drop function if exists public.zwilling_ersetzt_profile(uuid);
drop function if exists public.zwilling_ersatz_profil(text);
drop function if exists public.zwilling_traeger_konten(text);
drop function if exists public.zwilling_konto_benutzt(uuid);
