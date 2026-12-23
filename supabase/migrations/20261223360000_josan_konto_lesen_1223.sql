-- =============================================================================
-- JOSAN · LAGE (S5-LAGE, 23.12.2026) — UNE LECTURE POUR LES CINQ LISTES DU COMPTE.
-- À l'ouverture, l'app appelait josan_gedaechtnis_lesen trois fois et smart_konto_lesen deux fois, puis recommençait chaque minute.
--   · josan_konto_lesen() rend { auftraege, aufschuebe, verlauf, favoriten, wachen }, chacune { wert, stand }.
--   · Elle passe par les deux fonctions existantes : mêmes gardes (compte actif, sa propre ligne), mêmes 90 jours. Aucun droit de plus.
--   · Une liste dont l'interrupteur est éteint vaut null : « nicht gelesen », jamais une liste vide.
-- Rien n'est écrit. Sans cette migration, l'app garde les lectures d'hier.
-- Inverse : supabase/rollback/20261223360000_josan_konto_lesen_1223_inverse.sql
-- =============================================================================
create or replace function public.josan_konto_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  konto boolean := public.smart_auftragsbuch_server_an();
  ged   boolean := public.josan_gedaechtnis_an();
begin
  if auth.uid() is null or not exists (select 1 from public.profiles p where p.id = auth.uid() and coalesce(p.aktiv, false)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'auftraege',  case when konto then public.smart_konto_lesen('auftraege') end,
    'aufschuebe', case when konto then public.smart_konto_lesen('aufschuebe') end,
    'verlauf',    case when ged then public.josan_gedaechtnis_lesen('verlauf') end,
    'favoriten',  case when ged then public.josan_gedaechtnis_lesen('favoriten') end,
    'wachen',     case when ged then public.josan_gedaechtnis_lesen('wachen') end);
end
$$;
revoke all on function public.josan_konto_lesen() from public, anon;
grant execute on function public.josan_konto_lesen() to authenticated, service_role;
comment on function public.josan_konto_lesen() is
  'JOSAN Lage (23.12.2026) : die fünf Listen des eigenen Kontos in einer Lesung (Aufträge, Später, Verlauf, Favoriten, Wachen). Nur lesen.';
