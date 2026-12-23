-- C2-INFO-FAELLE (demande de COORD2, 17:40) : rendre une cloche fermée à tort. ÉCRIT dans public.notifications : COORD2 seul la joue, après avoir ÉTEINT la clé
-- zwilling:meldungen_ablegen_1223 (sinon le passage suivant, minute 27 ou 28, la referme). Ne touche que ce que le serveur a fermé seul, jamais un geste d'une personne.
-- 1) Regarder (lecture seule) : ce qui est fermé, par raison.
select typ, daten ->> 'zurueck_weil' weil, count(*), min(zurueckgezogen_am) von, max(zurueckgezogen_am) bis from public.notifications
 where zurueckgezogen_am is not null and daten ? 'zurueck_weil' group by 1, 2 order by 3 desc;
-- 2) Rendre : mettre la raison et l'heure de début voulues dans la première ligne. Le nombre rendu doit être celui de l'étape 1, sinon « rollback ».
begin;
with w as (select 'es den Antrag nicht mehr gibt'::text weil, now() - interval '2 hours' ab),
r as (update public.notifications n set zurueckgezogen_am = null, daten = n.daten - 'zurueck_grund' - 'zurueck_weil' from w
       where n.zurueckgezogen_am >= w.ab and n.daten ->> 'zurueck_weil' = w.weil returning n.typ)
select typ, count(*) zurueckgegeben from r group by 1;
-- commit;   -- ou :
rollback;
