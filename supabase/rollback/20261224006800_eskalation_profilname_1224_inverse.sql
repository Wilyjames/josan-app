-- Inverse de 20261224006800_eskalation_profilname_1224 : aufgabe_eskalation_soll retrouve son corps d'avant, au caractère près. Rejouable.
do $mig$
declare
  d text := pg_get_functiondef('public.aufgabe_eskalation_soll(timestamptz)'::regprocedure);
  c_alt constant text := ''' — '' || v_wer';
  c_neu constant text := ''' — '' || /* JUMEAU-2 1224 profil */ coalesce(''{"master":"Administrator","chefin":"Geschäftsführung","teamleiter":"Teamleiter","einsatzleiter":"Einsatzleitung","statistiker":"Statistiker","kraftstoff":"Kraftstoff","fuhrpark":"Fuhrpark","verwaltung":"Verwaltung","lohn":"Lohnbuchhaltung","material":"Materialwirtschaft","lnb":"LN-Management","projektmanager":"Projektmanager","unterkunft":"Unterkunft","fahrgemeinschaft":"Fahrgemeinschaft","qm":"Qualitätsmanagement"}''::jsonb ->> v_wer, v_wer)';
  n int;
begin
  if position('JUMEAU-2 1224 profil' in d) = 0 then return; end if;
  execute replace(d, c_neu, c_alt);
end
$mig$;
