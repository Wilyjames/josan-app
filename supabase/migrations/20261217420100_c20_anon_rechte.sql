-- =============================================================================
-- 20261217420100 · C20 (17.12.2026) · ANON N'EXÉCUTE PLUS QUE konto_vor_anfrage().
-- ÉCRITE SEULEMENT : la coordination l'applique. Banc : src/__tests__/c20-rechte-1217/anon-rechte-pglite.test.js.
--
-- CONSTAT (C19, banc q7-inventar ②) : les trois fonctions de 20261216300000 (signale_v2) portent EXECUTE pour PUBLIC
--   (proacl « =X/postgres »), donc pour anon et pour tout compte connecté :
--     signale_v2_an(), signale_v2_vor_einfuegen(), signale_v2_stufe(text, timestamptz, timestamptz).
--   Toutes trois sont SECURITY DEFINER : un appel anonyme lisait app_config (la clé) et signale_v2_plan (les Fristen).
--
-- LE BALAYAGE (lecture seule, 17.12, catalogue seulement) : fonctions de public exécutables par anon.
--   Production, staging et l'arbre rejoué en PGlite donnent la MÊME liste de 4 :
--     konto_vor_anfrage()   GARDÉE : PostgREST l'appelle avant CHAQUE requête (pgrst.db_pre_request,
--                           20261111424110), y compris celles du client anonyme (écran de connexion). Sans elle, anon
--                           reçoit 401/42501 partout.
--     signale_v2_an()             RETIRÉE (voir plus bas)
--     signale_v2_vor_einfuegen()  RETIRÉE
--     signale_v2_stufe(...)       RETIRÉE
--   Aucune autre fonction de public n'est exécutable par anon : il n'y a rien d'autre à ranger.
--
-- QUI LES APPELLE VRAIMENT (src/, supabase/functions, migrations, triggers, cron) :
--   · client (src/) : aucun appel .rpc de ces trois noms, ni anonyme ni connecté ;
--   · signale_v2_an() : appelée seulement DANS des fonctions SECURITY DEFINER de 20261216300000 (vor_einfuegen,
--     digest_zustellen, cron_anwenden), qui s'exécutent comme leur propriétaire : aucun droit d'appelant requis ;
--   · signale_v2_vor_einfuegen() : fonction du trigger trg_01_signale_v2 (before insert on notifications). Un trigger
--     ne vérifie pas EXECUTE au déclenchement (seulement à CREATE TRIGGER) : les insertions continuent (banc ③) ;
--   · signale_v2_stufe(...) : aucun appelant dans l'arbre (outil de lecture des paliers) ;
--   · cron (signale-v2-digest) : appelle signale_v2_digest_zustellen(), déjà fermée, comme postgres.
--   → authenticated : RIEN. service_role : garde le droit explicite qu'il avait déjà (rôle serveur, comme toutes les
--     fonctions SECURITY DEFINER du dépôt) ; rien n'est ajouté.
--
-- PAS DE CLÉ : c'est un retrait de droits que rien n'utilise ; le client est inchangé, à l'octet. Retour : l'inverse.
-- ADDITIF au sens des données : aucune table, aucune ligne, aucun corps touché ; seulement des droits.
-- INVERSE : supabase/rollback/20261217420100_c20_anon_rechte_inverse.sql (rend EXECUTE à PUBLIC, l'état de 300000).
-- =============================================================================

do $c20$
declare
  f text;
begin
  foreach f in array array[
    'public.signale_v2_an()',
    'public.signale_v2_vor_einfuegen()',
    'public.signale_v2_stufe(text,timestamp with time zone,timestamp with time zone)'
  ] loop
    if to_regprocedure(f) is not null then
      execute format('revoke all on function %s from public, anon, authenticated', f);
    end if;
  end loop;
end
$c20$;
