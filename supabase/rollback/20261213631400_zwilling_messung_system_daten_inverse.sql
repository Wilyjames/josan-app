-- INVERSE de 20261213631400_zwilling_messung_system_daten (MESURE ligne 50, 13.12.2026) : zwilling_messung_ziele reprend le
-- corps de 20261213630000 à l'identique ; les deux fonctions d'objectif rendent null (« nicht gemessen », jamais un zéro).
-- Rien n'est effacé.
create or replace function public.zwilling_messung_ziele(p_profil text)
returns text[] language sql immutable set search_path = '' as $$
  select case p_profil
    when 'master'           then array['diagnose']
    when 'chefin'           then array['vorschuss', 'notenpunkte']
    when 'einsatzleiter'    then array['notenpunkte']
    when 'lohn'             then array['au_3t', 'vorschuss']
    when 'fuhrpark'         then array['schaden']
    when 'verwaltung'       then array['unfall']
    when 'qm'               then array['unfall_ursache']
    when 'material'         then array['miete']
    when 'unterkunft'       then array['anpassung', 'leer']
    when 'fahrgemeinschaft' then array['fahrt_person']
    when 'statistiker'      then array['wirtschaft']
    else '{}'::text[] end;
$$;
revoke all on function public.zwilling_messung_ziele(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_ziele(text) to service_role;
create or replace function public.zwilling_messung_q_datenqualitaet(p_profil text)
returns jsonb language sql stable security definer set search_path = '' as $$ select null::jsonb $$;
create or replace function public.zwilling_messung_q_lexoffice(p_profil text)
returns jsonb language sql stable security definer set search_path = '' as $$ select null::jsonb $$;
