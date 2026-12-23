-- Inverse de 20261223150500 : le suivi s'arrête ; le dernier prix copié reste dans app_config (l'ancien est dans event_log). Rejouable.
drop trigger if exists trg_97_literpreis_1223 on public.app_state;
drop function if exists public.tg_literpreis_1223();
drop function if exists public.literpreis_aus_stammdaten(text);
