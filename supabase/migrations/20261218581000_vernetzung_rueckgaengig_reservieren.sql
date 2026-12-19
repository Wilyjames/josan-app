-- =============================================================================
-- 20261218581000 · RACCORD ZWEI-TABS C1 (§2, 19.12.2026) — RÉSERVER au serveur avant de défaire un ordre exécuté.
-- Défaut prouvé (compte 2, F48, src/__tests__/zwei-tabs-c1/ausfuehrung-zwei-tabs.test.js ②) : deux « Ja, zurücknehmen »
-- presque ensemble ; rueckgaengigMachen (src/lib/vernetzung/ausfuehren.js) exécutait le geste de retour AVANT
-- zwilling_auftrag_rueckgaengig (seul verrouillé) : le retour métier s'écrivait DEUX fois.
--  · statut neuf « rueckgaengig_laeuft » dans le contrôle de public.zwilling_auftraege.status (la liste d'avant + lui) ;
--  · public.zwilling_auftrag_rueckgaengig_reservieren(p_id) : ausgefuehrt → rueckgaengig_laeuft, par
--    vernetzung_auftrag_schritt (for update) — le second onglet est refusé (22023 « Auftrag ist schon … ») AVANT
--    toute écriture métier ;
--  · public.zwilling_auftrag_rueckgaengig_abschliessen(p_id, p_ok, p_grund) : rueckgaengig_laeuft → rueckgaengig
--    (p_ok) ou → ausgefuehrt (le geste a échoué : l'ordre redevient défaisable).
--  · zwilling_auftrag_rueckgaengig et vernetzung_auftrag_schritt ne sont PAS redéfinies.
-- Clé client fix:vernetzung_rueckgaengig_1218 (AUS par défaut) : AUS, le client n'appelle jamais ces fonctions et aucun
-- ordre ne prend ce statut (app d'hier à l'octet). Aucune clé read_from lue ici. Droits : authenticated, comme les
-- autres portes des ordres (gardées par vernetzung_ausfuehrer_an + zwilling_regler_garde) ; aucun droit élargi.
-- Paie : aucune. Inverse : supabase/rollback/20261218581000_vernetzung_rueckgaengig_reservieren_inverse.sql.
-- =============================================================================

alter table public.zwilling_auftraege drop constraint if exists zwilling_auftraege_status_check;
alter table public.zwilling_auftraege add constraint zwilling_auftraege_status_check
  check (status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'faellig', 'ausgefuehrt', 'fehler',
                    'abgelehnt', 'einspruch', 'rueckgaengig', 'verworfen', 'rueckgaengig_laeuft'));

create or replace function public.zwilling_auftrag_rueckgaengig_reservieren(p_id uuid)
returns jsonb language sql volatile security definer set search_path = '' as $$
  select public.vernetzung_auftrag_schritt(p_id, array['ausgefuehrt'], 'rueckgaengig_laeuft', null, null);
$$;

create or replace function public.zwilling_auftrag_rueckgaengig_abschliessen(p_id uuid, p_ok boolean, p_grund text default null)
returns jsonb language sql volatile security definer set search_path = '' as $$
  select public.vernetzung_auftrag_schritt(p_id, array['rueckgaengig_laeuft'],
                                           case when coalesce(p_ok, false) then 'rueckgaengig' else 'ausgefuehrt' end, p_grund, null);
$$;

revoke all on function public.zwilling_auftrag_rueckgaengig_reservieren(uuid) from public, anon;
revoke all on function public.zwilling_auftrag_rueckgaengig_abschliessen(uuid, boolean, text) from public, anon;
grant execute on function public.zwilling_auftrag_rueckgaengig_reservieren(uuid) to authenticated, service_role;
grant execute on function public.zwilling_auftrag_rueckgaengig_abschliessen(uuid, boolean, text) to authenticated, service_role;
