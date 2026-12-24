-- INVERSE de 20261223677000_zwilling_tag_vorbei_1224 : la tâche de nuit et les trois fonctions partent. Rien d'effacé, rien de rouvert : les cas déjà
-- fermés gardent leur ligne et daten.abschluss ; un appareil qui les mesure encore les rouvre, comme avant.
-- Pour rouvrir à la main ce que la tâche a fermé (à décider par COORD2, pas joué ici) :
--   update public.zwilling_fakten set offen = true, geschlossen_am = null, ende = null, daten = daten - 'abschluss' where not offen and daten ->> 'abschluss' = 'Der Tag ist vorbei';
do $job$
begin
  if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
     and exists (select 1 from cron.job where jobname = 'zwilling-tag-vorbei') then
    perform cron.unschedule('zwilling-tag-vorbei');
  end if;
end
$job$;
drop function if exists public.zwilling_tag_vorbei_schliessen(timestamptz);
drop function if exists public.zwilling_pflicht_noch_im_plan(text, date);
drop function if exists public.zwilling_fakt_letzter_tag(text, text, jsonb, date);
