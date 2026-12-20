-- =============================================================================
-- 20261204001200_ln_mail_dienst.sql — M12 (04.12.2026), lot OF-2, demande M3 : le secret du tic sans clé service_role.
-- Exige 20261203001200_ln_mail.sql. Clé ln:mail_ms_1203 : non lue ici (la fonction ne fait que comparer).
-- =============================================================================
-- LE BESOIN : ln_mail_ticken() (pg_cron) appelle l'edge ln-mail avec « Authorization: Bearer <secret Vault
--  ln_mail_schluessel> ». L'edge ne connaissait qu'UNE preuve : la clé service_role. La mettre au Vault oblige quelqu'un à
--  la copier (terminal, presse-papiers, chat). ICI : le secret est un aléa NÉ DANS LA BASE (vault.create_secret sur
--  gen_random_bytes, geste de la fiche) — personne ne le lit jamais ; l'edge le vérifie en demandant à la base.
-- ln_mail_dienst_ok(p) : vrai seulement si p (≥ 32 car.) égale le secret ln_mail_schluessel. Comparaison sur empreintes
--  (md5 des deux côtés : durée indépendante du préfixe commun). EXECUTE : service_role SEUL (l'edge) ; ni anon, ni
--  authenticated, ni public. Ne rend qu'un booléen, n'écrit rien, ne journalise rien.
-- La clé service_role reste ACCEPTÉE par l'edge (compatibilité : un Vault déjà garni avec elle marche toujours).
-- Aucune table, aucune ligne, aucune policy. Rejouable.
-- INVERSE : supabase/rollback/20261204001200_ln_mail_dienst_inverse.sql.
-- BANC : src/modules/projekte/lnVersand/__tests__/of2-ln-mail-dienst.test.js
-- =============================================================================
create or replace function public.ln_mail_dienst_ok(p_schluessel text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v text;
begin
  if p_schluessel is null or char_length(p_schluessel) < 32 then return false; end if;
  if to_regclass('vault.decrypted_secrets') is null then return false; end if;
  execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = $1' into v using 'ln_mail_schluessel';
  return v is not null and char_length(v) >= 32 and md5(v) = md5(p_schluessel);
end;
$$;
revoke all on function public.ln_mail_dienst_ok(text) from public, anon, authenticated;
grant execute on function public.ln_mail_dienst_ok(text) to service_role;
