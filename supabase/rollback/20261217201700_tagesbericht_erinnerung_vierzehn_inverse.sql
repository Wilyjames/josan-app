-- INVERSE de 20261217201700 (C8 K5) : la liste de 201600 (13 profils), seulement depuis la valeur posée par la migration.
do $tblohn$
begin
  if to_regclass('public.signale_v2_plan') is null then return; end if;
  update public.signale_v2_plan as p set profile = array['teamleiter', 'master', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'material', 'lnb', 'projektmanager', 'qm']::text[]
   where p.typ = 'tagesbericht_erinnerung' and p.profile = array['teamleiter', 'master', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'material', 'lnb', 'projektmanager', 'qm', 'lohn']::text[];
end
$tblohn$;
