-- =============================================================================
-- INVERSE de 20261202000700_lexoffice_schluessel_app.sql — M9, 02.12.2026
-- JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["lexoffice:schluessel_app_1202"] = "an" (éteindre D'ABORD : l'écran et la fonction
-- de bord cessent alors de lire la clé saisie dans l'app ; la fonction retombe sur LEXOFFICE_API_KEY de l'Edge, sinon
-- en mode TROCKEN).
-- Retire SEULEMENT les fonctions neuves de 20261202000700. Ne touche PAS le Vault : le secret
-- « lexoffice_api_schluessel » reste tel quel (supprimer une clé d'accès est un geste de la propriétaire, pas d'une
-- inverse) ; le secret « lexoffice_tankbeleg_schluessel » (005100) n'est jamais lu ici.
-- Après : redéployer la fonction de bord n'est pas nécessaire (kern 2026-12-02.5 lit une RPC absente comme « aucune
-- clé de l'app » : env d'abord, sinon trocken).
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'lexoffice:schluessel_app_1202' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261202000700 refusé : lexoffice:schluessel_app_1202 est an' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.lexoffice_api_schluessel_lesen();
drop function if exists public.lexoffice_schluessel_loeschen();
drop function if exists public.lexoffice_schluessel_status();
drop function if exists public.lexoffice_schluessel_setzen(text);
drop function if exists public.lexoffice_schluessel_zustand();
drop function if exists public.lexoffice_schluessel_tor();
drop function if exists public.lexoffice_schluessel_app_an();
