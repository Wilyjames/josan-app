-- INVERSE de 20261213630600_zwilling_messung_unterkunft_anpassung (MESURE, 13.12.2026). N'efface rien : la fonction d'objectif ne lit plus rien et rend null — la lecture
-- zwilling_messung_lesen la saute, l'écran dit « nicht gemessen » (jamais un zéro). Aucune ligne, aucune table touchée.
create or replace function public.zwilling_messung_q_anpassung(p_profil text)
returns jsonb language sql stable security definer set search_path = '' as $$ select null::jsonb $$;
