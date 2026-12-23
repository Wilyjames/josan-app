-- =============================================================================
-- 20261223420000 · P3-PROJEKT-AUTO (23.12.2026) — un ordre du Zwilling s'exécute sur UN SEUL poste.
-- Défaut : zwilling_auftraege_lesen(['faellig']) rend le même ordre à chaque poste du bureau (passage toutes les 5 min) ;
-- chacun exécute le geste AVANT zwilling_auftrag_erledigt (seul verrouillé) : deux écritures métier possibles.
--  · deux colonnes : reserviert_bis, reserviert_von (le statut reste « faellig » : aucun contrôle ni tic changé) ;
--  · public.zwilling_auftrag_reservieren(p_id) : verrouille la ligne, refuse (22023) un ordre qui n'est plus « faellig » ou
--    déjà réservé ; réserve 5 min. Un poste fermé en route : l'ordre redevient libre après 5 min.
-- Appelée par le client seulement pour les gestes `reservieren` (projekte, clé vernetzung:wirkung_projekte_1217 AUS).
-- Droits : authenticated, gardée comme les autres portes des ordres (exécuteurs AN + zwilling_regler_garde). Aucun élargi.
-- Aucun DELETE. Inverse : supabase/rollback/20261223420000_vernetzung_auftrag_reservieren_inverse.sql.
-- =============================================================================
alter table public.zwilling_auftraege add column if not exists reserviert_bis timestamptz;
alter table public.zwilling_auftraege add column if not exists reserviert_von uuid;

create or replace function public.zwilling_auftrag_reservieren(p_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  a public.zwilling_auftraege;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  select * into a from public.zwilling_auftraege where id = p_id for update;
  if not found then raise exception 'Unbekannter Auftrag' using errcode = '22023'; end if;
  if a.status <> 'faellig' then raise exception 'Auftrag ist schon %', a.status using errcode = '22023'; end if;
  if a.reserviert_bis is not null and a.reserviert_bis > now() then
    raise exception 'Auftrag läuft schon an einem anderen Platz' using errcode = '22023';
  end if;
  update public.zwilling_auftraege set reserviert_bis = now() + interval '5 minutes', reserviert_von = ich
   where id = p_id returning * into a;
  return public.vernetzung_auftrag_zeile(a);
end;
$$;
revoke all on function public.zwilling_auftrag_reservieren(uuid) from public, anon;
grant execute on function public.zwilling_auftrag_reservieren(uuid) to authenticated, service_role;
