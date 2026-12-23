-- =============================================================================
-- 20261222160100 · C2-LUECKEN-A (Planspiel-Fassung, direct, 23.12.2026) — LES FAITS DU ZWILLING, EN LECTURE SEULE, POUR LA DIRECTION.
--
-- CONSTAT : les Fälle de la page lisent `zwilling_fakten`. La table est fermée au navigateur, et la porte existante
--   `zwilling_fakten_lesen` ne convient pas : elle ÉCRIT (elle marque chaque fait comme « sonné » pour celui qui lit) et ne rend que
--   les faits adressés à son profil. La ville a besoin de tous, sans rien changer.
-- CE QUE POSE CETTE MIGRATION : une fonction, aucune table, aucune donnée. STABLE : PostgreSQL y refuse toute écriture.
--   · fakten : tous les faits, ouverts et fermés. Un fait protégé (geschuetzt) ou destiné au seul Lohn garde son type, son état et ses
--     dates ; son titre et ses données restent fermés (gesperrt = true) : la page peut le compter, pas le lire.
--   · meldungen : par type de notification des 30 derniers jours, le nombre et la dernière date ; aucun texte, aucun destinataire.
-- DROITS : Geschäftsführung et Administrator (app_state_drole) ; tous les autres → 42501.
-- INVERSE : supabase/rollback/20261222160100_planspiel_fassung_fakten_1223_inverse.sql
-- BANC : src/modules/planspielFassung/direkt/__tests__/fakten-1223-pglite.test.js
-- =============================================================================

create or replace function public.planspiel_fassung_fakten()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if coalesce(public.app_state_drole(), '') not in ('chefin', 'master') then
    raise exception 'Keine Berechtigung — die Fakten des Zwillings liest hier die Geschäftsführung' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'gelesen_am', now(),
    'fakten', (select coalesce(jsonb_agg(jsonb_build_object('id', z.id, 'regel', z.regel,
                 'titel', case when z.zu then null else z.titel end, 'daten', case when z.zu then '{}'::jsonb else z.daten end,
                 'frist', z.frist, 'schwere', z.schwere, 'inhaber', to_jsonb(z.inhaber), 'offen', z.offen,
                 'erste_am', z.erste_am, 'letzte_am', z.letzte_am, 'gemeldet_am', z.gemeldet_am, 'gesperrt', z.zu) order by z.id), '[]'::jsonb)
               from (select f.*, (f.geschuetzt or f.inhaber = array['lohn']::text[]) as zu from public.zwilling_fakten f) z),
    'meldungen', (select coalesce(jsonb_object_agg(m.typ, jsonb_build_object('n', m.n, 'letzte', m.letzte)), '{}'::jsonb)
               from (select n.typ, count(*)::int as n, max(n.created_at) as letzte from public.notifications n
                      where n.typ is not null and n.created_at > now() - interval '30 days' group by n.typ) m));
end;
$$;
comment on function public.planspiel_fassung_fakten() is
  'C2-LUECKEN-A 23.12.2026 : faits du Zwilling et nombre de notifications par type, lecture seule, direction seule.';
revoke all on function public.planspiel_fassung_fakten() from public, anon;
grant execute on function public.planspiel_fassung_fakten() to authenticated, service_role;
