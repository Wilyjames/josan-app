-- UMKEHR von 20261223661100_planspiel_freigabe_1223.sql. Die Rechte selbst bleiben, wie sie eingestellt sind.
drop trigger if exists trg_10_planspiel_schalter on public.app_config;
drop function if exists public.planspiel_freigabe_setzen(text, jsonb, jsonb), public.planspiel_freigabe_lesen(),
  public.planspiel_freigabe_werte(public.rolle), public.planspiel_freigabe_wort(jsonb), public.planspiel_freigabe_profil(text), public.planspiel_freigabe_garde(), public.planspiel_schalter_wache();
