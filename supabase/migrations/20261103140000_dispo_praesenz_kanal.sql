-- ============================================================
--  20261103140000 · DISPO-TEAM — LE CANAL DE PRÉSENCE EST PRIVÉ, ET SEULE
--  LA DISPOSITION Y ENTRE.
--
--  BEFUND (décision de sécurité de la coordination, 03.11.2026) :
--  la présence du Dispo-Team ne s'écrit plus en base (aucun state:dispopraesenz,
--  src/modules/dispoteam/hooks.js) ; elle vit dans un canal Supabase Realtime
--  Presence, `dispo-praesenz`. Un canal PUBLIC se rejoint avec la seule clé
--  anon : n'importe qui verrait qui, à la Disposition, est connecté et sur quel
--  écran. Le client ouvre donc ce canal en PRIVÉ (`config.private = true`) —
--  et realtime.messages n'a AUCUNE policy pour l'extension `presence`
--  (20261030040000 n'ouvre que `broadcast`, topic par topic) : sans ce
--  fichier, Realtime refuse le canal (CHANNEL_ERROR) et la pile d'avatars
--  reste vide, sans erreur à l'écran (hooks.js : nouvel essai après 20 s,
--  puis 40, 80 … 300 s).
--
--  WAS :
--   ① public.dispo_praesenz_kanal_darf() — VRAI pour un compte authentifié
--      qui N'EST PAS une session Mitarbeiter, au critère même de la porte des
--      lectures : `not public.app_state_ma_sitzung()` (au moins une ligne de
--      role_permissions pour ses rôles, 20261030130300). security definer,
--      parce que app_state_ma_sitzung() n'est pas exécutable par authenticated.
--   ② deux policies sur realtime.messages, `to authenticated` seulement,
--      pour le SEUL topic `dispo-praesenz` et la SEULE extension `presence` :
--        dispo_praesenz_lesen  (SELECT)  — rejoindre et recevoir l'état ;
--        dispo_praesenz_senden (INSERT)  — `track()` de sa propre présence.
--      Les policies sont permissives : elles n'ajoutent un accès qu'à CE
--      topic ; ext04_kanal_lesen et tout autre topic restent tels quels. anon
--      n'a aucune policy : refusé. Un Mitarbeiter : refusé.
--  NICHT GEÄNDERT : aucune autre policy, aucun autre topic, aucun droit de
--  role_permissions, aucune clé app_state, aucune fonction existante.
--
--  Rejouable : create or replace, drop policy if exists. Sans schéma realtime
--  (PGlite sans le bout de schéma du banc), ② ne pose rien.
--  Banc : src/__tests__/w4/dispo-praesenz-kanal-pglite.test.js.
--
--  ROLLBACK :
--    drop policy if exists dispo_praesenz_lesen on realtime.messages;
--    drop policy if exists dispo_praesenz_senden on realtime.messages;
--    drop function if exists public.dispo_praesenz_kanal_darf();
-- ============================================================

create or replace function public.dispo_praesenz_kanal_darf()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select auth.uid() is not null and not public.app_state_ma_sitzung();
$$;
revoke all on function public.dispo_praesenz_kanal_darf() from public, anon;
grant execute on function public.dispo_praesenz_kanal_darf() to authenticated;
comment on function public.dispo_praesenz_kanal_darf() is
  'Dispo-Team 03.11.2026 : qui entre dans le canal Realtime Presence prive dispo-praesenz — un compte authentifie qui n est pas une session Mitarbeiter (not app_state_ma_sitzung()).';

do $$
begin
  if to_regclass('realtime.messages') is null then return; end if;
  execute 'drop policy if exists dispo_praesenz_lesen on realtime.messages';
  execute $p$create policy dispo_praesenz_lesen on realtime.messages for select to authenticated
    using ((select realtime.topic()) = 'dispo-praesenz' and extension = 'presence'
           and public.dispo_praesenz_kanal_darf())$p$;
  execute 'drop policy if exists dispo_praesenz_senden on realtime.messages';
  execute $p$create policy dispo_praesenz_senden on realtime.messages for insert to authenticated
    with check ((select realtime.topic()) = 'dispo-praesenz' and extension = 'presence'
                and public.dispo_praesenz_kanal_darf())$p$;
end $$;
