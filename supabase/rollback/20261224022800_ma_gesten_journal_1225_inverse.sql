-- Inverse von 20261224022800 : die drei Gesten schreiben keine Zeile mehr ins Journal ; geschriebene Zeilen bleiben. Noch einmal ausführbar.
drop trigger if exists trg_97_psaq_journal on public.app_state;
drop trigger if exists trg_97_ma_status_journal on public.ma_checkin_status;
drop function if exists public.psaq_journal();
drop function if exists public.ma_status_journal();
drop function if exists public.ma_geste_journal(text, text, jsonb, jsonb, timestamptz);
