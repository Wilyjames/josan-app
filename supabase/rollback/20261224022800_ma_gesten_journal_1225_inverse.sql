-- Inverse von 20261224022800 : « PSA vollständig » schreibt keine Zeile mehr ins Journal ; geschriebene Zeilen bleiben. Noch einmal ausführbar.
drop trigger if exists trg_97_psaq_journal on public.app_state;
drop function if exists public.psaq_journal();
drop function if exists public.ma_geste_journal(text, text, jsonb, jsonb, timestamptz);
