-- =============================================================================
-- E01 (Audit Welle 2, 26.10.2026) — le backfill remplace les Zuweisungen
-- d'une Schicht EN UNE TRANSACTION
-- =============================================================================
-- supabase/functions/backfill/index.ts faisait deux requêtes REST séparées :
--   delete from zuweisungen where schicht_id = … ;  puis  insert … ;
-- Entre les deux, rien ne tenait : une coupure (timeout de l'Edge Function,
-- réseau, insertion refusée par un trigger) laissait la Schicht SANS ses
-- Zuweisungen — supprimées, jamais réécrites. Le « on jette et on rejoue » du
-- 947/S207-6 ne répare que si quelqu'un rejoue.
--
-- Cette RPC fait le remplacement d'un bloc : verrou de la Schicht, contrôle de
-- la version attendue (la Schicht n'a pas changé depuis que le backfill l'a
-- écrite), suppression, insertion, BILAN (insérées = demandées) — tout ou
-- rien. Une erreur annule la suppression avec le reste.
--
-- Réservée à service_role (l'Edge Function) : ni anon, ni authenticated.
--
-- ROLLBACK :
--   drop function if exists public.backfill_zuweisungen_ersetzen(uuid, jsonb, integer);
--   (et redéployer l'ancienne version de supabase/functions/backfill)
-- =============================================================================
create or replace function public.backfill_zuweisungen_ersetzen(
  p_schicht_id uuid,
  p_zeilen jsonb,
  p_erwartete_version integer default null
) returns jsonb
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_version integer;
  v_geloescht integer;
  v_eingefuegt integer;
  v_soll integer := coalesce(jsonb_array_length(p_zeilen), 0);
begin
  if p_zeilen is null or jsonb_typeof(p_zeilen) <> 'array' then
    raise exception 'backfill_zuweisungen_ersetzen: p_zeilen doit être un tableau' using errcode = '22023';
  end if;

  select s.version into v_version from public.schichten s where s.id = p_schicht_id for update;
  if not found then
    raise exception 'backfill_zuweisungen_ersetzen: Schicht % introuvable', p_schicht_id using errcode = 'P0002';
  end if;
  if p_erwartete_version is not null and v_version <> p_erwartete_version then
    raise exception 'backfill_zuweisungen_ersetzen: Schicht % en version %, attendue % — modifiée pendant le backfill',
      p_schicht_id, v_version, p_erwartete_version using errcode = 'PT409';
  end if;

  delete from public.zuweisungen where schicht_id = p_schicht_id;
  get diagnostics v_geloescht = row_count;

  insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion, status, bestaetigte_version, antwort_am, mit_auto)
  select p_schicht_id, z.mitarbeiter_id, z.funktion, coalesce(z.status, 'offen'),
         z.bestaetigte_version, z.antwort_am, coalesce(z.mit_auto, false)
    from jsonb_to_recordset(p_zeilen) as z(
      mitarbeiter_id uuid, funktion text, status public.zuweisung_status,
      bestaetigte_version integer, antwort_am timestamptz, mit_auto boolean);
  get diagnostics v_eingefuegt = row_count;

  if v_eingefuegt <> v_soll then
    raise exception 'backfill_zuweisungen_ersetzen: bilan faux (% insérées, % demandées)', v_eingefuegt, v_soll;
  end if;

  return jsonb_build_object('schicht_id', p_schicht_id, 'schicht_version', v_version,
                            'geloescht', v_geloescht, 'eingefuegt', v_eingefuegt);
end;
$$;

revoke all on function public.backfill_zuweisungen_ersetzen(uuid, jsonb, integer) from public, anon, authenticated;
grant execute on function public.backfill_zuweisungen_ersetzen(uuid, jsonb, integer) to service_role;

comment on function public.backfill_zuweisungen_ersetzen(uuid, jsonb, integer) is
  'E01 : remplacement atomique des Zuweisungen d''une Schicht par le backfill (service_role).';
