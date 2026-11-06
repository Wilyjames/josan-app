-- RAPPELS-PUSH · RETOUR EN ARRIÈRE COMPLET DE P4 (150350 + 150351) — décision du coordinateur seulement.
-- Relecture m4 : les cloches « push_fehlt » déjà posées sont RETIRÉES (zurueckgezogen_am), JAMAIS supprimées :
-- elles restent en base comme trace, la cloche ne les montre plus. Puis le Takt, puis les fonctions.
-- Rejouable : un deuxième passage ne change plus rien. Banc : push-abdeckung-pglite « ⑦ rollback ».
begin;
select set_config('josan.intern', 'on', true);
update public.notifications set zurueckgezogen_am = now()
 where typ = 'push_fehlt' and zurueckgezogen_am is null;
select cron.unschedule('push-abo-erinnerung') from cron.job where jobname = 'push-abo-erinnerung';
drop function if exists public.push_abo_erinnern(timestamptz);
drop function if exists public.push_abdeckung();
drop function if exists public.push_letzte_aktivitaet(uuid);
drop function if exists public.push_abo_ist_handy(text);
select set_config('josan.intern', '', true);
commit;
