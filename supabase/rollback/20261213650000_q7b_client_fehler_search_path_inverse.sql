-- INVERSE de 20261213650000_q7b_client_fehler_search_path (Z1, 13.12.2026) : rend le search_path de
-- 20261213600400_n1_client_fehler_meldung (« public, pg_temp »). N'efface rien.
alter function public.client_fehler_zaehlen(jsonb) set search_path = public, pg_temp;
alter function public.client_fehler_meldungen(int) set search_path = public, pg_temp;
