-- INVERSE de 20261204202010_ln_mail_verlauf_1204.sql (M10-C5, D-C3-10). JAMAIS JOUÉ D'OFFICE : acte de M3.
-- Mettre d'abord la clé ln:mail_verlauf_1204 à AUS (l'edge n'appelle plus la fonction), puis :
-- M40-P8 (05.12), C-4 de RC (décision de M3 17:34Z), forme D43 (modèle 20261205100700⁻¹) : REFUSE (55000) tant que
--  read_from["ln:mail_verlauf_1204"] = "an" — l'edge ln-mail n'appelle public.ln_mail_verlauf_eintragen(bigint) que sous cette clé (index.ts, verlauf). Éteindre la clé d'abord ; rien n'est touché.
do $inv$
begin
  if coalesce((select c.value ->> 'ln:mail_verlauf_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'inverse 20261204202010 : la clé ln:mail_verlauf_1204 est AN — l''éteindre d''abord' using errcode = '55000';
  end if;
end
$inv$;
drop function if exists public.ln_mail_verlauf_eintragen(bigint);
-- Les traces déjà écrites (event_log, Verlauf des documents LN) restent : le Verlauf est en ajout seul.
