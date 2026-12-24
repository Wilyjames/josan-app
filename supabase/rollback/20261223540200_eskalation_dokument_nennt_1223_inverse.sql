-- INVERSE de 20261223540200_eskalation_dokument_nennt_1223 : la cloche d'escalade redit le texte d'hier. Les cloches déjà parties restent.
drop trigger if exists trg_00_eskalation_dok_merken on public.notifications;
drop trigger if exists trg_02_eskalation_dok_nennen on public.notifications;
drop function if exists public.eskalation_dok_merken_1223();
drop function if exists public.eskalation_dok_nennen_1223();
drop function if exists public.eskalation_dokument_sache_1223(uuid, uuid);
