-- Inverse de 20261218450000_bereich_stopp.sql (PUPITRE 1217 · LOT 5, Stopp je Bereich).
-- Retire l'enveloppe et les gestes, rend à vernetzung_stufe son corps d'avant SOUS SON NOM (le corps renommé
-- vernetzung_stufe_basis, inchangé), avec ses droits d'avant (service_role seul). La table zwilling_bereich_stopp RESTE
-- (réglages de la Geschäftsführung : nie löschen) ; sans l'enveloppe, elle n'est plus lue par personne.
drop function if exists public.zwilling_bereich_stopp_lesen();
drop function if exists public.zwilling_bereich_stopp_aufheben(text, text);
drop function if exists public.zwilling_bereich_stopp_setzen(text, text);
do $zurueck$
begin
  if to_regprocedure('public.vernetzung_stufe_basis(text, text, text, text, text, int)') is not null then
    drop function if exists public.vernetzung_stufe(text, text, text, text, text, int);
    alter function public.vernetzung_stufe_basis(text, text, text, text, text, int) rename to vernetzung_stufe;
  end if;
end
$zurueck$;
revoke all on function public.vernetzung_stufe(text, text, text, text, text, int) from public, anon, authenticated;
grant execute on function public.vernetzung_stufe(text, text, text, text, text, int) to service_role;
drop function if exists public.zwilling_bereich_stopp_an();
