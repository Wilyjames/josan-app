-- =============================================================================
-- INVERSE de 20261214180000_zwilling_uploads_verbunden.sql (ULTRA, 14.12.2026) — n'efface aucune donnée.
-- Retire le déclencheur trg_98_zwilling_uploads et les fonctions neuves. Les faits d'upload RESTENT dans zwilling_fakten
-- (trace) ; ceux encore ouverts sont FERMÉS (offen = false, daten.zu = « inverse ») pour que plus rien n'attende dans la
-- file : la file redevient celle d'avant. Aucun DELETE, aucune table touchée d'autre.
-- =============================================================================
drop trigger if exists trg_98_zwilling_uploads on public.app_state;
update public.zwilling_fakten
   set offen = false, geschlossen_am = now(), daten = daten || jsonb_build_object('zu', 'inverse')
 where offen and quelle = 'ereignis' and herkunft in ('upload_tuev', 'upload_adac', 'upload_nachweis');
drop function if exists public.zwilling_uploads_folgen();
drop function if exists public.zwilling_uploads_nachweis(jsonb, jsonb, boolean, jsonb, jsonb);
drop function if exists public.zwilling_uploads_fahrzeug(jsonb, jsonb, boolean, text, text, text, text, text, text);
drop function if exists public.zwilling_uploads_fakt(text, text, text, text, text, text, text, text[], jsonb);
drop function if exists public.zwilling_uploads_kurz(text);
drop function if exists public.zwilling_uploads_an();
