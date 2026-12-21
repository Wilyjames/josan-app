-- =============================================================================
-- T18 (C) · LE RÔLE MINIMAL DU WORKER DE SAUVEGARDE (M2.t-serveur, 12.11.2026)
-- NUMÉRO PROVISOIRE (20261112401810) : demandé à A.mig, à renommer à sa réponse. À poser APRÈS 401800 v3.
-- =============================================================================
-- Décision du propriétaire (14:08Z) : un Worker Cloudflare planifié, séparé de l'app, se connecte à la
-- base par Hyperdrive avec un utilisateur DÉDIÉ et MINIMAL, au lieu de l'URL complète de la base.
--
-- ① rôle sicherung_robot : LOGIN, SANS mot de passe dans ce fichier (le propriétaire le pose lui-même,
--   dans sa session : alter role sicherung_robot password '…'), NOINHERIT, NOBYPASSRLS, pas super, ne crée
--   ni base ni rôle, membre d'AUCUN rôle, 2 connexions au plus, requête bornée à 10 min.
-- ② sicherung_nacht_abschluss(p_tag, p_pruefsumme) : la preuve R2 (sicherung_r2_bestaetigen), PUIS la
--   sortie des photos archivées prouvées (sicherung_archiv_leeren), en UN appel : le robot n'a ainsi aucun
--   droit sur la table sicherungen. Aucun DELETE (401800 vide par UPDATE).
-- ③ le robot reçoit l'usage du schéma public et l'EXECUTE de TROIS fonctions seulement :
--   sicherung_taeglich(date), sicherung_export_buendel(), sicherung_nacht_abschluss(date, text).
--   Aucune table, aucune autre fonction T18 (banc : il ne peut rien de plus que PUBLIC + ces trois).
-- Aucun secret ici.
-- ROLLBACK : revoke … from sicherung_robot ; drop function public.sicherung_nacht_abschluss(date, text) ;
--   drop role sicherung_robot (après avoir arrêté le Worker).
-- =============================================================================

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'sicherung_robot') then
    create role sicherung_robot login noinherit nobypassrls nosuperuser nocreatedb nocreaterole noreplication connection limit 2;
  end if;
end $$;
alter role sicherung_robot set statement_timeout = '10min';

create or replace function public.sicherung_nacht_abschluss(p_tag date, p_pruefsumme text)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare v_best int; v_geleert int;
begin
  v_best := public.sicherung_r2_bestaetigen(p_tag, p_pruefsumme);
  select count(public.sicherung_archiv_leeren(id, r2_pruefsumme)) into v_geleert
    from public.sicherungen
   where art::text = 'taeglich' and archiviert_am is not null and r2_geprueft_am is not null and geleert_am is null;
  return jsonb_build_object('tag', p_tag, 'bestaetigt', v_best, 'geleert', v_geleert);
end $$;

revoke all on function public.sicherung_nacht_abschluss(date, text) from public, anon, authenticated;
grant execute on function public.sicherung_nacht_abschluss(date, text) to service_role;

grant usage on schema public to sicherung_robot;
grant execute on function public.sicherung_taeglich(date) to sicherung_robot;
grant execute on function public.sicherung_export_buendel() to sicherung_robot;
grant execute on function public.sicherung_nacht_abschluss(date, text) to sicherung_robot;
