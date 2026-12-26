-- Inverse von 20261224023000 : die Tür geht weg. Gesetzte LN-Zeiträume bleiben, sie gehören zu den Stammdaten. Noch einmal ausführbar.
drop function if exists public.ln_zeitraum_setzen(text, text, jsonb, jsonb);
