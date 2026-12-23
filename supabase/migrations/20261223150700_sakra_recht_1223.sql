-- =============================================================================
-- 20261223150700 · C2-EINSTELLEN C1, 2 sur 2 (23.12.2026, compte 2) — LE SAKRA REÇOIT LE DROIT DE CORRIGER SON LEISTUNGSNACHWEIS.
--   ÉCRITE SEULEMENT : COORD2 la pose, APRÈS 20261223150600.
-- CONSTAT : la clé ln:sakra_aendern est allumée, l'écran offre le geste, mais le droit ln.sakra_aendern n'est donné à personne : 42501.
-- CORRECTIF : une ligne ('mitarbeiter', 'ln.sakra_aendern'). Le serveur juge toujours chaque Fassung (ln_sakra_fassung_grund) : Sakra de ce
--   Kasten, pas de signature du client, pas encore angenommen, nouvelle Fassung qui suit la dernière.
-- DEUX CONDITIONS, sinon AUCUNE ligne n'est écrite et un avertissement le dit :
--   · 20261223150600 est posée (la garde des documents signés ne dépend plus des lignes) ;
--   · read_from["ma:schutz_kontoart"] = an (les autres gardes du Mitarbeiter non plus). En production elle l'est (relevé du 17.12.).
-- ENSUITE, ne plus éteindre ma:schutz_kontoart sans jouer d'abord l'inverse : la ligne éteindrait la garde de tous les Mitarbeiter.
-- INVERSE : supabase/rollback/20261223150700_sakra_recht_1223_inverse.sql. Rejouable.
-- CONTRÔLE (1) : select count(*) from public.role_permissions where rolle = 'mitarbeiter' and permission = 'ln.sakra_aendern';
-- BANC : src/__tests__/c2-einstellen-1223/sakra-recht-pglite.test.js
-- =============================================================================
do $recht$
begin
  if strpos(pg_get_functiondef('public.dokumente_zeilen_setzen(text,jsonb)'::regprocedure), 'public.dokumente_ma_sitzung()') = 0 then
    raise warning '20261223150700 : 20261223150600 fehlt, Recht NICHT vergeben';
  elsif not coalesce((select c.value ->> 'ma:schutz_kontoart' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise warning '20261223150700 : ma:schutz_kontoart ist aus, Recht NICHT vergeben';
  else
    insert into public.role_permissions (rolle, permission) values ('mitarbeiter', 'ln.sakra_aendern') on conflict do nothing;
  end if;
end
$recht$;
