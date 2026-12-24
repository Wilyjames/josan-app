-- INVERSE de 20261224006300_glocken_geregelt_1224 : la tâche, les trois déclencheurs et les quatre fonctions s'en vont. Les cloches déjà retirées le restent, aucune ligne n'est effacée.
do $job$ begin if to_regprocedure('cron.unschedule(text)') is not null then begin perform cron.unschedule('dok-glocken-geregelt'); exception when others then null; end; end if; end $job$;
drop trigger if exists trg_70_dok_glocke_stufe on public.notifications;
drop trigger if exists trg_70_glocken_geregelt on public.ma_dokumente;
drop trigger if exists trg_70_glocken_geregelt_neu on public.ma_dokumente;
drop function if exists public.dok_glocken_nach_glocke_1224();
drop function if exists public.dok_glocken_nach_dokument_1224();
drop function if exists public.dok_glocken_geregelt_1224(uuid, timestamptz);
drop function if exists public.dok_glocken_urteil_1224(uuid, date);
