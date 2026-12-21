-- =============================================================================
-- 20261113432630 v3 — TABLE et CLASSE de public.audit_g6_nz_sicherung_20261104 (A.mig, 13.11.2026, train 38).
-- CONSTAT : sonde APRÈS du 37 en prod (M4, 13.11 16:35Z), SANS_CLASSE = 1 : cette table,
--  posée en prod SANS migration (hygiène H6, 20261106150300 l.10), n'a pas de ligne dans
--  tabellen_klassen ; la sortie d'usine refuse une table sans classe.
-- v3 (ba-24 …h6x8) : wache1 ① exige que chaque classe nomme une table qu'une migration crée.
--  Le dépôt dit donc ici la vérité sur la prod : la table est créée SEULEMENT si elle manque
--  (staging, PGlite, monde neuf), avec la forme EXACTE de manifest-produktion.json :
--   4 colonnes (id, gemeldet_mitarbeiter_id, abgerechnet_mitarbeiter_id uuid ; gesichert_am timestamptz),
--   aucune contrainte, rls=true force=false, aucun droit à anon/authenticated, tout à service_role.
--  EN PROD : la table existe → le bloc ne fait RIEN (ni verrou, ni droit, ni RLS touchés).
-- WAS : une ligne 'system', comme les autres sauvegardes d'audit (audit_q14c_sicherung,
--  audit_b_konv_woche_tag_alt, audit_g3b_versionen_zukunft_backup). Système = se garde.
-- FORME : insert simple (le lecteur du catalogue des bancs lit cette forme ; v2, ba-24 …7vz7).
-- Rien n'est supprimé, aucune donnée lue ni écrite dans la table. Rejouable.
-- ROLLBACK : aucun DELETE ; une classe se change par une migration neuve.
-- =============================================================================
do $do$
begin
  if to_regclass('public.audit_g6_nz_sicherung_20261104') is null then
    create table if not exists public.audit_g6_nz_sicherung_20261104 (
      id uuid,
      gemeldet_mitarbeiter_id uuid,
      abgerechnet_mitarbeiter_id uuid,
      gesichert_am timestamptz
    );
    alter table public.audit_g6_nz_sicherung_20261104 enable row level security;
    revoke all on table public.audit_g6_nz_sicherung_20261104 from public, anon, authenticated;
    grant all on table public.audit_g6_nz_sicherung_20261104 to service_role;
  end if;
end
$do$;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('audit_g6_nz_sicherung_20261104', 'system', 'Audit G6 04.11.2026 : sauvegarde posee en prod sans migration (hygiene H6, 20261106150300). Systeme, se garde.', null)
on conflict (tabelle) do nothing;
